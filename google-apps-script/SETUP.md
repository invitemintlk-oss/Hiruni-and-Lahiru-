## Google Sheets setup (RSVP + Wishes)

Spreadsheet: https://docs.google.com/spreadsheets/d/1pxw5sAPMy2fkcyWKofcXNabvQ0IK1L5_QXMt70qaZzg/edit

1. Open the sheet → **Extensions → Apps Script**.
2. Replace everything in `Code.gs` with the contents of `code.ts` (project root) — same as `google-apps-script/code.gs`.
3. Select the `setup` function and click **▶ Run** once. Approve the permissions.
   This creates the **RSVP** and **Wishes** tabs with formatted headers.
   (They are also auto-created on the first submission.)
4. **Deploy → New deployment** → type **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the Web App URL (ends in `/exec`).
6. Add it to the website:
   - Local: create `.env` in the project root with
     `VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec`
   - Vercel: Project → Settings → Environment Variables → same name/value, then redeploy.

Sheet columns:
- **RSVP**: Timestamp | Full Name | Attendance | Guests | Dietary Notes | Invited As
- **Wishes**: Timestamp | Name | Message

Notes:
- After editing the script, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
- Test: open `<WEB_APP_URL>?action=wishes` in a browser — it should return JSON.
