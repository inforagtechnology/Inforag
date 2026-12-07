# Inforag Technology: black & white site

React + Vite + Tailwind CSS + Lucide React.

```bash
npm install
npm run dev
npm run build
```

- All text and lists: `src/data.js`
- Logo: `public/logo.png` (light backgrounds) and `public/logo-light.png` (dark backgrounds, same logo with the black turned white)
- Colors: `tailwind.config.js` (`ink` = black, `paper` = white, `mist` = light grey, `accent` = logo orange #DA7844, `accentDark` for small text on white)

Before launch: replace placeholder client names/logos and the 3 sample case studies, connect the form in `src/components/Contact.jsx`, and set real social links in `Footer.jsx`.

## Blog

The public blog is available at `/blog`; `/admin` is the sign-in-only publishing panel. Blog entries and cover images are stored in Supabase.

1. Create a Supabase project and run `supabase/blog-schema.sql` in its SQL editor.
2. In **Project Settings → API**, copy the project URL and anon/public key into a local `.env` file:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Create an account in Supabase Authentication for each administrator, then add each account's user UUID to the allowlist:

   ```sql
   insert into public.blog_admins (user_id) values ('your-auth-user-uuid');
   ```

   Only allowlisted accounts can create or manage posts. Sign in at `/admin`.

Only published posts and public cover images are visible to visitors. The admin allowlist is managed from the Supabase SQL editor; do not expose service-role credentials in the client.

## Careers

The application form is available at `/careers`. Resume files are sent as email attachments to `info@inforag.com` through the `career-application` Supabase Edge Function; resumes are not stored in the blog database or public storage.

1. Verify a sender address/domain in Resend.
2. Link this project with the Supabase CLI, then configure the function secrets (use your actual sender and site origins):

   ```bash
   supabase secrets set RESEND_API_KEY=re_your_key CAREERS_FROM_EMAIL="Inforag Careers <careers@your-verified-domain.com>" CAREERS_ALLOWED_ORIGINS="http://localhost:5173,https://your-site-domain.com"
   ```

3. Deploy the function:

   ```bash
   supabase functions deploy career-application
   ```

Include each exact deployed website origin in `CAREERS_ALLOWED_ORIGINS` (no trailing slash). Keep `RESEND_API_KEY` in Supabase secrets; never add it to the frontend `.env` file.
