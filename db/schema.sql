-- Beyond Code Academy. Safe to run more than once.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  password_hash text,
  role text not null default 'student' check (role in ('student', 'tutor', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);
create unique index if not exists users_email on users (lower(email));

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users on delete cascade,
  expires_at timestamptz not null
);

create table if not exists sign_in_attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists sign_in_attempts_key on sign_in_attempts (key, at);

create table if not exists onboarding (
  user_id uuid primary key references users on delete cascade,
  level text not null,
  interest text not null,
  goal text not null,
  hours text not null
);

create table if not exists courses (
  code text primary key,
  position int not null,
  kind text not null check (kind in ('tech', 'business', 'ai')),
  title text not null,
  summary text not null,
  outcomes jsonb not null default '[]',
  weeks int not null,
  free boolean not null,
  status text not null default 'draft' check (status in ('draft', 'open'))
);

alter table courses add column if not exists category text not null default 'Web and software';

-- the marketing and sales courses that come with a tech course
create table if not exists course_companions (
  course_code text not null references courses on delete cascade,
  companion_code text not null references courses,
  position int not null,
  primary key (course_code, companion_code)
);

create table if not exists modules (
  id uuid primary key default gen_random_uuid(),
  course_code text not null references courses on delete cascade,
  position int not null,
  title text not null,
  unique (course_code, position)
);

-- a lesson with no body and no video is still being written
create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references modules on delete cascade,
  position int not null,
  title text not null,
  minutes int not null default 10,
  body text,
  unique (module_id, position)
);
-- a video lesson plays a YouTube video; the title and channel credit its maker
alter table lessons add column if not exists video_id text;
alter table lessons add column if not exists video_title text;
alter table lessons add column if not exists video_channel text;

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references lessons on delete cascade,
  position int not null,
  prompt text not null,
  options jsonb not null,
  answer int not null,
  why text not null,
  unique (lesson_id, position)
);

create table if not exists cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  opens text not null,
  status text not null default 'open' check (status in ('open', 'closed'))
);

create table if not exists promo_codes (
  code text primary key,
  course_code text references courses,
  email text,
  expires_on date,
  paused boolean not null default false,
  used_by uuid references users on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists enrolments (
  user_id uuid not null references users on delete cascade,
  course_code text not null references courses,
  cohort_id uuid references cohorts,
  promo_code text references promo_codes,
  created_at timestamptz not null default now(),
  primary key (user_id, course_code)
);

create table if not exists waiting_list (
  user_id uuid not null references users on delete cascade,
  course_code text not null references courses,
  created_at timestamptz not null default now(),
  primary key (user_id, course_code)
);

create table if not exists lesson_progress (
  user_id uuid not null references users on delete cascade,
  lesson_id uuid not null references lessons on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- profile details asked at sign-up (or after Google sign-in)
alter table users add column if not exists date_of_birth date;
alter table users add column if not exists gender text;
alter table users add column if not exists location text;

-- live classes: a tutor teaches in real time; any student can save a seat
create table if not exists live_classes (
  id uuid primary key default gen_random_uuid(),
  course_code text references courses on delete set null,
  title text not null,
  description text not null default '',
  tutor_id uuid references users on delete set null,
  tutor_name text not null,
  starts_at timestamptz not null,
  minutes int not null check (minutes between 15 and 240),
  join_url text,
  capacity int check (capacity > 0),
  created_at timestamptz not null default now()
);
create index if not exists live_classes_starts on live_classes (starts_at);

create table if not exists live_seats (
  class_id uuid not null references live_classes on delete cascade,
  user_id uuid not null references users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
