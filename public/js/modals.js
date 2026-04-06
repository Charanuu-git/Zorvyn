'use strict';

// ── ADD / EDIT MODAL ──────────────────────────────────────────────────────
function openModal(id) {
  state.editingId = id || null;
  const isEdit = !!id;
  const today  = new Date().toISOString().split('T')[0];
  setText('modal-title',      isEdit ? 'Edit Transaction'  : 'Add Transaction');
  setText('form-submit-btn',  isEdit ? 'Save Changes'      : 'Add Transaction');
  if (isEdit) {
    const tx = state.transactions.find(t => t.id === id);
    if (!tx) return;
    document.getElementById('form-description').value = tx.description;
    document.getElementById('form-amount').value       = tx.amount;
    document.getElementById('form-date').value         = tx.date;
    document.getElementById('form-type').value         = tx.type;
    updateCategoryOptions();
    document.getElementById('form-category').value = tx.category;
  } else {
    document.getElementById('tx-form').reset();
    document.getElementById('form-date').value = today;
    document.getElementById('form-type').value = 'expense';
    updateCategoryOptions();
  }
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('form-description').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  state.editingId = null;
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
}

function updateCategoryOptions() {
  const type = document.getElementById('form-type').value;
  document.getElementById('form-category').innerHTML =
    (CATEGORIES[type] || []).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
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
    const idx = state.transactions.findIndex(t => t.id === state.editingId);
    if (idx !== -1) state.transactions[idx] = { ...state.transactions[idx], description, amount, date, type, category };
    showToast('✅ Transaction updated');
  } else {
    state.transactions.unshift({ id: uuid(), description, amount, date, type, category });
    showToast('✅ Transaction added');
  }

  persist();
  closeModal();
  if (state.currentPage === 'dashboard')    renderDashboard();
  if (state.currentPage === 'transactions') renderTransactions();
  if (state.currentPage === 'insights')     renderInsights();
}

// ── DELETE MODAL ──────────────────────────────────────────────────────────
function openDeleteModal(id) {
  state.deletingId = id;
  document.getElementById('delete-overlay').classList.add('open');
}

function closeDeleteModal() {
  document.getElementById('delete-overlay').classList.remove('open');
  state.deletingId = null;
}

function closeDeleteOnOverlay(e) {
  if (e.target === document.getElementById('delete-overlay')) closeDeleteModal();
}

function confirmDelete() {
  if (!state.deletingId) return;
  state.transactions = state.transactions.filter(t => t.id !== state.deletingId);
  persist();
  closeDeleteModal();
  showToast('🗑️ Transaction deleted');
  if (state.currentPage === 'dashboard')    renderDashboard();
  if (state.currentPage === 'transactions') renderTransactions();
  if (state.currentPage === 'insights')     renderInsights();
}
