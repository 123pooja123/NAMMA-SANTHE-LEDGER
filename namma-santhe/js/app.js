/**
 * NAMMA-SANTHE LEDGER — Main App Logic
 * All FR requirements implemented
 */

// ── STATE ─────────────────────────────────────────────────
let currentLang = 'en';
let txnAmount = '';
let payAmount = '';
let selectedCustomerId = null; // for detail modal
let deleteTargetId = null;

// ── INIT ─────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Seed demo data if first run
  if (DB.getCustomers().length === 0) seedDemoData();

  setTimeout(() => {
    document.getElementById('splash').style.opacity = '0';
    setTimeout(() => {
      document.getElementById('splash').style.display = 'none';
      document.getElementById('app').classList.remove('hidden');
      refreshAll();
    }, 600);
  }, 1600);
});

function seedDemoData() {
  const c1 = DB.addCustomer('Lakshmi Devi', '9876543210');
  const c2 = DB.addCustomer('Raju Naik', '9845001122');
  const c3 = DB.addCustomer('Savitha Bai', '9741234567');
  DB.addTransaction(c1, 'credit', 350, 'Vegetables');
  DB.addTransaction(c1, 'credit', 120, 'Snacks');
  DB.addTransaction(c2, 'credit', 500, 'Bangles');
  DB.addTransaction(c2, 'payment', 200, 'Partial payment');
  DB.addTransaction(c3, 'credit', 80, 'Flowers');
}

// ── REFRESH ──────────────────────────────────────────────
function refreshAll() {
  refreshHomeStats();
  refreshCustomerList();
  refreshLedger();
  refreshSummary();
  populateCustomerDropdowns();
}

function refreshHomeStats() {
  const dues = DB.getTotalDues();
  const summary = DB.getTodaySummary();
  const count = DB.getCustomers().length;
  animateCount('totalDues', dues, true);
  animateCount('todayCash', summary.cash, true);
  animateCount('todayUdari', summary.udari, true);
  document.getElementById('customerCount').textContent = count;
}

function animateCount(id, val, rupee) {
  const el = document.getElementById(id);
  const prefix = rupee ? '₹' : '';
  el.textContent = prefix + Math.round(val).toLocaleString('en-IN');
}

function refreshCustomerList(filter = '') {
  const container = document.getElementById('customerList');
  const customers = DB.getCustomers();
  const filtered = filter
    ? customers.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()))
    : customers;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">👤</div><div class="empty-text">${filter ? 'No customer found' : 'No customers yet. Add your first customer!'}</div></div>`;
    return;
  }

  container.innerHTML = filtered.map(c => {
    const due = DB.getCustomerBalance(c.id);
    const initial = c.name.charAt(0).toUpperCase();
    return `
      <div class="customer-card ${due > 0 ? 'has-due' : 'no-due'}" onclick="openCustomerDetail('${c.id}')">
        <div class="customer-avatar">${initial}</div>
        <div class="customer-info">
          <div class="customer-name">${escHtml(c.name)}</div>
          <div class="customer-phone">${c.phone || '—'}</div>
        </div>
        <div class="customer-due-badge ${due === 0 ? 'zero' : ''}">₹${Math.round(due).toLocaleString('en-IN')}</div>
      </div>`;
  }).join('');
}

function refreshLedger(filter = '') {
  const container = document.getElementById('ledgerList');
  const txns = DB.getTransactions().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const filtered = filter
    ? txns.filter(t => {
        const c = DB.getCustomerById(t.customerId);
        return c && c.name.toLowerCase().includes(filter.toLowerCase());
      })
    : txns;

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">No transactions yet.</div></div>`;
    return;
  }

  container.innerHTML = filtered.map(t => {
    const c = DB.getCustomerById(t.customerId);
    const name = c ? c.name : 'Unknown';
    const date = formatDate(t.createdAt);
    const typeLabel = t.type === 'credit' ? 'Udari' : 'Payment';
    return `
      <div class="ledger-item ${t.type}">
        <div class="ledger-dot ${t.type}"></div>
        <div class="ledger-info">
          <div class="ledger-customer">${escHtml(name)}</div>
          <div class="ledger-meta">${typeLabel} · ${date}${t.note ? ' · ' + escHtml(t.note) : ''}</div>
        </div>
        <div class="ledger-amount ${t.type}">${t.type === 'credit' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN')}</div>
      </div>`;
  }).join('');
}

