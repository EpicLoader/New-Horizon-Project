// Package transport exposes the public REST API (docs/15-api-structure.md).
package transport

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"
)

// Router is the public REST router for nexus-gateway.
type Router struct {
	mux *http.ServeMux
}

// NewRouter builds the REST router with all v1 endpoints.
func NewRouter() *Router {
	r := &Router{mux: http.NewServeMux()}
	r.register()
	return r
}

func (r *Router) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	r.mux.ServeHTTP(w, req)
}

func (r *Router) register() {
	mux := r.mux

	// health
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	// auth (docs/15-api-structure.md#auth)
	mux.HandleFunc("POST /v1/auth/register", stub("register"))
	mux.HandleFunc("POST /v1/auth/login", stub("login"))
	mux.HandleFunc("POST /v1/auth/refresh", stub("refresh"))
	mux.HandleFunc("POST /v1/auth/logout", stub("logout"))
	mux.HandleFunc("GET /v1/auth/me", stub("me"))

	// spaces
	mux.HandleFunc("GET /v1/spaces", stub("list-spaces"))
	mux.HandleFunc("POST /v1/spaces", stub("create-space"))
	mux.HandleFunc("GET /v1/spaces/{id}", stub("get-space"))
	mux.HandleFunc("PATCH /v1/spaces/{id}", stub("update-space"))
	mux.HandleFunc("DELETE /v1/spaces/{id}", stub("delete-space"))
	mux.HandleFunc("GET /v1/spaces/{id}/members", stub("list-members"))
	mux.HandleFunc("POST /v1/spaces/{id}/members", stub("invite"))
	mux.HandleFunc("PATCH /v1/spaces/{id}/members/{uid}", stub("update-role"))
	mux.HandleFunc("DELETE /v1/spaces/{id}/members/{uid}", stub("kick"))

	// rooms
	mux.HandleFunc("GET /v1/spaces/{id}/rooms", stub("list-rooms"))
	mux.HandleFunc("POST /v1/spaces/{id}/rooms", stub("create-room"))
	mux.HandleFunc("GET /v1/rooms/{id}", stub("get-room"))
	mux.HandleFunc("PATCH /v1/rooms/{id}", stub("update-room"))
	mux.HandleFunc("DELETE /v1/rooms/{id}", stub("delete-room"))
	mux.HandleFunc("GET /v1/rooms/{id}/events", stub("room-events"))
	mux.HandleFunc("PATCH /v1/rooms/{id}/me", stub("room-me"))

	// messages
	mux.HandleFunc("GET /v1/rooms/{id}/messages", stub("list-messages"))
	mux.HandleFunc("POST /v1/rooms/{id}/messages", stub("send-message"))
	mux.HandleFunc("PATCH /v1/messages/{id}", stub("edit-message"))
	mux.HandleFunc("DELETE /v1/messages/{id}", stub("delete-message"))
	mux.HandleFunc("POST /v1/messages/{id}/reactions", stub("react"))
	mux.HandleFunc("DELETE /v1/messages/{id}/reactions/{emoji}", stub("unreact"))

	// people / presence
	mux.HandleFunc("GET /v1/spaces/{id}/people", stub("space-people"))
	mux.HandleFunc("GET /v1/people", stub("people"))
	mux.HandleFunc("GET /v1/people/{id}", stub("person"))

	// files
	mux.HandleFunc("POST /v1/spaces/{id}/files:presign", stub("presign"))
	mux.HandleFunc("POST /v1/spaces/{id}/files", stub("register-file"))
	mux.HandleFunc("GET /v1/spaces/{id}/files", stub("search-files"))
	mux.HandleFunc("GET /v1/files/{id}", stub("get-file"))

	// voice
	mux.HandleFunc("POST /v1/rooms/{id}/voice", stub("join-voice"))
	mux.HandleFunc("DELETE /v1/rooms/{id}/voice", stub("leave-voice"))
	mux.HandleFunc("GET /v1/rooms/{id}/voice", stub("voice-state"))

	// ai
	mux.HandleFunc("POST /v1/rooms/{id}/ai/summarize", stub("ai-summarize"))
	mux.HandleFunc("POST /v1/messages/{id}/ai", stub("ai-message-action"))
	mux.HandleFunc("POST /v1/ai/search", stub("ai-search"))
	mux.HandleFunc("POST /v1/ai/suggest-reply", stub("ai-suggest-reply"))
	mux.HandleFunc("POST /v1/voice/{id}/ai/notes", stub("ai-meeting-notes"))

	// notifications
	mux.HandleFunc("GET /v1/notifications", stub("notifications"))
	mux.HandleFunc("PATCH /v1/notifications/{id}", stub("mark-read"))
	mux.HandleFunc("POST /v1/notifications:markAll", stub("mark-all"))
}

// stub returns a placeholder 501 response naming the endpoint.
// Real handlers are implemented per Phase 1+ (docs/18-roadmap.md).
func stub(name string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		slog.Debug("endpoint stub", "name", name, "method", r.Method, "path", r.URL.Path)
		writeJSON(w, http.StatusNotImplemented, map[string]any{
			"endpoint": name,
			"status":   "not_implemented",
			"phase":    "see docs/18-roadmap.md",
		})
	}
}

// CORS + JSON middleware wrapper.
func Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", strings.TrimSpace(r.Header.Get("Origin")))
		w.Header().Set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization,Content-Type,Idempotency-Key")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("write json failed", "err", err)
	}
}
