import { getHealth } from '../lib/health.mjs';

export const dynamic = 'force-dynamic';

export default function Home() {
  const health = getHealth();

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
      }}
    >
      <section
        style={{
          background: '#1e293b',
          borderRadius: 16,
          padding: '32px 40px',
          maxWidth: 420,
          width: '100%',
          boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
        }}
      >
        <h1 style={{ marginTop: 0 }}>
          <span style={{ color: '#22c55e' }}>●</span> App chal raha hai. Aur git push hone pr Auto Build bhi ho rha hai.
        </h1>
        <p style={{ color: '#94a3b8' }}>
          Ye page Jenkins pipeline se Docker container mein deploy hua hai.
        </p>
        <dl style={{ lineHeight: 1.9 }}>
          <dt style={{ color: '#94a3b8' }}>Status</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{health.status}</dd>
          <dt style={{ color: '#94a3b8' }}>Build version</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{health.version}</dd>
          <dt style={{ color: '#94a3b8' }}>Server time</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{health.timestamp}</dd>
        </dl>
        <p style={{ fontSize: 14, color: '#94a3b8' }}>
          API check: <a href="/api/health" style={{ color: '#38bdf8' }}>/api/health</a>
        </p>
      </section>
    </main>
  );
}
