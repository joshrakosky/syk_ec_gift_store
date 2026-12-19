// Official EC invite list from sykec_users.xlsx (ship-to country in location).
// Josh stays for internal test access.
// Emails are compared lowercase; names are for display on instructions if needed.

export interface AllowlistEntry {
  name: string
  email: string
  /** Country to ship to from the invite sheet. */
  location: string
}

export const ALLOWLIST: AllowlistEntry[] = [
  { name: 'Maja Aleksic', email: 'maja.aleksic@stryker.com', location: 'USA' },
  { name: 'Rich Arcenas', email: 'rich.arcenas@stryker.com', location: 'USA' },
  { name: 'Catherine Bissell', email: 'catherine.bissell@stryker.com', location: 'USA' },
  { name: 'Eric Von Blon', email: 'eric.vonblon@stryker.com', location: 'USA' },
  { name: 'Ethan Bond', email: 'ethan.bond@stryker.com', location: 'USA' },
  { name: 'Courtney Brown', email: 'courtney.brown1@stryker.com', location: 'USA' },
  { name: 'Matthew Buffington', email: 'matthew.buffington@stryker.com', location: 'USA' },
  { name: 'Matthew Colburn', email: 'matthew.colburn@stryker.com', location: 'USA' },
  { name: 'Manuella De Carvalho', email: 'manuella.decarvalho@stryker.com', location: 'USA' },
  { name: 'Jil Cruz', email: 'jil.a.cruz@stryker.com', location: 'USA' },
  { name: 'Matthew Deiss', email: 'matthew.deiss@stryker.com', location: 'USA' },
  { name: 'Jon Dilley', email: 'jon.p.dilley@stryker.com', location: 'USA' },
  { name: 'Mandi Hebert', email: 'mandi.hebert@stryker.com', location: 'USA' },
  { name: 'Kiara Hollis', email: 'kiara.hollis@stryker.com', location: 'USA' },
  { name: 'Erik Holt', email: 'erik.holt@stryker.com', location: 'USA' },
  { name: 'Olivia Hullander', email: 'olivia.hullander@stryker.com', location: 'USA' },
  { name: 'Theo Itier', email: 'theo.itier@stryker.com', location: 'France' },
  { name: 'Russell Lester', email: 'russell.lester@stryker.com', location: 'USA' },
  { name: 'Kim Marie Macygin', email: 'kimmarie.macygin@stryker.com', location: 'USA' },
  { name: 'Aisha Manjai', email: 'aisha.manjai@stryker.com', location: 'USA' },
  { name: 'Jessica Martinez', email: 'jessica.martinez@stryker.com', location: 'USA' },
  { name: 'Javier Garcia Menendez', email: 'javier.garcia.menendez@stryker.com', location: 'Spain' },
  { name: 'Vonda Morrison', email: 'vonda.morrison@stryker.com', location: 'USA' },
  { name: 'Dirk Oelschlaegel', email: 'dirk.oelschlaegel@stryker.com', location: 'Germany' },
  { name: 'Maisy Oh', email: 'maisy.oh@stryker.com', location: 'USA' },
  { name: 'Chiamaka Opara', email: 'chiamaka.opara@stryker.com', location: 'USA' },
  { name: 'Jarred Rankin', email: 'jarred.rankin@stryker.com', location: 'USA' },
  { name: 'Darren Ricketts', email: 'darren.ricketts@stryker.com', location: 'USA' },
  { name: 'Kelsey Rovinsky', email: 'kelsey.rovinsky@stryker.com', location: 'USA' },
  { name: 'Michael Stallings', email: 'michael.stallings@stryker.com', location: 'USA' },
  { name: 'Angela Stevens', email: 'angela.stevens@stryker.com', location: 'USA' },
  { name: 'Suzanne Thomas', email: 'suzanne.thomas@stryker.com', location: 'USA' },
  { name: 'Ann Elizabeth Thomas', email: 'annelizabeth.thomas@stryker.com', location: 'USA' },
  { name: 'Christopher Turner', email: 'christopher.turner@stryker.com', location: 'USA' },
  { name: 'Shawn Winder', email: 'shawn.winder@stryker.com', location: 'USA' },
  { name: 'Kendra Zoellner', email: 'kendra.zoellner@stryker.com', location: 'USA' },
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