function refreshSummary() {
  const summary = DB.getTodaySummary();
  const todayTxns = DB.getTodayTransactions();
  document.getElementById('reportDate').textContent = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.getElementById('sumTotalSales').textContent = '₹' + Math.round(summary.totalSales).toLocaleString('en-IN');
  document.getElementById('sumCash').textContent = '₹' + Math.round(summary.cash).toLocaleString('en-IN');
  document.getElementById('sumPending').textContent = '₹' + Math.round(DB.getTotalDues()).toLocaleString('en-IN');
  document.getElementById('sumTransactions').textContent = summary.count;

  const todayList = document.getElementById('todayTransList');
  if (todayTxns.length === 0) {
    todayList.innerHTML = `<div class="empty-state"><div class="empty-icon">☀️</div><div class="empty-text">No transactions today yet.</div></div>`;
    return;
  }
  todayList.innerHTML = todayTxns.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).map(t => {
    const c = DB.getCustomerById(t.customerId);
    const name = c ? c.name : 'Unknown';
    return `
      <div class="ledger-item ${t.type}">
        <div class="ledger-dot ${t.type}"></div>
        <div class="ledger-info">
          <div class="ledger-customer">${escHtml(name)}</div>
          <div class="ledger-meta">${t.type === 'credit' ? 'Udari' : 'Payment'}${t.note ? ' · ' + escHtml(t.note) : ''}</div>
        </div>
        <div class="ledger-amount ${t.type}">${t.type === 'credit' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN')}</div>
      </div>`;
  }).join('');
}

// ── CUSTOMER CRUD ────────────────────────────────────────
function addCustomer() {
  const name = document.getElementById('newCustomerName').value.trim();
  const phone = document.getElementById('newCustomerPhone').value.trim();
  if (!name) { showToast('Please enter a customer name'); return; }
  if (phone && !/^\d{10}$/.test(phone)) { showToast('Enter a valid 10-digit phone number'); return; }
  DB.addCustomer(name, phone);
  document.getElementById('newCustomerName').value = '';
  document.getElementById('newCustomerPhone').value = '';
  closeModal('modal-add-customer');
  refreshAll();
  showToast('✅ Customer added!');
}

function openCustomerDetail(id) {
  selectedCustomerId = id;
  deleteTargetId = id;
  const c = DB.getCustomerById(id);
  if (!c) return;
  const due = DB.getCustomerBalance(id);
  document.getElementById('detailName').textContent = c.name;
  document.getElementById('detailDue').textContent = '₹' + Math.round(due).toLocaleString('en-IN');
  document.getElementById('detailPhone').textContent = c.phone || '—';

  // wa button
  const waBtn = document.getElementById('waBtn');
  waBtn.style.display = (c.phone && due > 0) ? 'flex' : 'none';

  // transactions
  const txns = DB.getCustomerTransactions(id);
  const list = document.getElementById('detailTxnList');
  if (txns.length === 0) {
    list.innerHTML = `<div class="empty-state" style="padding:1rem 0"><div class="empty-text">No transactions yet.</div></div>`;
  } else {
    list.innerHTML = txns.map(t => `
      <div class="ledger-item ${t.type}">
        <div class="ledger-dot ${t.type}"></div>
        <div class="ledger-info">
          <div class="ledger-customer" style="font-size:0.82rem">${t.type === 'credit' ? 'Udari' : 'Payment'}${t.note ? ' · ' + escHtml(t.note) : ''}</div>
          <div class="ledger-meta">${formatDate(t.createdAt)}</div>
        </div>
        <div class="ledger-amount ${t.type}" style="font-size:0.88rem">${t.type==='credit'?'+':'-'}₹${t.amount.toLocaleString('en-IN')}</div>
      </div>`).join('');
  }
  openModal('modal-customer-detail');
}

function deleteCustomer() {
  if (!deleteTargetId) return;
  if (!confirm('Delete this customer and all their transactions?')) return;
  DB.deleteCustomer(deleteTargetId);
  closeModal('modal-customer-detail');
  refreshAll();
  showToast('🗑️ Customer deleted');
}

// ── TRANSACTIONS ─────────────────────────────────────────
function addTransaction() {
  const custId = document.getElementById('txnCustomer').value;
  const amount = parseInt(txnAmount);
  const note = document.getElementById('txnNote').value.trim();
  if (!custId) { showToast('Please select a customer'); return; }
  if (!amount || amount <= 0) { showToast('Please enter an amount'); return; }
  DB.addTransaction(custId, 'credit', amount, note);
  txnAmount = '';
  document.getElementById('txnAmountDisplay').textContent = '₹0';
  document.getElementById('txnNote').value = '';
  document.getElementById('txnCustomer').value = '';
  closeModal('modal-add-transaction');
  refreshAll();
  showToast('✅ Udari recorded!');
}

function receivePayment() {
  const custId = document.getElementById('payCustomer').value;
  const amount = parseInt(payAmount);
  if (!custId) { showToast('Please select a customer'); return; }
  if (!amount || amount <= 0) { showToast('Please enter an amount'); return; }
  const due = DB.getCustomerBalance(custId);
  if (amount > due) { showToast('Amount cannot exceed outstanding due (₹' + Math.round(due) + ')'); return; }
  DB.addTransaction(custId, 'payment', amount, 'Payment received');
  payAmount = '';
  document.getElementById('payAmountDisplay').textContent = '₹0';
  document.getElementById('payCustomer').value = '';
  document.getElementById('payDueBadge').style.display = 'none';
  closeModal('modal-payment');
  refreshAll();
  showToast('💸 Payment logged!');
}

