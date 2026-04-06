'use strict';

// ── DATA ──────────────────────────────────────────────────────────────────
const CATEGORIES = {
  income:  ['Salary','Freelance','Investments','Rental','Bonus','Other Income'],
  expense: ['Housing','Food & Dining','Transport','Entertainment','Healthcare',
            'Shopping','Utilities','Education','Travel','Subscriptions','Other']
};

const CAT_META = {
  'Salary':        { icon:'work',           color:'#10b981' },
  'Freelance':     { icon:'computer',        color:'#06b6d4' },
  'Investments':   { icon:'trending_up',     color:'#8b5cf6' },
  'Rental':        { icon:'home',            color:'#f59e0b' },
  'Bonus':         { icon:'card_giftcard',   color:'#ec4899' },
  'Other Income':  { icon:'payments',        color:'#10b981' },
  'Housing':       { icon:'house',           color:'#6366f1' },
  'Food & Dining': { icon:'restaurant',      color:'#f59e0b' },
  'Transport':     { icon:'directions_car',  color:'#3b82f6' },
  'Entertainment': { icon:'movie',           color:'#ec4899' },
  'Healthcare':    { icon:'favorite',        color:'#ef4444' },
  'Shopping':      { icon:'shopping_cart',   color:'#8b5cf6' },
  'Utilities':     { icon:'bolt',            color:'#06b6d4' },
  'Education':     { icon:'school',          color:'#10b981' },
  'Travel':        { icon:'flight',          color:'#f59e0b' },
  'Subscriptions': { icon:'autorenew',       color:'#6366f1' },
  'Other':         { icon:'inventory_2',     color:'#4a566d' },
};

const DONUT_COLORS = [
  '#ff535b','#06b6d4','#10b981','#f59e0b','#8b5cf6',
  '#ec4899','#3b82f6','#6366f1','#84cc16','#f97316'
];

const SEED = [
  { id:'t1',  date:'2026-04-01', description:'Monthly Salary',       category:'Salary',        type:'income',  amount:5500 },
  { id:'t2',  date:'2026-04-02', description:'Netflix Subscription',  category:'Subscriptions', type:'expense', amount:15.99 },
  { id:'t3',  date:'2026-04-03', description:'Grocery Store',         category:'Food & Dining', type:'expense', amount:87.50 },
  { id:'t4',  date:'2026-04-04', description:'Freelance Project',     category:'Freelance',     type:'income',  amount:1200 },
  { id:'t5',  date:'2026-04-05', description:'Electricity Bill',      category:'Utilities',     type:'expense', amount:95.00 },
  { id:'t6',  date:'2026-04-06', description:'Gym Membership',        category:'Healthcare',    type:'expense', amount:49.99 },
  { id:'t7',  date:'2026-04-07', description:'Uber Rides',            category:'Transport',     type:'expense', amount:32.00 },
  { id:'t8',  date:'2026-04-08', description:'Amazon Shopping',       category:'Shopping',      type:'expense', amount:145.00 },
  { id:'t9',  date:'2026-04-09', description:'Stock Dividends',       category:'Investments',   type:'income',  amount:320 },
  { id:'t10', date:'2026-04-10', description:'Restaurant Dinner',     category:'Food & Dining', type:'expense', amount:68.00 },
  { id:'t11', date:'2026-03-01', description:'March Salary',          category:'Salary',        type:'income',  amount:5500 },
  { id:'t12', date:'2026-03-05', description:'Rent Payment',          category:'Housing',       type:'expense', amount:1800 },
  { id:'t13', date:'2026-03-08', description:'Movie Tickets',         category:'Entertainment', type:'expense', amount:42.00 },
  { id:'t14', date:'2026-03-12', description:'Freelance Design',      category:'Freelance',     type:'income',  amount:850 },
  { id:'t15', date:'2026-03-15', description:'Flight Booking',        category:'Travel',        type:'expense', amount:380 },
  { id:'t16', date:'2026-03-20', description:'Course Enrollment',     category:'Education',     type:'expense', amount:199 },
  { id:'t17', date:'2026-03-25', description:'Quarterly Bonus',       category:'Bonus',         type:'income',  amount:2000 },
  { id:'t18', date:'2026-03-28', description:'Pharmacy',              category:'Healthcare',    type:'expense', amount:54.30 },
  { id:'t19', date:'2026-02-01', description:'February Salary',       category:'Salary',        type:'income',  amount:5500 },
  { id:'t20', date:'2026-02-03', description:'Rent Payment',          category:'Housing',       type:'expense', amount:1800 },
  { id:'t21', date:'2026-02-10', description:'Coffee & Cafes',        category:'Food & Dining', type:'expense', amount:55.00 },
  { id:'t22', date:'2026-02-14', description:'Valentine Gift',        category:'Shopping',      type:'expense', amount:120.00 },
  { id:'t23', date:'2026-02-18', description:'Rental Income',         category:'Rental',        type:'income',  amount:700 },
  { id:'t24', date:'2026-02-22', description:'Spotify + Apple Music', category:'Subscriptions', type:'expense', amount:24.98 },
  { id:'t25', date:'2026-01-01', description:'January Salary',        category:'Salary',        type:'income',  amount:5500 },
  { id:'t26', date:'2026-01-05', description:'New Year Shopping',     category:'Shopping',      type:'expense', amount:230 },
  { id:'t27', date:'2026-01-12', description:'Internet Bill',         category:'Utilities',     type:'expense', amount:60.00 },
  { id:'t28', date:'2026-01-20', description:'Freelance Writing',     category:'Freelance',     type:'income',  amount:600 },
];

