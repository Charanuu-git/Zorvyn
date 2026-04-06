'use strict';

// ── PER-ACCOUNT STORAGE ───────────────────────────────────────────────────
// zv_session   → current username (string | null)
// zv_accounts  → { [username]: { password, transactions, role } }

const DEMO_ACCOUNTS = {
  alex:   { password: 'demo123', role: 'viewer' },
  morgan: { password: 'admin123', role: 'admin'  },
};

function getAccounts() {
  return JSON.parse(localStorage.getItem('zv_accounts') || '{}');
}
function saveAccounts(accounts) {
  localStorage.setItem('zv_accounts', JSON.stringify(accounts));
}

/** Returns the stored account object for a username, or null if not found. */
function findAccount(username) {
  const accounts = getAccounts();
  return accounts[username] || null;
}

/** Creates a new account entry (first login = new user with SEED data). */
function createAccount(username, password, role) {
  const accounts = getAccounts();
  accounts[username] = { password, role: role || 'viewer', transactions: SEED };
  saveAccounts(accounts);
  return accounts[username];
}

/** Persists current state back to the logged-in account. */
const persist = () => {
  const username = localStorage.getItem('zv_session');
  if (!username) return;
  const accounts = getAccounts();
  if (accounts[username]) {
    accounts[username].transactions = state.transactions;
    accounts[username].role         = state.role;
    saveAccounts(accounts);
  }
};

// ── STATE ─────────────────────────────────────────────────────────────────
let state = {
  transactions: [],
  role: 'viewer',
  currentPage: 'dashboard',
  editingId: null,
  deletingId: null,
  trendChart: null,
  donutChart: null,
};

const uuid = () => 't' + Date.now() + Math.random().toString(36).slice(2, 7);

// ── HELPERS ───────────────────────────────────────────────────────────────
const fmt      = n  => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtD     = s  => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const monthKey = s  => { const d = new Date(s); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };
const esc      = s  => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const setText  = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

// ── COMPUTED ──────────────────────────────────────────────────────────────
function summary(txs) {
  const income   = txs.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const expenses = txs.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  return { income, expenses, balance: income - expenses, savings: income > 0 ? ((income - expenses) / income * 100) : 0 };
}

function monthlyData() {
  const map = {};
  state.transactions.forEach(t => {
    const k = monthKey(t.date);
    if (!map[k]) map[k] = { income: 0, expenses: 0 };
    t.type === 'income' ? map[k].income += t.amount : map[k].expenses += t.amount;
  });
  const keys = Object.keys(map).sort();
  return {
    labels:   keys.map(k => { const [y,m] = k.split('-'); return new Date(+y, +m-1).toLocaleString('en-US', { month: 'short', year: '2-digit' }); }),
    income:   keys.map(k => map[k].income),
    expenses: keys.map(k => map[k].expenses),
  };
}

function categoryBreakdown() {
  const map = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
  return { labels: sorted.map(e => e[0]), values: sorted.map(e => e[1]) };
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
}

function lastMonthKey() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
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
