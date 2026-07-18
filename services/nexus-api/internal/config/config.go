// Package config loads runtime configuration from environment.
package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

// Config holds all runtime settings for a Nexus service.
type Config struct {
	HTTPAddr    string
	GRPCAddr    string
	DatabaseURL string
	RedisAddr   string
	RedisPass   string
	JWTSecret   string
	S3Endpoint  string
	S3Bucket    string
	S3Region    string
	TurnHost    string
	TurnPort    int
	TurnSecret  string
	AIAPIKey    string
	AIBaseURL   string
	LogLevel    string
}

// FromEnv reads configuration from environment variables with sensible defaults.
func FromEnv() Config {
	return Config{
		HTTPAddr:    getEnv("HTTP_ADDR", ":8080"),
		GRPCAddr:    getEnv("GRPC_ADDR", ":9090"),
		DatabaseURL: requireEnv("DATABASE_URL"),
		RedisAddr:   getEnv("REDIS_ADDR", "localhost:6379"),
		RedisPass:   getEnv("REDIS_PASS", ""),
		JWTSecret:   requireEnv("JWT_SECRET"),
		S3Endpoint:  getEnv("S3_ENDPOINT", ""),
		S3Bucket:    getEnv("S3_BUCKET", "nexus-media"),
		S3Region:    getEnv("S3_REGION", "us-east-1"),
		TurnHost:    getEnv("TURN_HOST", "localhost"),
		TurnPort:    getEnvInt("TURN_PORT", 3478),
		TurnSecret:  getEnv("TURN_SECRET", ""),
		AIAPIKey:    getEnv("AI_API_KEY", ""),
		AIBaseURL:   getEnv("AI_BASE_URL", ""),
		LogLevel:    getEnv("LOG_LEVEL", "info"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if v := os.Getenv(key); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return fallback
}

func requireEnv(key string) string {
	v := strings.TrimSpace(os.Getenv(key))
	if v == "" {
		panic(fmt.Sprintf("required environment variable %s is not set", key))
	}
	return v
}
