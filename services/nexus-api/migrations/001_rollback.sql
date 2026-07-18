-- Rollback for 001_init.sql
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS room_events;
DROP TABLE IF EXISTS message_embeddings;
DROP TABLE IF EXISTS ai_summaries;
DROP TABLE IF EXISTS voice_participants;
DROP TABLE IF EXISTS voice_sessions;
DROP TABLE IF EXISTS files;
DROP TABLE IF EXISTS reactions;
DROP TABLE IF EXISTS message_attachments;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS room_members_state;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS space_members;
DROP TABLE IF EXISTS spaces;
DROP TABLE IF EXISTS devices;
DROP TABLE IF EXISTS users;
