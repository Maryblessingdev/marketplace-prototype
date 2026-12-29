import type { SearchField } from '../../types/marketplace.ts'

export const nightlifeSearchFields: SearchField[] = [
  { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'City or neighbourhood' },
  { name: 'date', label: 'Date', type: 'date', required: true },
  { name: 'time', label: 'Time', type: 'time', required: true },
  { name: 'partySize', label: 'Party size', type: 'number', required: true, min: 1, max: 20, defaultValue: '2' },
  {
    name: 'venueType',
    label: 'Venue type',
    type: 'select',
    options: [
      { label: 'Any venue', value: '' },
      { label: 'Bar', value: 'bar' },
      { label: 'Club', value: 'club' },
      { label: 'Lounge', value: 'lounge' },
      { label: 'Rooftop bar', value: 'rooftop bar' },
    ],
  },
]
