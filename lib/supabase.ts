import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;

/** Server-only client. Returns null until Supabase env vars are set, so the app still runs. */
export function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export const posterUrl = (id: string) =>
  `${process.env.SUPABASE_URL}/storage/v1/object/public/posters/${id}.jpg`;

export type Wish = { o: string; t: string; v: string; to: string; fr: string; m: string };

export const REACTIONS = ['❤️', '👏', '🙏', '😍'];

const ID = /^[A-Za-z0-9]{6,16}$/;
export const isId = (s: string) => ID.test(s);

export function cleanWish(x: unknown): Wish | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Record<string, unknown>;
  const str = (k: string, max: number, need = false) => {
    const v = r[k];
    if (v === undefined || v === null || v === '') return need ? null : '';
    if (typeof v !== 'string' || v.length > max) return null;
    return v.trim();
  };
  const w = { o: str('o', 20, true), t: str('t', 20, true), v: str('v', 20, true), to: str('to', 40), fr: str('fr', 40), m: str('m', 110) };
  if (Object.values(w).some((v) => v === null)) return null;
  if (![w.o, w.t, w.v].every((s) => /^[a-z0-9-]+$/.test(s as string))) return null;
  return w as Wish;
}
