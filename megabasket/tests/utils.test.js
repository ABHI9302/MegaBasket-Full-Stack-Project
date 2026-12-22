import { describe, it, expect } from 'vitest'
import { isValidCardNumber, isValidExpiry, isValidUpi, formatCardNumber, formatExpiry, getTotals, validateShipping, validatePayment } from '../src/Payment/paymentUtils'

describe('payment utils', () => {
  it('validates card numbers with Luhn', () => {
    expect(isValidCardNumber('4242 4242 4242 4242')).toBe(true)
    expect(isValidCardNumber('4242 4242 4242 4241')).toBe(false)
    expect(isValidCardNumber('1234')).toBe(false)
  })
  it('validates expiry', () => {
    expect(isValidExpiry('12/99')).toBe(true)
    expect(isValidExpiry('01/20')).toBe(false)
    expect(isValidExpiry('13/30')).toBe(false)
  })
  it('validates UPI', () => {
    expect(isValidUpi('rahul@okaxis')).toBe(true)
    expect(isValidUpi('rahul')).toBe(false)
  })
  it('formats input', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242')
    expect(formatExpiry('1230')).toBe('12/30')
  })
  it('totals = subtotal + $5 shipping; empty cart = 0', () => {
    expect(getTotals([{ price: '$78' }, { price: '$80' }])).toEqual({ subtotal: 158, shipping: 5, total: 163 })
    expect(getTotals([]).total).toBe(0)
  })
  it('shipping + payment validation', () => {
    expect(Object.keys(validateShipping({ fullName: '', phone: '1', address: '', city: '', state: '', pincode: '' })).length).toBe(6)
    expect(validatePayment('cod', {})).toEqual({})
    expect(Object.keys(validatePayment('card', { cardName: '', cardNumber: '', expiry: '', cvv: '' })).length).toBe(4)
  })
})
