-- Supabase initialization SQL
-- Creates core application tables inferred from the frontend codebase
-- Run this in the Supabase SQL editor or psql connected to your project database.

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Accounts (users / students / teachers / admins)
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id text, -- preserves existing string ids if needed (eg. 'acc-123')
  email text NOT NULL UNIQUE,
  name text,
  password_hash text,
  role text NOT NULL CHECK (role IN ('student','teacher','super-admin','admin')),
  active boolean NOT NULL DEFAULT true,
  last_active_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Subjects / Categories
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Questions
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  subcategory text,
  question text NOT NULL,
  options jsonb NOT NULL, -- array of option texts
  correct_answer int, -- index into options (0-based)
  explanation text,
  image_url text,
  difficulty text CHECK (difficulty IN ('easy','medium','hard')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Quiz attempts (one row per attempt)
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES accounts(id) ON DELETE CASCADE,
  category text,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  questions jsonb NOT NULL, -- array of question result objects {question_id, selected_answer, is_correct, time_spent}
  score int,
  total_questions int,
  mode text CHECK (mode IN ('practice','timed')),
  duration_seconds int,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- User progress / aggregated stats
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES accounts(id) ON DELETE CASCADE UNIQUE,
  progress jsonb DEFAULT '{}'::jsonb, -- per-category aggregated stats
  badges jsonb DEFAULT '[]'::jsonb,
  daily_streak int DEFAULT 0,
  last_active_date timestamptz,
  total_study_time_seconds bigint DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Classes and enrollments (for teacher <> students grouping)
CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  teacher_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES classes(id) ON DELETE CASCADE,
  student_id uuid REFERENCES accounts(id) ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, student_id)
);

-- Account activity logs (online/offline, last seen, metadata)
CREATE TABLE IF NOT EXISTS account_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid REFERENCES accounts(id) ON DELETE CASCADE,
  status text, -- e.g. 'online','offline','idle'
  last_active_at timestamptz,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Devices (optional, for PWA/device sync tracking)
CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid REFERENCES accounts(id) ON DELETE CASCADE,
  device_info jsonb,
  last_seen timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Sync logs (to aid reconciliation between local IndexedDB and server)
CREATE TABLE IF NOT EXISTS sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
  entity text NOT NULL, -- e.g. 'accounts','quiz_attempts'
  entity_id text,
  action text, -- e.g. 'create','update','delete'
  payload jsonb,
  status text, -- e.g. 'pending','synced','failed'
  attempts int DEFAULT 0,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for common access patterns
CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts(email);
CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id);
CREATE INDEX IF NOT EXISTS idx_quizattempts_user ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_classes_teacher ON classes(teacher_id);

-- Example minimal seed data (optional)
INSERT INTO subjects (slug, name, category)
  VALUES
    ('general-education', 'General Education', 'general'),
    ('professional-education', 'Professional Education', 'professional')
ON CONFLICT (slug) DO NOTHING;

-- Trigger to keep updated_at fresh
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to tables that use updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_updated_at_accounts'
  ) THEN
    CREATE TRIGGER trg_set_updated_at_accounts
      BEFORE UPDATE ON accounts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_updated_at_questions'
  ) THEN
    CREATE TRIGGER trg_set_updated_at_questions
      BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_set_updated_at_quizattempts'
  ) THEN
    CREATE TRIGGER trg_set_updated_at_quizattempts
      BEFORE UPDATE ON quiz_attempts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  END IF;
END$$;

-- End of init.sql
