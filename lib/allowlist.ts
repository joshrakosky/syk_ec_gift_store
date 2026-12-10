// Hardcoded invite list for the Stryker Emergency Care gift store.
// New EC invitees will be added here later; Josh stays for test access.
// Emails are compared lowercase; names are for display on instructions if needed.

export interface AllowlistEntry {
  name: string
  email: string
  location: string
}

export const ALLOWLIST: AllowlistEntry[] = [
  { name: 'Jessica Martinez', email: 'jessica.martinez@stryker.com', location: '' },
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
