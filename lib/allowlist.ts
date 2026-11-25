// Hardcoded invite list for the Stryker gift store (shoppers + test admin).
// Emails are compared lowercase; names are for display on instructions if needed.

export interface AllowlistEntry {
  name: string
  email: string
  location: string
}

export const ALLOWLIST: AllowlistEntry[] = [
  { name: 'Juergen Niess', email: 'juergen.niess@stryker.com', location: 'Germany' },
  { name: 'Kanishka Tirumala', email: 'kanishka.tirumala@stryker.com', location: 'Texas, USA' },
  { name: 'Jeetendra Pradhan', email: 'jeetendra.pradhan@stryker.com', location: 'Mahwah, New Jersey, USA' },
  { name: 'Manoj Kumar', email: 'manoj.kumar03@stryker.com', location: 'Venlo, Netherlands' },
  { name: 'Salla Heinaro', email: 'salla.heinaro@stryker.com', location: 'UK' },
  { name: 'Roger Pluijm', email: 'roger.pluijm@stryker.com', location: 'Amsterdam, Netherlands' },
  { name: 'Ann Mullins', email: 'ann.mullins@stryker.com', location: 'Kerry, Ireland' },
  { name: 'Epaphra Sattenapalli', email: 'epaphra.sattenapalli@stryker.com', location: 'Washington, USA' },
  { name: 'Frank Moloney', email: 'frank.moloney@stryker.com', location: 'Cork, Ireland' },
  { name: 'Niamh McCarthy', email: 'niamh.mccarthy@stryker.com', location: '' },
  { name: 'Jill Smith', email: 'jill.smith@stryker.com', location: '' },
  { name: 'Denis Ethier', email: 'denis.ethier@stryker.com', location: '' },
  // Internal test access
  { name: 'Josh Rakosky', email: 'josh.rakosky@proforma.com', location: 'Test' },
]

export function normalizeEmail(email: string): string {
  return String(email).toLowerCase().trim()
}

export function isAllowlistedEmail(email: string): boolean {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.some((entry) => entry.email === normalized)
}

export function getAllowlistEntry(email: string): AllowlistEntry | undefined {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.find((entry) => entry.email === normalized)
}

/** Internal test emails may place more than one order (one-order rule still applies to invitees). */
const MULTI_ORDER_TEST_EMAILS = new Set(['josh.rakosky@proforma.com'])

export function allowsMultipleOrders(email: string): boolean {
  return MULTI_ORDER_TEST_EMAILS.has(normalizeEmail(email))
}
