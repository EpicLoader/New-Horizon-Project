// Package realtime implements the WebSocket hub (nexus-rt).
// Sharded by Space via consistent hashing + Redis pub/sub for cross-shard fan-out
// (docs/11-backend-architecture.md, docs/15-api-structure.md#websocket).
package realtime

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"sync"
	"sync/atomic"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  4096,
	WriteBufferSize: 4096,
	CheckOrigin:     func(*http.Request) bool { return true },
}

// Hub manages connected clients and broadcasts events.
type Hub struct {
	mu      sync.RWMutex
	clients map[*Client]bool
	seq     atomic.Int64
}

// NewHub creates a realtime hub.
func NewHub() *Hub {
	return &Hub{clients: make(map[*Client]bool)}
}

// Client is a single WebSocket connection.
type Client struct {
	conn *websocket.Conn
	send chan []byte
	hub  *Hub
}

// ServeWS upgrades HTTP to WebSocket and registers a client.
func (h *Hub) ServeWS(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		slog.Error("ws upgrade failed", "err", err)
		return
	}
	c := &Client{conn: conn, send: make(chan []byte, 256), hub: h}
	h.mu.Lock()
	h.clients[c] = true
	h.mu.Unlock()

	slog.Info("client connected", "remote", r.RemoteAddr, "total", len(h.clients))

	go c.readPump()
	go c.writePump()
}

func (c *Client) readPump() {
	defer c.close()
	for {
		_, msg, err := c.conn.ReadMessage()
		if err != nil {
			break
		}
		c.handle(msg)
	}
}

func (c *Client) writePump() {
	defer c.conn.Close()
	for msg := range c.send {
		if err := c.conn.WriteMessage(websocket.TextMessage, msg); err != nil {
			break
		}
	}
}

func (c *Client) close() {
	c.hub.mu.Lock()
	delete(c.hub.clients, c)
	c.hub.mu.Unlock()
	close(c.send)
	_ = c.conn.Close()
}

// handle processes an incoming client frame (subscribe / presence / typing / etc.).
func (c *Client) handle(msg []byte) {
	var frame struct {
		Type string `json:"t"`
	}
	if err := json.Unmarshal(msg, &frame); err != nil {
		slog.Warn("invalid ws frame", "err", err)
		return
	}
	switch frame.Type {
	case "ping":
		c.send <- []byte(`{"t":"pong"}`)
	case "subscribe", "presence", "typing", "voice.state", "event.ack":
		// Phase 1+: route to subscriptions / Redis. Phase 0: echo ack.
		c.send <- []byte(`{"t":"ack"}`)
	}
}

// Broadcast sends an event to all connected clients (Phase 0 simple fan-out).
func (h *Hub) Broadcast(event any) {
	data, err := json.Marshal(event)
	if err != nil {
		return
	}
	h.mu.RLock()
	defer h.mu.RUnlock()
	for c := range h.clients {
		select {
		case c.send <- data:
		default:
			// slow client — drop
		}
	}
}
