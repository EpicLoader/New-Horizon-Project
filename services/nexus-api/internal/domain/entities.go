// Package domain holds the core entity types for Nexus.
// Mirrors docs/02-information-architecture.md and the database schema in
// docs/14-database-schema.md. Kept free of transport/storage concerns.
package domain

import "time"

// AccentName is a Space's accent palette token (docs/05-design-system.md#color).
type AccentName string

const (
	AccentAurora  AccentName = "aurora"
	AccentEmber   AccentName = "ember"
	AccentVerdant AccentName = "verdant"
	AccentViolet  AccentName = "violet"
	AccentRose    AccentName = "rose"
	AccentSolar   AccentName = "solar"
)

// PresenceStatus is a user's availability.
type PresenceStatus string

const (
	PresenceOnline  PresenceStatus = "online"
	PresenceIdle    PresenceStatus = "idle"
	PresenceDND     PresenceStatus = "dnd"
	PresenceAway    PresenceStatus = "away"
	PresenceOffline PresenceStatus = "offline"
)

// RoomKind changes a room's behaviour, not just its icon.
type RoomKind string

const (
	RoomLounge  RoomKind = "lounge"
	RoomVoice   RoomKind = "voice"
	RoomStream  RoomKind = "stream"
	RoomProject RoomKind = "project"
	RoomThread  RoomKind = "thread"
)

// Role is a Space-scoped capability grouping.
type Role string

const (
	RoleOwner     Role = "owner"
	RoleAdmin     Role = "admin"
	RoleModerator Role = "moderator"
	RoleMember    Role = "member"
	RoleGuest     Role = "guest"
)

// User is a global identity.
type User struct {
	ID           string    `json:"id"`
	Username     string    `json:"username"`
	DisplayName  string    `json:"displayName"`
	Email        string    `json:"email,omitempty"`
	AvatarURL    string    `json:"avatarUrl,omitempty"`
	Status       PresenceStatus `json:"status"`
	CustomStatus string    `json:"customStatus,omitempty"`
	CreatedAt    time.Time `json:"createdAt"`
}

// Space is a community (replaces "server").
type Space struct {
	ID          string     `json:"id"`
	Name        string     `json:"name"`
	Slug        string     `json:"slug"`
	IconURL     string     `json:"iconUrl,omitempty"`
	Accent      AccentName `json:"accent"`
	IsPersonal  bool       `json:"isPersonal"`
	Description string     `json:"description,omitempty"`
	CreatedBy   string     `json:"createdBy,omitempty"`
	CreatedAt   time.Time  `json:"createdAt"`
}

// Room is a Living Room (replaces "channel").
type Room struct {
	ID           string   `json:"id"`
	SpaceID      string   `json:"spaceId"`
	ParentID     string   `json:"parentId,omitempty"`
	Name         string   `json:"name"`
	Kind         RoomKind `json:"kind"`
	Topic        string   `json:"topic,omitempty"`
	OrderIndex   int      `json:"orderIndex"`
	LastEventSeq int64    `json:"lastEventSeq"`
	CreatedAt    time.Time `json:"createdAt"`
}

// Message is a person-anchored chat message (P1: people are primary).
type Message struct {
	ID         string    `json:"id"`
	RoomID     string    `json:"roomId"`
	AuthorID   string    `json:"authorId"`
	ThreadID   string    `json:"threadId,omitempty"`
	Content    string    `json:"content"`
	ContentFmt string    `json:"contentFmt"`
	ReplyToID  string    `json:"replyToId,omitempty"`
	EditedAt   *time.Time `json:"editedAt,omitempty"`
	AIAssisted bool      `json:"aiAssisted"`
	DeletedAt  *time.Time `json:"deletedAt,omitempty"`
	CreatedAt  time.Time `json:"createdAt"`
	Reactions  []Reaction `json:"reactions"`
}

// Reaction is an emoji on a message.
type Reaction struct {
	Emoji    string   `json:"emoji"`
	UserIDs  []string `json:"userIds"`
}

// File is an uploaded attachment stored in S3.
type File struct {
	ID          string    `json:"id"`
	SpaceID     string    `json:"spaceId"`
	UploaderID  string    `json:"uploaderId,omitempty"`
	Name        string    `json:"name"`
	MIME        string    `json:"mime"`
	SizeBytes   int64     `json:"sizeBytes"`
	S3Key       string    `json:"s3Key"`
	ThumbURL    string    `json:"thumbUrl,omitempty"`
	Width       int       `json:"width,omitempty"`
	Height      int       `json:"height,omitempty"`
	DurationMs  int       `json:"durationMs,omitempty"`
	CreatedAt   time.Time `json:"createdAt"`
}

// VoiceSession is an active voice session in a room.
type VoiceSession struct {
	ID        string     `json:"id"`
	RoomID    string     `json:"roomId"`
	StartedAt time.Time  `json:"startedAt"`
	EndedAt   *time.Time `json:"endedAt,omitempty"`
}

// VoiceParticipant is a person in a voice session.
type VoiceParticipant struct {
	SessionID string     `json:"sessionId"`
	UserID    string     `json:"userId"`
	Muted     bool       `json:"muted"`
	Deafened  bool       `json:"deafened"`
	Video     bool       `json:"video"`
	Sharing   bool       `json:"sharing"`
	JoinedAt  time.Time  `json:"joinedAt"`
	LeftAt    *time.Time `json:"leftAt,omitempty"`
}

// AISummary is a synthesized digest of a room's messages.
type AISummary struct {
	ID        string    `json:"id"`
	RoomID    string    `json:"roomId"`
	SinceSeq  int64     `json:"sinceSeq"`
	UntilSeq  int64     `json:"untilSeq"`
	Digest    SummaryDigest `json:"digest"`
	Model     string    `json:"model,omitempty"`
	CreatedAt time.Time `json:"createdAt"`
}

// SummaryDigest is the structured output of an AI summarize call.
type SummaryDigest struct {
	Bullets   []string      `json:"bullets"`
	Decisions []string      `json:"decisions"`
	Questions []string      `json:"questions"`
	Refs      []SummaryRef `json:"refs"`
}

// SummaryRef links a summary point back to its source message.
type SummaryRef struct {
	MessageID string `json:"messageId"`
	Label     string `json:"label"`
}

// RoomEvent is a per-room realtime event (catch-up / cursors).
type RoomEvent struct {
	RoomID    string                 `json:"roomId"`
	Seq       int64                  `json:"seq"`
	Type      string                 `json:"type"`
	Payload   map[string]interface{} `json:"payload"`
	CreatedAt time.Time              `json:"createdAt"`
}