// ── STATE ─────────────────────────────────────────────────────────────────
let state = {
  transactions: JSON.parse(localStorage.getItem('zv_tx') || 'null') || SEED,
  role: localStorage.getItem('zv_role') || 'viewer',
  currentPage: 'dashboard',
  editingId: null,
  deletingId: null,
  trendChart: null,
  donutChart: null,
};

const persist = () => {
  localStorage.setItem('zv_tx', JSON.stringify(state.transactions));
  localStorage.setItem('zv_role', state.role);
};

const uuid = () => 't' + Date.now() + Math.random().toString(36).slice(2, 7);

// ── HELPERS ───────────────────────────────────────────────────────────────
const fmt  = n => '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
const fmtD = s => new Date(s).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'});
const monthKey = s => { const d=new Date(s); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };
const esc  = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function summary(txs) {
  const income   = txs.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0);
  const expenses = txs.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
  return { income, expenses, balance: income - expenses, savings: income > 0 ? ((income-expenses)/income*100) : 0 };
}

function monthlyData() {
  const map = {};
  state.transactions.forEach(t => {
    const k = monthKey(t.date);
    if (!map[k]) map[k] = {income:0, expenses:0};
    t.type === 'income' ? map[k].income += t.amount : map[k].expenses += t.amount;
  });
  const keys = Object.keys(map).sort();
  return {
    labels:   keys.map(k => { const [y,m]=k.split('-'); return new Date(+y,+m-1).toLocaleString('en-US',{month:'short',year:'2-digit'}); }),
    income:   keys.map(k => map[k].income),
    expenses: keys.map(k => map[k].expenses),
  };
}

