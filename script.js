'use strict';

const STORAGE_KEY = 'pocket-ledger-transactions-v1';
const THEME_KEY = 'pocket-ledger-theme-v1';
const CURRENCY_API = 'https://open.er-api.com/v6/latest/USD';
const CATEGORY_ICONS = {
  'Food & Dining': '◉', Transport: '↗', Shopping: '◇', 'Bills & Utilities': '▤',
  Health: '＋', Entertainment: '♫', Salary: '▣', Freelance: '✳', Other: '◌'
};
const elements = Object.fromEntries([
  'transaction-form', 'transaction-id', 'description', 'amount', 'type', 'category', 'date',
  'description-error', 'amount-error', 'date-error', 'form-error', 'submit-button', 'cancel-edit',
  'balance-total', 'income-total', 'expense-total', 'balance-note', 'transaction-list',
  'transaction-count', 'search-input', 'filter-type', 'category-chart', 'export-button',
  'theme-toggle', 'theme-icon', 'today-label', 'toast', 'delete-dialog', 'confirm-delete',
  'currency-select', 'convert-button', 'conversion-result'
].map((id) => [id, document.getElementById(id)]));

let transactions = loadTransactions();
let pendingDeleteId = null;
let toastTimer;

function todayISO() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(isValidTransaction) : [];
  } catch (error) {
    console.warn('Saved transactions could not be read.', error);
    return [];
  }
}

function isValidTransaction(item) {
  return item && typeof item.id === 'string' && typeof item.description === 'string' &&
    Number.isFinite(Number(item.amount)) && Number(item.amount) > 0 &&
    ['income', 'expense'].includes(item.type) && typeof item.category === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date);
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    showToast('Could not save changes in this browser.');
    console.error('Transaction storage failed.', error);
  }
}

