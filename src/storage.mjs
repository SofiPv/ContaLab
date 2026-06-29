import { accounts as seedAccounts, transactions as seedTransactions } from './seedData.mjs';

const STORAGE_KEYS = {
  accounts: 'contalab.accounts',
  transactions: 'contalab.transactions'
};

export function loadAccounts() {
  return readJson(STORAGE_KEYS.accounts) ?? structuredClone(seedAccounts);
}

export function loadTransactions() {
  return readJson(STORAGE_KEYS.transactions) ?? structuredClone(seedTransactions);
}

export function saveAccounts(accounts) {
  localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
}

export function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
}

export function resetDemoData() {
  saveAccounts(structuredClone(seedAccounts));
  saveTransactions(structuredClone(seedTransactions));
}

export function clearWorkspace() {
  saveAccounts(structuredClone(seedAccounts));
  saveTransactions([]);
}

function readJson(key) {
  try {
    const rawValue = localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch (error) {
    console.warn(`No se pudo leer ${key}`, error);
    return null;
  }
}
