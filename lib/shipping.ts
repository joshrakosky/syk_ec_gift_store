// Shipping helpers for multi-country Stryker gift orders.

export const DEFAULT_SHIPPING_COUNTRY = 'USA'

/** Countries from the official EC invite sheet (sykec_users.xlsx). */
export const SHIPPING_COUNTRIES = ['USA', 'France', 'Germany', 'Spain'] as const

export type ShippingCountry = (typeof SHIPPING_COUNTRIES)[number]

/** Postal-field label depends on destination (Eircode / UK postcode / ZIP). */
export function postalLabelForCountry(country: string): string {
  switch (country) {
    case 'Ireland':
      return 'Eircode'
    case 'United Kingdom':
      return 'Postcode'
    case 'USA':
      return 'ZIP'
    default:
      return 'Postal code'
  }
}

/** State/province is required for USA; optional elsewhere. */
export function stateRequiredForCountry(country: string): boolean {
  return country === 'USA'
}

export function stateLabelForCountry(country: string): string {
  if (country === 'USA') return 'State'
  if (country === 'Canada') return 'Province'
  return 'State / Province (if applicable)'
}
