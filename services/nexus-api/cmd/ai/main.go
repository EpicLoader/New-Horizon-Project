// nexus-ai — LLM broker, embeddings, vector search (docs/09-ai-ux.md, docs/11-backend-architecture.md).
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

	slog.Info("nexus-ai starting", "addr", cfg.HTTPAddr, "aiBaseURL", cfg.AIBaseURL)
	server.Serve(cfg.HTTPAddr, handler)
}
