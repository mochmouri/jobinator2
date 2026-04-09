# Jobinator v2

A career discovery app for students aged 16–22. Uses a trait-scoring model inspired by Akinator — each answer updates a score vector across 63 professions simultaneously, surfacing your top 3 matches in 6–15 questions.

**Live demo:** https://mochmouri.github.io/jobinator2/

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/mochmouri/jobinator2.git
cd jobinator2
npm install
```

### 2. Create the Supabase project

Run the following SQL in the Supabase SQL editor:

```sql
create table professions (
  id               text primary key,
  name             text not null,
  category         text not null,
  traits           jsonb not null default '{}',
  description      text not null,
  why              text not null,
  related_ids      text[] default '{}',
  feedback_score   int default 0,
  created_at       timestamptz default now()
);

create table suggestions (
  id                    uuid primary key default gen_random_uuid(),
  suggestion_text       text not null,
  shown_profession_id   text references professions(id),
  created_at            timestamptz default now()
);

alter table professions  enable row level security;
alter table suggestions  enable row level security;

create policy "Public read"              on professions for select using (true);
create policy "Public insert"            on suggestions for insert with check (true);
create policy "Public feedback update"   on professions
  for update using (true) with check (true);
```

### 3. Configure environment

```bash
cp .env.example .env
```

Fill in `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

The anon key is used at runtime. The service role key is used only by the seed script and never shipped to the browser. Find both in **Project Settings → API**.

### 4. Seed the database

```bash
npm run seed
```

### 5. Run locally

```bash
npm run dev
```

---

## Deploy

```bash
npm run deploy
```

Pushes to the `gh-pages` branch. Enable GitHub Pages on that branch in repository settings.

---

## How the scoring works

The user starts with a neutral trait vector (5.0 on all 10 axes). Each yes/no answer applies weighted deltas to the vector (clamped 0–10). After each answer, all 63 professions are ranked by cosine similarity to the user vector.

The next question is chosen dynamically: from the unanswered pool, the question that would most spread apart the current top-10 profession scores is picked.

The quiz stops when either 15 questions have been answered or the top result has pulled ≥0.12 cosine distance ahead of second place (only checked after 6 questions). The top 3 results are shown.
