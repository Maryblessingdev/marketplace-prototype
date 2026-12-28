import type { SearchField } from '../../types/marketplace.ts'

export const packageSearchFields: SearchField[] = [
  { name: 'destination', label: 'Destination', type: 'text', required: true, placeholder: 'Where would you like to go?' },
  { name: 'departureDate', label: 'Start date', type: 'date' },
  { name: 'returnDate', label: 'End date', type: 'date' },
  { name: 'travellers', label: 'Travellers', type: 'number', required: true, min: 1, max: 12, defaultValue: '2' },
  {
    name: 'packageType',
    label: 'Package type',
    type: 'select',
    options: [
      { label: 'Any package', value: '' },
      { label: 'City break', value: 'city break' },
      { label: 'Beach escape', value: 'beach escape' },
      { label: 'Nature', value: 'nature' },
    ],
  },
]
