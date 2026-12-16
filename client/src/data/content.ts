import type { IconName } from '../components/Icon'

// Plain data so it can later be served by the API / admin page (Supabase).
export const phone = { label: '070-7310-1685', href: 'tel:07073101685' }

export type ServiceCard = { title: string; blurb: string; note: string; icon: IconName; priced?: boolean }
const QUOTE = 'Quote on request'

// Prices shown only where verified from the flyer; everything else is a quote.
export const serviceCards: ServiceCard[] = [
  { title: 'Wash & Fold', blurb: 'Fresh, clean laundry returned folded.', note: QUOTE, icon: 'fold' },
  { title: 'Wash & Iron', blurb: 'Washed and pressed, ready to wear.', note: 'Priced per piece at booking', icon: 'shirt' },
  { title: 'Ironing Only', blurb: 'Crisp pressing for clothes you have already washed.', note: '₦300 per piece', icon: 'iron', priced: true },
  { title: 'Stain Removal', blurb: 'Targeted care for stubborn marks.', note: 'Deep stains cost extra', icon: 'drop' },
  { title: 'Express Laundry', blurb: 'For when you need it sooner.', note: QUOTE, icon: 'bolt' },
  { title: 'Bedding and Duvets', blurb: 'Bed sheets and duvets, freshly cleaned.', note: 'Sheets from ₦600 · Duvets from ₦1,500', icon: 'bed', priced: true },
  { title: 'Curtains, Carpets and Rugs', blurb: 'Large household items, handled with care.', note: QUOTE, icon: 'curtain' },
  { title: 'Shoes and Bags', blurb: 'Careful cleaning for everyday accessories.', note: QUOTE, icon: 'shoe' },
  { title: 'Leather and Delicate Garments', blurb: 'Gentle handling for fabrics that need extra care.', note: QUOTE, icon: 'gem' },
  { title: 'Pickup & Delivery', blurb: 'Collected from your door and returned neatly packaged.', note: 'Charges apply outside school hostels', icon: 'truck' },
  { title: 'Business Laundry', blurb: 'Laundry support for business needs.', note: QUOTE, icon: 'briefcase' },
]

export const benefits: { title: string; text: string; icon: IconName }[] = [
  { title: 'Student-Friendly', text: 'Laundry and ironing made for hostel life.', icon: 'cap' },
  { title: 'Neat Packaging and Timely Delivery', text: 'Your clothes come back folded and packed.', icon: 'box' },
  { title: 'Affordable and Reliable', text: 'Clear per-piece prices. You are told first if a deep stain costs extra.', icon: 'shield' },
]

export const coverage = {
  areas: [
    { name: 'School hostels', text: 'Collection and delivery across all hostels and beyond.' },
    { name: 'Bus Stand and Ifite', text: 'Pickup and delivery charges apply.' },
  ],
  note: 'Not sure we reach you? Call us and we will confirm.',
}

// Places we collect and deliver across Awka metropolis, as supplied by the business.
export const awkaAreas: string[] = [
  'UNIZIK Temporary Site',
  'UNIZIK Permanent Site',
  'Aroma',
  'Agu-Awka',
  'Amikwo',
  'Eke Awka / City Centre',
  'Works Road',
  'Zik Avenue',
  'Arthur Eze Avenue',
  'Ngozika Estate',
  'doka Housing Estate',
  'Awka GRA',
  "Commissioners' Quarters",
  'Iyiagu Estate',
  'Millennium City',
  'Brownwood Luxury Estate',
  'AHOCOL Estate',
  'Regina Caeli',
  'UNIZIK Junction',
  'Kwata Junction',
  'Industrial Layout',
  'Isuaniocha Road axis',
  'Amawbia Junction',
]
