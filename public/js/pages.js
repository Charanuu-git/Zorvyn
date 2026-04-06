'use strict';

// ── OVERVIEW (Dashboard) PAGE ─────────────────────────────────────────────
function renderDashboard() {
  const s       = summary(state.transactions);
  const thisTxs = state.transactions.filter(t => monthKey(t.date) === currentMonth());
  const lastTxs = state.transactions.filter(t => monthKey(t.date) === lastMonthKey());
  const thisS   = summary(thisTxs);
  const lastS   = summary(lastTxs);

  // Hero red card
  setText('hero-balance', (s.balance >= 0 ? '+' : '-') + fmt(s.balance));
  const incPct = s.income > 0 ? ((s.balance / s.income) * 100).toFixed(1) : '0.0';
  setText('hero-pct',  (s.balance >= 0 ? '+' : '') + incPct + '%');
  setText('hero-ytd',  (thisS.income - lastS.income >= 0 ? '+' : '-') + fmt(thisS.income - lastS.income));
  setText('hero-vol',  Math.max(0, s.savings).toFixed(1) + '%');

  // Side metric cards
  setText('card-inflow',  fmt(thisS.income));
  setText('card-outflow', fmt(thisS.expenses));
  setChange('inflow-change',  thisS.income   - lastS.income,   'vs last month', true);
  setChange('outflow-change', thisS.expenses - lastS.expenses, 'vs last month', false);

  // Admin FAB
  const fab = document.getElementById('add-ledger-btn');
  const fabLabel = document.getElementById('add-ledger-label');
  if (fab) fab.style.display = state.role === 'admin' ? 'flex' : 'none';
  if (fabLabel) fabLabel.style.display = state.role === 'admin' ? 'inline-block' : 'none';

  renderTrendChart();
  renderDonutChart();
  renderLedger();
}

// ── TREND CHART ───────────────────────────────────────────────────────────
function renderTrendChart() {
  const ctx = document.getElementById('balance-trend-chart');
  if (!ctx) return;
  const data = monthlyData();
  const cfg = {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        { label:'Inflow',  data: data.income,   borderColor:'#ff535b', backgroundColor:'rgba(255,83,91,0.06)', borderWidth:2, pointRadius:2.5, pointBackgroundColor:'#ff535b', fill:true, tension:0.4 },
        { label:'Outflow', data: data.expenses, borderColor:'#3a3634', backgroundColor:'rgba(58,54,52,0.04)',   borderWidth:2, pointRadius:2.5, pointBackgroundColor:'#3a3634', fill:true, tension:0.4 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: { display:false },
        tooltip: { backgroundColor:'#1a1a1a', borderColor:'rgba(255,83,91,0.2)', borderWidth:1, titleColor:'#e8e3e1', bodyColor:'#6a6664', padding:10,
          callbacks: { label: c => `  ${c.dataset.label}: $${c.parsed.y.toLocaleString()}` } },
      },
      scales: {
        x: { grid:{ color:'rgba(255,255,255,0.02)' }, ticks:{ color:'#3a3634', font:{ size:10 } }, border:{ display:false } },
        y: { grid:{ color:'rgba(255,255,255,0.02)' }, ticks:{ color:'#3a3634', font:{ size:10 }, callback: v => '$'+(v>=1000?(v/1000).toFixed(0)+'k':v) }, border:{ display:false } },
      },
    },
  };
  if (state.trendChart) { state.trendChart.data = cfg.data; state.trendChart.update('active'); return; }
  state.trendChart = new Chart(ctx, cfg);
}

// ── DONUT CHART ───────────────────────────────────────────────────────────
function renderDonutChart() {
  const ctx = document.getElementById('spending-donut-chart');
  if (!ctx) return;
  const bd = categoryBreakdown();
  const colors = bd.labels.map((_, i) => DONUT_COLORS[i % DONUT_COLORS.length]);
  const total  = bd.values.reduce((a, v) => a + v, 0);
  setText('donut-total', '$' + (total >= 1000 ? (total / 1000).toFixed(1) + 'k' : total.toFixed(0)));
  const cfg = {
    type: 'doughnut',
    data: { labels: bd.labels, datasets: [{ data: bd.values, backgroundColor: colors, borderWidth:1, borderColor:'#1a1a1a', hoverOffset:3 }] },
    options: { responsive:true, maintainAspectRatio:false, cutout:'70%',
      layout: { padding: 6 },
      plugins: { legend:{ display:false }, tooltip:{ backgroundColor:'#1a1a1a', borderColor:'rgba(255,83,91,0.2)', borderWidth:1, titleColor:'#e8e3e1', bodyColor:'#6a6664', padding:10,
        callbacks:{ label: c => `  ${c.label}: $${c.parsed.toLocaleString()}` } } } },
  };
  if (state.donutChart) { state.donutChart.data = cfg.data; state.donutChart.update('active'); renderDonutLegend(bd, colors); return; }
  state.donutChart = new Chart(ctx, cfg);
  renderDonutLegend(bd, colors);
}

