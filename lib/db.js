import fs from 'fs';
import path from 'path';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'invoices.json');

function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  
  if (!fs.existsSync(DB_FILE)) {
    const seedData = [
      {
        id: 'INV-1001',
        clientId: 'CL_01',
        clientName: 'Acme Corp',
        clientEmail: 'client-acme@nexus.com',
        amount: 5000,
        description: 'Nexus Executive B2B Strategy Consulting',
        status: 'pending',
        createdAt: new Date().toISOString(),
        paidAt: null,
      },
      {
        id: 'INV-1002',
        clientId: 'CL_02',
        clientName: 'Global Tech Solutions',
        clientEmail: 'client-global@nexus.com',
        amount: 15000,
        description: 'Enterprise Cloud Migration & Architecture Review',
        status: 'pending',
        createdAt: new Date().toISOString(),
        paidAt: null,
      }
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(seedData, null, 2), 'utf8');
  }
}

export function getInvoices() {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading invoice DB:', error);
    return [];
  }
}

export function getInvoice(id) {
  const invoices = getInvoices();
  return invoices.find(inv => inv.id === id);
}

export function createInvoice(invoiceData) {
  initDb();
  const invoices = getInvoices();
  
  const newInvoice = {
    id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paidAt: null,
    ...invoiceData
  };
  
  invoices.push(newInvoice);
  fs.writeFileSync(DB_FILE, JSON.stringify(invoices, null, 2), 'utf8');
  return newInvoice;
}

export function updateInvoice(id, updates) {
  initDb();
  const invoices = getInvoices();
  const index = invoices.findIndex(inv => inv.id === id);
  if (index === -1) return null;
  
  invoices[index] = {
    ...invoices[index],
    ...updates
  };
  
  fs.writeFileSync(DB_FILE, JSON.stringify(invoices, null, 2), 'utf8');
  return invoices[index];
}
