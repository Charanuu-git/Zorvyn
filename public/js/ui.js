'use strict';

// ── PAGE NAVIGATION ───────────────────────────────────────────────────────
const PAGE_LABELS = { dashboard: 'Dashboard', transactions: 'Transactions', insights: 'Insights' };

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

// ── ROLE / ACCESS ─────────────────────────────────────────────────────────
function toggleRole() {
  state.role = state.role === 'viewer' ? 'admin' : 'viewer';
  persist();
  updateRoleUI();
  if (state.currentPage === 'transactions') renderTransactions();
  if (state.currentPage === 'dashboard')    renderDashboard();
  showToast(state.role === 'admin' ? '🔐 Admin mode enabled' : '👁️ Viewer mode');
}

function updateRoleUI() {
  const isAdmin = state.role === 'admin';
  const lbl   = document.getElementById('role-label');
  const badge = document.getElementById('role-badge');
  const ddLbl = document.getElementById('dd-role-label');
  if (lbl)   lbl.textContent   = isAdmin ? 'Admin' : 'Premium Tier';
  if (ddLbl) ddLbl.textContent = isAdmin ? 'Switch to Viewer' : 'Switch to Admin';
  if (badge) { isAdmin ? badge.classList.add('admin') : badge.classList.remove('admin'); }
  // Update sidebar username / avatar
  const username = localStorage.getItem('zv_session') || '';
  const avatarEl = document.getElementById('sidebar-avatar');
  const nameEl   = document.getElementById('sidebar-username');
  if (avatarEl) avatarEl.textContent = username.slice(0,2).toUpperCase() || '?';
  if (nameEl)   nameEl.textContent   = username.charAt(0).toUpperCase() + username.slice(1) || 'Guest';
}

// ── LOGIN / SESSION ────────────────────────────────────────────────────
function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-root').classList.remove('hidden');
}
function showLogin() {
  document.getElementById('app-root').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  document.getElementById('login-error').textContent = '';
}

function fillDemo(user, pass) {
  document.getElementById('login-username').value = user;
  document.getElementById('login-password').value = pass;
  document.getElementById('login-username').focus();
}

function doLogin(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');
  if (!username) { errEl.textContent = 'Please enter a username.'; return; }
  if (password.length < 4) { errEl.textContent = 'Password must be at least 4 characters.'; return; }

  let account = findAccount(username);
  if (account) {
    // Existing account — verify password
    if (account.password !== password) { errEl.textContent = 'Incorrect password.'; return; }
  } else {
    // New account — check demo credentials or create fresh
    const demo = DEMO_ACCOUNTS[username];
    if (demo && demo.password !== password) { errEl.textContent = 'Incorrect password for demo account.'; return; }
    account = createAccount(username, password, demo ? demo.role : 'viewer');
  }

  // Mount account into state
  state.transactions = account.transactions || SEED;
  state.role         = account.role || 'viewer';
  // Destroy chart instances so they reinitialise with fresh data
  if (state.trendChart) { state.trendChart.destroy(); state.trendChart = null; }
  if (state.donutChart) { state.donutChart.destroy(); state.donutChart = null; }

  localStorage.setItem('zv_session', username);
  updateRoleUI();
  showApp();
  navigateTo('dashboard');
}

// ── HEADER SEARCH ─────────────────────────────────────────────────────────
function onHeaderSearch() {
  if (state.currentPage !== 'transactions') navigateTo('transactions');
  else filterTransactions();
}

// ── THEME ─────────────────────────────────────────────────────────────────
let _theme = localStorage.getItem('zv_theme') || 'dark';

function syncToggleUI() {
  const btn  = document.getElementById('theme-toggle-btn');
  const knob = document.getElementById('theme-toggle-knob');
  if (!btn || !knob) return;
  if (_theme === 'dark') {
    btn.style.background = '#2a2a2a';
    knob.style.transform = 'translateX(20px)';
  } else {
    btn.style.background = '#f59e0b';
    knob.style.transform = 'translateX(0)';
  }
}

