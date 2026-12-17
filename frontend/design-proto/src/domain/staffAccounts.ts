import type { Staff } from './model'

export const STAFF_KEY = 'rrr:v1:staffSession'
export const CUSTOMER_KEY = 'rrr:v1:customerSession'
export const STAFF_PASSWORD = 'ruangrasa123'
export const staffAccounts = [
  { id: 'S01', username: 'naufal', name: 'Naufal', role: 'Super Admin' },
  { id: 'S02', username: 'hadid', name: 'Hadid', role: 'Manager' },
  { id: 'S03', username: 'devan', name: 'Devan', role: 'Receptionist' },
  { id: 'S04', username: 'usman', name: 'Usman', role: 'Cashier' },
  { id: 'S05', username: 'varel', name: 'Varel', role: 'Receptionist' },
] as const satisfies readonly (Pick<Staff, 'id' | 'name' | 'role'> & { username: string })[]

export const seededStaff: Staff[] = staffAccounts.map(({ id, username, name, role }) => ({
  id, name, role, email: `${username}@example.test`, active: true,
}))
