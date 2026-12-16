# Personal portfolio - Shyam Raj

My personal portfolio. It looks like a Linux terminal and has a simple page view.
All content is stored in Supabase and can be changed from a private admin area
at `/admin` without a code change. Made with Next.js, Supabase and Vercel.

- **Terminal home (`/`)**: `shyam@portfolio:~$` prompt, clickable commands,
  Tab to complete, Up/Down for history, `theme` to change colors.
- **Simple View (`/simple`)**: the same content as a normal page.
- **Admin (`/admin`)**: login, content editors, image/PDF uploads, preview and
  save. `/admin` is not linked in public pages and blocks search engines.

## 1. Supabase setup (do this in order)

Create a free project at <https://supabase.com>.

### 1.1 Run the database file

Open **SQL Editor -> New query**, paste the whole file `supabase/schema.sql`,
and click **Run**. It is safe to run again.

It creates the tables, row level security (RLS), the private `admins` table,
storage buckets and the admin-only storage rules. The public site can only
read content. Only people in the `admins` table can write.

### 1.2 Create the admin login

Open **Authentication -> Users -> Add user -> Create new user**.

- Use a **private email** that you do not show on the public site.
- Use a strong password with **12 or more characters**.
- Turn **Auto Confirm User** on.

Then copy the new user's **UUID** and add it to the `admins` table in the SQL
Editor:

```sql
insert into public.admins (user_id)
values ('paste-the-user-uuid-here')
on conflict (user_id) do nothing;
```

Check it with `select * from public.admins;`.

**Do not lock yourself out:** keep the user in Authentication until this
insert succeeds. To remove access later, delete the row from `public.admins`.

### 1.3 Turn off public sign-up

In Supabase open **Authentication -> Sign In / Providers -> Email** (the
labels can move a little between dashboard versions) and turn **Allow new
users to sign up** OFF. Save.

Only the admin user you create by hand should exist.

### 1.4 Password and login limits

In **Authentication -> Settings**:

- Set **Minimum password length** to 12.
- Turn on leaked password protection if it is available.
- In **Rate Limits**, keep sign-in limits low (for example 10 sign-in
  requests per hour).

The login page also locks after 5 wrong tries for 60 seconds. It always shows
"Wrong email or password", never "user not found".

### 1.5 Two-factor login (recommended)

1. Open `/admin` and sign in.
2. In the **Two-factor login** card click **Set up two-factor login**.
3. Scan the QR code with an authenticator app (Google Authenticator, Authy,
   1Password, etc.).
4. Type the 6-digit code and save.

The next sign-in asks for your password and then the 6-digit code.
Keep a backup of the recovery codes/secret in a safe place.

### 1.6 URL settings

Open **Authentication -> URL Configuration**:

- **Site URL**: `https://portfolio-kohl-two-57.vercel.app`
- **Redirect URLs**: keep only `https://portfolio-kohl-two-57.vercel.app/**`
  (and `http://localhost:3000/**` only while you work locally).

## 2. Environment variables

Copy `.env.example` to `.env.local` for local work. In Vercel open
**Project -> Settings -> Environment Variables** and set:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from Supabase -> Project Settings -> API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key from the same page |
| `NEXT_PUBLIC_SITE_URL` | Optional. `https://portfolio-kohl-two-57.vercel.app` |

Remove `NEXT_PUBLIC_ADMIN_EMAIL` if it exists. It is not used any more.

- Never add the `service_role` key or any secret key. The site does not need
  it. The public site uses only the publishable/anon key and RLS rules.
- If the variables are missing, the public site still loads with neutral
  "Coming soon" sections. Only `/admin` shows a setup message.

## 3. Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, <http://localhost:3000/simple> and
<http://localhost:3000/admin>.

Check before you push:

```bash
npm run lint
npm run typecheck
npm run build
```

## 4. How the admin area works

1. Open `/admin` and sign in.
2. Edit a card and click **Save**. Click **Preview** to see the change.
3. To upload a photo or resume: choose a file. The browser checks the real file
   bytes, not only the file name.
   - Images: PNG, JPG, WebP or GIF, up to 5 MB.
   - Resume: PDF, up to 10 MB.
   - SVG and HTML files are refused.
   - File names are random. Files are stored in Supabase Storage.
4. Links must be full `http://` or `https://` links. `javascript:` links are
   blocked in the admin form, in the database rules and on the page.

