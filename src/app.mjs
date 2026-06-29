import {
  ACCOUNT_TYPES,
  buildBalanceSheet,
  buildIncomeStatement,
  buildLedger,
  buildTrialBalance,
  formatCurrency,
  getKpis,
  sumEntries,
  toMoney,
  validateTransaction
} from './accountingEngine.mjs';
import {
  clearWorkspace,
  loadAccounts,
  loadTransactions,
  resetDemoData,
  saveTransactions
} from './storage.mjs';

const state = {
  accounts: loadAccounts(),
  transactions: loadTransactions()
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

document.addEventListener('DOMContentLoaded', () => {
  markCurrentPage();
  bindGlobalActions();
  renderDashboard();
  renderTransactionPage();
  renderReportsPage();
  renderGuidePage();
});

function markCurrentPage() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  $$('.nav-link').forEach((link) => {
    const linkPage = link.getAttribute('href');
    link.classList.toggle('is-active', linkPage === currentPage);
  });
}

function bindGlobalActions() {
  const resetButton = $('[data-action="reset-demo"]');
  const clearButton = $('[data-action="clear-workspace"]');
  const exportButton = $('[data-action="export-csv"]');

  resetButton?.addEventListener('click', () => {
    resetDemoData();
    state.accounts = loadAccounts();
    state.transactions = loadTransactions();
    toast('Datos demo restaurados.');
    rerenderAll();
  });

  clearButton?.addEventListener('click', () => {
    clearWorkspace();
    state.accounts = loadAccounts();
    state.transactions = loadTransactions();
    toast('Área de trabajo limpia.');
    rerenderAll();
  });

  exportButton?.addEventListener('click', () => exportTransactionsToCsv());
}

function rerenderAll() {
  renderDashboard();
  renderTransactionPage();
  renderReportsPage();
}

function renderDashboard() {
  const kpiContainer = $('#kpi-grid');
  const recentContainer = $('#recent-transactions');
  const healthContainer = $('#health-check');

  if (!kpiContainer) return;

  const kpis = getKpis(state.transactions, state.accounts);
  kpiContainer.innerHTML = [
    kpiCard('Asientos registrados', kpis.transactionCount, 'Movimientos contables guardados'),
    kpiCard('Debe total', formatCurrency(kpis.totalDebits), 'Suma general de cargos'),
    kpiCard('Haber total', formatCurrency(kpis.totalCredits), 'Suma general de abonos'),
    kpiCard('Resultado', formatCurrency(kpis.netIncome), kpis.netIncome >= 0 ? 'Utilidad del periodo' : 'Pérdida del periodo')
  ].join('');

  recentContainer.innerHTML = state.transactions
    .slice(-5)
    .reverse()
    .map((transaction) => {
      const totals = sumEntries(transaction.entries);
      return `
        <article class="mini-card">
          <div>
            <strong>${transaction.description}</strong>
            <span>${formatDate(transaction.date)} · ${transaction.entries.length} líneas</span>
          </div>
          <b>${formatCurrency(totals.debit)}</b>
        </article>
      `;
    })
    .join('') || emptyState('Todavía no hay asientos registrados.');

  const trialBalance = buildTrialBalance(state.transactions, state.accounts);
  const balanceSheet = buildBalanceSheet(state.transactions, state.accounts);
  const checks = [
    { label: 'Balanza de comprobación', ok: trialBalance.isBalanced },
    { label: 'Balance general', ok: balanceSheet.isBalanced },
    { label: 'Catálogo de cuentas', ok: state.accounts.length >= 8 }
  ];

  healthContainer.innerHTML = checks.map((check) => `
    <div class="check-row ${check.ok ? 'is-ok' : 'is-warning'}">
      <span>${check.ok ? '✓' : '!'}</span>
      <p>${check.label}</p>
      <strong>${check.ok ? 'Correcto' : 'Revisar'}</strong>
    </div>
  `).join('');
}