function formatMoney(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function calculateTotals(items = transactions) {
  return items.reduce((totals, { amount, type }) => {
    totals[type] += Number(amount);
    return totals;
  }, { income: 0, expense: 0 });
}

function updateSummary() {
  const { income, expense } = calculateTotals();
  const balance = income - expense;
  elements['balance-total'].textContent = formatMoney(balance);
  elements['income-total'].textContent = formatMoney(income);
  elements['expense-total'].textContent = formatMoney(expense);
  elements['balance-note'].textContent = balance < 0 ? 'Expenses are above your income' : 'Your finances at a glance';
}

function visibleTransactions() {
  const query = elements['search-input'].value.trim().toLowerCase();
  const type = elements['filter-type'].value;
  return [...transactions]
    .filter((item) => type === 'all' || item.type === type)
    .filter((item) => `${item.description} ${item.category}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function renderTransactions() {
  const items = visibleTransactions();
  elements['transaction-count'].textContent = String(transactions.length);
  if (items.length === 0) {
    const hasFilter = transactions.length > 0;
    elements['transaction-list'].innerHTML = `<div class="empty-state"><div><span class="empty-illustration" aria-hidden="true">${hasFilter ? '⌕' : '＋'}</span><strong>${hasFilter ? 'No matching transactions' : 'Nothing here just yet'}</strong><p>${hasFilter ? 'Try adjusting your search or filter.' : 'Add your first transaction to get started.'}</p></div></div>`;
    return;
  }
  elements['transaction-list'].innerHTML = items.map((item) => {
    const sign = item.type === 'income' ? '+' : '−';
    const label = item.type === 'income' ? 'Income' : 'Expense';
    return `<article class="transaction-row"><div class="transaction-main"><span class="transaction-icon" aria-hidden="true">${CATEGORY_ICONS[item.category] || '◌'}</span><div class="transaction-info"><strong>${escapeHTML(item.description)}</strong><span class="transaction-meta">${escapeHTML(item.category)} · ${formatDate(item.date)}</span></div></div><span class="transaction-amount ${item.type}">${sign}${formatMoney(Number(item.amount))}</span><div class="row-actions"><button class="row-action" type="button" data-edit="${escapeHTML(item.id)}" aria-label="Edit ${escapeHTML(item.description)}" title="Edit">✎</button><button class="row-action delete" type="button" data-delete="${escapeHTML(item.id)}" aria-label="Delete ${escapeHTML(item.description)}" title="Delete">×</button></div></article>`;
  }).join('');
}

function renderCategoryChart() {
  const totals = transactions.filter((item) => item.type === 'expense').reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + Number(item.amount);
    return result;
  }, {});
  const categories = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  if (!categories.length) {
    elements['category-chart'].innerHTML = '<p class="chart-empty">Your spending breakdown will appear here.</p>';
    return;
  }
  const max = categories[0][1];
  elements['category-chart'].innerHTML = categories.map(([name, value]) => `<div class="category-row"><span class="category-name">${escapeHTML(name)}</span><span class="bar-track" role="img" aria-label="${Math.round(value / max * 100)} percent"><span class="bar-fill" style="display:block;width:${Math.max(4, value / max * 100)}%"></span></span><span class="category-value">${formatMoney(value)}</span></div>`).join('');
}

function render() {
  updateSummary();
  renderTransactions();
  renderCategoryChart();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function validateForm() {
  const description = elements.description.value.trim();
  const amount = Number(elements.amount.value);
  let valid = true;
  elements['description-error'].textContent = '';
  elements['amount-error'].textContent = '';
  elements['date-error'].textContent = '';
  elements['form-error'].textContent = '';
  if (!description) { elements['description-error'].textContent = 'Please enter a description.'; valid = false; }
  if (!Number.isFinite(amount) || amount <= 0) { elements['amount-error'].textContent = 'Enter an amount greater than zero.'; valid = false; }
  if (!elements.date.value) { elements['date-error'].textContent = 'Please choose a date.'; valid = false; }
  if (elements.date.value && elements.date.value > todayISO()) { elements['date-error'].textContent = 'Date cannot be in the future.'; valid = false; }
  if (!valid) elements['form-error'].textContent = 'Please fix the highlighted fields.';
  return valid;
}

function resetForm() {
  elements['transaction-form'].reset();
  elements['transaction-id'].value = '';
  elements.date.value = todayISO();
  elements['submit-button'].innerHTML = '<span aria-hidden="true">＋</span> Add transaction';
  elements['cancel-edit'].classList.add('hidden');
  ['description-error', 'amount-error', 'date-error', 'form-error'].forEach((id) => { elements[id].textContent = ''; });
}

function handleSubmit(event) {
  event.preventDefault();
  if (!validateForm()) return;
  const editId = elements['transaction-id'].value;
  const entry = {
    id: editId || (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    description: elements.description.value.trim(),
    amount: Math.round(Number(elements.amount.value) * 100) / 100,
    type: elements.type.value,
    category: elements.category.value,
    date: elements.date.value
  };
  if (editId) {
    transactions = transactions.map((item) => item.id === editId ? entry : item);
    showToast('Transaction updated.');
  } else {
    transactions.push(entry);
    showToast('Transaction added.');
  }
  saveTransactions();
  resetForm();
  render();
}

function startEditing(id) {
  const item = transactions.find((transaction) => transaction.id === id);
  if (!item) return;
  elements['transaction-id'].value = item.id;
  elements.description.value = item.description;
  elements.amount.value = item.amount;
  elements.type.value = item.type;
  elements.category.value = item.category;
  elements.date.value = item.date;
  elements['submit-button'].innerHTML = '<span aria-hidden="true">✓</span> Save changes';
  elements['cancel-edit'].classList.remove('hidden');
  elements.description.focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove('visible'), 2300);
}

function exportCSV() {
  if (!transactions.length) { showToast('Add a transaction before exporting.'); return; }
  const columns = ['Description', 'Amount', 'Type', 'Category', 'Date'];
  const rows = transactions.map(({ description, amount, type, category, date }) => [description, amount, type, category, date]);
  const csv = [columns, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  link.download = `pocket-ledger-${todayISO()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('CSV downloaded.');
}

async function convertBalance() {
  const currency = elements['currency-select'].value;
  elements['conversion-result'].textContent = 'Fetching the latest available exchange rate…';
  elements['convert-button'].disabled = true;
  try {
    const response = await fetch(CURRENCY_API);
    if (!response.ok) throw new Error(`Rate service returned ${response.status}`);
    const data = await response.json();
    const rate = data?.rates?.[currency];
    if (!rate) throw new Error('Selected currency is unavailable.');
    const { income, expense } = calculateTotals();
    elements['conversion-result'].textContent = `${formatMoney((income - expense) * rate, currency)} · 1 USD = ${rate.toFixed(4)} ${currency} · ${data.time_last_update_utc || 'latest available rate'}`;
  } catch (error) {
    elements['conversion-result'].textContent = 'Could not fetch a rate. Check your connection and try again.';
    console.error('Currency conversion failed.', error);
  } finally {
    elements['convert-button'].disabled = false;
  }
}

function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  elements['theme-icon'].textContent = theme === 'dark' ? '☼' : '◐';
  elements['theme-toggle'].setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  try { localStorage.setItem(THEME_KEY, theme); } catch (error) { console.warn('Theme preference could not be saved.', error); }
}

function handleDelete(id) {
  pendingDeleteId = id;
  if (typeof elements['delete-dialog'].showModal === 'function') elements['delete-dialog'].showModal();
  else if (window.confirm('Delete this transaction? This action cannot be undone.')) deleteTransaction(id);
}

function deleteTransaction(id) {
  transactions = transactions.filter((item) => item.id !== id);
  if (elements['transaction-id'].value === id) resetForm();
  saveTransactions();
  render();
  showToast('Transaction deleted.');
}

elements['transaction-form'].addEventListener('submit', handleSubmit);
elements['cancel-edit'].addEventListener('click', resetForm);
elements['search-input'].addEventListener('input', renderTransactions);
elements['filter-type'].addEventListener('change', renderTransactions);
elements['transaction-list'].addEventListener('click', (event) => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  if (editButton) startEditing(editButton.dataset.edit);
  if (deleteButton) handleDelete(deleteButton.dataset.delete);
});
elements['delete-dialog'].addEventListener('submit', (event) => {
  if (event.submitter?.value === 'confirm' && pendingDeleteId) deleteTransaction(pendingDeleteId);
  pendingDeleteId = null;
});
elements['export-button'].addEventListener('click', exportCSV);
elements['convert-button'].addEventListener('click', convertBalance);
elements['theme-toggle'].addEventListener('click', () => applyTheme(document.body.classList.contains('dark') ? 'light' : 'dark'));
elements['today-label'].textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
try { applyTheme(localStorage.getItem(THEME_KEY) || 'light'); } catch { applyTheme('light'); }
resetForm();
render();