function updatePayBalance() {
  const custId = document.getElementById('payCustomer').value;
  const badge = document.getElementById('payDueBadge');
  if (!custId) { badge.style.display = 'none'; return; }
  const due = DB.getCustomerBalance(custId);
  badge.style.display = 'inline-flex';
  document.getElementById('payDueAmt').textContent = '₹' + Math.round(due).toLocaleString('en-IN');
}

// ── NUMPAD (Transaction) ─────────────────────────────────
function numpadPress(key) {
  if (txnAmount.length >= 7) return;
  if (key === '00' && txnAmount === '') return;
  txnAmount += key;
  document.getElementById('txnAmountDisplay').textContent = '₹' + parseInt(txnAmount || '0').toLocaleString('en-IN');
}
function numpadDelete() {
  txnAmount = txnAmount.slice(0, -1);
  document.getElementById('txnAmountDisplay').textContent = '₹' + (txnAmount ? parseInt(txnAmount).toLocaleString('en-IN') : '0');
}

// ── NUMPAD (Payment) ─────────────────────────────────────
function numpadPress2(key) {
  if (payAmount.length >= 7) return;
  if (key === '00' && payAmount === '') return;
  payAmount += key;
  document.getElementById('payAmountDisplay').textContent = '₹' + parseInt(payAmount || '0').toLocaleString('en-IN');
}
function numpadDelete2() {
  payAmount = payAmount.slice(0, -1);
  document.getElementById('payAmountDisplay').textContent = '₹' + (payAmount ? parseInt(payAmount).toLocaleString('en-IN') : '0');
}

// ── WHATSAPP ─────────────────────────────────────────────
function sendWhatsApp() {
  if (!selectedCustomerId) return;
  const c = DB.getCustomerById(selectedCustomerId);
  const due = DB.getCustomerBalance(selectedCustomerId);
  if (!c || !c.phone) { showToast('No phone number saved for this customer'); return; }
  const msgEn = `ನಮಸ್ಕಾರ ${c.name} ಅವರೇ 🙏\n\nNamma Santhe ledger ಪ್ರಕಾರ, ನಿಮ್ಮ ಬಾಕಿ ₹${Math.round(due).toLocaleString('en-IN')} ಇದೆ.\n\nAs per our Santhe ledger, your outstanding due is ₹${Math.round(due).toLocaleString('en-IN')}.\n\nPlease pay at your earliest convenience. 🙏\n\n— Namma Santhe`;
  const url = `https://wa.me/91${c.phone}?text=${encodeURIComponent(msgEn)}`;
  window.open(url, '_blank');
}

// ── SEARCH / FILTER ──────────────────────────────────────
function filterCustomers() {
  refreshCustomerList(document.getElementById('searchInput').value);
}
function filterLedger() {
  refreshLedger(document.getElementById('ledgerSearch').value);
}

// ── POPULATE DROPDOWNS ────────────────────────────────────
function populateCustomerDropdowns() {
  const customers = DB.getCustomers();
  const opts = customers.map(c => `<option value="${c.id}">${escHtml(c.name)}</option>`).join('');
  document.getElementById('txnCustomer').innerHTML = `<option value="">-- Select Customer --</option>${opts}`;
  document.getElementById('payCustomer').innerHTML = `<option value="">-- Select Customer --</option>${opts}`;
}

// ── NAVIGATION ────────────────────────────────────────────
function showPage(name, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  btn.classList.add('active');
  if (name === 'summary') refreshSummary();
  if (name === 'ledger') refreshLedger(document.getElementById('ledgerSearch').value);
}

// ── MODALS ────────────────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
function closeModalOutside(e, id) {
  if (e.target.id === id) closeModal(id);
}

// ── LANGUAGE TOGGLE ──────────────────────────────────────
function toggleLang() {
  currentLang = currentLang === 'en' ? 'kn' : 'en';
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = currentLang === 'en' ? el.dataset.en : el.dataset.kn;
  });
  document.getElementById('searchInput').placeholder = currentLang === 'en' ? 'Search customer...' : 'ಗ್ರಾಹಕರ ಹೆಸರು ಹುಡುಕಿ...';
  document.getElementById('chatInput').placeholder = currentLang === 'en' ? 'Type or speak your question...' : 'ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ...';
  document.getElementById('welcomeMsg').textContent = currentLang === 'en'
    ? 'Hello! 🙏 I\'m your Namma-Santhe AI assistant. Ask me about your dues, customers, or how to use the app!'
    : 'ನಮಸ್ಕಾರ! 🙏 ನಾನು ನಿಮ್ಮ Namma-Santhe AI ಸಹಾಯಕ. ನಿಮ್ಮ ಬಾಕಿ, ಗ್ರಾಹಕರ ಬಗ್ಗೆ ಕೇಳಿ!';
  showToast(currentLang === 'en' ? '🇮🇳 English mode' : '🇮🇳 ಕನ್ನಡ ಮೋಡ್');
}

// ── TOAST ─────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.add('hidden'), 2800);
}

// ── HELPERS ──────────────────────────────────────────────
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
}
