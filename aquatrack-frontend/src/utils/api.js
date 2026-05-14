// Mock data for demo mode - no backend needed
const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

const mockUsers = [
  { id: 1, fullName: 'System Administrator', email: 'admin@aquatrack.com', password: 'Admin@123', role: 'Admin', ownerId: null },
  { id: 2, fullName: 'John Doe', email: 'john@email.com', password: 'Owner@123', role: 'Owner', ownerId: 1 },
];

const mockProperties = [
  { id: 1, name: 'Unit 12A', location: '123 Main Street, Mbombela', meterNumber: 'MTR-0001', propertyType: 'Residential', isActive: true, createdAt: '2024-01-15', currentOwnerName: 'John Doe', currentOwnerId: 1 },
  { id: 2, name: 'Shop 3B', location: '45 Commercial Road, Nelspruit', meterNumber: 'MTR-0002', propertyType: 'Commercial', isActive: true, createdAt: '2024-02-10', currentOwnerName: 'John Doe', currentOwnerId: 1 },
  { id: 3, name: 'Unit 7C', location: '78 Park Avenue, Mbombela', meterNumber: 'MTR-0003', propertyType: 'Residential', isActive: true, createdAt: '2024-03-05', currentOwnerName: null, currentOwnerId: null },
];

const mockOwners = [
  { id: 1, userId: 2, fullName: 'John Doe', email: 'john@email.com', phone: '0123456789', address: '123 Main St', idNumber: '9001015009087', createdAt: '2024-01-10', properties: [
    { id: 1, name: 'Unit 12A', meterNumber: 'MTR-0001', location: '123 Main Street' },
    { id: 2, name: 'Shop 3B', meterNumber: 'MTR-0002', location: '45 Commercial Road' },
  ]},
  { id: 2, userId: 3, fullName: 'Jane Smith', email: 'jane@email.com', phone: '0987654321', address: '456 Oak Street', idNumber: '8505125009081', createdAt: '2024-02-01', properties: [] },
];

const mockReadings = [
  { id: 1, propertyId: 1, propertyName: 'Unit 12A', meterNumber: 'MTR-0001', previousReading: 120.00, currentReading: 145.50, usage: 25.50, readingDate: '2024-11-01', month: 11, year: 2024, notes: null, hasBill: true },
  { id: 2, propertyId: 1, propertyName: 'Unit 12A', meterNumber: 'MTR-0001', previousReading: 145.50, currentReading: 178.00, usage: 32.50, readingDate: '2024-12-01', month: 12, year: 2024, notes: null, hasBill: true },
  { id: 3, propertyId: 2, propertyName: 'Shop 3B', meterNumber: 'MTR-0002', previousReading: 200.00, currentReading: 258.00, usage: 58.00, readingDate: '2024-12-01', month: 12, year: 2024, notes: 'High usage month', hasBill: false },
  { id: 4, propertyId: 1, propertyName: 'Unit 12A', meterNumber: 'MTR-0001', previousReading: 178.00, currentReading: 205.00, usage: 27.00, readingDate: '2025-01-01', month: 1, year: 2025, notes: null, hasBill: false },
];

const mockBills = [
  { id: 1, propertyId: 1, propertyName: 'Unit 12A', meterNumber: 'MTR-0001', ownerName: 'John Doe', usageAmount: 25.50, ratePerUnit: 12.50, baseCharge: 85.00, totalAmount: 403.75, status: 'Paid', billDate: '2024-11-05', dueDate: '2024-12-05', paidDate: '2024-11-20', month: 11, year: 2024 },
  { id: 2, propertyId: 1, propertyName: 'Unit 12A', meterNumber: 'MTR-0001', ownerName: 'John Doe', usageAmount: 32.50, ratePerUnit: 12.50, baseCharge: 85.00, totalAmount: 491.25, status: 'Unpaid', billDate: '2024-12-05', dueDate: '2025-01-05', paidDate: null, month: 12, year: 2024 },
  { id: 3, propertyId: 2, propertyName: 'Shop 3B', meterNumber: 'MTR-0002', ownerName: 'John Doe', usageAmount: 45.00, ratePerUnit: 12.50, baseCharge: 85.00, totalAmount: 647.50, status: 'Overdue', billDate: '2024-10-05', dueDate: '2024-11-05', paidDate: null, month: 10, year: 2024 },
];

