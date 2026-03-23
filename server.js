// 🚀 Dashboard Server with Daily Grouping

const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = 3002;

// PostgreSQL connection
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'trading',
  password: 'postgres'
});

// Dashboard HTML (simplified for reliability)
const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>💎 Tim's Trading Dashboard</title>
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
            --neon-blue: #00f0ff;
            --neon-purple: #bf00ff;
            --neon-green: #00ff88;
            --neon-red: #ff3366;
            --bg-dark: #0a0e27;
            --bg-card: rgba(20, 30, 60, 0.4);
            --glass: rgba(255, 255, 255, 0.03);
        }

        body {
            font-family: 'Rajdhani', 'Segoe UI', sans-serif;
            background: var(--bg-dark);
            background-image:
                radial-gradient(circle at 15% 50%, rgba(0, 240, 255, 0.08) 0%, transparent 25%),
                radial-gradient(circle at 85% 30%, rgba(191, 0, 255, 0.08) 0%, transparent 25%),
                linear-gradient(180deg, rgba(10, 14, 39, 0.95) 0%, rgba(5, 8, 20, 0.98) 100%);
            min-height: 100vh;
            color: #fff;
            padding: 20px;
            position: relative;
            overflow-x: hidden;
        }

        body::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background:
                linear-gradient(90deg, transparent 95%, rgba(0, 240, 255, 0.02) 95%),
                linear-gradient(transparent 95%, rgba(0, 240, 255, 0.02) 95%);
            background-size: 50px 50px;
            pointer-events: none;
            z-index: 1;
        }

        .container { max-width: 1400px; margin: 0 auto; position: relative; z-index: 2; }

        header {
            text-align: center;
            padding: 40px 0;
            border-bottom: 2px solid rgba(0, 240, 255, 0.3);
            margin-bottom: 40px;
            background: rgba(0, 240, 255, 0.05);
            border-radius: 24px;
        }

        h1 {
            font-family: 'Orbitron', sans-serif;
            font-size: 2.8rem;
            font-weight: 900;
            margin-bottom: 10px;
            background: linear-gradient(135deg, var(--neon-blue), var(--neon-purple));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-transform: uppercase;
            letter-spacing: 4px;
        }

        .subtitle {
            font-family: 'Orbitron', sans-serif;
            color: var(--neon-blue);
            font-size: 0.9rem;
            letter-spacing: 2px;
            opacity: 0.8;
        }

        .section { margin-bottom: 40px; }

        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }

        .section-title {
            font-family: 'Orbitron', sans-serif;
            font-size: 1.6rem;
            font-weight: 700;
            color: var(--neon-blue);
            text-transform: uppercase;
            letter-spacing: 2px;
        }

        /* Daily Summary Section */
        .daily-summary {
            background: linear-gradient(135deg, rgba(0, 240, 255, 0.1), rgba(191, 0, 255, 0.1));
            backdrop-filter: blur(25px);
            border-radius: 20px;
            padding: 30px;
            border: 1px solid rgba(0, 240, 255, 0.2);
            margin-bottom: 40px;
            border-top: 3px solid var(--neon-blue);
            box-shadow: 0 20px 60px rgba(0, 240, 255, 0.15);
        }

        .daily-summary-header {
            text-align: center;
            margin-bottom: 25px;
        }

        .overall-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 25px;
        }

        .stat-item {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 12px;
            padding: 20px;
            text-align: center;
        }

        .stat-item .value {
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 5px;
        }

        .stat-item .label {
            font-size: 0.85rem;
            color: rgba(255, 255, 255, 0.6);
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .stat-item.green .value { color: var(--neon-green); }
        .stat-item.red .value { color: var(--neon-red); }

        /* Daily Table */
        .daily-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
            margin-bottom: 20px;
            border-radius: 12px;
            overflow: hidden;
        }

        .daily-table th, .daily-table td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .daily-table th {
            font-family: 'Orbitron', sans-serif;
            color: var(--neon-blue);
            font-weight: 700;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 1px;
            background: rgba(0, 240, 255, 0.05);
        }

        .daily-table tr {
            transition: all 0.3s ease;
            cursor: pointer;
        }

        .daily-table tr:hover {
            background: rgba(0, 240, 255, 0.05);
            transform: scale(1.01);
        }

        .daily-table tr.expanded {
            background: rgba(0, 240, 255, 0.08);
            box-shadow: 0 0 20px rgba(0, 240, 255, 0.1);
        }

        .daily-table tr.expanded td {
            border-bottom: 2px solid var(--neon-blue);
        }

        .daily-table .expand-icon {
            transition: transform 0.3s ease;
            display: inline-block;
            margin-left: 10px;
            font-size: 1.2rem;
        }

        .daily-table tr.expanded .expand-icon {
            transform: rotate(90deg);
        }

        .positive { color: var(--neon-green); font-weight: 700; }
        .negative { color: var(--neon-red); font-weight: 700; }
        .neutral { color: #888; }

        /* Day Trades Detail */
        .day-trades-detail {
            display: none;
            margin-top: 20px;
            padding: 25px;
            background: rgba(255, 255, 255, 0.02);
            border-radius: 12px;
            border-left: 3px solid var(--neon-blue);
        }

        .day-trades-detail.show {
            display: block;
            animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .trade-list {
            margin-top: 15px;
            max-height: 400px;
            overflow-y: auto;
        }

        .trade-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 15px;
            background: rgba(255, 255, 255, 0.03);
            border-radius: 8px;
            margin-bottom: 8px;
            border: 1px solid rgba(255, 255, 255, 0.05);
            transition: all 0.3s ease;
        }

        .trade-item:hover {
            background: rgba(0, 240, 255, 0.05);
            border-color: rgba(0, 240, 255, 0.2);
        }

        .trade-item .market {
            font-weight: 600;
            color: var(--neon-blue);
        }

        .trade-item .pnl {
            font-weight: 700;
            font-size: 1rem;
        }

        /* Stats Grid */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }

        .stat-card {
            background: var(--bg-card);
            backdrop-filter: blur(25px);
            border-radius: 12px;
            padding: 20px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }

        .stat-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
            background: linear-gradient(90deg, var(--neon-blue), var(--neon-purple));
            transform: scaleX(0);
            transition: transform 0.3s ease;
        }

        .stat-card:hover::before {
            transform: scaleX(1);
        }

        .stat-card:hover {
            transform: translateY(-5px);
            border-color: rgba(0, 240, 255, 0.3);
            box-shadow: 0 15px 40px rgba(0, 240, 255, 0.2);
        }

        .stat-card h3 {
            color: rgba(255, 255, 255, 0.5);
            font-family: 'Orbitron', sans-serif;
            font-size: 0.75rem;
            margin-bottom: 12px;
            letter-spacing: 1.5px;
            text-transform: uppercase;
        }

        .stat-card .value {
            font-size: 1.5rem;
            font-weight: 700;
        }

        /* Table Container */
        .table-container {
            background: var(--bg-card);
            backdrop-filter: blur(25px);
            border-radius: 12px;
            padding: 20px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
        }

        th, td {
            padding: 12px 10px;
            text-align: left;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        th {
            font-family: 'Orbitron', sans-serif;
            color: var(--neon-blue);
            font-weight: 700;
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 1px;
            white-space: nowrap;
        }

        tr:hover {
            background: rgba(0, 240, 255, 0.03);
            transform: scale(1.005);
        }

        .type-open { color: var(--neon-blue); font-weight: 700; }
        .type-close { color: var(--neon-purple); font-weight: 700; }
        .pnl-positive { color: var(--neon-green); font-weight: 700; }
        .pnl-negative { color: var(--neon-red); font-weight: 700; }

        .loading {
            text-align: center;
            padding: 40px;
            color: rgba(255, 255, 255, 0.5);
            font-family: 'Orbitron', sans-serif;
            font-size: 1rem;
            letter-spacing: 2px;
        }

        .loading::after {
            content: '...';
            animation: dots 1.5s infinite;
        }

        @keyframes dots {
            0%, 20% { content: '.'; }
            40% { content: '..'; }
            60%, 100% { content: '...'; }
        }

        .btn {
            background: linear-gradient(135deg, var(--neon-blue), var(--neon-purple));
            color: #fff;
            border: none;
            padding: 14px 30px;
            border-radius: 12px;
            cursor: pointer;
            font-family: 'Orbitron', sans-serif;
            font-weight: 700;
            font-size: 0.9rem;
            letter-spacing: 1px;
            text-transform: uppercase;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }

        .btn::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            transition: width 0.6s, height 0.6s;
        }

        .btn:hover::before {
            width: 300px;
            height: 300px;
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

        .pagination {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
            margin-top: 20px;
            padding: 15px;
            background: rgba(0, 240, 255, 0.05);
            border-radius: 12px;
        }

        .page-info {
            color: #888;
            font-size: 0.9rem;
            font-family: 'Rajdhani', sans-serif;
        }

        .last-updated {
            text-align: center;
            color: rgba(255, 255, 255, 0.5);
            font-size: 0.85rem;
            margin-top: 20px;
            font-family: 'Rajdhani', sans-serif;
        }

        /* View Toggle */
        .view-toggle {
            display: flex;
            gap: 10px;
        }

        .toggle-btn {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(0, 240, 255, 0.3);
            color: #fff;
            padding: 10px 20px;
            border-radius: 12px;
            cursor: pointer;
            font-family: 'Orbitron', sans-serif;
            font-size: 0.8rem;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            transition: all 0.3s ease;
        }

        .toggle-btn:hover {
            background: rgba(0, 240, 255, 0.1);
            border-color: var(--neon-blue);
        }

        .toggle-btn.active {
            background: rgba(0, 240, 255, 0.2);
            border-color: var(--neon-blue);
            color: var(--neon-blue);
            box-shadow: 0 0 15px rgba(0, 240, 255, 0.2);
        }

        /* Badge */
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 700;
            margin-right: 8px;
            color: #fff;
        }

        .badge-BTC { background: #f7931a; }
        .badge-ETH { background: #627eea; }
        .badge-SOL { background: #00f0ff; color: #000; }
        .badge-DOGE { background: #c2a633; }
        .badge-PEPE { background: #6d28d9; }
        .badge-BONK { background: #ec4899; }
        .badge-WIF { background: #facc15; color: #000; }
        .badge-ORCA { background: #00d4ff; }
        .badge-JUP { background: #14f195; }
        .badge-SUI { background: #00d4ff; }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>💎 Trading Dashboard</h1>
            <p class="subtitle">Multi-Token Scalping</p>
        </header>

        <!-- Daily Performance Summary -->
        <div class="daily-summary">
            <div class="daily-summary-header">
                <h2 style="font-family:'Orbitron',sans-serif;color:var(--neon-blue);margin:0;">📅 Daily Performance</h2>
            </div>

            <div class="overall-stats" id="dailyStats">
                <div class="stat-item">
                    <div class="value" id="totalDays">--</div>
                    <div class="label">Total Days</div>
                </div>
                <div class="stat-item">
                    <div class="value" id="totalTradesAll">--</div>
                    <div class="label">Total Trades</div>
                </div>
                <div class="stat-item">
                    <div class="value" id="totalPnlAll">--</div>
                    <div class="label">Net P&L</div>
                </div>
                <div class="stat-item">
                    <div class="value green" id="overallWinRate">--</div>
                    <div class="label">Win Rate</div>
                </div>
            </div>

            <table class="daily-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Trades</th>
                        <th>Win Rate</th>
                        <th>Net P&L</th>
                        <th>Avg P&L %</th>
                        <th>Best Token</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody id="dailyTable">
                    <tr><td colspan="7" style="text-align:center;padding:30px;color:#666;">Loading daily summary...</td></tr>
                </tbody>
            </table>

            <div id="dayTradesDetail" class="day-trades-detail">
                <h3 id="dayDetailTitle" style="font-family:'Orbitron',sans-serif;color:var(--neon-blue);margin-bottom:15px;"></h3>
                <div id="dayTradesList" class="trade-list">
                </div>
            </div>
        </div>

        <!-- Live Positions -->
        <div class="section">
            <div class="section-header">
                <h2 class="section-title">📊 Live Positions</h2>
                <div class="view-toggle">
                    <button class="toggle-btn active" id="btnPositions" onclick="switchView('positions')">Positions</button>
                    <button class="toggle-btn" id="btnHistory" onclick="switchView('history')">History</button>
                </div>
            </div>

            <div id="positionsSection">
                <div id="openPositions">
                    <div class="loading">Loading positions...</div>
                </div>
            </div>

            <div id="historySection" style="display:none;">
                <div class="table-container">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;flex-wrap:wrap;gap:10px">
                        <h2 style="margin:0">📜 Trade History</h2>
                        <div style="display:flex;gap:15px;align-items:center">
                            <span style="color:rgba(255,255,255,0.7);font-size:0.85rem;">Filter:</span>
                            <select id="tokenFilter" onchange="loadTradeHistory()" style="background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:8px;border-radius:6px;cursor:pointer;font-family:'Orbitron',sans-serif;">
                                <option value="ALL">All Tokens</option>
                            </select>
                            <select id="typeFilter" onchange="loadTradeHistory()" style="background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:8px;border-radius:6px;cursor:pointer;font-family:'Orbitron',sans-serif;">
                                <option value="ALL">All Types</option>
                                <option value="FUTURES_OPEN">OPEN</option>
                                <option value="FUTURES_CLOSE">CLOSE</option>
                            </select>
                        </div>
                    </div>
                    <table>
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
                        <tbody id="tradesTableBody">
                            <tr><td colspan="10"><div class="loading">Loading trade history...</div></td></tr>
                        </tbody>
                    </table>
                    <div class="pagination">
                        <button class="btn" id="prevBtn" onclick="changePage(-1)" disabled>◀ Prev</button>
                        <span class="page-info">
                            Page <strong id="currentPage">1</strong> of <strong id="totalPages">1</strong>
                        </span>
                        <button class="btn" id="nextBtn" onclick="changePage(1)">Next ▶</button>
                    </div>
                </div>
            </div>
        </div>

        <p class="last-updated">Last updated: <span id="lastUpdate">--</span></p>
    </div>

    <script>
        let currentPage = 1;
        const pageSize = 50;
        let totalPages = 1;
        let selectedDate = null;

        const TOKEN_ICONS = {
            'BTC': '₿', 'ETH': 'Ξ', 'SOL': '◎',
            'DOGE': '🐕', 'PEPE': '🐸', 'BONK': '🦴',
            'WIF': '🐕‍🦺', 'ORCA': '🐬', 'JUP': '🪙'
        };

        async function loadDailySummary() {
            try {
                const res = await fetch('/api/daily-summary');
                const data = await res.json();

                if (data.error) {
                    console.error('Error loading daily summary:', data.error);
                    return;
                }

                renderDailyTable(data.dailySummary);
            } catch (error) {
                console.error('Error fetching daily summary:', error);
            }
        }

        function renderDailyTable(dailyData) {
            const tbody = document.getElementById('dailyTable');

            if (!dailyData || dailyData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:30px;color:#666;">No trading data available</td></tr>';
                return;
            }

            let html = '';
            let totalTrades = 0;
            let totalPnl = 0;
            let totalWins = 0;

            for (const day of dailyData) {
                const pnl = parseFloat(day.total_pnl || 0);
                const winRate = day.total_trades > 0
                    ? ((day.wins / day.total_trades) * 100).toFixed(1)
                    : '0';

                const pnlClass = pnl > 0 ? 'positive' : (pnl < 0 ? 'negative' : 'neutral');
                const winRateClass = parseFloat(winRate) >= 50 ? 'positive' : (parseFloat(winRate) < 40 ? 'negative' : 'neutral');

                html += '<tr onclick="toggleDayTrades(\\'' + day.date + '\\')" class="' + (selectedDate === day.date ? 'expanded' : '') + '">';
                html += '<td>' + day.date + '</td>';
                html += '<td>' + day.total_trades + '</td>';
                html += '<td class="' + winRateClass + '">' + winRate + '%</td>';
                html += '<td class="' + pnlClass + '">' + (pnl >= 0 ? '+' : '') + pnl.toFixed(6) + '</td>';
                html += '<td class="' + pnlClass + '">' + (day.avg_pnl_percent ? day.avg_pnl_percent.toFixed(2) + '%' : '--') + '</td>';
                html += '<td>' + (day.best_token || '--') + '</td>';
                html += '<td style="width:30px;"><span class="expand-icon">▶</span></td>';
                html += '</tr>';

                totalTrades += day.total_trades;
                totalPnl += pnl;
                totalWins += day.wins;
            }

            tbody.innerHTML = html;

            document.getElementById('totalDays').textContent = dailyData.length;
            document.getElementById('totalTradesAll').textContent = totalTrades;
            const totalPnlElement = document.getElementById('totalPnlAll');
            totalPnlElement.textContent = (totalPnl >= 0 ? '+' : '') + totalPnl.toFixed(6);
            totalPnlElement.className = 'value ' + (totalPnl >= 0 ? 'green' : 'red');

            const overallWinRate = totalTrades > 0 ? ((totalWins / totalTrades) * 100).toFixed(1) : 0;
            const winRateElement = document.getElementById('overallWinRate');
            winRateElement.textContent = overallWinRate + '%';
            winRateElement.className = 'value ' + (parseFloat(overallWinRate) >= 50 ? 'green' : '');
        }

        async function loadDayTrades(date) {
            try {
                const res = await fetch('/api/day-trades?date=' + encodeURIComponent(date));
                const data = await res.json();

                renderDayTrades(data.trades);
            } catch (error) {
                console.error('Error loading day trades:', error);
                document.getElementById('dayTradesList').innerHTML = '<div style="color:#ff4444">Error loading trades</div>';
            }
        }

        function renderDayTrades(trades) {
            const title = document.getElementById('dayDetailTitle');
            const list = document.getElementById('dayTradesList');

            if (!trades || !trades.length) {
                title.textContent = 'No trades for selected day';
                list.innerHTML = '';
                return;
            }

            title.textContent = '📅 ' + selectedDate + ' - ' + trades.length + ' Trades';

            let html = '';
            for (const trade of trades) {
                const isOpen = trade.type === 'FUTURES_OPEN';
                const pnl = parseFloat(trade.pnl || 0);
                const pnlClass = pnl > 0 ? 'positive' : (pnl < 0 ? 'negative' : 'neutral');
                const typeClass = isOpen ? 'type-open' : 'type-close';
                const icon = TOKEN_ICONS[trade.market] || '🪙';

                html += '<div class="trade-item">';
                html += '<div>';
                html += '<span class="' + typeClass + '">' + (isOpen ? '📈' : '📉') + ' ' + trade.type.replace('FUTURES_', '') + '</span> ';
                html += '<span class="badge" style="margin-left:10px;">' + trade.market + '</span> ';
                html += '<span style="margin-left:10px;color:#888;">' + new Date(trade.trade_time).toLocaleTimeString() + '</span>';
                html += '</div>';
                html += '<div class="pnl ' + pnlClass + '">';
                html += (pnl >= 0 ? '+' : '') + pnl.toFixed(6) + ' SOL';
                html += '<span style="margin-left:10px;color:#888;">' + (trade.pnl_percent || '--') + '</span>';
                html += '</div>';
                html += '</div>';
            }

            list.innerHTML = html;
        }

        function toggleDayTrades(date) {
            const detailDiv = document.getElementById('dayTradesDetail');

            if (selectedDate === date) {
                selectedDate = null;
                detailDiv.classList.remove('show');
                document.querySelectorAll('.daily-table tr').forEach(row => row.classList.remove('expanded'));
            } else {
                selectedDate = date;
                detailDiv.classList.add('show');
                loadDayTrades(date);
            }
        }

        async function loadPositions() {
            try {
                const res = await fetch('/api/positions');
                const data = await res.json();

                if (data.error) {
                    document.getElementById('openPositions').innerHTML = '<div style="color:#ff4444">Error: ' + data.error + '</div>';
                    return;
                }

                const positions = data.positions || {};

                if (Object.keys(positions).length === 0) {
                    document.getElementById('openPositions').innerHTML = '<div style="text-align:center;padding:40px;color:#666;">No open positions</div>';
                    return;
                }

                let html = '<div class="stats-grid">';
                for (const [market, pos] of Object.entries(positions)) {
                    const icon = TOKEN_ICONS[market] || '🪙';
                    const currentPrice = data.marketData?.price || pos.entryPrice;
                    const pnl = ((currentPrice - pos.entryPrice) / pos.entryPrice) * pos.margin * pos.leverage;
                    const pnlPercent = ((pnl / pos.margin) * 100).toFixed(2);
                    const pnlClass = pnl > 0 ? 'positive' : (pnl < 0 ? 'negative' : 'neutral');

                    html += '<div class="stat-card">';
                    html += '<div class="token-name"><span class="badge badge-' + market + '">' + icon + '</span> ' + market + '</div>';
                    html += '<div style="margin-top:10px;color:#888;font-size:0.9rem;">Entry: $' + parseFloat(pos.entryPrice || 0).toFixed(2) + '</div>';
                    html += '<div style="margin-top:10px;color:#888;font-size:0.9rem;">Side: ' + pos.side + ' ' + pos.leverage + 'x</div>';
                    html += '<div style="margin-top:15px;padding:15px;background:rgba(0,0,0,0.4);border-radius:12px;text-align:center;">';
                    html += '<div class="pnl ' + pnlClass + '">';
                    html += 'P&L: ' + (pnl >= 0 ? '+' : '') + pnl.toFixed(6) + ' SOL';
                    html += '<br>';
                    html += '<span style="font-size:1.1rem;">(' + (pnlPercent >= 0 ? '+' : '') + pnlPercent + '%)</span>';
                    html += '</div>';
                    html += '</div>';
                    html += '</div>';
                }

                html += '</div>';
                document.getElementById('openPositions').innerHTML = html;

            } catch (error) {
                console.error('Error loading positions:', error);
                document.getElementById('openPositions').innerHTML = '<div style="color:#ff4444">Error: ' + error.message + '</div>';
            }
        }

        async function loadTradeHistory() {
            const tokenFilter = document.getElementById('tokenFilter').value;
            const typeFilter = document.getElementById('typeFilter').value;

            try {
                let url = '/api/trades?page=' + currentPage + '&limit=' + pageSize;
                if (tokenFilter !== 'ALL') url += '&market=' + tokenFilter;
                if (typeFilter !== 'ALL') url += '&type=' + typeFilter;

                const res = await fetch(url);
                const data = await res.json();

                if (data.error) {
                    document.getElementById('tradesTableBody').innerHTML = '<tr><td colspan="10"><div class="loading" style="color:#ff4444">Error: ' + data.error + '</div></td></tr>';
                    return;
                }

                const trades = data.trades || [];

                if (trades.length === 0) {
                    document.getElementById('tradesTableBody').innerHTML = '<tr><td colspan="10" style="text-align:center;padding:30px;">No trades found</td></tr>';
                    return;
                }

                totalPages = Math.ceil(data.total_count / pageSize);
                currentPage = Math.min(currentPage, totalPages);

                const showingFrom = (currentPage - 1) * pageSize + 1;
                const showingTo = Math.min(currentPage * pageSize, data.total_count);

                document.getElementById('currentPage').textContent = currentPage;
                document.getElementById('totalPages').textContent = totalPages;

                document.getElementById('prevBtn').disabled = currentPage <= 1;
                document.getElementById('nextBtn').disabled = currentPage >= totalPages;

                let html = '';
                for (const trade of trades) {
                    const isOpen = trade.type === 'FUTURES_OPEN';
                    const pnl = parseFloat(trade.pnl || 0);
                    const pnlClass = isOpen ? '' : (pnl > 0 ? 'pnl-positive' : (pnl < 0 ? 'pnl-negative' : ''));
                    const typeClass = isOpen ? 'type-open' : 'type-close';
                    const icon = TOKEN_ICONS[trade.market] || '🪙';

                    html += '<tr>';
                    html += '<td>' + new Date(trade.trade_time).toLocaleTimeString() + '</td>';
                    html += '<td class="' + typeClass + '">' + (isOpen ? '📈 OPEN' : '📉 CLOSE') + '</td>';
                    html += '<td>' + icon + ' ' + trade.market + '</td>';
                    html += '<td>' + trade.side + '</td>';
                    html += '<td>' + trade.leverage + 'x</td>';
                    html += '<td>$' + parseFloat(trade.entry_price || 0).toFixed(2) + '</td>';
                    html += '<td>' + (trade.exit_price ? '$' + parseFloat(trade.exit_price).toFixed(2) : '--') + '</td>';
                    html += '<td class="' + pnlClass + '">' + (pnl >= 0 ? '+' : '') + pnl.toFixed(6) + '</td>';
                    html += '<td class="' + pnlClass + '">' + (trade.pnl_percent || '--') + '</td>';
                    html += '</tr>';
                }

                document.getElementById('tradesTableBody').innerHTML = html;

            } catch (error) {
                console.error('Error loading trade history:', error);
                document.getElementById('tradesTableBody').innerHTML = '<tr><td colspan="10"><div class="loading" style="color:#ff4444">Error: ' + error.message + '</div></td></tr>';
            }
        }

        function changePage(delta) {
            currentPage += delta;
            if (currentPage < 1) currentPage = 1;
            if (currentPage > totalPages) currentPage = totalPages;
            loadTradeHistory();
        }

        function switchView(view) {
            const btnPositions = document.getElementById('btnPositions');
            const btnHistory = document.getElementById('btnHistory');
            const positionsSection = document.getElementById('positionsSection');
            const historySection = document.getElementById('historySection');

            if (view === 'positions') {
                btnPositions.classList.add('active');
                btnHistory.classList.remove('active');
                positionsSection.style.display = 'block';
                historySection.style.display = 'none';
            } else {
                btnHistory.classList.add('active');
                btnPositions.classList.remove('active');
                positionsSection.style.display = 'none';
                historySection.style.display = 'block';
            }
        }

        async function loadAllData() {
            await Promise.all([
                loadDailySummary(),
                loadPositions()
            ]);

            document.getElementById('lastUpdate').textContent = new Date().toLocaleString();
        }

        loadAllData();
        setInterval(loadAllData, 30000);
    </script>
</body>
</html>
`;

// Routes
app.get('/', (req, res) => {
  res.send(DASHBOARD_HTML);
});

// Daily Summary API
app.get('/api/daily-summary', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(trade_time) as date,
        COUNT(*) as total_trades,
        SUM(CASE WHEN pnl > 0 THEN 1 ELSE 0 END) as wins,
        SUM(pnl) as total_pnl
      FROM trades
      WHERE type = 'FUTURES_CLOSE'
      GROUP BY DATE(trade_time)
      ORDER BY date DESC
    `);

    // Calculate averages and best token per day
    const dailyData = result.rows.map(row => {
      const winRate = row.total_trades > 0 ? ((row.wins / row.total_trades) * 100).toFixed(1) : 0;
      const avgPnlPercent = row.total_pnl / row.total_trades;
      
      return {
        date: row.date,
        total_trades: row.total_trades,
        wins: row.wins,
        total_pnl: row.total_pnl,
        win_rate: winRate,
        avg_pnl_percent: avgPnlPercent
      };
    });

    res.json({ dailySummary: dailyData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Day Trades API
app.get('/api/day-trades', async (req, res) => {
  try {
    const { date } = req.query;

    let query = 'SELECT * FROM trades WHERE type = \'FUTURES_CLOSE\'';
    const params = [];

    if (date) {
      query += ' AND DATE(trade_time) = $1';
      params.push(date);
    }

    query += ' ORDER BY trade_time DESC LIMIT 100';

    const result = await pool.query(query, params);
    res.json({ trades: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Positions API
app.get('/api/positions', async (req, res) => {
  try {
    const res2 = await fetch('http://localhost:3004/');
    const botData = await res2.json();

    res.json({
      positions: botData.positions || {},
      marketData: botData.market || { price: 90, change24h: 0 }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Trades API
app.get('/api/trades', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const { market, type } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (market && market !== 'ALL') {
      whereClause += ' AND market = $1';
      params.push(market);
    }

    if (type && type !== 'ALL') {
      whereClause += ' AND type = $1';
      params.push(type);
    }

    const countQuery = 'SELECT COUNT(*) as count FROM trades ' + whereClause;
    const countResult = await pool.query(countQuery, params);
    const totalCount = parseInt(countResult.rows[0].count);

    const tradesQuery = 'SELECT * FROM trades ' + whereClause + ' ORDER BY trade_time DESC LIMIT $' + params.length + ' OFFSET $' + (params.length + 1);
    const result = await pool.query(tradesQuery, params);

    res.json({
      trades: result.rows,
      total_count: totalCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log('🚀 Dashboard running on http://localhost:' + PORT);
});
`;
