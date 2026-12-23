# Obelisk Portal
1. Upload everything here to GitHub (delete old config.js).
2. Vercel > project > Storage: add Upstash Redis and connect it.
3. Vercel > Settings > Environment Variables: add ADMIN_PASSWORD.
4. Redeploy.
-------
# Obelisk Group: Website and Team Portal

Public website for **Obelisk Properties Ltd.** and **Obelisk Dairy Industries PLC**, with an internal Team Portal for staff and task management.

*Smart Home, Smart Life. Low Profit, More Sale.*

| Layer | Service |
|---|---|
| Code | GitHub (private repository) |
| Hosting and server code | Vercel and Vercel Functions |
| Database | Neon Postgres, added from the Vercel Marketplace |
| Photos | Vercel Blob |
| Sign-in | Built into the Vercel Functions |

The pages are plain HTML, CSS and JavaScript. The browser never connects to the database directly: every request goes through `/api`, which checks who is signed in.

## 1. Upload to GitHub

`.gitignore`:

```
.env
.env.*
.vercel
node_modules/
*.private.*
```

Create an empty **private** repository, then run:

```bash
git init
git add .
git status          # confirm no private files are listed
git commit -m "Initial release"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/obelisk-website.git
git push -u origin main
```

## 2. Create the Vercel project

1. Sign in to vercel.com with GitHub.
2. Click **Add New ΓåÆ Project** and import the repository.
3. Set **Framework Preset** to **Other** and leave **Build Command** empty.
4. Click **Deploy**.

Vercel's free Hobby plan is for non-commercial use, so a company website needs a paid plan.

## 3. Add the database

1. Open the project and go to **Storage**.
2. Choose **Neon** from the Marketplace and create a database. Pick the Singapore region.
3. Connect it to this project. Vercel adds `DATABASE_URL` automatically.
4. Open the Neon console from the Storage page, go to **SQL Editor**, and run `db/schema.sql`:

```sql
create table if not exists staff (
  staff_id      text primary key,
  user_name     text not null,
  name          text not null,
  email         text,
  phone         text,
  designation   text,
  role          text not null check (role in ('admin','md','supervisor','member')),
  reports_to    text references staff(staff_id),
  photo_url     text,
  password_hash text not null,
  must_change   boolean not null default true,
  failed_tries  int not null default 0,
  locked_until  timestamptz,
  check (role = 'admin' or reports_to is not null)
);

create unique index if not exists staff_user_name_idx on staff (lower(user_name));

create sequence if not exists task_no;

create table if not exists tasks (
  id          text primary key default 'T-' || lpad(nextval('task_no')::text, 3, '0'),
  title       text not null,
  description text,
  assignee    text not null references staff(staff_id),
  added_by    text not null references staff(staff_id),
  category    text,
  priority    text not null default 'Medium' check (priority in ('High','Medium','Low')),
  status      text not null default 'Pending'
              check (status in ('Pending','In Progress','On Hold','Completed','Closed')),
  progress    int not null default 0 check (progress between 0 and 100),
  assigned_on date not null default ((now() at time zone 'Asia/Dhaka')::date),
  due_on      date
);

create table if not exists remarks (
  id         bigserial primary key,
  task_id    text not null references tasks(id),
  author     text not null references staff(staff_id),
  body       text not null,
  created_at timestamptz not null default now()
);

create table if not exists history (
  id         bigserial primary key,
  task_id    text not null references tasks(id),
  actor      text not null references staff(staff_id),
  action     text not null,
  created_at timestamptz not null default now()
);

create table if not exists alerts (
  id         bigserial primary key,
  recipient  text not null references staff(staff_id) on delete cascade,
  task_id    text references tasks(id),
  message    text not null,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

-- Remarks can be added but never changed or deleted
create or replace function block_change()
returns trigger language plpgsql as $$
begin
  raise exception 'Remarks cannot be edited or deleted';
end $$;

drop trigger if exists remarks_locked on remarks;
create trigger remarks_locked before update or delete on remarks
for each row execute function block_change();
```

## 4. Add photo storage

In **Storage**, create a **Blob** store with **public** access and connect it to the project. Vercel adds its variables automatically. Anyone with a photo's link can view it.

## 5. Environment variables

Go to **Settings ΓåÆ Environment Variables** and add:

| Name | Value |
|---|---|
| `SESSION_SECRET` | A long random string (at least 32 characters) |
| `ADMIN_EMAIL` | `tofaelbd@hotmail.com` |
| `ADMIN_INITIAL_PASSWORD` | A strong temporary password for the first admin sign-in |

To generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then **redeploy**, so the new values take effect. Never put any of these in the code.

On first sign-in as `OG-001`, the server creates the admin account from `ADMIN_INITIAL_PASSWORD` and asks for a new password. Delete that variable afterwards.

Add the other staff from the **Staff** screen.

## Server rules

The code in `api/` must:

- store passwords as PBKDF2-SHA256 hashes with a random salt for each person, and never send them to the browser
- keep sessions in signed, HttpOnly, Secure cookies
- lock sign-in for 30 seconds after 5 wrong tries
- check role and reporting line on every request
- use parameterised database queries
- accept photo uploads only from signed-in users, with type and size limits

The portal refreshes its data every 30 seconds.

## Check the live site

- [ ] Home page, logos and slideshow load
- [ ] Admin can sign in and change the password
- [ ] A staff member can sign in, change the password and edit their profile
- [ ] A team member sees only their own tasks
- [ ] A task and remark are still there after refreshing
- [ ] A photo upload works
- [ ] `/api` requests without signing in are refused
- [ ] No sideways scrolling on a phone

## Troubleshooting

| Problem | What to check |
|---|---|
| API returns 500 | The function logs in Vercel |
| `relation "staff" does not exist` | `db/schema.sql` was not run on this database |
| `DATABASE_URL` is missing | The database is connected to the project, then redeploy |
| Cannot sign in as admin | `ADMIN_INITIAL_PASSWORD` is set, then redeploy |
| Photo upload fails | The Blob store is connected to the project |

## Backup

Export the database at least monthly and keep the file private, outside GitHub. Back up Blob photos separately.

---
# Stage S6: Vercel backend (replaces the old S6)

Give this to your AI builder together with README.md.

"Do not use Supabase. Keep all existing features and design, and edit the existing files instead of rewriting them. Build the backend as Vercel Functions in /api, with shared code in /lib, using Neon Postgres (@neondatabase/serverless, DATABASE_URL) and Vercel Blob for photos. Use db/schema.sql and the Server rules in README.md. Where the Master Specification mentions Supabase, config.js, supabase-setup.sql, the docs table or password checking in the browser, follow README.md instead. Implement sign-in, forced password change, forgot password, reset, staff, profile, tasks, remarks, history, alerts and report data, enforcing all role rules on the server. Make backend.js call these endpoints and refresh every 30 seconds. Test sign-in, permissions for each role and that unsigned requests are refused, and report the results."
---
┬⌐ Obelisk Group ┬╖ The Art of Living. Pure Nutrition. Superior Quality. Healthier Generations