function renderTransactionPage() {
  const form = $('#transaction-form');
  const accountOptions = state.accounts
    .map((account) => `<option value="${account.code}">${account.code} · ${account.name}</option>`)
    .join('');

  if (form && !form.dataset.bound) {
    form.dataset.bound = 'true';
    form.addEventListener('submit', handleTransactionSubmit);
    $('[data-action="add-entry-row"]')?.addEventListener('click', () => addEntryRow(accountOptions));
    $('[data-action="load-example"]')?.addEventListener('click', loadExampleIntoForm);
    addEntryRow(accountOptions, { accountCode: '102', debit: 0, credit: 0 });
    addEntryRow(accountOptions, { accountCode: '401', debit: 0, credit: 0 });
  }

  const entryTable = $('#entry-table-body');
  if (entryTable && entryTable.children.length === 0) {
    addEntryRow(accountOptions, { accountCode: '102', debit: 0, credit: 0 });
    addEntryRow(accountOptions, { accountCode: '401', debit: 0, credit: 0 });
  }

  const history = $('#transaction-history');
  if (history) {
    history.innerHTML = state.transactions
      .slice()
      .reverse()
      .map(renderTransactionCard)
      .join('') || emptyState('No hay movimientos registrados.');

    history.querySelectorAll('[data-delete-transaction]').forEach((button) => {
      button.addEventListener('click', () => deleteTransaction(button.dataset.deleteTransaction));
    });
  }
}

function addEntryRow(accountOptions, values = {}) {
  const entryTable = $('#entry-table-body');
  if (!entryTable) return;

  const row = document.createElement('tr');
  row.innerHTML = `
    <td>
      <select class="input" name="accountCode" aria-label="Cuenta contable">
        ${accountOptions || state.accounts.map((account) => `<option value="${account.code}">${account.code} · ${account.name}</option>`).join('')}
      </select>
    </td>
    <td><input class="input text-right" name="debit" type="number" min="0" step="0.01" value="${values.debit ?? ''}" aria-label="Debe"></td>
    <td><input class="input text-right" name="credit" type="number" min="0" step="0.01" value="${values.credit ?? ''}" aria-label="Haber"></td>
    <td><button class="icon-button" type="button" aria-label="Eliminar línea">×</button></td>
  `;

  row.querySelector('select').value = values.accountCode ?? state.accounts[0]?.code;
  row.querySelector('button').addEventListener('click', () => row.remove());
  entryTable.append(row);
}

function loadExampleIntoForm() {
  const description = $('#description');
  const date = $('#date');
  const entryTable = $('#entry-table-body');
  if (!description || !date || !entryTable) return;

  description.value = 'Venta de mercancía al contado';
  date.value = new Date().toISOString().slice(0, 10);
  entryTable.innerHTML = '';
  addEntryRow(null, { accountCode: '101', debit: 4500, credit: 0 });
  addEntryRow(null, { accountCode: '401', debit: 0, credit: 4500 });
  addEntryRow(null, { accountCode: '501', debit: 2200, credit: 0 });
  addEntryRow(null, { accountCode: '104', debit: 0, credit: 2200 });
}

function handleTransactionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const rows = [...$('#entry-table-body').querySelectorAll('tr')];
  const transaction = {
    id: `trx-${crypto.randomUUID().slice(0, 8)}`,
    date: form.date.value,
    description: form.description.value.trim(),
    entries: rows.map((row) => ({
      accountCode: row.querySelector('[name="accountCode"]').value,
      debit: toMoney(row.querySelector('[name="debit"]').value),
      credit: toMoney(row.querySelector('[name="credit"]').value)
    }))
  };

  const validation = validateTransaction(transaction, state.accounts);
  const messageBox = $('#form-message');
  if (!validation.ok) {
    messageBox.innerHTML = validation.errors.map((error) => `<p>${error}</p>`).join('');
    messageBox.className = 'message is-error';
    return;
  }

  state.transactions.push(transaction);
  saveTransactions(state.transactions);
  form.reset();
  $('#entry-table-body').innerHTML = '';
  addEntryRow(null, { accountCode: '102', debit: 0, credit: 0 });
  addEntryRow(null, { accountCode: '401', debit: 0, credit: 0 });
  messageBox.innerHTML = '<p>Asiento guardado correctamente.</p>';
  messageBox.className = 'message is-success';
  rerenderAll();
}

