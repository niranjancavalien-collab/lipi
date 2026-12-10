import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db, cleanWish } from '@/lib/supabase';

const ALPHA = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newId = () => Array.from(randomBytes(8), (b) => ALPHA[b % ALPHA.length]).join('');
const MAX_IMG = 900_000; // bytes of base64 text

export async function POST(req: Request) {
  const sb = db();
  if (!sb) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }
  const wish = cleanWish(body.wish);
  if (!wish) return NextResponse.json({ error: 'bad_wish' }, { status: 400 });
  const img = typeof body.img === 'string' ? body.img : '';
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(img);
  if (!m || m[1].length > MAX_IMG) return NextResponse.json({ error: 'bad_image' }, { status: 400 });

  const id = newId();
  const up = await sb.storage.from('posters').upload(`${id}.jpg`, Buffer.from(m[1], 'base64'), { contentType: 'image/jpeg', upsert: false });
  if (up.error) return NextResponse.json({ error: 'upload_failed' }, { status: 500 });
  const ins = await sb.from('wishes').insert({ id, data: wish });
  if (ins.error) return NextResponse.json({ error: 'save_failed' }, { status: 500 });
  return NextResponse.json({ id });
}
