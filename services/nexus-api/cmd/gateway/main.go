// nexus-gateway — public REST API (docs/11-backend-architecture.md).
// Auth handoff, CRUD, search, AI orchestration, file upload presign.
package main

import (
	"log/slog"
	"os"

	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/config"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/server"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/transport"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	cfg := config.FromEnv()

	router := transport.NewRouter()
	handler := transport.Middleware(router)

	slog.Info("nexus-gateway starting", "addr", cfg.HTTPAddr)
	server.Serve(cfg.HTTPAddr, handler)
}