function renderDonutLegend(bd, colors) {
  const el = document.getElementById('donut-legend');
  if (!el) return;
  el.innerHTML = bd.labels.slice(0, 4).map((lbl, i) => `
    <div class="flex items-center gap-2 text-[11px] font-label">
      <span class="w-2 h-2 rounded-sm flex-shrink-0" style="background:${colors[i]}"></span>
      <span class="text-[#6a6664] flex-1 uppercase tracking-wider text-[9px]">${esc(lbl)}</span>
      <span class="font-bold text-[12px] text-on-surface">${Math.round(bd.values[i] / bd.values.reduce((a,v)=>a+v,1) * 100)}%</span>
    </div>`).join('');
}

// ── TRANSACTION LEDGER (dashboard mini-view) ──────────────────────────────
function getInitials(str) {
  const words = str.trim().split(/\s+/);
  return words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : str.slice(0, 2).toUpperCase();
}

function renderLedger() {
  const tbody = document.getElementById('ledger-tbody');
  if (!tbody) return;
  const recent = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const fmtTs  = s => {
    const d = new Date(s);
    return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) + ' · ' +
           d.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:false });
  };
  tbody.innerHTML = recent.map(t => {
    const isIncome = t.type === 'income';
    const initials = getInitials(t.description);
    const hue      = (t.description.charCodeAt(0) * 40) % 360;
    const executed = isIncome || Math.random() > 0.25;
    const statusHtml = executed
      ? `<span class="flex items-center gap-1.5 text-[#ff535b] text-[10px] font-label font-bold uppercase tracking-wider"><span class="w-1.5 h-1.5 rounded-full bg-[#ff535b] inline-block"></span>Executed</span>`
      : `<span class="flex items-center gap-1.5 text-[#5a5654] text-[10px] font-label font-bold uppercase tracking-wider"><span class="w-1.5 h-1.5 rounded-full bg-[#3a3634] inline-block"></span>Pending</span>`;
    return `
      <tr class="hover:bg-black/5 dark:hover:bg-[#222222] transition-colors">
        <td class="px-6 py-5">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-[11px] font-headline font-bold text-white" style="background:hsl(${hue},30%,25%)">${initials}</div>
            <span class="text-[13px] font-body text-on-surface">${esc(t.description)}</span>
          </div>
        </td>
        <td class="px-6 py-5"><span class="cat-badge px-2.5 py-1 bg-[#222222] text-[#6a6664] text-[9px] font-label font-bold uppercase tracking-[.18em] rounded">${esc(t.category)}</span></td>
        <td class="px-6 py-5 text-[12px] text-[#4a4644] font-body whitespace-nowrap">${fmtTs(t.date)}</td>
        <td class="px-6 py-5">${statusHtml}</td>
        <td class="px-6 py-5 text-right font-headline font-bold text-[14px] ${isIncome ? 'text-emerald-400' : 'text-on-surface'}">${isIncome?'+':'-'}${fmt(t.amount)}</td>
      </tr>`;
  }).join('');
}

// ── TRANSACTIONS PAGE ─────────────────────────────────────────────────────
let filteredTxs = [];
let _sort = { field:'date', dir:'desc' };

function renderTransactions() {
  const isAdmin = state.role === 'admin';
  const addBtn  = document.getElementById('add-tx-btn');
  if (addBtn) addBtn.style.display = isAdmin ? 'flex' : 'none';
  document.getElementById('actions-header').style.display = isAdmin ? '' : 'none';

  const cats   = [...new Set(state.transactions.map(t => t.category))].sort();
  const catSel = document.getElementById('tx-filter-category');
  catSel.innerHTML = '<option value="all">All Categories</option>' +
    cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

  const s = summary(state.transactions);
  setText('tx-hero-balance', (s.balance >= 0 ? '+' : '-') + fmt(s.balance));
  filterTransactions();
}

function filterTransactions() {
  const q     = (document.getElementById('tx-search')?.value || '').toLowerCase();
  const typeF = document.getElementById('tx-filter-type')?.value  || 'all';
  const catF  = document.getElementById('tx-filter-category')?.value || 'all';
  filteredTxs = state.transactions.filter(t => {
    const matchQ = t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    const matchT = typeF === 'all' || t.type     === typeF;
    const matchC = catF  === 'all' || t.category === catF;
    return matchQ && matchT && matchC;
  });
  sortAndRender();
}

function sortTable(field) {
  _sort.dir   = _sort.field === field ? (_sort.dir === 'asc' ? 'desc' : 'asc') : (field === 'amount' || field === 'date' ? 'desc' : 'asc');
  _sort.field = field;
  sortAndRender();
}

