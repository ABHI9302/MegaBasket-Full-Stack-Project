import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const fill = async (user, label, value) => {
  const el = screen.getByLabelText(label)
  await user.clear(el); await user.type(el, value)
}

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

describe('backend mode (VITE_API_URL set) with mocked Spring Boot', () => {
  it('register -> JWT stored -> order POST carries Bearer token', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:8080')
    const calls = []
    vi.stubGlobal('fetch', vi.fn(async (url, opts) => {
      calls.push({ url, opts })
      const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body })
      if (url.endsWith('/api/auth/register'))
        return json({ token: 'JWT123', user: { id: 1, name: 'Rahul Kumar', email: 'r@r.com' } })
      if (url.endsWith('/api/orders'))
        return json({ id: 'ORD1', items: [{ id: 1 }], total: 83, method: 'cod', transactionId: 'T1',
          status: 'PENDING', shipping: { fullName: 'Rahul Kumar', address: 'x', city: 'y', state: 'z', pincode: '500081' } })
      return json({ message: 'not found' }, 404)
    }))

    window.history.pushState({}, '', '/register')
    vi.resetModules()
    const R = (await import('../src/Router')).default
    const M = (await import('../src/Context/MainContext')).default
    const A = (await import('../src/Context/AuthContext')).AuthProvider
    const C = (await import('../src/Context/CartContext')).CartProvider
    const S = (await import('../src/Context/SetBackgroundContext')).default
    render(<M><A><C><S><R /></S></C></A></M>, { container: document.getElementById('root') })

    const user = userEvent.setup()
    await fill(user, /full name/i, 'Rahul Kumar'); await fill(user, /^email/i, 'r@r.com')
    await fill(user, /^password/i, 'secret1'); await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    await screen.findByText(/Hi, Rahul/)

    const reg = calls[0]
    expect(reg.url).toBe('http://localhost:8080/api/auth/register')
    expect(JSON.parse(reg.opts.body)).toEqual({ name: 'Rahul Kumar', email: 'r@r.com', password: 'secret1' })
    expect(localStorage.getItem('cfh_token')).toBe('JWT123')

    await user.click(screen.getAllByRole('link', { name: 'Shop' })[0])
    await user.click((await screen.findAllByRole('button', { name: /add to cart/i }))[0])
    await user.click(screen.getAllByRole('button', { name: /open cart, 1 item/i })[0])
    await user.click(await screen.findByRole('link', { name: /proceed to checkout/i }))
    await user.click(await screen.findByLabelText(/cash on delivery/i))
    await fill(user, /^phone/i, '9876543210'); await fill(user, /^address/i, '12 Main Road')
    await fill(user, /^city/i, 'Hyderabad'); await fill(user, /^state/i, 'Telangana'); await fill(user, /pin code/i, '500081')
    await user.click(screen.getByRole('button', { name: /place order/i }))

    expect(await screen.findByText(/Order placed/i, {}, { timeout: 4000 })).toBeInTheDocument()
    const order = calls.find(c => c.url.endsWith('/api/orders'))
    expect(order.opts.method).toBe('POST')
    expect(order.opts.headers.Authorization).toBe('Bearer JWT123')
    const body = JSON.parse(order.opts.body)
    expect(body.items).toEqual([{ productId: 1, quantity: 1, size: null }])
    expect(body.paymentMethod).toBe('cod')
    expect(JSON.stringify(body)).not.toMatch(/cardNumber|cvv/)
  }, 20000)

  it('shows a friendly error when the backend is down', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:8080')
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    window.history.pushState({}, '', '/login')
    vi.resetModules()
    const R = (await import('../src/Router')).default
    const M = (await import('../src/Context/MainContext')).default
    const A = (await import('../src/Context/AuthContext')).AuthProvider
    const C = (await import('../src/Context/CartContext')).CartProvider
    const S = (await import('../src/Context/SetBackgroundContext')).default
    render(<M><A><C><S><R /></S></C></A></M>, { container: document.getElementById('root') })
    const user = userEvent.setup()
    await fill(user, /^email/i, 'a@a.com'); await fill(user, /^password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/Cannot reach the server/)
  })
})
