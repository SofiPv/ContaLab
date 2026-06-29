export const accounts = [
  { code: '101', name: 'Caja', type: 'asset' },
  { code: '102', name: 'Bancos', type: 'asset' },
  { code: '103', name: 'Clientes', type: 'asset' },
  { code: '104', name: 'Inventario', type: 'asset' },
  { code: '105', name: 'Equipo de oficina', type: 'asset' },
  { code: '201', name: 'Proveedores', type: 'liability' },
  { code: '202', name: 'Documentos por pagar', type: 'liability' },
  { code: '301', name: 'Capital social', type: 'equity' },
  { code: '401', name: 'Ventas', type: 'income' },
  { code: '501', name: 'Costo de ventas', type: 'expense' },
  { code: '502', name: 'Gastos de renta', type: 'expense' },
  { code: '503', name: 'Gastos de servicios', type: 'expense' },
  { code: '504', name: 'Gastos de papelería', type: 'expense' }
];

export const transactions = [
  {
    id: 'trx-001',
    date: '2026-01-03',
    description: 'Aportación inicial de capital en bancos',
    entries: [
      { accountCode: '102', debit: 85000, credit: 0 },
      { accountCode: '301', debit: 0, credit: 85000 }
    ]
  },
  {
    id: 'trx-002',
    date: '2026-01-05',
    description: 'Compra de inventario a crédito',
    entries: [
      { accountCode: '104', debit: 28000, credit: 0 },
      { accountCode: '201', debit: 0, credit: 28000 }
    ]
  },
  {
    id: 'trx-003',
    date: '2026-01-09',
    description: 'Venta de mercancía al contado',
    entries: [
      { accountCode: '101', debit: 18500, credit: 0 },
      { accountCode: '401', debit: 0, credit: 18500 },
      { accountCode: '501', debit: 9200, credit: 0 },
      { accountCode: '104', debit: 0, credit: 9200 }
    ]
  },
  {
    id: 'trx-004',
    date: '2026-01-12',
    description: 'Pago parcial a proveedores',
    entries: [
      { accountCode: '201', debit: 12000, credit: 0 },
      { accountCode: '102', debit: 0, credit: 12000 }
    ]
  },
  {
    id: 'trx-005',
    date: '2026-01-16',
    description: 'Venta a crédito a cliente corporativo',
    entries: [
      { accountCode: '103', debit: 22000, credit: 0 },
      { accountCode: '401', debit: 0, credit: 22000 },
      { accountCode: '501', debit: 11000, credit: 0 },
      { accountCode: '104', debit: 0, credit: 11000 }
    ]
  },
  {
    id: 'trx-006',
    date: '2026-01-18',
    description: 'Pago de renta del local',
    entries: [
      { accountCode: '502', debit: 6500, credit: 0 },
      { accountCode: '102', debit: 0, credit: 6500 }
    ]
  },
  {
    id: 'trx-007',
    date: '2026-01-20',
    description: 'Compra de equipo de oficina con documento por pagar',
    entries: [
      { accountCode: '105', debit: 17000, credit: 0 },
      { accountCode: '202', debit: 0, credit: 17000 }
    ]
  },
  {
    id: 'trx-008',
    date: '2026-01-22',
    description: 'Cobro parcial a clientes',
    entries: [
      { accountCode: '102', debit: 9000, credit: 0 },
      { accountCode: '103', debit: 0, credit: 9000 }
    ]
  },
  {
    id: 'trx-009',
    date: '2026-01-24',
    description: 'Pago de servicios del mes',
    entries: [
      { accountCode: '503', debit: 3100, credit: 0 },
      { accountCode: '102', debit: 0, credit: 3100 }
    ]
  },
  {
    id: 'trx-010',
    date: '2026-01-26',
    description: 'Compra de papelería al contado',
    entries: [
      { accountCode: '504', debit: 1250, credit: 0 },
      { accountCode: '101', debit: 0, credit: 1250 }
    ]
  }
];
