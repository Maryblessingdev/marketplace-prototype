import type { SearchField } from '../../types/marketplace.ts'

export const eventSearchFields: SearchField[] = [
  { name: 'location', label: 'Location', type: 'text', required: true, placeholder: 'City or neighbourhood' },
  { name: 'eventDate', label: 'Event date', type: 'date', required: true },
  {
    name: 'eventType',
    label: 'Event type',
    type: 'select',
    options: [
      { label: 'Any event', value: '' },
      { label: 'Music', value: 'music' },
      { label: 'Food', value: 'food' },
      { label: 'Arts', value: 'arts' },
    ],
  },
]
