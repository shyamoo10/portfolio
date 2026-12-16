# Portfolio of Shyam Raj

Personal portfolio website for **Shyam Raj | DevOps & Backend Engineer**.
It looks like a Linux terminal and has an admin panel so you can change all
content without touching code.

Built with Next.js, Supabase (database, login, file storage) and Vercel.
Everything fits on the free tiers.

---

## What is inside

- **Terminal home page (`/`)** - dark navy terminal window, prompt
  `shyam@portfolio:~$`, blinking cursor, short skippable boot animation.
  Commands: `help`, `about`, `projects`, `skills`, `experience`, `education`,
  `certs`, `resume`, `contact`, `theme`, `clear`.
  Buttons such as "About Me" and "My Projects" work for non-technical visitors.
  Tab completes commands, up/down arrows show history, mobile friendly and
  keyboard accessible.
- **Simple View (`/simple`)** - the same content as a normal scrolling page.
- **Admin panel (`/admin`)** - login with your email and password. Add, edit,
  delete and reorder intro, about, photo, projects, skills, experience,
  education, certificates, resume PDF, contacts and social links. Change the
  site title, welcome message and the six theme colors. Changes go live right
  away, no deploy needed.
- **Security** - database rules (row level security) let everyone read but only
  your email can write. Storage rules do the same for uploads. The browser only
  uses the public anon key. The `service_role` key is never used.
- **Upload limits** - images: PNG, JPG, WebP or GIF, up to 5 MB. Resume: PDF,
  up to 10 MB.
- **CI** - GitHub Actions runs lint, type check and build on every pull request.
- **Placeholder content** - every example is marked `[PLACEHOLDER]`. Replace
  it in the admin panel. The site does not invent any experience or results.

---

## Beginner setup guide

You need three free accounts: GitHub, Supabase and Vercel. Do the steps in
order. You can stop after Step 4 to test on your own computer.

### Step 1 - Install Node.js and get the code

1. Install Node.js 22 or newer from <https://nodejs.org>.
2. Download this repo to your computer (or run `git clone` with your repo URL).
3. Open a terminal in the project folder and run:

   ```bash
   npm install
   ```

### Step 2 - Create the Supabase project (database + login + storage)

1. Go to <https://supabase.com>, sign up for free and click **New project**.
2. Pick a name (for example `portfolio`), set a database password and choose
   the region closest to you. Wait about two minutes for the project to start.
3. In the left menu open **SQL Editor**, click **New query**, paste everything
   from the file `supabase/schema.sql` in this repo and click **Run**.
   This creates the tables, the security rules, the two storage buckets and
   the `[PLACEHOLDER]` starter content.
4. Create your admin login. In the left menu open **Authentication** ->
   **Users** -> **Add user** -> **Create new user**. Use your email
   (`rajshyam151@gmail.com`) and a strong password. Turn **Auto Confirm User**
   on. Only this email can edit the site.
5. Open **Project Settings** -> **API** and copy two values:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (a long text value)

   The anon key is safe in the browser. Never copy the `service_role` key into
   this project.

### Step 3 - Add your settings locally

1. Copy the file `.env.example` to a new file named `.env.local`.
2. Fill in your two values:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_ADMIN_EMAIL=rajshyam151@gmail.com
   ```

3. Start the site:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:3000> for the terminal and
   <http://localhost:3000/admin> for the admin panel.

`.env.local` is listed in `.gitignore`. Never commit it.

### Step 4 - Change your content

1. Open `/admin` and sign in with the admin email and password you created in
   Step 2.
2. Use the tabs at the top: **Intro & About**, **Photo & Resume**,
   **Projects**, **Skills**, **Experience**, **Education**, **Certificates**,
   **Contacts & Social links**, **Site Settings**.
3. Click **Save** (or **Save changes**) on each card you edit. Wait for the
   green "Saved" message.
4. Click **Preview site** to see the change on the live page. Reload the page
   if it was already open.
5. To change the order, use **↑ Up** / **↓ Down** and save. Delete removes the
   item after you confirm.
6. To upload a photo or diagram, pick a file in the upload box. The limit is
   5 MB and the type must be PNG, JPG, WebP or GIF. The resume must be a PDF
   up to 10 MB.

### Step 5 - Review the pull request and merge

The work is on the branch `terminal-portfolio`. Open the pull request on
GitHub, read the changes and click **Merge** when you are happy. `main` now
has the site code.

### Step 6 - Publish with Vercel (free)

1. Go to <https://vercel.com> and sign up with your GitHub account.
2. Click **Add New** -> **Project** and import your `portfolio` repository.
3. Before you click Deploy, open **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` - your Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - your anon public key
   - `NEXT_PUBLIC_ADMIN_EMAIL` - `rajshyam151@gmail.com` (optional, this is
     the default)
