CREATE TABLE pl_links (
  id TEXT PRIMARY KEY NOT NULL,
  teacher TEXT NOT NULL,
  profile TEXT NOT NULL,
  teacher_label TEXT NOT NULL,
  token_hash TEXT UNIQUE,
  expires INTEGER NOT NULL,
  learner TEXT,
  revoked INTEGER
);
--> statement-breakpoint
CREATE UNIQUE INDEX pl_pending_profile ON pl_links(teacher,profile) WHERE revoked IS NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX pl_unique_pair ON pl_links(teacher,learner) WHERE revoked IS NULL AND learner IS NOT NULL;
--> statement-breakpoint
CREATE INDEX pl_learner ON pl_links(learner,revoked);
--> statement-breakpoint

-- Each assignment belongs to exactly one active link. Revision is the CAS counter.
CREATE TABLE pl_tasks (
  id TEXT PRIMARY KEY NOT NULL,
  link_id TEXT NOT NULL REFERENCES pl_links(id),
  created INTEGER NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  snapshot TEXT NOT NULL,
  request_id TEXT NOT NULL,
  UNIQUE(link_id, request_id)
);
--> statement-breakpoint
CREATE INDEX pl_tasks_link ON pl_tasks(link_id,created);
--> statement-breakpoint
-- Events are append-only. A trigger advances the parent version atomically.
CREATE TABLE pl_events (
  task_id TEXT NOT NULL REFERENCES pl_tasks(id),
  seq INTEGER NOT NULL,
  event_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY(task_id,seq),
  UNIQUE(task_id,event_id)
);
--> statement-breakpoint
CREATE TRIGGER pl_advance AFTER INSERT ON pl_events BEGIN
  UPDATE pl_tasks SET revision = NEW.seq WHERE id=NEW.task_id;
END;
