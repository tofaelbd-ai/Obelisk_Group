# Obelisk Portal
Upload all files and folders to GitHub.

## Updating the website safely
All staff, tasks, remarks, alerts, attendance and lead data live in the Upstash (Redis) database connected to Vercel, not in these files. Uploading a new version never touches it. Do not change or reconnect the Upstash/KV environment variables in Vercel.
Before every upload, sign in as Admin, open Staff, and press "Download full backup" (Data safety card). The system also keeps automatic snapshots for 60 days.