const mockRates = [
  { id: 1, ratePerUnit: 12.50, baseCharge: 85.00, tier: 'Standard', effectiveFrom: '2024-01-01', isActive: true },
  { id: 2, ratePerUnit: 10.00, baseCharge: 75.00, tier: 'Standard', effectiveFrom: '2023-01-01', isActive: false },
];

const mockAdminDashboard = {
  totalProperties: 3, totalOwners: 2, totalReadingsThisMonth: 4,
  totalOutstandingAmount: 1138.75, totalCollectedThisMonth: 403.75,
  unpaidBills: 1, overdueBills: 1,
  monthlyUsage: [
    { month: 'Aug 2024', totalUsage: 45.2, totalBilled: 1250.00 },
    { month: 'Sep 2024', totalUsage: 52.1, totalBilled: 1420.00 },
    { month: 'Oct 2024', totalUsage: 48.5, totalBilled: 1380.00 },
    { month: 'Nov 2024', totalUsage: 25.5, totalBilled: 403.75 },
    { month: 'Dec 2024', totalUsage: 90.5, totalBilled: 491.25 },
    { month: 'Jan 2025', totalUsage: 27.0, totalBilled: 0 },
  ],
  recentBills: [
    { id: 2, propertyName: 'Unit 12A', amount: 491.25, status: 'Unpaid', dueDate: '2025-01-05' },
    { id: 3, propertyName: 'Shop 3B', amount: 647.50, status: 'Overdue', dueDate: '2024-11-05' },
    { id: 1, propertyName: 'Unit 12A', amount: 403.75, status: 'Paid', dueDate: '2024-12-05' },
  ]
};

const mockOwnerDashboard = {
  ownerName: 'John Doe', totalProperties: 2,
  totalOutstanding: 1138.75, totalPaid: 403.75,
  properties: [
    { propertyId: 1, propertyName: 'Unit 12A', lastUsage: 27.00, outstandingAmount: 491.25 },
    { propertyId: 2, propertyName: 'Shop 3B', lastUsage: 58.00, outstandingAmount: 647.50 },
  ],
  recentBills: [
    { id: 2, propertyName: 'Unit 12A', amount: 491.25, status: 'Unpaid', dueDate: '2025-01-05' },
    { id: 3, propertyName: 'Shop 3B', amount: 647.50, status: 'Overdue', dueDate: '2024-11-05' },
    { id: 1, propertyName: 'Unit 12A', amount: 403.75, status: 'Paid', dueDate: '2024-12-05' },
  ]
};

export const login = async ({ email, password }) => {
  await delay();
  const user = mockUsers.find(u => u.email === email && u.password === password);
  if (!user) throw { response: { data: { message: 'Invalid email or password' } } };
  return { data: { token: 'mock-jwt-token', fullName: user.fullName, email: user.email, role: user.role, userId: user.id, ownerId: user.ownerId } };
};

export const getProperties = async () => { await delay(); return { data: mockProperties }; };
export const createProperty = async (data) => { await delay(); const p = { id: mockProperties.length + 1, ...data, isActive: true, createdAt: new Date().toISOString(), currentOwnerName: null, currentOwnerId: null }; mockProperties.push(p); return { data: p }; };
export const updateProperty = async (id, data) => { await delay(); const i = mockProperties.findIndex(p => p.id === id); if (i > -1) mockProperties[i] = { ...mockProperties[i], ...data }; return { data: mockProperties[i] }; };
export const deleteProperty = async (id) => { await delay(); const i = mockProperties.findIndex(p => p.id === id); if (i > -1) mockProperties[i].isActive = false; return { data: {} }; };
export const assignProperty = async (id, data) => { await delay(); return { data: { message: 'Assigned' } }; };
export const getPropertyHistory = async (id) => { await delay(); return { data: [] }; };