function deleteTransaction(transactionId) {
  state.transactions = state.transactions.filter((transaction) => transaction.id !== transactionId);
  saveTransactions(state.transactions);
  toast('Asiento eliminado.');
  rerenderAll();
}

function renderTransactionCard(transaction) {
  const totals = sumEntries(transaction.entries);
  const entryRows = transaction.entries.map((entry) => {
    const account = state.accounts.find((item) => item.code === entry.accountCode);
    return `
      <tr>
        <td>${account?.code ?? entry.accountCode}</td>
        <td>${account?.name ?? 'Cuenta no encontrada'}</td>
        <td class="text-right">${entry.debit ? formatCurrency(entry.debit) : '—'}</td>
        <td class="text-right">${entry.credit ? formatCurrency(entry.credit) : '—'}</td>
      </tr>
    `;
  }).join('');

  return `
    <article class="record-card">
      <div class="record-card__header">
        <div>
          <span>${formatDate(transaction.date)}</span>
          <h3>${transaction.description}</h3>
        </div>
        <button class="ghost-button" type="button" data-delete-transaction="${transaction.id}">Eliminar</button>
      </div>
      <div class="table-shell compact">
        <table>
          <thead><tr><th>Código</th><th>Cuenta</th><th>Debe</th><th>Haber</th></tr></thead>
          <tbody>${entryRows}</tbody>
          <tfoot><tr><td colspan="2">Total</td><td class="text-right">${formatCurrency(totals.debit)}</td><td class="text-right">${formatCurrency(totals.credit)}</td></tr></tfoot>
        </table>
      </div>
    </article>
  `;
}

function renderReportsPage() {
  if (!$('#trial-balance-body')) return;

  renderTrialBalance();
  renderLedger();
  renderIncomeStatement();
  renderBalanceSheet();
}

function renderTrialBalance() {
  const trialBalance = buildTrialBalance(state.transactions, state.accounts);
  $('#trial-balance-body').innerHTML = trialBalance.rows.map((row) => `
    <tr>
      <td>${row.code}</td>
      <td>${row.name}</td>
      <td>${row.type}</td>
      <td class="text-right">${formatCurrency(row.debitTotal)}</td>
      <td class="text-right">${formatCurrency(row.creditTotal)}</td>
      <td class="text-right">${row.debitBalance ? formatCurrency(row.debitBalance) : '—'}</td>
      <td class="text-right">${row.creditBalance ? formatCurrency(row.creditBalance) : '—'}</td>
    </tr>
  `).join('') || tableEmpty(7, 'Sin movimientos para mostrar.');

  $('#trial-balance-foot').innerHTML = `
    <tr>
      <td colspan="3">Total</td>
      <td class="text-right">${formatCurrency(trialBalance.totals.debitTotal)}</td>
      <td class="text-right">${formatCurrency(trialBalance.totals.creditTotal)}</td>
      <td class="text-right">${formatCurrency(trialBalance.totals.debitBalance)}</td>
      <td class="text-right">${formatCurrency(trialBalance.totals.creditBalance)}</td>
    </tr>
  `;

  $('#trial-status').textContent = trialBalance.isBalanced ? 'Cuadrada' : 'Revisar';
  $('#trial-status').className = `status-pill ${trialBalance.isBalanced ? 'is-ok' : 'is-warning'}`;
}

