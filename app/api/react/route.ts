import { NextResponse } from 'next/server';
import { db, REACTIONS } from '@/lib/supabase';

const VID = /^[a-z0-9-]{1,20}$/;

// GET /api/react?ids=a,b,c  -> { counts: { a: { "❤️": 3 } } }
export async function GET(req: Request) {
  const sb = db();
  if (!sb) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter((s) => VID.test(s)).slice(0, 60);
  if (!ids.length) return NextResponse.json({ counts: {} });
  const { data, error } = await sb.from('reactions').select('verse_id,emoji,count').in('verse_id', ids);
  if (error) return NextResponse.json({ error: 'read_failed' }, { status: 500 });
  const counts: Record<string, Record<string, number>> = {};
  for (const r of data || []) (counts[r.verse_id] ||= {})[r.emoji] = r.count;
  return NextResponse.json({ counts }, { headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate=120' } });
}

// POST { v, add?: emoji, remove?: emoji }
export async function POST(req: Request) {
  const sb = db();
  if (!sb) return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }
  const v = String(b.v || '');
  if (!VID.test(v)) return NextResponse.json({ error: 'bad_id' }, { status: 400 });
  for (const [k, d] of [['remove', -1], ['add', 1]] as const) {
    const e = b[k];
    if (typeof e === 'string' && REACTIONS.includes(e)) {
      const { error } = await sb.rpc('bump_reaction', { v, e, d });
      if (error) return NextResponse.json({ error: 'write_failed' }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