4. Click **Deploy**. After about one minute you get a public URL such as
   `https://portfolio-yourname.vercel.app`.
5. Open the URL, check the terminal and `/simple`, then open `/admin` and sign
   in. The admin panel on the live site works the same way.

Every time you merge a change to `main`, Vercel publishes it again
automatically. Content changes from `/admin` do not need a new deploy.

### Optional - Use your own domain

In Vercel open your project -> **Settings** -> **Domains** and follow the
steps to add your domain. Vercel shows the DNS record to add at your domain
provider.

---

## How to update content later

1. Go to `https://your-site.vercel.app/admin`.
2. Sign in with the admin email and password.
3. Change the text, upload a file, reorder or delete items.
4. Click **Save**, then **Preview site** to check.

To reset a forgotten password, open Supabase -> **Authentication** -> **Users**,
find your user and use the menu to reset or change the password.

## How to change the admin email

The admin email is checked in two places:

1. In `supabase/schema.sql`, function `public.is_admin()`. Run the updated
   function in the Supabase SQL Editor:

   ```sql
   create or replace function public.is_admin()
   returns boolean
   language sql
   stable
   set search_path = ''
   as $$
     select coalesce(auth.jwt() ->> 'email', '') = 'new-email@example.com';
   $$;
   ```

2. Set `NEXT_PUBLIC_ADMIN_EMAIL` to the new email in Vercel (and in
   `.env.local` for local work), then create the new user in Supabase
   Authentication -> Users.

## Theme and colors

The default colors are:

| Use | Color |
| --- | --- |
| Background | `#1a1b26` |
| Text | `#c0caf5` |
| Prompt | `#9ece6a` |
| Commands and links | `#7aa2f7` |
| Headings | `#bb9af7` |
| Highlights | `#ff9e64` |

Change them in `/admin` -> **Site Settings** -> save. The `theme` command on
the home page also switches between built-in themes (`default`, `light`,
`amber`, `matrix`) for that visitor only.

## Project structure

```text
app/
  page.tsx              terminal home page
  simple/page.tsx       normal scrolling view
  admin/page.tsx        admin panel page
  globals.css           all styles
  layout.tsx            page title and metadata
  icon.svg              favicon
components/
  TerminalApp.tsx       terminal UI and commands
  SimpleView.tsx        Simple View page
  admin/                login, settings form, list editors
lib/
  types.ts              data types and default colors
  defaults.ts           [PLACEHOLDER] starter content
  data.ts               loads content from Supabase, normalizes data
  themes.ts             theme list and CSS variables
  adminSchema.ts        admin form fields
  supabase/             config and browser client (public keys only)
supabase/
  schema.sql            tables, security rules, storage buckets, seed content
public/placeholders/    placeholder photo, diagrams and resume PDF
.github/workflows/ci.yml  lint, type check and build on every pull request
```

## Checks and CI

```bash
npm run lint        # code style checks
npm run typecheck   # TypeScript checks
npm run build       # production build
```

GitHub Actions runs the same three commands for every pull request to `main`.
The lockfile is not committed, so CI runs `npm install`.

## Security notes

- Visitors can only read. Database rules allow insert, update and delete only
  when `public.is_admin()` is true, and that function checks the email in the
  login token.
- Storage bucket rules allow uploads only for the admin email. Bucket settings
  limit file types and sizes (images 5 MB, PDF 10 MB). The admin form checks
  the same limits before upload.
- The front end uses only `NEXT_PUBLIC_*` values: the Supabase URL and the
  public anon key. No passwords or secret keys are in the code.
- The only secret you have is your admin password, which you type into the
  login form. Keep it safe.

## Troubleshooting

- **`/admin` shows "Admin setup needed"** - the Supabase URL or anon key is
  missing. Check `.env.local` and restart `npm run dev`. On Vercel, check the
  environment variables and redeploy.
- **"Wrong email or password"** - check the user exists in Supabase
  Authentication -> Users and that you confirmed the email (Auto Confirm).
- **"Not allowed" after login** - you signed in with an email that is not the
  admin email. Sign out and use `rajshyam151@gmail.com`, or follow "How to
  change the admin email".
- **A change does not show on the site** - make sure you clicked Save and saw
  the green message. Reload the site page.
- **Upload says "File is too large" or wrong type** - use PNG, JPG, WebP or
  GIF up to 5 MB for images, and PDF up to 10 MB for the resume.
- **A terminal command is not found** - type `help`. Typing a close word shows
  a suggestion, for example `project` suggests `projects`.
