# lipi

Kannada wishes and posters. Next.js app with a Supabase database, made to host on Vercel.

- `/` is the app (`public/lipi.html`): onboarding, Machha, 4 styles, 15 occasions, the poster maker and the literature library.
- `/w/<id>` is a public wish page. WhatsApp and other apps show the poster as a link preview.
- `/api/wish` saves a wish and its poster image. `/api/react` stores shared emoji reaction counts.
- With no database settings the app still runs. Links fall back to long `/#w-…` links, and reactions stay on the phone.

## Setup (about 15 minutes, all free tiers)

1. **Supabase**: create a project at supabase.com. Open SQL Editor, paste `supabase/schema.sql` and click Run.
   Then copy the Project URL and the `service_role` key from Project Settings > API.
2. **Vercel**: at vercel.com, sign in with GitHub, then Add New > Project and import this repository.
   Under Environment Variables, add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then click Deploy.
3. Open the Vercel URL on your phone. Make a wish, tap the link button and send it on WhatsApp.

Keep the service role key only in Vercel. Never put it in the code or paste it into chat.

## Local development

```
npm install
cp .env.example .env.local   # fill in values, or leave it unset to run without a database
npm run dev
```

## Before public launch

- Check credits (see CREDITS.md): photos, verse texts against the Samagra Vachana Samputa, and a trademark search for "Machha".
- Add rate limiting on `/api/wish`, for example Vercel firewall rules, and a way to take down abusive wish pages.
- Have a native speaker review the Kannada lines.
