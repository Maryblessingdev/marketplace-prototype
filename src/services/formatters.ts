import type { DemoPaymentMethod } from '../types/marketplace.ts'

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatPaymentMethod(method: DemoPaymentMethod): string {
  const labels: Record<DemoPaymentMethod, string> = {
    card: 'Card',
    'bank-transfer': 'Bank transfer',
    'mobile-money': 'Mobile money',
    ussd: 'USSD',
  }
  return labels[method]
}

export function formatSearchLabel(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)
}
