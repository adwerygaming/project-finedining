import { minute, type Database } from '../domain/model'
import { seededStaff } from '../domain/staffAccounts'

export function seedDatabase(now = Date.now()): Database {
  const hour = 60 * minute
  const fixed = Date.parse('2026-12-04T19:00:00+07:00')
  const past = now - 48 * hour
  return {
    settings: {
      restaurantName: 'Ruang Rasa Restaurant', timeZone: 'Asia/Jakarta', opensAt: '11:00', closesAt: '22:00',
      durationMinutes: 120, cancellationMinutes: 180, taxBps: 1000, serviceBps: 500,
      reservationPolicy: 'Reservations are subject to table availability.',
      cancellationPolicy: 'Cancel at least three hours before the reservation.', notificationsEnabled: true,
    },
    tables: [
      { id: 'T01', area: 'Indoor', capacity: 2, maintenance: false },
      { id: 'T02', area: 'Indoor', capacity: 4, maintenance: false },
      { id: 'T03', area: 'Outdoor', capacity: 4, maintenance: false },
      { id: 'T04', area: 'VIP', capacity: 6, maintenance: false },
      { id: 'T05', area: 'Outdoor', capacity: 2, maintenance: true },
    ],
    customers: [
      { id: 'C01', name: 'Andi Pratama', email: 'andi@example.test', phone: '081200000001' },
      { id: 'C02', name: 'Maya Putri', email: 'maya@example.test', phone: '081200000002' },
      { id: 'C03', name: 'Dimas Rahman', email: 'dimas@example.test', phone: '081200000003' },
    ],
    reservations: ([
      ['RSV-20261204-001', 'C01', 'T02', 4, fixed, 'Confirmed', 'Online'],
      ['RSV-DEMO-002', 'C02', 'T01', 2, now + 6 * hour, 'Pending', 'Online'],
      ['RSV-DEMO-003', 'C03', 'T03', 3, now - 30 * minute, 'Checked-In', 'Walk-in'],
      ['RSV-DEMO-004', 'C01', 'T04', 5, past, 'Completed', 'Staff'],
      ['RSV-DEMO-005', 'C02', 'T01', 2, past, 'Cancelled', 'Online'],
      ['RSV-DEMO-006', 'C03', 'T03', 3, past, 'Rejected', 'Online'],
      ['RSV-DEMO-007', 'C02', 'T02', 4, past - hour, 'No-Show', 'Staff'],
    ] as const).map(([id, customerId, tableId, guests, start, status, source]) => ({
      id, customerId, tableId, guests, start, end: start + 2 * hour, status, source,
      notes: '', options: [], preOrderMenuIds: [],
      ...(status === 'Checked-In' || status === 'Completed' ? { checkedInAt: start } : {}),
      ...(status === 'Completed' ? { checkedOutAt: start + 90 * minute } : {}),
    })),
    menuCategories: [{ id: 'MC01', name: 'Mains' }, { id: 'MC02', name: 'Drinks' }, { id: 'MC03', name: 'Desserts' }],
    menuItems: [
      { id: 'M01', categoryId: 'MC01', name: 'Beef Rendang Rice', description: 'Slow-cooked beef with coconut and spices.', price: 48000, available: true },
      { id: 'M02', categoryId: 'MC01', name: 'Grilled Chicken Rice', description: 'Charcoal-grilled chicken with sambal.', price: 42000, available: true },
      { id: 'M03', categoryId: 'MC02', name: 'Iced Lemon Tea', description: 'Brewed tea with fresh lemon.', price: 18000, available: true },
      { id: 'M04', categoryId: 'MC03', name: 'Pandan Pudding', description: 'Coconut pudding with palm sugar.', price: 26000, promotionalPrice: 22000, available: true },
      { id: 'M05', categoryId: 'MC02', name: 'Ginger Lime Soda', description: 'House ginger syrup, lime, and soda.', price: 24000, available: false },
    ],
    orders: [
      { id: 'ORD-DEMO-001', customerId: 'C01', reservationId: 'RSV-DEMO-004', status: 'Completed', createdAt: past,
        lines: [{ menuItemId: 'M01', name: 'Beef Rendang Rice', unitPrice: 48000, quantity: 2 }], subtotal: 96000, tax: 9600, serviceCharge: 4800, total: 110400 },
      { id: 'ORD-DEMO-002', customerId: 'C03', reservationId: 'RSV-DEMO-003', status: 'Preparing', createdAt: now - 15 * minute,
        lines: [{ menuItemId: 'M03', name: 'Iced Lemon Tea', unitPrice: 18000, quantity: 3 }], subtotal: 54000, tax: 5400, serviceCharge: 2700, total: 62100 },
    ],
    transactions: [{ id: 'TX-DEMO-001', orderId: 'ORD-DEMO-001', amount: 110400, method: 'Cash', status: 'Paid', createdAt: past + hour, simulated: true }],
    staff: seededStaff.map(staff => ({ ...staff })),
    suppliers: [{ id: 'SUP01', name: 'Pasar Segar Produce', phone: '02100000001' }, { id: 'SUP02', name: 'Nusantara Pantry', phone: '02100000002' }],
    inventoryItems: [
      { id: 'I01', supplierId: 'SUP01', name: 'Lemons', unit: 'kg', stock: 2, reorderAt: 4 },
      { id: 'I02', supplierId: 'SUP02', name: 'Rice', unit: 'kg', stock: 25, reorderAt: 10 },
      { id: 'I03', supplierId: 'SUP01', name: 'Chicken', unit: 'kg', stock: 12, reorderAt: 5 },
    ],
    activityLogs: [{ id: 'LOG-DEMO-001', actor: { kind: 'staff', id: 'S03' }, action: 'reservation.checked-in', entityId: 'RSV-DEMO-003', createdAt: now - 30 * minute }],
    notifications: [{ id: 'N01', customerId: 'C01', message: 'Your reservation RSV-20261204-001 is confirmed.', read: false, createdAt: now }],
  }
}
