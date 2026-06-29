import assert from 'node:assert/strict';
import {
  buildBalanceSheet,
  buildIncomeStatement,
  buildTrialBalance,
  isBalanced,
  validateTransaction
} from '../src/accountingEngine.mjs';
import { accounts, transactions } from '../src/seedData.mjs';

const firstTransaction = transactions[0];
assert.equal(isBalanced(firstTransaction), true, 'El primer asiento debe estar cuadrado.');

const invalidTransaction = {
  id: 'invalid',
  date: '2026-01-30',
  description: 'Asiento incompleto',
  entries: [
    { accountCode: '101', debit: 1500, credit: 0 },
    { accountCode: '401', debit: 0, credit: 500 }
  ]
};

const validation = validateTransaction(invalidTransaction, accounts);
assert.equal(validation.ok, false, 'Un asiento descuadrado debe marcarse como inválido.');
assert.equal(validation.errors.length > 0, true, 'La validación debe explicar el error.');

const trialBalance = buildTrialBalance(transactions, accounts);
assert.equal(trialBalance.isBalanced, true, 'La balanza de comprobación demo debe cuadrar.');
assert.equal(trialBalance.totals.debitBalance, trialBalance.totals.creditBalance, 'Los saldos deudores y acreedores deben coincidir.');

const incomeStatement = buildIncomeStatement(transactions, accounts);
assert.equal(incomeStatement.totalIncome, 40500, 'Los ingresos demo deben sumar $40,500.');
assert.equal(incomeStatement.totalExpenses, 31050, 'Los gastos demo deben sumar $31,050.');
assert.equal(incomeStatement.netIncome, 9450, 'La utilidad demo debe ser $9,450.');

const balanceSheet = buildBalanceSheet(transactions, accounts);
assert.equal(balanceSheet.isBalanced, true, 'El balance general demo debe cuadrar.');
assert.equal(balanceSheet.totalAssets, 127450, 'El activo demo debe sumar $127,450.');
assert.equal(balanceSheet.totalLiabilitiesAndEquity, 127450, 'Pasivo más capital debe igualar al activo.');

console.log('✓ Pruebas contables completadas correctamente.');
