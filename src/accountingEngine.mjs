const MONEY_PRECISION = 2;

export const ACCOUNT_TYPES = {
  asset: 'Activo',
  liability: 'Pasivo',
  equity: 'Capital',
  income: 'Ingreso',
  expense: 'Gasto'
};

export const NORMAL_BALANCE = {
  asset: 'debit',
  expense: 'debit',
  liability: 'credit',
  equity: 'credit',
  income: 'credit'
};

export function toMoney(value) {
  const numberValue = Number(value || 0);
  return Number((Math.round((numberValue + Number.EPSILON) * 100) / 100).toFixed(MONEY_PRECISION));
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2
  }).format(toMoney(value));
}

export function createAccountMap(accounts) {
  return new Map(accounts.map((account) => [account.code, account]));
}

export function sumEntries(entries = []) {
  return entries.reduce(
    (summary, entry) => {
      summary.debit = toMoney(summary.debit + Number(entry.debit || 0));
      summary.credit = toMoney(summary.credit + Number(entry.credit || 0));
      return summary;
    },
    { debit: 0, credit: 0 }
  );
}

export function isBalanced(transaction) {
  const totals = sumEntries(transaction.entries);
  return toMoney(totals.debit - totals.credit) === 0 && totals.debit > 0;
}

export function validateTransaction(transaction, accounts) {
  const accountMap = createAccountMap(accounts);
  const errors = [];

  if (!transaction.date) errors.push('La fecha es obligatoria.');
  if (!transaction.description?.trim()) errors.push('La descripción es obligatoria.');
  if (!Array.isArray(transaction.entries) || transaction.entries.length < 2) {
    errors.push('El asiento debe tener mínimo dos movimientos.');
  }

  transaction.entries?.forEach((entry, index) => {
    const row = index + 1;
    const debit = Number(entry.debit || 0);
    const credit = Number(entry.credit || 0);

    if (!accountMap.has(entry.accountCode)) {
      errors.push(`La cuenta de la línea ${row} no existe en el catálogo.`);
    }

    if (debit < 0 || credit < 0) {
      errors.push(`La línea ${row} no puede tener importes negativos.`);
    }

    if (debit > 0 && credit > 0) {
      errors.push(`La línea ${row} no puede tener debe y haber al mismo tiempo.`);
    }

    if (debit === 0 && credit === 0) {
      errors.push(`La línea ${row} necesita un importe en debe o haber.`);
    }
  });

  const totals = sumEntries(transaction.entries);
  if (toMoney(totals.debit - totals.credit) !== 0) {
    errors.push(`El asiento no cuadra: debe ${formatCurrency(totals.debit)} y haber ${formatCurrency(totals.credit)}.`);
  }

  return {
    ok: errors.length === 0,
    errors,
    totals
  };
}

export function buildLedger(transactions, accounts) {
  const accountMap = createAccountMap(accounts);
  const ledger = accounts.map((account) => ({
    ...account,
    movements: [],
    debitTotal: 0,
    creditTotal: 0,
    balance: 0,
    balanceSide: NORMAL_BALANCE[account.type]
  }));

  const ledgerMap = new Map(ledger.map((account) => [account.code, account]));

  transactions.forEach((transaction) => {
    transaction.entries.forEach((entry) => {
      const account = ledgerMap.get(entry.accountCode);
      if (!account) return;

      const debit = toMoney(entry.debit);
      const credit = toMoney(entry.credit);
      account.movements.push({
        transactionId: transaction.id,
        date: transaction.date,
        description: transaction.description,
        debit,
        credit
      });
      account.debitTotal = toMoney(account.debitTotal + debit);
      account.creditTotal = toMoney(account.creditTotal + credit);
    });
  });

  ledger.forEach((account) => {
    const accountDefinition = accountMap.get(account.code);
    const normalSide = NORMAL_BALANCE[accountDefinition.type];
    account.balance = normalSide === 'debit'
      ? toMoney(account.debitTotal - account.creditTotal)
      : toMoney(account.creditTotal - account.debitTotal);
    account.balanceSide = account.balance >= 0 ? normalSide : oppositeSide(normalSide);
    account.balance = Math.abs(account.balance);
  });

  return ledger;
}

