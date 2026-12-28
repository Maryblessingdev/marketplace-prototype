import type { SearchField } from '../../types/marketplace.ts'

export const flightSearchFields: SearchField[] = [
  { name: 'origin', label: 'From', type: 'text', required: true, placeholder: 'City or airport' },
  { name: 'destination', label: 'To', type: 'text', required: true, placeholder: 'Where to?' },
  { name: 'departureDate', label: 'Departure', type: 'date', required: true },
  { name: 'returnDate', label: 'Return', type: 'date' },
  { name: 'passengers', label: 'Travellers', type: 'number', required: true, min: 1, max: 9, defaultValue: '1' },
]
