# Obelisk Portal
1. Upload everything here to GitHub (delete old config.js).
2. Vercel > project > Storage: add Upstash Redis and connect it.
3. Vercel > Settings > Environment Variables: add ADMIN_PASSWORD.
4. Redeploy.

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

## Setup (about 15 minutes)
3. **Admin login:** Authentication > Users > Add user. Email = the `ADMIN_EMAIL` in `config.js`; choose a strong password.
   This password is the Admin password for Staff ID `OG-001` / User Name `Admin`.
4. **Config:** Project Settings > API. Copy the Project URL and the `anon` public key into `config.js`.
5. **GitHub:** upload all files in this folder (not `seed-private.sql`).
6. **Vercel:** Add New > Project > import the repo. Framework: Other. Deploy.

## How it behaves
- Staff sign in with Staff ID or User Name plus their existing password (passwords were carried over; new staff start with the default password and must change it).
- Tasks start fresh at T-001.
- Admin sign-in: User Name "Admin" (or OG-001) with this password. Change it before uploading.
window.OBELISK_CONFIG = { ADMIN_PASSWORD: "Obelisk#Admin26" };

## Security notes
- Staff passwords are checked in the browser against salted hashes stored in the database, as before. This suits an internal team tool, not highly sensitive data.

## Database Update
- all data added by any staff must save and update in web instantly
