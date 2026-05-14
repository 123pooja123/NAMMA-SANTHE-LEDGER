/**
 * NAMMA-SANTHE LEDGER — DB Layer
 * Simulates Room DB using localStorage for persistence
 * Fully offline-first — no internet required for data
 */

const DB = (() => {
  const KEYS = { CUSTOMERS: 'ns_customers', TRANSACTIONS: 'ns_transactions' };

  // ── CUSTOMERS ──────────────────────────────────────────
  function getCustomers() {
    return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]');
  }
  function saveCustomers(list) {
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(list));
  }
  function addCustomer(name, phone) {
    const list = getCustomers();
    const id = 'c_' + Date.now();
    list.push({ id, name, phone, createdAt: new Date().toISOString() });
    saveCustomers(list);
    return id;
  }
  function deleteCustomer(id) {
    let list = getCustomers();
    list = list.filter(c => c.id !== id);
    saveCustomers(list);
    // also remove transactions
    let txns = getTransactions();
    txns = txns.filter(t => t.customerId !== id);
    saveTransactions(txns);
  }
  function getCustomerById(id) {
    return getCustomers().find(c => c.id === id);
  }

  // ── TRANSACTIONS ────────────────────────────────────────
  function getTransactions() {
    return JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
  }
  function saveTransactions(list) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(list));
  }
  function addTransaction(customerId, type, amount, note) {
    const txns = getTransactions();
    const id = 't_' + Date.now();
    txns.push({ id, customerId, type, amount: parseFloat(amount), note: note || '', createdAt: new Date().toISOString() });
    saveTransactions(txns);
    return id;
  }

  // ── COMPUTED ────────────────────────────────────────────
  function getCustomerBalance(customerId) {
    const txns = getTransactions().filter(t => t.customerId === customerId);
    let balance = 0;
    txns.forEach(t => {
      if (t.type === 'credit') balance += t.amount;
      else balance -= t.amount;
    });
    return Math.max(0, balance);
  }
  function getTotalDues() {
    const customers = getCustomers();
    return customers.reduce((sum, c) => sum + getCustomerBalance(c.id), 0);
  }
  function getTodayTransactions() {
    const today = new Date().toDateString();
    return getTransactions().filter(t => new Date(t.createdAt).toDateString() === today);
  }
  function getTodaySummary() {
    const today = getTodayTransactions();
    let totalCredit = 0, totalPayment = 0;
    today.forEach(t => {
      if (t.type === 'credit') totalCredit += t.amount;
      else totalPayment += t.amount;
    });
    return { totalSales: totalCredit + totalPayment, udari: totalCredit, cash: totalPayment, count: today.length };
  }
  function getCustomerTransactions(customerId) {
    return getTransactions().filter(t => t.customerId === customerId)
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return {
    getCustomers, addCustomer, deleteCustomer, getCustomerById,
    getTransactions, addTransaction,
    getCustomerBalance, getTotalDues,
    getTodayTransactions, getTodaySummary, getCustomerTransactions
  };
})();