function sortAndRender() {
  const { field, dir } = _sort;
  filteredTxs.sort((a, b) => {
    let A = a[field], B = b[field];
    if (field === 'amount') { A = +A; B = +B; }
    if (field === 'date')   { A = new Date(A); B = new Date(B); }
    return (A < B ? -1 : A > B ? 1 : 0) * (dir === 'asc' ? 1 : -1);
  });
  renderTableRows();
}

function renderTableRows() {
  const tbody   = document.getElementById('transactions-tbody');
  const empty   = document.getElementById('tx-empty');
  const table   = document.getElementById('transactions-table');
  const isAdmin = state.role === 'admin';
  const countLbl = document.getElementById('tx-count-label');
  if (countLbl) countLbl.textContent = `Showing ${filteredTxs.length} of ${state.transactions.length} transactions`;

  if (!filteredTxs.length) { empty.style.display = 'flex'; table.style.display = 'none'; return; }
  empty.style.display = 'none'; table.style.display = '';

  tbody.innerHTML = filteredTxs.map(t => {
    const m         = CAT_META[t.category] || CAT_META['Other'];
    const isIncome  = t.type === 'income';
    const typeBadge = isIncome
      ? `<span class="px-3 py-1 rounded-sm bg-emerald-500/15 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/25 font-label">Income</span>`
      : `<span class="px-3 py-1 rounded-sm bg-[#ff535b]/15 text-[#ff535b] text-[10px] font-black uppercase tracking-widest border border-[#ff535b]/25 font-label">Expense</span>`;
    const catBadge  = `<span class="cat-badge px-3 py-1 rounded-full bg-[#1c1b1b] text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70 font-label">${esc(t.category)}</span>`;
    const actions   = isAdmin ? `
      <td class="px-6 py-5 text-center">
        <div class="flex items-center justify-center gap-2">
          <button onclick="openModal('${t.id}')" class="action-btn w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 bg-[#1c1b1b] hover:border-[#6366f1]/40 hover:bg-[#6366f1]/12 hover:text-[#6366f1] text-on-surface-variant/50 transition-all" title="Edit">
            <span class="material-symbols-outlined text-[14px]">edit</span>
          </button>
          <button onclick="openDeleteModal('${t.id}')" class="action-btn w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 bg-[#1c1b1b] hover:border-[#ff535b]/40 hover:bg-[#ff535b]/12 hover:text-[#ff535b] text-on-surface-variant/50 transition-all" title="Delete">
            <span class="material-symbols-outlined text-[14px]">delete</span>
          </button>
        </div>
      </td>` : '';
    return `
      <tr class="hover:bg-black/5 dark:hover:bg-[#222222] transition-colors group">
        <td class="px-8 py-5 text-[13px] text-on-surface-variant/70 font-body whitespace-nowrap">${fmtD(t.date)}</td>
        <td class="px-8 py-5">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style="background:${m.color}18">
              <span class="material-symbols-outlined text-[18px]" style="color:${m.color}">${m.icon}</span>
            </div>
            <div>
              <p class="text-[13px] font-bold text-on-surface font-headline">${esc(t.description)}</p>
              <p class="text-[10px] text-on-surface-variant/40 font-label uppercase tracking-wider">${esc(t.category)}</p>
            </div>
          </div>
        </td>
        <td class="px-8 py-5">${catBadge}</td>
        <td class="px-8 py-5 text-center">${typeBadge}</td>
        <td class="px-8 py-5 text-right font-headline font-bold text-[14px] ${isIncome ? 'text-emerald-400' : 'text-on-surface'}">
          ${isIncome ? '+' : '-'}${fmt(t.amount)}
        </td>
        ${actions}
      </tr>`;
  }).join('');
}

