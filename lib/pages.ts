import { GREET } from '@/lib/occasions';
import { db, isId } from '@/lib/supabase';

/** One saved wish web page. ph lists which of the 6 photo slots have a photo. */
export type WishPage = { t: string; n: string; f: string; o: string; L?: string[]; d?: string; ph: number[] };

export const TONES = ['poetry', 'filmy', 'meme', 'slang'];
export const MAX_PHOTO = 600_000; // bytes of base64 text per photo (the page shrinks photos to 1000px first)

export const photoUrl = (id: string, i: number) =>
  `${process.env.SUPABASE_URL}/storage/v1/object/public/photos/${id}/${i}.jpg`;

/** Checks the page settings sent by public/page.html. Returns null if anything is off. */
export function cleanPage(x: unknown): Omit<WishPage, 'ph'> | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);
  const t = typeof r.t === 'string' && r.t in GREET ? r.t : null;
  const n = str(r.n, 40), f = str(r.f, 40);
  const o = typeof r.o === 'string' && TONES.includes(r.o) ? r.o : 'poetry';
  if (!t || !n || !f) return null;
  const out: Omit<WishPage, 'ph'> = { t, n, f, o };
  if (r.L !== undefined) {
    if (!Array.isArray(r.L) || r.L.length > 10) return null;
    const L = r.L.map((p) => str(p, 800));
    if (L.some((p) => p === null)) return null;
    if (L.join('').length > 4000) return null;
    out.L = L as string[];
  }
  if (r.d !== undefined && r.d !== '') {
    if (typeof r.d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.d)) return null;
    out.d = r.d;
  }
  return out;
}

/** Turns the photos array into JPEG buffers by slot. Returns null if any entry is not a small JPEG data URL. */
export function cleanPhotos(x: unknown): Map<number, Buffer> | null {
  const out = new Map<number, Buffer>();
  if (x === undefined || x === null) return out;
  if (!Array.isArray(x) || x.length > 6) return null;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    if (v === null || v === '') continue;
    const m = typeof v === 'string' ? /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(v) : null;
    if (!m || m[1].length > MAX_PHOTO) return null;
    out.set(i, Buffer.from(m[1], 'base64'));
  }
  return out;
}

export async function loadPage(id: string): Promise<WishPage | null> {
  const sb = db();
  if (!sb || !isId(id)) return null;
  const { data } = await sb.from('wish_pages').select('data').eq('id', id).maybeSingle();
  return (data?.data as WishPage) || null;
}
