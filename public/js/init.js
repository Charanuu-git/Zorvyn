'use strict';

// ── BOOTSTRAP ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Set header date
  const datEl = document.getElementById('header-date');
  if (datEl) datEl.textContent = new Date().toLocaleDateString('en-US', {
    weekday:'long', month:'long', day:'numeric', year:'numeric',
  });

  // Restore saved theme
  const saved = localStorage.getItem('zv_theme') || 'dark';
  applyTheme(saved);

  // Check if a session exists
  const username = localStorage.getItem('zv_session');
  if (username) {
    const account = findAccount(username);
    if (account) {
      // Resume session — load account data
      state.transactions = account.transactions || SEED;
      state.role         = account.role || 'viewer';
      updateRoleUI();
      showApp();
      navigateTo('dashboard');
      return;
    }
    // Session key exists but account was cleared — fall through to login
    localStorage.removeItem('zv_session');
  }

  // No valid session — show login screen, hide app
  document.getElementById('app-root').classList.add('hidden');
  // login-screen is visible by default (no class needed)
});
