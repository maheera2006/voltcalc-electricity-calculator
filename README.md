# VoltCalc — Electricity Bill Suite

A multi-page electricity bill calculator with Supabase auth and saved history.

## Pages
- `index.html` — Home / landing page
- `signup.html` — Create account
- `login.html` — Log in
- `dashboard.html` — The 4 calculators + saved history (requires login)

## 1. Set up Supabase

You said you're already logged into Supabase — create a project if you haven't, then:

1. Go to **Project Settings → API**
2. Copy your **Project URL** and **anon public** key
3. Open `supabase-client.js` and paste them in:
   ```js
   const SUPABASE_URL = "https://xxxxx.supabase.co";
   const SUPABASE_ANON_KEY = "eyJhbGciOi...";
   ```

## 2. Create the database table

In Supabase, go to **SQL Editor → New query**, paste this, and run it:

```sql
create table calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  tool text not null,
  summary text not null,
  amount numeric not null,
  created_at timestamptz default now()
);

alter table calculations enable row level security;

create policy "Users can view their own calculations"
  on calculations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own calculations"
  on calculations for insert
  with check (auth.uid() = user_id);
```

This lets each user see and save only their own calculation history.

## 3. Turn off email confirmation (optional, for faster testing)

By default Supabase requires users to confirm their email before logging in.
For quick testing: **Authentication → Providers → Email → toggle off "Confirm email"**.
Turn it back on before sharing the project with real users.

## 4. Run it

You only need VS Code + the **Live Server** extension:

1. Install the "Live Server" extension in VS Code
2. Right-click `index.html` → **Open with Live Server**
3. The site opens at `http://127.0.0.1:5500` (or similar)

> Module-based Supabase imports only work over `http://`, not by double-clicking
> the file directly — Live Server takes care of that for you.

## File overview

| File | Purpose |
|---|---|
| `supabase-client.js` | Initializes the Supabase client (your keys go here) |
| `auth.js` | Sign up / log in / log out / route-guard helpers |
| `index.html` | Home page |
| `signup.html`, `login.html` | Auth pages |
| `dashboard.html` | Tab UI for the 4 calculators + history |
| `dashboard.js` | All calculator logic + saving/loading history from Supabase |
| `style.css` | Shared styling for every page |

## The 4 calculators

1. **Slab Bill** — meter readings → slab-wise itemized bill (energy, fixed, fuel charge, duty; BPL waiver option)
2. **Appliance Cost** — one appliance's power & usage → daily/monthly/yearly cost
3. **Appliance List** — add multiple appliances → one combined household bill
4. **Late Payment (DPC)** — days overdue + annual DPC % → delayed payment charge and new total