// ── INSIGHTS PAGE ─────────────────────────────────────────────────────────
function renderInsights() {
  const s       = summary(state.transactions);
  const bd      = categoryBreakdown();
  const thisTxs = state.transactions.filter(t => monthKey(t.date) === currentMonth());
  const lastTxs = state.transactions.filter(t => monthKey(t.date) === lastMonthKey());
  const thisS   = summary(thisTxs);
  const lastS   = summary(lastTxs);

  // Net worth hero
  const netSign = s.balance >= 0 ? '+' : '-';
  setText('insight-net-worth', netSign + fmt(s.balance));
  const pct = s.income > 0 ? ((s.balance / s.income) * 100).toFixed(1) : '0.0';
  setText('insight-net-pct', netSign + pct + '%');

  // Savings rate
  const sr  = Math.max(0, s.savings).toFixed(1);
  setText('insight-savings-rate', sr + '%');
  setText('insight-savings-desc', sr + '% of income');
  const bar = document.getElementById('insight-savings-bar');
  if (bar) setTimeout(() => { bar.style.width = Math.min(parseFloat(sr), 100) + '%'; }, 100);

  // Monthly income / expense
  setText('insight-monthly-income',  fmt(thisS.income));
  setText('insight-monthly-expense', fmt(thisS.expenses));

  // Delta labels
  const incDiff = thisS.income   - lastS.income;
  const expDiff = thisS.expenses - lastS.expenses;
  const incDeltaEl = document.getElementById('insight-income-delta');
  if (incDeltaEl) {
    const up = incDiff >= 0;
    incDeltaEl.className = `text-[12px] flex items-center gap-1 font-body ${up ? 'text-emerald-400' : 'text-[#ff535b]'}`;
    incDeltaEl.innerHTML = `<span class="material-symbols-outlined text-sm">${up?'arrow_upward':'arrow_downward'}</span><span>${fmt(Math.abs(incDiff))} vs last month</span>`;
  }
  const expDeltaEl = document.getElementById('insight-expense-delta');
  if (expDeltaEl) {
    const down = expDiff <= 0;
    expDeltaEl.className = `text-[12px] flex items-center gap-1 font-body ${down ? 'text-emerald-400' : 'text-[#ff535b]'}`;
    expDeltaEl.innerHTML = `<span class="material-symbols-outlined text-sm">${down?'arrow_downward':'arrow_upward'}</span><span>${fmt(Math.abs(expDiff))} vs last month</span>`;
  }

  // Top category
  const topCat = bd.labels[0] || '—';
  const topAmt = bd.values[0] || 0;
  setText('insight-top-category', topCat);
  setText('insight-top-amount',   fmt(topAmt));
  const topIcon = document.getElementById('insight-top-icon');
  if (topIcon) topIcon.textContent = (CAT_META[topCat] || CAT_META['Other']).icon;

  // Sparkline from monthly expense data
  const md = monthlyData();
  if (md.expenses.length > 1) {
    const max = Math.max(...md.expenses, 1);
    const pts = md.expenses.map((v, i) => {
      const x = (i / (md.expenses.length - 1)) * 400;
      const y = 70 - (v / max) * 60;
      return `${x},${y}`;
    });
    const sparkline = document.getElementById('insight-sparkline');
    if (sparkline) sparkline.setAttribute('d', `M${pts.join(' L')}`);
  }

  // Recurring expenses
  const descMap = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    descMap[t.description] = (descMap[t.description] || 0) + t.amount;
  });
  const recurring = Object.entries(descMap).sort((a,b) => b[1]-a[1]).slice(0, 4);
  const recEl = document.getElementById('insight-recurring');
  if (recEl) {
    recEl.innerHTML = recurring.map(([desc, amt]) => `
      <div class="flex justify-between items-center">
        <span class="text-[13px] font-body text-on-surface/80 truncate mr-2">${esc(desc)}</span>
        <span class="text-[13px] font-headline font-bold text-on-surface flex-shrink-0">${fmt(amt)}</span>
      </div>`).join('');
  }

  // Portfolio health text
  const healthEl = document.getElementById('insight-health-text');
  if (healthEl) {
    const savPct = parseFloat(sr);
    const topPhrasing = topCat !== '—' ? `Your highest spending category is <span class="text-[#ff535b] font-bold">${esc(topCat)}</span> at ${fmt(topAmt)}.` : '';
    healthEl.innerHTML = savPct >= 20
      ? `Your savings rate of ${sr}% is excellent — well above the recommended 20%. ${topPhrasing} Consider reallocating surplus into long-term investments.`
      : savPct >= 10
      ? `Your savings rate of ${sr}% is decent. ${topPhrasing} Pushing above 20% will significantly improve your long-term financial health.`
      : `Your savings rate of ${sr}% needs attention. ${topPhrasing} Focus on reducing discretionary spending to free up more income for savings.`;
  }
}

// ── EXPORT CSV ────────────────────────────────────────────────────────────
function exportCSV() {
  const rows = filteredTxs.length ? filteredTxs : state.transactions;
  if (!rows.length) { showToast('⚠️ No transactions to export.'); return; }

  const escape = v => `"${String(v).replace(/"/g, '""')}"`;
  const lines  = [
    ['Date', 'Description', 'Category', 'Type', 'Amount'].join(','),
    ...rows.map(t => [
      fmtD(t.date),
      escape(t.description),
      escape(t.category),
      t.type,
      (t.type === 'expense' ? '-' : '') + t.amount
    ].join(','))
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `zorvyn-transactions-${new Date().toISOString().slice(0,10)}.csv` });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`✅ Exported ${rows.length} transaction${rows.length !== 1 ? 's' : ''}`);
}
