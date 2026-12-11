# lipi

Kannada wishes and posters. Next.js app with a Supabase database, made to host on Vercel.

- `/` is the app (`public/lipi.html`): onboarding, Machha, 4 styles, 15 occasions, the poster maker and the literature library. Create has a Poster / Wish page switch.
- `/page.html` is the wish web page maker: one interactive page per occasion (envelope or door reveal, a centrepiece to play with, letter, 6 photos, surprise, finale).
- `/p/<id>` is a saved wish page with its photos. It gives link previews, then opens `/page.html#v-<id>`. `/api/page` saves and reads them.
- `/w/<id>` is a public wish page. WhatsApp and other apps show the poster as a link preview.
- `/api/wish` saves a wish and its poster image. `/api/react` stores shared emoji reaction counts.
- With no database settings the app still runs. Links fall back to long `/#w-…` links, and reactions stay on the phone.

## Setup (about 15 minutes, all free tiers)

1. **Supabase**: create a project at supabase.com. Open SQL Editor, paste `supabase/schema.sql` and click Run (it creates the tables and the `posters` and `photos` storage buckets; run it again if you ran an older copy).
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
- Add rate limiting on `/api/wish` and `/api/page`, for example Vercel firewall rules, and a way to take down abusive wish pages and photos (photos are public by link).
- Have a native speaker review the Kannada lines.

## lipi Studio

`/studio` (public/studio.html) is a Kannada-first design editor: 27 templates in 11 categories (wish posters, invitations, status and stories, social posts, flyers, visiting cards, certificates, menus, resumes, literature quotes, thumbnails and banners), a drag/resize/rotate canvas with text, photos, shapes, ornaments and emoji, layers, undo/redo, size presets, and PNG/JPG/PDF export. Designs are kept in the browser's localStorage; no backend is needed yet. The poster screen's "Edit in Studio" button opens the current wish in the editor.

## Design rule: no emojis or icons

lipi uses no emojis or icon glyphs anywhere in the UI or templates. Decorations are photos (`public/img/x/`, Pexels License, listed in CREDITS.md); buttons use words. Drawn ornaments and the Machha character stay as illustrations.
