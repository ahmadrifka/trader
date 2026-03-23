import { useEffect, useMemo, useState } from 'react';

const PAGE_SIZE = 50;
const REFRESH_MS = 30_000;
const CLIENT_API_KEY = process.env.NEXT_PUBLIC_DASHBOARD_API_KEY || '';

const tokenIcons = {
  BTC: '₿',
  ETH: 'Ξ',
  SOL: '◎',
  DOGE: '🐕',
  PEPE: '🐸',
  BONK: '🦴',
  WIF: '🐕‍🦺',
  SUI: '💎',
  POPCAT: '😺',
  default: '🪙',
};

function getTokenIcon(symbol) {
  return tokenIcons[symbol] || tokenIcons.default;
}

async function fetchJSON(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers = CLIENT_API_KEY ? { 'x-dashboard-key': CLIENT_API_KEY } : undefined;
    const response = await fetch(url, { headers, signal: controller.signal });
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [market, setMarket] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [tokens, setTokens] = useState([]);

  const [trades, setTrades] = useState([]);
  const [stats, setStats] = useState({ total_trades: 0, winning_trades: 0, total_pnl: 0 });
  const [totalCount, setTotalCount] = useState(0);
  const [positions, setPositions] = useState({});
  const [performance, setPerformance] = useState([]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const winRate = useMemo(() => {
    if (!stats.total_trades) return 0;
    return (stats.winning_trades / stats.total_trades) * 100;
  }, [stats]);

  async function loadTrades() {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sort_by: 'trade_time',
      sort_dir: 'desc',
    });

    if (market !== 'ALL') params.set('market', market);
    if (type !== 'ALL') params.set('type', type);

    const data = await fetchJSON(`/api/trades?${params.toString()}`);
    setTrades(data.trades || []);
    setStats(data.stats || { total_trades: 0, winning_trades: 0, total_pnl: 0 });
    setTotalCount(data.total_count || 0);
  }

  async function loadPositions() {
    const data = await fetchJSON('/api/positions');
    setPositions(data.positions || {});
  }

  async function loadPerformance() {
    const params = new URLSearchParams();
    if (market !== 'ALL') params.set('market', market);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    const data = await fetchJSON(`/api/token-performance${suffix}`);
    setPerformance(data.performance || []);
  }

  async function loadTokens() {
    const data = await fetchJSON('/api/tokens');
    setTokens(data.tokens || []);
  }

  async function loadAllData() {
    try {
      setError('');
      await Promise.all([loadTrades(), loadPositions(), loadPerformance()]);
    } catch (err) {
      setError(err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTokens().catch(() => null);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadAllData();
    const timer = setInterval(loadAllData, REFRESH_MS);
    return () => clearInterval(timer);
  }, [page, market, type]);

  return (
    <main style={{ fontFamily: 'Arial, sans-serif', background: '#0a0e27', minHeight: '100vh', color: '#fff', padding: 30, position: 'relative', overflow: 'hidden' }}>
      {/* Background grid */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: 'linear-gradient(90deg, transparent 95%, rgba(0, 240, 255, 0.02) 95%), linear-gradient(180deg, transparent 95%, rgba(0, 240, 255, 0.02) 95%)',
        backgroundSize: '50px 50px',
        pointerEvents: 'none', zIndex: 0
      }}></div>

      <div style={{ maxWidth: 1400, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <header style={{ textAlign: 'center', marginBottom: 30 }}>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', color: '#00f0ff', fontSize: '2.5rem', textShadow: '0 0 10px rgba(0, 240, 255, 0.5)', letterSpacing: '2px' }}>⚡ Quantum Trading</h1>
          <p style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem', letterSpacing: '1px' }}>REAL-TIME ALGORITHMIC TRADING SYSTEM</p>
        </header>

        {error && <p style={{ color: '#ff3366', fontFamily: 'Orbitron, sans-serif', textAlign: 'center', marginBottom: 20 }}>Error: {error}</p>}

        {/* Stats */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 15, marginBottom: 30 }}>
          <div style={{ background: 'rgba(20, 30, 60, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem', marginBottom: '10px' }}>TOTAL TRADES</h3>
            <div className="value" style={{ fontFamily: 'Orbitron, sans-serif', color: '#00f0ff', fontSize: '2rem', fontWeight: 900 }}>{stats.total_trades || '--'}</div>
          </div>
          <div style={{ background: 'rgba(20, 30, 60, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem', marginBottom: '10px' }}>WINNING TRADES</h3>
            <div className="value" style={{ fontFamily: 'Orbitron, sans-serif', color: '#00ff88', fontSize: '2rem', fontWeight: 900 }}>{stats.winning_trades || '--'}</div>
          </div>
          <div style={{ background: 'rgba(20, 30, 60, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem', marginBottom: '10px' }}>TOTAL P&L</h3>
            <div className="value" style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900, color: Number(stats.total_pnl || 0) >= 0 ? '#00ff88' : '#ff3366', textShadow: `0 0 10px ${Number(stats.total_pnl || 0) >= 0 ? 'rgba(0, 255, 136, 0.5)' : 'rgba(255, 51, 102, 0.5)'}` }}>
              {(stats.total_pnl >= 0 ? '+' : '')}{Number(stats.total_pnl || 0).toFixed(6)}
            </div>
          </div>
          <div style={{ background: 'rgba(20, 30, 60, 0.4)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem', marginBottom: '10px' }}>BOT STATUS</h3>
            <div className="value" style={{ fontFamily: 'Orbitron, sans-serif', color: '#00ff88', fontSize: '1.5rem', fontWeight: 700, textShadow: '0 0 10px rgba(0, 255, 136, 0.3)' }}>RUNNING</div>
          </div>
        </section>

        {/* Token Performance */}
        <section style={{ marginBottom: 30 }}>
          <h2 style={{ fontFamily: 'Orbitron, sans-serif', color: '#00f0ff', marginBottom: 15, letterSpacing: '1.5px', textShadow: '0 0 5px rgba(0, 240, 255, 0.2)' }}>💎 Token Performance</h2>
          <div id="tokenPerformance" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 15 }}>
            {performance.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.5)', padding: 40, fontFamily: 'Orbitron, sans-serif' }}>No token data yet</div>
            ) : (
              performance.map((token) => {
                const icon = getTokenIcon(token.market);
                const color = Number(token.total_pnl || 0) >= 0 ? '#00ff88' : '#ff3366';
                return (
                  <div key={token.market} style={{
                    background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: 25,
                    borderLeft: `3px solid ${color}`, transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden'
                  }}>
                    <div style={{
                      position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: color,
                      transform: 'scaleY(0)', transition: 'transform 0.3s ease'
                    }}></div>
                    <h3 style={{ fontFamily: 'Orbitron, sans-serif', color: 'rgba(255, 255, 255, 0.8)', fontSize: '1.1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                      {token.market}
                    </h3>
                    <div className="value" style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.5rem', fontWeight: 900, color, marginBottom: 8 }}>
                      {token.total_pnl >= 0 ? '+' : ''}{parseFloat(token.total_pnl || 0).toFixed(6)} SOL
                    </div>
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', letterSpacing: '1px' }}>
                      {token.trade_count || 0} trades | Win: {token.winning_trades || 0}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Open Positions */}
        <section style={{ marginBottom: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <h2 style={{ fontFamily: 'Orbitron, sans-serif', color: '#00f0ff', marginBottom: 15, letterSpacing: '1.5px', textShadow: '0 0 5px rgba(0, 240, 255, 0.2)' }}>📊 Open Positions</h2>
            <button onClick={() => loadAllData()} disabled={loading} style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid #00f0ff', color: '#00f0ff', fontFamily: 'Orbitron, sans-serif', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.3s' }}>🔄 Refresh</button>
          </div>
          <div id="openPositions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 15 }}>
            {Object.keys(positions).length === 0 ? (
              <div style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.5)', padding: 40, fontFamily: 'Orbitron, sans-serif' }}>No open positions</div>
            ) : (
              Object.entries(positions).map(([market, pos]) => {
                const currentPrice = 90; // Fallback if needed
                const currentPnl = ((currentPrice - pos.entryPrice) / pos.entryPrice) * pos.margin * pos.leverage;
                const currentPnlPercent = ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100 * pos.leverage;
                const pnlColor = currentPnl >= 0 ? '#00ff88' : '#ff3366';
                const duration = Math.floor((Date.now() - new Date(pos.openTime || Date.now())) / 1000);
                const durationText = duration < 60 ? `${duration}s` : `${Math.floor(duration / 60)}m`;

                return (
                  <div key={market} style={{
                    background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(20px)', borderRadius: '16px', padding: 25,
                    border: '1px solid rgba(255, 255, 255, 0.1)', transition: 'all 0.3s ease'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                      <div className="token-name" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="token-icon" style={{ fontSize: '1.5rem' }}>{getTokenIcon(market)}</span>
                        <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.1rem' }}>{market} - {pos.side}</span>
                      </div>
                      <div className="current-pnl" style={{ color: pnlColor, fontFamily: 'Rajdhani, sans-serif', fontSize: '0.9rem' }}>
                        P&L: {currentPnl >= 0 ? '+' : ''}{currentPnl.toFixed(6)} SOL
                        <br />
                        ({currentPnlPercent >= 0 ? '+' : ''}{currentPnlPercent.toFixed(2)}%)
                      </div>
                    </div>
                    <div className="position-detail">
                      <span className="label">Entry:</span>
                      <span>${parseFloat(pos.entryPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="position-detail">
                      <span className="label">Current:</span>
                      <span>${currentPrice.toFixed(2)}</span>
                    </div>
                    <div className="position-detail">
                      <span className="label">Leverage:</span>
                      <span>{pos.leverage}x</span>
                    </div>
                    <div className="position-detail">
                      <span className="label">Duration:</span>
                      <span>{durationText}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Trade History */}
        <section style={{ marginBottom: 30 }}>
          <div style={{ display: 'flex', gap: 15, marginBottom: 15, flexWrap: 'wrap', alignItems: 'center' }}>
            <select id="tokenFilter" onChange={(e) => { setPage(1); setMarket(e.target.value); }} style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', color: '#fff', fontFamily: 'Rajdhani, sans-serif', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', outline: 'none' }}>
              <option value="ALL">All Tokens</option>
              {tokens.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select id="typeFilter" onChange={(e) => { setPage(1); setType(e.target.value); }} style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', color: '#fff', fontFamily: 'Rajdhani, sans-serif', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', outline: 'none' }}>
              <option value="ALL">All Types</option>
              <option value="FUTURES_OPEN">OPEN</option>
              <option value="FUTURES_CLOSE">CLOSE</option>
            </select>
          </div>

          {loading ? (
            <div className="loading">Loading...</div>
          ) : trades.length === 0 ? (
            <div className="loading">No trades</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Market</th>
                    <th>Side</th>
                    <th>Leverage</th>
                    <th>Entry</th>
                    <th>Exit</th>
                    <th>P&L</th>
                    <th>P&L %</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((t) => {
                    const isOpen = t.type === 'FUTURES_OPEN';
                    const pnl = parseFloat(t.pnl || 0);
                    const pnlClass = isOpen ? '' : (pnl > 0 ? 'pnl-positive' : (pnl < 0 ? 'pnl-negative' : ''));
                    const rowClass = isOpen ? '' : (pnl > 0 ? 'row-win' : (pnl < 0 ? 'row-loss' : ''));

                    return (
                      <tr key={t.id || `${t.trade_time}-${t.market}-${t.type}`} className={rowClass}>
                        <td>{new Date(t.trade_time).toLocaleString('en-ID', { timeZone: 'Asia/Jakarta', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} JKT</td>
                        <td className={isOpen ? 'type-open' : 'type-close'}>{isOpen ? '📈 OPEN' : '📉 CLOSE'}</td>
                        <td>{t.market}</td>
                        <td>{t.side}</td>
                        <td>{t.leverage}x</td>
                        <td>${parseFloat(t.entry_price || 0).toFixed(2)}</td>
                        <td>{t.exit_price ? `$${parseFloat(t.exit_price).toFixed(2)}` : '--'}</td>
                        <td className={pnlClass}>{pnl >= 0 ? '+' : ''}{pnl.toFixed(6)}</td>
                        <td className={pnlClass}>{t.pnl_percent || '--'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginTop: 30, padding: '20px', background: 'rgba(0, 240, 255, 0.05)', borderRadius: '16px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
            <button className="btn" id="prevBtn" onClick={() => { setPage((p) => Math.max(1, p - 1)); }} disabled={page <= 1}>◀ Previous</button>
            <span className="page-info">
              Page <strong id="currentPage">{page}</strong> of <strong id="totalPages">{totalPages}</strong>
              (Showing <strong id="showingFrom">{trades.length > 0 ? (page - 1) * PAGE_SIZE + 1 : 0}</strong> - <strong id="showingTo">{Math.min(page * PAGE_SIZE, totalCount)}</strong> of <strong id="totalTradesCount">{totalCount}</strong> trades)
            </span>
            <button className="btn" id="nextBtn" onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); }} disabled={page >= totalPages}>Next ▶</button>
          </div>
        </section>

        <p className="last-updated" style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.85rem', fontFamily: 'Rajdhani, sans-serif', marginTop: 30, letterSpacing: '1px' }}>Last updated: <span id="lastUpdate">--</span></p>
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: 'Rajdhani', 'Segoe UI', sans-serif;
          background: #0a0e27;
          background-image:
            radial-gradient(circle at 15% 50%, rgba(0, 240, 255, 0.08) 0%, transparent 25%),
            radial-gradient(circle at 85% 30%, rgba(191, 0, 255, 0.08) 0%, transparent 25%),
            linear-gradient(180deg, rgba(10, 14, 39, 0.95) 0%, rgba(5, 8, 20, 0.98) 100%);
          min-height: 100vh;
          color: #fff;
          padding: 30px;
          position: relative;
          overflow-x: hidden;
        }

        /* Neon colors */
        :root {
          --neon-blue: #00f0ff;
          --neon-purple: #bf00ff;
          --neon-pink: #ff006e;
          --neon-green: #00ff88;
          --neon-red: #ff3366;
        }

        .btn {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid #00f0ff;
          color: #00f0ff;
          font-family: 'Orbitron', sans-serif;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(0, 240, 255, 0.4);
        }

        .btn:disabled {
          background: rgba(255, 255, 255, 0.1);
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th, td {
          padding: 16px 12px;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        th {
          font-family: 'Orbitron', sans-serif;
          color: var(--neon-blue);
          font-weight: 700;
          font-size: 0.85rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          background: rgba(0, 240, 255, 0.05);
        }

        tr {
          transition: all 0.3s ease;
        }

        tr:hover {
          background: rgba(0, 240, 255, 0.05);
          transform: scale(1.01);
        }

        .type-open {
          color: var(--neon-blue);
          font-weight: 700;
          text-shadow: 0 0 10px var(--neon-blue);
        }

        .type-close {
          color: var(--neon-pink);
          font-weight: 700;
          text-shadow: 0 0 10px var(--neon-pink);
        }

        .pnl-positive {
          color: var(--neon-green);
          font-weight: 700;
          text-shadow: 0 0 10px var(--neon-green);
        }

        .pnl-negative {
          color: var(--neon-red);
          font-weight: 700;
          text-shadow: 0 0 10px var(--neon-red);
        }

        .row-win {
          background: rgba(0, 255, 136, 0.08);
        }

        .row-loss {
          background: rgba(255, 51, 102, 0.08);
        }

        .row-win:hover {
          background: rgba(0, 255, 136, 0.15);
        }

        .row-loss:hover {
          background: rgba(255, 51, 102, 0.15);
        }

        .loading {
          text-align: center;
          padding: 60px;
          color: rgba(255, 255, 255, 0.5);
          font-family: 'Orbitron', sans-serif;
          font-size: 1.1rem;
          letter-spacing: 2px;
        }

        .loading::after {
          content: '...';
          animation: dots 1.5s infinite;
        }

        @keyframes dots {
          0%, 20% { content: '.'; }
          40%, 100% { content: '..'; }
        }

        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          margin-top: 30px;
          padding: 20px;
          background: rgba(0, 240, 255, 0.05);
          border-radius: 16px;
          border: 1px solid rgba(0, 240, 255, 0.2);
        }

        .page-info {
          color: rgba(255, 255, 255, 0.7);
          font-family: 'Rajdhani', sans-serif;
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: 1px;
        }

        .page-info strong {
          color: var(--neon-blue);
        }

        .last-updated {
          text-align: center;
          color: rgba(255, 255, 255, 0.4);
          font-size: 0.85rem;
          font-family: 'Rajdhani', sans-serif;
          margin-top: 30px;
          letter-spacing: 1px;
        }

        .token-name {
          font-family: 'Orbitron', sans-serif;
          font-size: 1.2rem;
          color: #fff;
        }

        .position-detail {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-family: 'Rajdhani', sans-serif;
        }

        .position-detail .label {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.85rem;
        }
      `}</style>
    </main>
  );
}
