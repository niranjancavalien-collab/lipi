import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadPage, photoUrl } from '@/lib/pages';
import { GREET } from '@/lib/occasions';

export const revalidate = 3600;

// /p/<id>: link previews (title, first photo) for WhatsApp and others, then the browser moves to the interactive page.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await loadPage(id);
  if (!p) return { title: 'lipi' };
  const [kn, en] = GREET[p.t] || GREET.birthday;
  const title = `${kn}, ${p.n} 🎉`;
  const description = `${p.f} sent you a wish page on lipi · ${en}`;
  const images = p.ph.length ? [{ url: photoUrl(id, p.ph[0]) }] : undefined;
  return { title, description, openGraph: { title, description, images }, twitter: { card: images ? 'summary_large_image' : 'summary' } };
}

export default async function WishPageLink({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await loadPage(id);
  if (!p) notFound();
  const to = `/page.html#v-${id}`;
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#fbf35a', color: '#111', fontFamily: 'system-ui, "Noto Sans Kannada", sans-serif' }}>
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <a href={to} style={{ color: '#111', fontWeight: 700, fontSize: 20 }}>ವಿಶ್ ಪುಟ ತೆರೆಯಿರಿ · Open the wish page</a>
    </main>
  );
}
