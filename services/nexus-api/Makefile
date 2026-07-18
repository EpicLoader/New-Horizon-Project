.PHONY: all build test fmt vet tidy migrate-up migrate-down run-gateway run-rt run-auth run-signaling

GO ?= go
SERVICES := gateway rt auth media ai signaling

all: build

build:
	@for svc in $(SERVICES); do \
		echo "→ building $$svc"; \
		$(GO) build -o bin/$$svc ./cmd/$$svc || exit 1; \
	done

test:
	$(GO) test ./...

fmt:
	$(GO) fmt ./...

vet:
	$(GO) vet ./...

tidy:
	$(GO) mod tidy

migrate-up:
	@echo "→ apply migrations (requires DATABASE_URL)"
	@psql "$$DATABASE_URL" -f migrations/001_init.sql

migrate-down:
	@echo "→ rollback (requires DATABASE_URL)"
	@psql "$$DATABASE_URL" -f migrations/001_rollback.sql

run-gateway:
	$(GO) run ./cmd/gateway

run-rt:
	$(GO) run ./cmd/rt

run-auth:
	$(GO) run ./cmd/auth

run-signaling:
	$(GO) run ./cmd/signaling

proto:
	@echo "→ regenerate gRPC stubs (requires protoc + plugins)"
	@protoc --go_out=. --go-grpc_out=. proto/*.proto