function renderLedger() {
  const ledger = buildLedger(state.transactions, state.accounts).filter((account) => account.movements.length > 0);
  $('#ledger-list').innerHTML = ledger.map((account) => `
    <article class="ledger-card">
      <header>
        <div>
          <span>${account.code}</span>
          <h3>${account.name}</h3>
        </div>
        <strong>${formatCurrency(account.balance)}</strong>
      </header>
      <div class="t-account">
        <div>
          <h4>Debe</h4>
          ${account.movements.filter((item) => item.debit > 0).map((item) => `<p><span>${formatDate(item.date)}</span>${formatCurrency(item.debit)}</p>`).join('') || '<small>Sin cargos</small>'}
        </div>
        <div>
          <h4>Haber</h4>
          ${account.movements.filter((item) => item.credit > 0).map((item) => `<p><span>${formatDate(item.date)}</span>${formatCurrency(item.credit)}</p>`).join('') || '<small>Sin abonos</small>'}
        </div>
      </div>
    </article>
  `).join('') || emptyState('No hay cuentas con movimientos.');
}

function renderIncomeStatement() {
  const incomeStatement = buildIncomeStatement(state.transactions, state.accounts);
  $('#income-statement').innerHTML = `
    ${statementSection('Ingresos', incomeStatement.incomeRows)}
    ${statementSection('Gastos', incomeStatement.expenseRows)}
    <div class="statement-total">
      <span>Resultado neto</span>
      <strong>${formatCurrency(incomeStatement.netIncome)}</strong>
    </div>
  `;
}

function renderBalanceSheet() {
  const balanceSheet = buildBalanceSheet(state.transactions, state.accounts);
  $('#balance-sheet').innerHTML = `
    ${statementSection('Activo', balanceSheet.assets)}
    ${statementSection('Pasivo', balanceSheet.liabilities)}
    ${statementSection('Capital', balanceSheet.equity)}
    <div class="statement-total">
      <span>Total activo</span>
      <strong>${formatCurrency(balanceSheet.totalAssets)}</strong>
    </div>
    <div class="statement-total">
      <span>Pasivo + capital</span>
      <strong>${formatCurrency(balanceSheet.totalLiabilitiesAndEquity)}</strong>
    </div>
  `;
  $('#balance-status').textContent = balanceSheet.isBalanced ? 'Balanceado' : 'Revisar';
  $('#balance-status').className = `status-pill ${balanceSheet.isBalanced ? 'is-ok' : 'is-warning'}`;
}

function renderGuidePage() {
  const accountCatalog = $('#account-catalog');
  if (!accountCatalog) return;

  accountCatalog.innerHTML = state.accounts.map((account) => `
    <tr>
      <td>${account.code}</td>
      <td>${account.name}</td>
      <td>${ACCOUNT_TYPES[account.type]}</td>
      <td>${account.type === 'asset' || account.type === 'expense' ? 'Debe' : 'Haber'}</td>
    </tr>
  `).join('');
}

function statementSection(title, rows) {
  return `
    <section class="statement-section">
      <h3>${title}</h3>
      ${rows.map((row) => `<p><span>${row.code} · ${row.name}</span><strong>${formatCurrency(row.amount)}</strong></p>`).join('') || '<small>Sin movimientos</small>'}
    </section>
  `;
}

function exportTransactionsToCsv() {
  const header = ['id', 'fecha', 'descripcion', 'cuenta', 'debe', 'haber'];
  const rows = state.transactions.flatMap((transaction) => transaction.entries.map((entry) => [
    transaction.id,
    transaction.date,
    transaction.description,
    entry.accountCode,
    entry.debit,
    entry.credit
  ]));
  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'contalab_movimientos.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function kpiCard(title, value, note) {
  return `
    <article class="kpi-card">
      <span>${title}</span>
      <strong>${value}</strong>
      <small>${note}</small>
    </article>
  `;
}

function emptyState(message) {
  return `<div class="empty-state"><p>${message}</p></div>`;
}

function tableEmpty(colspan, message) {
  return `<tr><td colspan="${colspan}" class="text-center">${message}</td></tr>`;
}

function formatDate(value) {
  if (!value) return 'Sin fecha';
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function toast(message) {
  const toastElement = $('#toast');
  if (!toastElement) return;
  toastElement.textContent = message;
  toastElement.classList.add('is-visible');
  window.setTimeout(() => toastElement.classList.remove('is-visible'), 2400);
}