export function buildTrialBalance(transactions, accounts) {
  const ledger = buildLedger(transactions, accounts);
  const rows = ledger
    .filter((account) => account.debitTotal > 0 || account.creditTotal > 0)
    .map((account) => {
      const netDebit = toMoney(account.debitTotal - account.creditTotal);
      return {
        code: account.code,
        name: account.name,
        type: ACCOUNT_TYPES[account.type],
        debitTotal: account.debitTotal,
        creditTotal: account.creditTotal,
        debitBalance: netDebit >= 0 ? netDebit : 0,
        creditBalance: netDebit < 0 ? Math.abs(netDebit) : 0
      };
    });

  const totals = rows.reduce(
    (summary, row) => {
      summary.debitTotal = toMoney(summary.debitTotal + row.debitTotal);
      summary.creditTotal = toMoney(summary.creditTotal + row.creditTotal);
      summary.debitBalance = toMoney(summary.debitBalance + row.debitBalance);
      summary.creditBalance = toMoney(summary.creditBalance + row.creditBalance);
      return summary;
    },
    { debitTotal: 0, creditTotal: 0, debitBalance: 0, creditBalance: 0 }
  );

  return {
    rows,
    totals,
    isBalanced: toMoney(totals.debitBalance - totals.creditBalance) === 0
  };
}

export function buildIncomeStatement(transactions, accounts) {
  const ledger = buildLedger(transactions, accounts);
  const incomeRows = ledger
    .filter((account) => account.type === 'income' && account.balance > 0)
    .map((account) => ({ code: account.code, name: account.name, amount: account.balance }));
  const expenseRows = ledger
    .filter((account) => account.type === 'expense' && account.balance > 0)
    .map((account) => ({ code: account.code, name: account.name, amount: account.balance }));

  const totalIncome = toMoney(incomeRows.reduce((sum, row) => sum + row.amount, 0));
  const totalExpenses = toMoney(expenseRows.reduce((sum, row) => sum + row.amount, 0));

  return {
    incomeRows,
    expenseRows,
    totalIncome,
    totalExpenses,
    netIncome: toMoney(totalIncome - totalExpenses)
  };
}

export function buildBalanceSheet(transactions, accounts) {
  const ledger = buildLedger(transactions, accounts);
  const incomeStatement = buildIncomeStatement(transactions, accounts);

  const assets = ledger
    .filter((account) => account.type === 'asset' && account.balance > 0)
    .map((account) => ({ code: account.code, name: account.name, amount: account.balance }));
  const liabilities = ledger
    .filter((account) => account.type === 'liability' && account.balance > 0)
    .map((account) => ({ code: account.code, name: account.name, amount: account.balance }));
  const equity = ledger
    .filter((account) => account.type === 'equity' && account.balance > 0)
    .map((account) => ({ code: account.code, name: account.name, amount: account.balance }));

  if (incomeStatement.netIncome !== 0) {
    equity.push({
      code: '399',
      name: incomeStatement.netIncome >= 0 ? 'Resultado del periodo' : 'Pérdida del periodo',
      amount: incomeStatement.netIncome
    });
  }

  const totalAssets = toMoney(assets.reduce((sum, row) => sum + row.amount, 0));
  const totalLiabilities = toMoney(liabilities.reduce((sum, row) => sum + row.amount, 0));
  const totalEquity = toMoney(equity.reduce((sum, row) => sum + row.amount, 0));

  return {
    assets,
    liabilities,
    equity,
    totalAssets,
    totalLiabilities,
    totalEquity,
    totalLiabilitiesAndEquity: toMoney(totalLiabilities + totalEquity),
    isBalanced: toMoney(totalAssets - (totalLiabilities + totalEquity)) === 0
  };
}

export function getKpis(transactions, accounts) {
  const trialBalance = buildTrialBalance(transactions, accounts);
  const incomeStatement = buildIncomeStatement(transactions, accounts);
  const balanceSheet = buildBalanceSheet(transactions, accounts);
  const totals = transactions.reduce(
    (summary, transaction) => {
      const transactionTotals = sumEntries(transaction.entries);
      summary.debits = toMoney(summary.debits + transactionTotals.debit);
      summary.credits = toMoney(summary.credits + transactionTotals.credit);
      return summary;
    },
    { debits: 0, credits: 0 }
  );

  return {
    transactionCount: transactions.length,
    accountCount: accounts.length,
    totalDebits: totals.debits,
    totalCredits: totals.credits,
    netIncome: incomeStatement.netIncome,
    assets: balanceSheet.totalAssets,
    balanced: trialBalance.isBalanced && balanceSheet.isBalanced
  };
}

function oppositeSide(side) {
  return side === 'debit' ? 'credit' : 'debit';
}
