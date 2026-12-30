import { ImageResponse } from 'next/og';
import { fetchNoticeBySlug } from '../../../lib/firestore';

export const runtime = 'edge';
export const alt = 'JNV Times Notice Preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const notice = await fetchNoticeBySlug(slug);

  const title = notice?.title || 'JNVST Updates & Navodaya Campus Notice';
  const category = notice?.category || 'Official Notice';
  const priority = notice?.priority || 'New';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background:
            'radial-gradient(circle at 18% 18%, rgba(0, 240, 255, 0.22), transparent 45%), radial-gradient(circle at 86% 82%, rgba(255, 176, 32, 0.16), transparent 45%), #090D16',
          color: '#F1F5F9',
          fontFamily: 'sans-serif',
          border: '2px solid rgba(0, 240, 255, 0.28)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span
              style={{
                padding: '10px 22px',
                borderRadius: '999px',
                background: 'rgba(0, 240, 255, 0.14)',
                border: '1px solid rgba(0, 240, 255, 0.45)',
                color: '#00F0FF',
                fontSize: 22,
                fontWeight: 700,
                textTransform: 'uppercase'
              }}
            >
              {category}
            </span>
            <span
              style={{
                padding: '10px 22px',
                borderRadius: '999px',
                background: 'rgba(255, 176, 32, 0.14)',
                border: '1px solid rgba(255, 176, 32, 0.4)',
                color: '#FFC24D',
                fontSize: 22,
                fontWeight: 700,
                textTransform: 'uppercase'
              }}
            >
              {priority}
            </span>
          </div>
          <span style={{ color: '#00F0FF', fontSize: 26, fontWeight: 700 }}>jnvtimes.in</span>
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: title.length > 72 ? 48 : 58,
            fontWeight: 800,
            lineHeight: 1.16,
            letterSpacing: '-0.025em',
            color: '#F8FAFC'
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(0, 240, 255, 0.25)',
            paddingTop: '24px'
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 700, color: '#CBD5E1' }}>
            JNV Times · The Pulse of Every Navodayan
          </span>
          <span style={{ fontSize: 22, color: '#94A3B8' }}>
            Independent Navodaya Hub
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
