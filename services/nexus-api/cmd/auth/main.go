// nexus-auth — token issuance, session management, OIDC (docs/17-auth-security.md).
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

	// Phase 1: wire JWT issuance + refresh rotation + device management.
	router := transport.NewRouter()
	handler := transport.Middleware(router)

	slog.Info("nexus-auth starting", "addr", cfg.HTTPAddr)
	server.Serve(cfg.HTTPAddr, handler)
}