function categoryBreakdown() {
  const map = {};
  state.transactions.filter(t=>t.type==='expense').forEach(t => { map[t.category] = (map[t.category]||0) + t.amount; });
  const sorted = Object.entries(map).sort((a,b)=>b[1]-a[1]);
  return { labels: sorted.map(e=>e[0]), values: sorted.map(e=>e[1]) };
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
}
function lastMonthKey() {
  const d = new Date(); d.setMonth(d.getMonth()-1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}

// ── NAVIGATION ────────────────────────────────────────────────────────────
const PAGE_LABELS = { dashboard:'Dashboard', transactions:'Transactions', insights:'Insights' };

function navigateTo(page) {
  state.currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  const pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');
  const lbl = document.getElementById('header-page-label');
  if (lbl) lbl.textContent = PAGE_LABELS[page] || page;
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = PAGE_LABELS[page] || page;
  if (page === 'dashboard')    renderDashboard();
  if (page === 'transactions') renderTransactions();
  if (page === 'insights')     renderInsights();
  closeSidebar();
}

// ── SIDEBAR ───────────────────────────────────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}

// ── ROLE ──────────────────────────────────────────────────────────────────
function toggleRole() {
  state.role = state.role === 'viewer' ? 'admin' : 'viewer';
  persist();
  updateRoleUI();
  if (state.currentPage === 'transactions') renderTransactions();
  showToast(state.role === 'admin' ? '🔐 Admin mode enabled' : '👁️ Viewer mode', 'success');
}

function updateRoleUI() {
  const isAdmin = state.role === 'admin';
  const lbl = document.getElementById('role-label');
  const badge = document.getElementById('role-badge');
  if (lbl) lbl.textContent = isAdmin ? 'Admin' : 'Premium Tier';
  if (badge) { isAdmin ? badge.classList.add('admin') : badge.classList.remove('admin'); }
}

// ── HEADER SEARCH (syncs with tx filter) ─────────────────────────────────
function onHeaderSearch() {
  const val = document.getElementById('tx-search')?.value || '';
  if (state.currentPage !== 'transactions') navigateTo('transactions');
  else filterTransactions();
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────
function renderDashboard() {
  const s = summary(state.transactions);
  const thisTxs = state.transactions.filter(t => monthKey(t.date) === currentMonth());
  const lastTxs = state.transactions.filter(t => monthKey(t.date) === lastMonthKey());
  const thisS = summary(thisTxs), lastS = summary(lastTxs);

  // Hero red card
  setText('hero-balance', (s.balance >= 0 ? '+' : '-') + fmt(s.balance));
  const incPct = s.income > 0 ? ((s.balance / s.income) * 100).toFixed(1) : '0.0';
  setText('hero-pct', (s.balance >= 0 ? '+' : '') + incPct + '%');
  setText('hero-ytd', (thisS.income - lastS.income >= 0 ? '+' : '-') + fmt(thisS.income - lastS.income));
  setText('hero-vol', Math.max(0, s.savings).toFixed(1) + '%');

  // Side metric cards
  setText('card-inflow',  fmt(thisS.income));
  setText('card-outflow', fmt(thisS.expenses));
  setChange('inflow-change',  thisS.income   - lastS.income,   'vs last month', true);
  setChange('outflow-change', thisS.expenses - lastS.expenses,  'vs last month', false);

  // Admin FAB
  const fab = document.getElementById('add-ledger-btn');
  if (fab) fab.style.display = state.role === 'admin' ? 'flex' : 'none';

  renderTrendChart();
  renderDonutChart();
  renderLedger();
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setChange(id, diff, label, positiveGood) {
  const el = document.getElementById(id);
  if (!el) return;
  const isPos = diff >= 0;
  const cls   = (isPos === positiveGood) ? 'positive' : 'negative';
  const arrow = isPos ? 'arrow_upward' : 'arrow_downward';
  el.className = `card-change ${cls}`;
  el.innerHTML = `<span class="material-symbols-outlined text-sm">${arrow}</span><span>${fmt(Math.abs(diff))} ${label}</span>`;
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
        { label:'Inflow',   data: data.income,   borderColor:'#ff535b', backgroundColor:'rgba(255,83,91,0.06)', borderWidth:2, pointRadius:2.5, pointBackgroundColor:'#ff535b', fill:true, tension:0.4 },
        { label:'Outflow',  data: data.expenses, borderColor:'#3a3634', backgroundColor:'rgba(58,54,52,0.04)',  borderWidth:2, pointRadius:2.5, pointBackgroundColor:'#3a3634', fill:true, tension:0.4 }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      interaction:{ mode:'index', intersect:false },
      plugins:{ legend:{ display:false }, tooltip:{ backgroundColor:'#1a1a1a', borderColor:'rgba(255,83,91,0.2)', borderWidth:1, titleColor:'#e8e3e1', bodyColor:'#6a6664', padding:10, callbacks:{ label: c => `  ${c.dataset.label}: $${c.parsed.y.toLocaleString()}` } } },
      scales:{
        x:{ grid:{ color:'rgba(255,255,255,0.02)' }, ticks:{ color:'#3a3634', font:{ size:10 } }, border:{ display:false } },
        y:{ grid:{ color:'rgba(255,255,255,0.02)' }, ticks:{ color:'#3a3634', font:{ size:10 }, callback: v => '$'+(v>=1000?(v/1000).toFixed(0)+'k':v) }, border:{ display:false } }
      }
    }
  };
  if (state.trendChart) { state.trendChart.data = cfg.data; state.trendChart.update('active'); return; }
  state.trendChart = new Chart(ctx, cfg);
}

// ── DONUT CHART ───────────────────────────────────────────────────────────
const DONUT_COLORS_DARK = [
  '#ff535b', // red       – Housing
  '#3b82f6', // blue      – Food & Dining
  '#10b981', // emerald   – Transport
  '#f59e0b', // amber     – Shopping
  '#8b5cf6', // violet    – Entertainment
  '#06b6d4', // cyan      – Utilities
  '#ec4899', // pink      – Healthcare
  '#84cc16', // lime      – Travel
  '#f97316', // orange    – Subscriptions
  '#6366f1', // indigo    – Education
];
function renderDonutChart() {
  const ctx = document.getElementById('spending-donut-chart');
  if (!ctx) return;
  const bd = categoryBreakdown();
  const colors = bd.labels.map((_,i) => DONUT_COLORS_DARK[i % DONUT_COLORS_DARK.length]);
  const total = bd.values.reduce((a,v)=>a+v,0);
  setText('donut-total', '$' + (total>=1000?(total/1000).toFixed(1)+'k':total.toFixed(0)));
  const cfg = {
    type:'doughnut',
    data:{ labels: bd.labels, datasets:[{ data: bd.values, backgroundColor: colors, borderWidth:2, borderColor:'#1a1a1a', hoverOffset:4 }] },
    options:{ responsive:true, maintainAspectRatio:false, cutout:'70%',
      plugins:{ legend:{ display:false }, tooltip:{ backgroundColor:'#1a1a1a', borderColor:'rgba(255,83,91,0.2)', borderWidth:1, titleColor:'#e8e3e1', bodyColor:'#6a6664', padding:10, callbacks:{ label: c => `  ${c.label}: $${c.parsed.toLocaleString()}` } } } }
  };
  if (state.donutChart) { state.donutChart.data = cfg.data; state.donutChart.update('active'); renderDonutLegend(bd, colors); return; }
  state.donutChart = new Chart(ctx, cfg);
  renderDonutLegend(bd, colors);
}

function renderDonutLegend(bd, colors) {
  const el = document.getElementById('donut-legend');
  if (!el) return;
  el.innerHTML = bd.labels.slice(0,4).map((lbl,i) => `
    <div class="flex items-center gap-2 text-[11px] font-label">
      <span class="w-2 h-2 rounded-sm flex-shrink-0" style="background:${colors[i]}"></span>
      <span class="text-[#6a6664] flex-1 uppercase tracking-wider text-[9px]">${esc(lbl)}</span>
      <span class="font-bold text-[12px] text-on-surface">${Math.round(bd.values[i]/bd.values.reduce((a,v)=>a+v,1)*100)}%</span>
    </div>`).join('');
}

// ── LEDGER (Dashboard) ───────────────────────────────────────────────────
function getInitials(str) {
  const words = str.trim().split(/\s+/);
  return words.length >= 2 ? (words[0][0]+words[1][0]).toUpperCase() : str.slice(0,2).toUpperCase();
}

function renderLedger() {
  const tbody = document.getElementById('ledger-tbody');
  if (!tbody) return;
  const recent = [...state.transactions].sort((a,b) => new Date(b.date)-new Date(a.date)).slice(0,5);
  const fmtTs = s => {
    const d = new Date(s);
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) + ' · ' +
           d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});
  };
  tbody.innerHTML = recent.map(t => {
    const isIncome = t.type === 'income';
    const initials = getInitials(t.description);
    // Color the initials box based on first char
    const hue = (t.description.charCodeAt(0) * 40) % 360;
    const executed = isIncome || Math.random() > 0.25; // income always executed; expenses mostly
    const statusHtml = executed
      ? `<span class="flex items-center gap-1.5 text-[#ff535b] text-[10px] font-label font-bold uppercase tracking-wider"><span class="w-1.5 h-1.5 rounded-full bg-[#ff535b] inline-block"></span>Executed</span>`
      : `<span class="flex items-center gap-1.5 text-[#5a5654] text-[10px] font-label font-bold uppercase tracking-wider"><span class="w-1.5 h-1.5 rounded-full bg-[#3a3634] inline-block"></span>Pending</span>`;
    return `
      <tr class="hover:bg-[#1e1e1e]/60 transition-colors">
        <td class="px-6 py-5">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-[11px] font-headline font-bold text-white" style="background:hsl(${hue},30%,25%)">${initials}</div>
            <span class="text-[13px] font-body text-on-surface">${esc(t.description)}</span>
          </div>
        </td>
        <td class="px-6 py-5">
          <span class="px-2.5 py-1 bg-[#222222] text-[#6a6664] text-[9px] font-label font-bold uppercase tracking-[.18em] rounded">${esc(t.category)}</span>
        </td>
        <td class="px-6 py-5 text-[12px] text-[#4a4644] font-body whitespace-nowrap">${fmtTs(t.date)}</td>
        <td class="px-6 py-5">${statusHtml}</td>
        <td class="px-6 py-5 text-right font-headline font-bold text-[14px] ${isIncome ? 'text-emerald-400' : 'text-on-surface'}">${isIncome?'+':'-'}${fmt(t.amount)}</td>
      </tr>`;
  }).join('');
}

