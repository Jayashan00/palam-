import { ImageResponse } from 'next/og';
import { site } from '@/lib/config';

export const alt = 'Paalam: jobs across Sri Lanka in Sinhala, Tamil and English';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The share card: the brand on indigo with a row of arches along the bottom. */
export default function OpenGraphImage() {
  const arches = [300, 360, 420, 360, 300, 360, 420];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #1f1470, #5b3df5)',
          color: '#eaf6f4',
          padding: '64px 72px 0',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: '#ff9a2e',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 46,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  border: '11px solid #2b1600',
                  borderBottom: '0px solid #2b1600',
                  marginBottom: 13,
                  display: 'flex',
                }}
              />
            </div>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -2 }}>{site.name}</div>
          </div>
          <div style={{ marginTop: 44, fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, maxWidth: 900 }}>
            Find work that fits. Anywhere on the island.
          </div>
          <div style={{ marginTop: 22, fontSize: 32, color: '#cfc8ff' }}>Jobs across Sri Lanka in Sinhala, Tamil and English</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 150 }}>
          {arches.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: h / 3,
                borderTopLeftRadius: 999,
                borderTopRightRadius: 999,
                background: i % 3 === 1 ? '#ff9a2e' : '#7c63ff',
                display: 'flex',
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