export const getOwners = async () => { await delay(); return { data: mockOwners }; };
export const getOwner = async (id) => { await delay(); return { data: mockOwners.find(o => o.id === id) }; };
export const getOwnerByUser = async (userId) => { await delay(); return { data: mockOwners.find(o => o.userId === parseInt(userId)) || mockOwners[0] }; };
export const createOwner = async (data) => { await delay(); const o = { id: mockOwners.length + 1, userId: mockUsers.length + 1, ...data, createdAt: new Date().toISOString(), properties: [] }; mockOwners.push(o); return { data: o }; };
export const updateOwner = async (id, data) => { await delay(); const i = mockOwners.findIndex(o => o.id === id); if (i > -1) mockOwners[i] = { ...mockOwners[i], ...data }; return { data: mockOwners[i] }; };
export const deleteOwner = async (id) => { await delay(); return { data: {} }; };

export const getReadings = async (params) => { await delay(); let r = [...mockReadings]; if (params?.propertyId) r = r.filter(x => x.propertyId === parseInt(params.propertyId)); if (params?.year) r = r.filter(x => x.year === parseInt(params.year)); return { data: r }; };
export const createReading = async (data) => { await delay(); const prop = mockProperties.find(p => p.id === data.propertyId); const r = { id: mockReadings.length + 1, propertyName: prop?.name || '', meterNumber: prop?.meterNumber || '', usage: data.currentReading - data.previousReading, hasBill: false, ...data }; mockReadings.push(r); return { data: r }; };
export const deleteReading = async (id) => { await delay(); return { data: {} }; };

export const getBills = async (params) => { await delay(); let b = [...mockBills]; if (params?.status) b = b.filter(x => x.status === params.status); if (params?.propertyId) b = b.filter(x => x.propertyId === parseInt(params.propertyId)); return { data: b }; };
export const getBillsByOwner = async (ownerId) => { await delay(); return { data: mockBills }; };
export const createBill = async (data) => { await delay(); const reading = mockReadings.find(r => r.id === data.waterReadingId); const bill = { id: mockBills.length + 1, propertyId: reading?.propertyId, propertyName: reading?.propertyName, meterNumber: reading?.meterNumber, ownerName: 'John Doe', usageAmount: reading?.usage, ratePerUnit: data.ratePerUnit, baseCharge: data.baseCharge, totalAmount: (reading?.usage * data.ratePerUnit) + data.baseCharge, status: 'Unpaid', billDate: new Date().toISOString(), dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString(), paidDate: null, month: reading?.month, year: reading?.year }; mockBills.push(bill); return { data: bill }; };
export const updateBillStatus = async (id, data) => { await delay(); const i = mockBills.findIndex(b => b.id === id); if (i > -1) mockBills[i] = { ...mockBills[i], ...data }; return { data: {} }; };
export const downloadBillPdf = async (id) => { await delay(); throw new Error('PDF not available in demo mode'); };

export const getRates = async () => { await delay(); return { data: mockRates }; };
export const getActiveRate = async () => { await delay(); return { data: mockRates.find(r => r.isActive) }; };
export const createRate = async (data) => { await delay(); mockRates.forEach(r => r.isActive = false); const r = { id: mockRates.length + 1, ...data, isActive: true }; mockRates.push(r); return { data: r }; };

export const getAdminDashboard = async () => { await delay(); return { data: mockAdminDashboard }; };
export const getOwnerDashboard = async (ownerId) => { await delay(); return { data: mockOwnerDashboard }; };

export default {};