// ── TRANSACTIONS ──────────────────────────────────────────────────────────
let filteredTxs = [];
let _sort = { field:'date', dir:'desc' };

function renderTransactions() {
  const isAdmin = state.role === 'admin';
  const addBtn = document.getElementById('add-tx-btn');
  if (addBtn) addBtn.style.display = isAdmin ? 'flex' : 'none';
  document.getElementById('actions-header').style.display = isAdmin ? '' : 'none';

  const cats = [...new Set(state.transactions.map(t=>t.category))].sort();
  const catSel = document.getElementById('tx-filter-category');
  catSel.innerHTML = '<option value="all">All Categories</option>' + cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');

  const s = summary(state.transactions);
  setText('tx-hero-balance', (s.balance>=0?'+':'-') + fmt(s.balance));

  filterTransactions();
}

function filterTransactions() {
  const q    = (document.getElementById('tx-search')?.value || '').toLowerCase();
  const typeF = document.getElementById('tx-filter-type')?.value || 'all';
  const catF  = document.getElementById('tx-filter-category')?.value || 'all';

  filteredTxs = state.transactions.filter(t => {
    const matchQ   = t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    const matchT   = typeF === 'all' || t.type === typeF;
    const matchC   = catF  === 'all' || t.category === catF;
    return matchQ && matchT && matchC;
  });

  sortAndRender();
}

