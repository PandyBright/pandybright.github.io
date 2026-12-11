CREATE TABLE IF NOT EXISTS guestbook_notes (
  id INTEGER PRIMARY KEY,
  essay TEXT NOT NULL,
  message TEXT NOT NULL,
  location TEXT,
  created_at TEXT NOT NULL,
  is_owner INTEGER NOT NULL DEFAULT 0 CHECK (is_owner IN (0, 1))
);

CREATE TABLE IF NOT EXISTS guestbook_replies (
  id INTEGER PRIMARY KEY,
  note_id INTEGER NOT NULL REFERENCES guestbook_notes(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  location TEXT,
  created_at TEXT NOT NULL,
  is_owner INTEGER NOT NULL DEFAULT 0 CHECK (is_owner IN (0, 1)),
  reply_to_id INTEGER,
  reply_to_created_at TEXT
);

CREATE INDEX IF NOT EXISTS guestbook_replies_note_id ON guestbook_replies(note_id);

CREATE TABLE IF NOT EXISTS guestbook_note_likes (
  note_id INTEGER NOT NULL REFERENCES guestbook_notes(id) ON DELETE CASCADE,
  voter TEXT NOT NULL,
  PRIMARY KEY (note_id, voter)
);

CREATE TABLE IF NOT EXISTS guestbook_reply_likes (
  reply_id INTEGER NOT NULL REFERENCES guestbook_replies(id) ON DELETE CASCADE,
  voter TEXT NOT NULL,
  PRIMARY KEY (reply_id, voter)
);

CREATE INDEX IF NOT EXISTS discussion_notes_by_essay ON guestbook_notes(essay, id DESC);

CREATE TABLE IF NOT EXISTS rate_limit_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT NOT NULL
);

INSERT OR IGNORE INTO rate_limit_config (id, salt) VALUES (1, lower(hex(randomblob(32))));

CREATE TABLE IF NOT EXISTS rate_limits (
  minute INTEGER NOT NULL,
  token TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (minute, token)
);