Admin hints show only inside `/admin`. Public pages show neutral loading
skeletons, initials when a photo is missing, and "Coming soon" for empty
sections.

Projects with `(Planned)` in the title do not show results or live links.

## 5. Security notes

- **Server guard**: `proxy.ts` checks every `/admin` request on the server. No
  session -> redirect to `/admin/login`. Session but not in `admins` ->
  "Not allowed" and sign out. The admin page checks again on the server.
- **RLS**: all tables have RLS on. Public visitors can only read the content
  tables. Only `public.is_admin()` (a row in `admins` for `auth.uid()`) can
  insert, update or delete. The `admins` table is private; a signed-in user can
  read only their own row.
- **Storage**: buckets are public for direct file URLs, but there is no public
  list rule. Only admins can upload, replace, delete or list files.
- **Uploads**: bucket rules limit MIME types and size. The admin form also
  checks file signatures (magic bytes). Names are random UUIDs.
- **Text limits and links**: the database checks field lengths and link
  schemes. The admin form checks them too.
- **Headers**: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy,
  Permissions-Policy and HSTS are set in `next.config.ts`. `X-Powered-By` is
  off. Production source maps are off.
- **Public data**: the server asks Supabase only for the columns the site uses.
  Database errors stay in the server log and are never sent to visitors.
- **Sessions**: the admin session lives in secure cookies. The panel signs out
  after 30 minutes without activity. The Sign out button works.

### Test the public key yourself

Take the URL and anon key from Vercel/Supabase (do not use the service_role
key). These calls must fail:

```bash
curl -sS -X POST "$SUPABASE_URL/rest/v1/projects" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" -d '{"title":"test"}'
# expected: permission denied / new row violates row level security policy

curl -sS "$SUPABASE_URL/rest/v1/admins?select=*" \
  -H "apikey: $ANON_KEY"
# expected: [] or permission denied

curl -sS -X POST "$SUPABASE_URL/storage/v1/object/list/portfolio-images" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" -d '{"prefix":"","limit":5}'
# expected: permission denied or []
```

The same calls must still allow reads on `site_settings`, `projects`, `skills`,
`experience`, `education`, `certificates` and `contacts`.

## 6. About the old admin email in Git history

Earlier commits in this public repository contained the old admin email in
`README.md`, `.env.example`, `supabase/schema.sql`, `lib/` and the old setup
guide. Those commits are still visible in the repository history.

- Removing the email from the current files does **not** remove it from old
  commits.
- Because this repository is public, treat that old email as public.
- **Recommendation:** use a different, private email for the admin login (see
  step 1.2) and keep the public contact email only in the admin panel content
  if you want to show it.
- Optional clean-up: rewriting history (for example with `git filter-repo`)
  and force-pushing removes it from the current history, but old clones, forks,
  PRs and caches can keep copies. Do this only if you accept that risk.

## 7. CI and checks

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`:

- `npm audit --audit-level=high`
- lint, type check, build
- gitleaks secret scan

`.github/dependabot.yml` checks npm packages and GitHub Actions every week.

## 8. Files

```text
app/page.tsx              terminal page (server fetch + skeleton fallback)
app/simple/page.tsx       simple page
app/admin/login/page.tsx  admin login
app/admin/page.tsx        server check, then loads admin bundle
proxy.ts                  server guard for /admin
components/               terminal, simple view, images, admin editors
lib/data.ts               server data fetch with column lists and cleaning
lib/content.ts            text and link safety helpers
lib/supabase/             public config, cookie clients
supabase/schema.sql       tables, RLS, grants, storage, admins table
public/                   favicon and other static files
```

## 9. Common problems

| Problem | Fix |
| --- | --- |
| `/admin` shows "Admin setup needed" | Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel and redeploy |
| "Not allowed" after sign-in | The user UUID is not in `public.admins`. Add it, then sign in again |
| "Wrong email or password" | Check the user exists in Supabase Auth and the password has 12+ characters |
| Login says too many attempts | Wait 60 seconds. Check Supabase rate limits too |
| "permission denied for table" | Run `supabase/schema.sql` again to apply grants and policies |
| Photo not shown | Use an `https://` URL or upload a PNG/JPG/WebP/GIF in `/admin` |
| A section is empty | Add content in `/admin`. Empty sections show "Coming soon" |
