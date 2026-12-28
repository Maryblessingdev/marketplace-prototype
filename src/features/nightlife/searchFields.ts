import type { SearchField } from '../../types/marketplace.ts'

export const nightlifeSearchFields: SearchField[] = [
  { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'City or neighbourhood' },
  { name: 'date', label: 'Date', type: 'date', required: true },
  {
    name: 'experienceType',
    label: 'Experience',
    type: 'select',
    options: [
      { label: 'Any experience', value: '' },
      { label: 'Live music', value: 'live music' },
      { label: 'Lounge', value: 'lounge' },
      { label: 'Rooftop', value: 'rooftop' },
    ],
  },
]
