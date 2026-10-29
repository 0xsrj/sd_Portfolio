import { ImageResponse } from 'next/og';

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = 'Suraj Dhal — Digital Marketer & AI Systems Builder';

const DEFAULT_TITLE = 'Suraj Dhal';
const DEFAULT_SUBTITLE = 'Digital Marketer & AI Systems Builder';

export function renderOgCard(title = DEFAULT_TITLE, subtitle = DEFAULT_SUBTITLE) {
  const long = title.length > 28;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#0A0A0A',
          color: '#FAFAFA',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, color: '#8A8A8A' }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: '#FF782A' }} />
          surajdhal.com
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: long ? 72 : 112, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.05 }}>
            {title}
          </div>
          <div style={{ fontSize: 40, color: '#B5B5B5', letterSpacing: '-0.02em' }}>{subtitle}</div>
        </div>
        <div style={{ display: 'flex', width: 120, height: 6, background: '#FF782A' }} />
      </div>
    ),
    ogSize,
  );
}
