import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db, isId } from '@/lib/supabase';
import { cleanPage, cleanPhotos, loadPage, photoUrl, type WishPage } from '@/lib/pages';

const ALPHA = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newId = () => Array.from(randomBytes(8), (b) => ALPHA[b % ALPHA.length]).join('');

// POST { page: {t,n,f,o,L?,d?}, photos?: (jpeg data URL | null)[6] } -> { id }
export async function POST(req: Request) {
  const sb = db();
  if (!sb) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }
  const page = cleanPage(body.page);
  if (!page) return NextResponse.json({ error: 'bad_page' }, { status: 400 });
  const photos = cleanPhotos(body.photos);
  if (!photos) return NextResponse.json({ error: 'bad_photos' }, { status: 400 });

  const id = newId();
  for (const [i, buf] of photos) {
    const up = await sb.storage.from('photos').upload(`${id}/${i}.jpg`, buf, { contentType: 'image/jpeg', upsert: false });
    if (up.error) return NextResponse.json({ error: 'upload_failed' }, { status: 500 });
  }
  const data: WishPage = { ...page, ph: [...photos.keys()].sort() };
  const ins = await sb.from('wish_pages').insert({ id, data });
  if (ins.error) return NextResponse.json({ error: 'save_failed' }, { status: 500 });
  return NextResponse.json({ id });
}

// GET ?id= -> { page, photos: url | '' per slot }
export async function GET(req: Request) {
  const sb = db();
  if (!sb) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!isId(id)) return NextResponse.json({ error: 'bad_id' }, { status: 400 });
  const page = await loadPage(id);
  if (!page) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const { ph, ...rest } = page;
  const photos = Array.from({ length: 6 }, (_, i) => (ph.includes(i) ? photoUrl(id, i) : ''));
  return NextResponse.json({ page: rest, photos }, { headers: { 'Cache-Control': 's-maxage=3600' } });
}
