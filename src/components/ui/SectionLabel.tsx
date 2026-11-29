import { EMERALD } from '../../styles/palette';

export function SectionLabel({ n, text }: { n: string; text: string }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 12,
      padding: '6px 14px', marginBottom: 20,
      background: 'rgba(16,185,129,0.1)', border: `1px solid ${EMERALD}44`, borderRadius: 999,
      fontFamily: 'var(--ff-mono)', fontSize: 12, color: EMERALD, letterSpacing: '0.1em',
    }}>
      <span>{n}</span>
      <span style={{ width: 1, height: 10, background: EMERALD, opacity: 0.5 }} />
      <span>{(text || '').toUpperCase()}</span>
    </div>
  );
}
