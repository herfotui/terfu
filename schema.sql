CREATE TABLE IF NOT EXISTS tutors (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  specialization TEXT
);

CREATE TABLE IF NOT EXISTS groups (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  level INT,
  day_of_week TEXT,
  time_start TEXT,
  time_end TEXT,
  tutor_id INT,
  is_camp BOOLEAN DEFAULT FALSE,
  modules_plan JSONB
);

CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  birth_date DATE,
  group_id INT,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS modules (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  hours INT
);

CREATE TABLE IF NOT EXISTS module_students (
  id SERIAL PRIMARY KEY,
  module_id INT,
  student_id INT
);

CREATE TABLE IF NOT EXISTS attendance (
  group_id INT,
  student_id INT,
  date DATE,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (group_id, student_id, date)
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);