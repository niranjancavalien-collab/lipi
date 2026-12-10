import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db, isId, posterUrl, type Wish } from '@/lib/supabase';
import { GREET } from '@/lib/occasions';

export const revalidate = 3600;

async function load(id: string): Promise<Wish | null> {
  const sb = db();
  if (!sb || !isId(id)) return null;
  const { data } = await sb.from('wishes').select('data').eq('id', id).maybeSingle();
  return (data?.data as Wish) || null;
}

const hex = (w: Wish) => Buffer.from(JSON.stringify(w), 'utf8').toString('hex');

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const w = await load(id);
  if (!w) return { title: 'lipi' };
  const [kn, en] = GREET[w.o] || GREET.birthday;
  const title = `${kn}${w.to ? ', ' + w.to : ''} 🎉`;
  const description = w.fr ? `${w.fr} sent you a wish on lipi · ${en}` : `${en} · lipi`;
  return { title, description, openGraph: { title, description, images: [{ url: posterUrl(id), width: 1080, height: 1350 }] }, twitter: { card: 'summary_large_image' } };
}

export default async function WishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = await load(id);
  if (!w) notFound();
  const [kn] = GREET[w.o] || GREET.birthday;
  const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', minHeight: 48, padding: '0 20px', border: '1.5px solid #111', fontWeight: 600, textDecoration: 'none', color: '#111', background: '#fff' };
  return (
    <main style={{ minHeight: '100vh', background: '#fbf35a', color: '#111', fontFamily: 'system-ui, "Noto Sans Kannada", sans-serif', padding: '24px 16px 48px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontWeight: 800, fontSize: 22, margin: '0 0 16px' }}>ಲಿಪಿ · lipi</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={posterUrl(id)} alt={kn} style={{ width: '100%', border: '1.5px solid #111', boxShadow: '6px 7px 0 rgba(0,0,0,.18)', transform: 'rotate(-.8deg)' }} />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
          <a href={`/#w-${hex(w)}`} style={btn}>ಪೂರ್ತಿ ನುಡಿ ಓದಿ</a>
          <a href="/#create" style={{ ...btn, background: '#111', color: '#fbf35a' }}>ನೀವೂ ಶುಭಾಶಯ ರಚಿಸಿ</a>
        </div>
      </div>
    </main>
  );
}