function sortTable(field) {
  _sort.dir = _sort.field === field ? (_sort.dir==='asc'?'desc':'asc') : (field==='amount'||field==='date'?'desc':'asc');
  _sort.field = field;
  sortAndRender();
}

function sortAndRender() {
  const { field, dir } = _sort;
  filteredTxs.sort((a,b) => {
    let A = a[field], B = b[field];
    if (field==='amount') { A=+A; B=+B; }
    if (field==='date')   { A=new Date(A); B=new Date(B); }
    return (A<B?-1:A>B?1:0) * (dir==='asc'?1:-1);
  });
  renderTableRows();
}

function renderTableRows() {
  const tbody  = document.getElementById('transactions-tbody');
  const empty  = document.getElementById('tx-empty');
  const table  = document.getElementById('transactions-table');
  const isAdmin = state.role === 'admin';

  const countLbl = document.getElementById('tx-count-label');
  if (countLbl) countLbl.textContent = `Showing ${filteredTxs.length} of ${state.transactions.length} transactions`;

  if (!filteredTxs.length) {
    empty.style.display = 'flex'; table.style.display = 'none'; return;
  }
  empty.style.display = 'none'; table.style.display = '';

  tbody.innerHTML = filteredTxs.map(t => {
    const m = CAT_META[t.category] || CAT_META['Other'];
    const isIncome = t.type === 'income';
    const typeBadge = isIncome
      ? `<span class="px-3 py-1 rounded-sm bg-emerald-500/15 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/25 font-label">Income</span>`
      : `<span class="px-3 py-1 rounded-sm bg-[#ff535b]/15 text-[#ff535b] text-[10px] font-black uppercase tracking-widest border border-[#ff535b]/25 font-label">Expense</span>`;
    const catBadge = `<span class="px-3 py-1 rounded-full bg-[#1c1b1b] text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70 font-label">${esc(t.category)}</span>`;
    const actions = isAdmin ? `
      <td class="px-6 py-5 text-center">
        <div class="flex items-center justify-center gap-2">
          <button onclick="openModal('${t.id}')" class="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 bg-[#1c1b1b] hover:border-[#6366f1]/40 hover:bg-[#6366f1]/12 hover:text-[#6366f1] text-on-surface-variant/50 transition-all" title="Edit">
            <span class="material-symbols-outlined text-[14px]">edit</span>
          </button>
          <button onclick="openDeleteModal('${t.id}')" class="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 bg-[#1c1b1b] hover:border-[#ff535b]/40 hover:bg-[#ff535b]/12 hover:text-[#ff535b] text-on-surface-variant/50 transition-all" title="Delete">
            <span class="material-symbols-outlined text-[14px]">delete</span>
          </button>
        </div>
      </td>` : '';
    return `
      <tr class="hover:bg-[#131313]/60 transition-colors group">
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

// ── INSIGHTS ──────────────────────────────────────────────────────────────
function renderInsights() {
  const s    = summary(state.transactions);
  const bd   = categoryBreakdown();
  const now  = new Date();
  const thisTxs = state.transactions.filter(t => monthKey(t.date) === currentMonth());
  const lastTxs = state.transactions.filter(t => monthKey(t.date) === lastMonthKey());
  const thisS = summary(thisTxs), lastS = summary(lastTxs);

  // Net worth hero
  const netSign = s.balance >= 0 ? '+' : '-';
  setText('insight-net-worth', netSign + fmt(s.balance));
  const incomeTotal = s.income;
  const pct = incomeTotal > 0 ? ((s.balance / incomeTotal) * 100).toFixed(1) : '0.0';
  setText('insight-net-pct', netSign + pct + '%');

  // Savings rate
  const sr = Math.max(0, s.savings).toFixed(1);
  setText('insight-savings-rate', sr + '%');
  setText('insight-savings-desc', sr + '% of income');
  const bar = document.getElementById('insight-savings-bar');
  if (bar) { setTimeout(()=>{ bar.style.width = Math.min(parseFloat(sr), 100) + '%'; }, 100); }

  // Monthly income/expense
  setText('insight-monthly-income',  fmt(thisS.income));
  setText('insight-monthly-expense', fmt(thisS.expenses));

  // Income delta label
  const incDiff = thisS.income - lastS.income;
  const expDiff = thisS.expenses - lastS.expenses;
  const incDeltaEl = document.getElementById('insight-income-delta');
  if (incDeltaEl) {
    const up = incDiff >= 0;
    incDeltaEl.className = `text-[12px] flex items-center gap-1 font-body ${up ? 'text-emerald-400' : 'text-primary'}`;
    incDeltaEl.innerHTML = `<span class="material-symbols-outlined text-sm">${up?'arrow_upward':'arrow_downward'}</span><span>${fmt(Math.abs(incDiff))} vs last month</span>`;
  }
  const expDeltaEl = document.getElementById('insight-expense-delta');
  if (expDeltaEl) {
    const down = expDiff <= 0;
    expDeltaEl.className = `text-[12px] flex items-center gap-1 font-body ${down ? 'text-emerald-400' : 'text-primary'}`;
    expDeltaEl.innerHTML = `<span class="material-symbols-outlined text-sm">${down?'arrow_downward':'arrow_upward'}</span><span>${fmt(Math.abs(expDiff))} vs last month</span>`;
  }

  // Top category
  const topCat = bd.labels[0] || '—';
  const topAmt = bd.values[0] || 0;
  setText('insight-top-category', topCat);
  setText('insight-top-amount', fmt(topAmt));
  const topIcon = document.getElementById('insight-top-icon');
  if (topIcon) topIcon.textContent = (CAT_META[topCat] || CAT_META['Other']).icon;

  // Sparkline: generate from monthly expense data
  const md = monthlyData();
  if (md.expenses.length > 1) {
    const max = Math.max(...md.expenses, 1);
    const pts = md.expenses.map((v,i) => {
      const x = (i / (md.expenses.length-1)) * 400;
      const y = 90 - (v / max) * 80;
      return `${x},${y}`;
    });
    const sparkline = document.getElementById('insight-sparkline');
    if (sparkline) sparkline.setAttribute('d', `M${pts.join(' L')}`);
  }

  // Recurring (top subscriptions/repeated)
  const expenseTxs = state.transactions.filter(t=>t.type==='expense');
  const descMap = {};
  expenseTxs.forEach(t => { descMap[t.description] = (descMap[t.description]||0) + t.amount; });
  const recurring = Object.entries(descMap).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const recEl = document.getElementById('insight-recurring');
  if (recEl) {
    recEl.innerHTML = recurring.map(([desc, amt]) => `
      <div class="flex justify-between items-center">
        <span class="text-[13px] font-body text-on-surface/80 truncate mr-2">${esc(desc)}</span>
        <span class="text-[13px] font-headline font-bold text-on-surface flex-shrink-0">${fmt(amt)}</span>
      </div>`).join('');
  }

  // Health text
  const healthEl = document.getElementById('insight-health-text');
  if (healthEl) {
    const savPct = parseFloat(sr);
    const topCatPhrasing = topCat !== '—' ? `Your highest spending category is <span class="text-primary font-bold">${esc(topCat)}</span> at ${fmt(topAmt)}.` : '';
    const advice = savPct >= 20
      ? `Your savings rate of ${sr}% is excellent — you're saving well above the recommended 20%. ${topCatPhrasing} Consider reallocating surplus into long-term investments.`
      : savPct >= 10
      ? `Your savings rate of ${sr}% is decent. ${topCatPhrasing} Pushing above 20% will significantly improve your long-term financial health.`
      : `Your savings rate of ${sr}% needs attention. ${topCatPhrasing} Focus on reducing discretionary spending to free up more income for savings.`;
    healthEl.innerHTML = advice;
  }
}

// ── MODAL – ADD/EDIT ──────────────────────────────────────────────────────
function openModal(id) {
  state.editingId = id || null;
  const isEdit = !!id;
  const today  = new Date().toISOString().split('T')[0];
  setText('modal-title', isEdit ? 'Edit Transaction' : 'Add Transaction');
  setText('form-submit-btn', isEdit ? 'Save Changes' : 'Add Transaction');
  document.getElementById('form-date').value = today;
  if (isEdit) {
    const tx = state.transactions.find(t=>t.id===id);
    if (!tx) return;
    document.getElementById('form-description').value = tx.description;
    document.getElementById('form-amount').value       = tx.amount;
    document.getElementById('form-date').value         = tx.date;
    document.getElementById('form-type').value         = tx.type;
    updateCategoryOptions();
    document.getElementById('form-category').value = tx.category;
  } else {
    document.getElementById('tx-form').reset();
    document.getElementById('form-date').value  = today;
    document.getElementById('form-type').value  = 'expense';
    updateCategoryOptions();
  }
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('form-description').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  state.editingId = null;
}
function closeModalOnOverlay(e) { if (e.target===document.getElementById('modal-overlay')) closeModal(); }

function updateCategoryOptions() {
  const type = document.getElementById('form-type').value;
  document.getElementById('form-category').innerHTML =
    (CATEGORIES[type]||[]).map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
}

function submitTransaction(e) {
  e.preventDefault();
  const description = document.getElementById('form-description').value.trim();
  const amount      = parseFloat(document.getElementById('form-amount').value);
  const date        = document.getElementById('form-date').value;
  const type        = document.getElementById('form-type').value;
  const category    = document.getElementById('form-category').value;
  if (!description || isNaN(amount) || amount <= 0 || !date) return;
  if (state.editingId) {
    const idx = state.transactions.findIndex(t=>t.id===state.editingId);
    if (idx !== -1) state.transactions[idx] = { ...state.transactions[idx], description, amount, date, type, category };
    showToast('✅ Transaction updated', 'success');
  } else {
    state.transactions.unshift({ id:uuid(), description, amount, date, type, category });
    showToast('✅ Transaction added', 'success');
  }
  persist(); closeModal();
  if (state.currentPage === 'dashboard')    renderDashboard();
  if (state.currentPage === 'transactions') renderTransactions();
  if (state.currentPage === 'insights')     renderInsights();
}

// ── MODAL – DELETE ────────────────────────────────────────────────────────
function openDeleteModal(id) {
  state.deletingId = id;
  document.getElementById('delete-overlay').classList.add('open');
}
function closeDeleteModal() {
  document.getElementById('delete-overlay').classList.remove('open');
  state.deletingId = null;
}
function closeDeleteOnOverlay(e) { if (e.target===document.getElementById('delete-overlay')) closeDeleteModal(); }
function confirmDelete() {
  if (!state.deletingId) return;
  state.transactions = state.transactions.filter(t=>t.id!==state.deletingId);
  persist(); closeDeleteModal();
  showToast('🗑️ Transaction deleted', 'success');
  if (state.currentPage === 'dashboard')    renderDashboard();
  if (state.currentPage === 'transactions') renderTransactions();
  if (state.currentPage === 'insights')     renderInsights();
}

// ── TOAST ─────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type='success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

// ── SETTINGS DROPDOWN ─────────────────────────────────────────────────────
function toggleSettings(e) {
  e.stopPropagation();
  document.getElementById('settings-dropdown').classList.toggle('open');
}
function closeSettings() {
  document.getElementById('settings-dropdown')?.classList.remove('open');
}

let _theme = localStorage.getItem('zv_theme') || 'dark';

function setTheme(mode) {
  _theme = mode;
  localStorage.setItem('zv_theme', mode);
  const html = document.documentElement;
  if (mode === 'light') { html.classList.add('light'); html.classList.remove('dark'); }
  else                  { html.classList.add('dark');  html.classList.remove('light'); }
  const td = document.getElementById('toggle-dark');
  const tl = document.getElementById('toggle-light');
  if (td) td.classList.toggle('on', mode === 'dark');
  if (tl) tl.classList.toggle('on', mode === 'light');
  closeSettings();
  showToast(mode === 'dark' ? '🌙 Dark mode on' : '☀️ Light mode on');
}

function logOut() {
  closeSettings();
  showToast('👋 Logged out successfully');
  setTimeout(() => {
    localStorage.removeItem('zv_tx');
    localStorage.removeItem('zv_role');
    localStorage.removeItem('zv_theme');
    state.transactions = SEED; state.role = 'viewer'; _theme = 'dark';
    setTheme('dark'); updateRoleUI(); navigateTo('dashboard');
  }, 1200);
}

// Close when clicking outside
document.addEventListener('click', e => {
  if (!document.getElementById('settings-wrap')?.contains(e.target)) closeSettings();
});

// ── KEYBOARD ──────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeDeleteModal(); closeSidebar(); }
});

// ── INIT ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const datEl = document.getElementById('header-date');
  if (datEl) datEl.textContent = new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' });
  // Restore theme
  const saved = localStorage.getItem('zv_theme') || 'dark';
  const td = document.getElementById('toggle-dark');
  const tl = document.getElementById('toggle-light');
  if (saved === 'light') {
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');
    if (td) td.classList.remove('on');
    if (tl) tl.classList.add('on');
  }
  updateRoleUI();
  navigateTo('dashboard');
});
