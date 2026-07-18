// nexus-rt — WebSocket realtime hub (docs/11-backend-architecture.md).
// Presence, message fan-out, typing, room state. Sharded by Space.
package main

import (
	"log/slog"
	"net/http"
	"os"

	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/config"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/realtime"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/server"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	cfg := config.FromEnv()

	hub := realtime.NewHub()
	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	mux.HandleFunc("/v1/rt", hub.ServeWS)

	slog.Info("nexus-rt starting", "addr", cfg.HTTPAddr)
	server.Serve(cfg.HTTPAddr, mux)
}
