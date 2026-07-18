// nexus-signaling — WebRTC negotiation + coturn credential minting
// (docs/16-webrtc-architecture.md).
package main

import (
	"log/slog"
	"net/http"
	"os"

	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/config"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/server"
	"github.com/EpicLoader/New-Horizon-Project/services/nexus-api/internal/transport"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	cfg := config.FromEnv()

	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	// Phase 2: wire WebRTC offer/answer/ICE relay + TURN credential minting.
	router := transport.NewRouter()
	handler := transport.Middleware(router)
	mux.Handle("/", handler)

	slog.Info("nexus-signaling starting", "addr", cfg.HTTPAddr, "turn", cfg.TurnHost)
	server.Serve(cfg.HTTPAddr, mux)
}
