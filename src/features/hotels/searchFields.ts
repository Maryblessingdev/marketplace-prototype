import type { SearchField } from '../../types/marketplace.ts'

export const hotelSearchFields: SearchField[] = [
  { name: 'location', label: 'Destination', type: 'text', required: true, placeholder: 'City or area' },
  { name: 'checkIn', label: 'Check-in', type: 'date', required: true },
  { name: 'checkOut', label: 'Check-out', type: 'date', required: true },
  { name: 'guests', label: 'Guests', type: 'number', required: true, min: 1, max: 20, defaultValue: '2' },
  { name: 'rooms', label: 'Rooms', type: 'number', required: true, min: 1, max: 10, defaultValue: '1' },
]