function applyTheme(mode) {
  _theme = mode;
  localStorage.setItem('zv_theme', mode);
  const html = document.documentElement;
  if (mode === 'light') { html.classList.add('light'); html.classList.remove('dark'); }
  else                  { html.classList.add('dark');  html.classList.remove('light'); }
  syncToggleUI();
}

function toggleTheme() {
  applyTheme(_theme === 'dark' ? 'light' : 'dark');
  showToast(_theme === 'dark' ? '🌙 Dark mode on' : '☀️ Light mode on');
}


// ── SETTINGS DROPDOWN ─────────────────────────────────────────────────────
function toggleSettings(e) {
  e.stopPropagation();
  closeNotifications();
  document.getElementById('settings-dropdown').classList.toggle('open');
}
function closeSettings() {
  document.getElementById('settings-dropdown')?.classList.remove('open');
}

// ── NOTIFICATIONS DROPDOWN ──────────────────────────────────────────────────
function toggleNotifications(e) {
  e.stopPropagation();
  closeSettings();
  document.getElementById('notifications-dropdown').classList.toggle('open');
}
function closeNotifications() {
  document.getElementById('notifications-dropdown')?.classList.remove('open');
}

// ── LOG OUT ───────────────────────────────────────────────────────────────
function logOut() {
  closeSettings();
  persist(); // save current state to this account before leaving
  localStorage.removeItem('zv_session');
  // Reset in-memory state
  state.transactions = [];
  state.role = 'viewer';
  if (state.trendChart) { state.trendChart.destroy(); state.trendChart = null; }
  if (state.donutChart) { state.donutChart.destroy(); state.donutChart = null; }
  showLogin();
  showToast('👋 Logged out. Your data is saved.');
}

// ── TOAST ─────────────────────────────────────────────────────────────────
let _toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

// ── GLOBAL KEYBOARD + CLICK LISTENERS ────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeDeleteModal(); closeSidebar(); closeSettings(); closeNotifications(); }
});
document.addEventListener('click', e => {
  if (!document.getElementById('settings-wrap')?.contains(e.target)) closeSettings();
  if (!document.getElementById('notifications-wrap')?.contains(e.target)) closeNotifications();
});

// ── PROFILE MODAL ─────────────────────────────────────────────────────────
function openProfileModal() {
  const username = localStorage.getItem('zv_session') || 'Guest';
  const isAdmin  = state.role === 'admin';

  // Populate avatar & name
  const initials = username.slice(0, 2).toUpperCase();
  document.getElementById('profile-avatar-lg').textContent = initials;
  document.getElementById('profile-name').textContent =
    username.charAt(0).toUpperCase() + username.slice(1);
  document.getElementById('profile-handle').textContent = '@' + username.toLowerCase();

  // Role badge
  const badge = document.getElementById('profile-role-badge');
  badge.textContent = isAdmin ? 'Admin' : 'Viewer';
  badge.style.cssText = isAdmin
    ? 'background:rgba(255,83,91,0.15);color:#ff535b;border:1px solid rgba(255,83,91,0.25)'
    : 'background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.2)';

  // Account stats from state
  const txs     = state.transactions || [];
  const income  = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const net     = income - expense;
  const fmtK    = v => v >= 1000 ? '$' + (v / 1000).toFixed(1) + 'k' : '$' + v.toFixed(0);

  document.getElementById('pstat-txcount').textContent = txs.length;
  document.getElementById('pstat-income').textContent  = fmtK(income);
  document.getElementById('pstat-expense').textContent = fmtK(expense);
  const netEl = document.getElementById('pstat-net');
  netEl.textContent = (net >= 0 ? '+' : '-') + '$' + Math.abs(net).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  netEl.style.color = net >= 0 ? '#10b981' : '#ff535b';

  document.getElementById('profile-overlay').classList.add('open');
}

function closeProfileModal() {
  document.getElementById('profile-overlay').classList.remove('open');
}

function closeProfileOnOverlay(e) {
  if (e.target === document.getElementById('profile-overlay')) closeProfileModal();
}
