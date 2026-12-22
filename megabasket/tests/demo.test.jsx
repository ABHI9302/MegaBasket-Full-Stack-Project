import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const boot = async (path) => {
  window.history.pushState({}, '', path)
  vi.resetModules()
  const R = (await import('../src/Router')).default
  const M = (await import('../src/Context/MainContext')).default
  const A = (await import('../src/Context/AuthContext')).AuthProvider
  const C = (await import('../src/Context/CartContext')).CartProvider
  const S = (await import('../src/Context/SetBackgroundContext')).default
  const container = document.createElement('div') // fresh page, like a browser refresh
  document.body.appendChild(container)
  return render(<M><A><C><S><R /></S></C></A></M>, { container })
}
const fill = async (user, label, value) => {
  const el = screen.getByLabelText(label)
  await user.clear(el); await user.type(el, value)
}
const cartBtn = (n) => screen.getAllByRole('button', { name: new RegExp(`open cart, ${n} item`, 'i') })[0]
const noDollar = () => expect(document.body.textContent).not.toMatch(/\$/)

afterEach(() => vi.unstubAllGlobals())

describe('DEMO MODE: frontend only, no backend', () => {
  it('never calls the network; login/logout/cart survive a page refresh', async () => {
    const fetchSpy = vi.fn(() => { throw new Error('backend must not be called in demo mode') })
    vi.stubGlobal('fetch', fetchSpy)
    const user = userEvent.setup()

    // 1. register
    let app = await boot('/register')
    await fill(user, /full name/i, 'Abi Raj'); await fill(user, /^email/i, 'abi@test.com')
    await fill(user, /^password/i, 'secret1'); await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    expect(await screen.findByText('Hi, Abi')).toBeInTheDocument()

    // 2. add to cart from the product page
    app.unmount(); app = await boot('/10')
    await user.selectOptions(await screen.findByRole('combobox'), 'M')
    await user.click(screen.getByRole('button', { name: /add to cart/i }))
    expect(cartBtn(1)).toBeInTheDocument()

    // 3. REFRESH: still logged in, cart still there
    app.unmount(); app = await boot('/shop')
    expect(await screen.findByText('Hi, Abi')).toBeInTheDocument()
    expect(cartBtn(1)).toBeInTheDocument()

    // 4. logged-in user opening /login or /register goes home
    app.unmount(); app = await boot('/login')
    await waitFor(() => expect(window.location.pathname).toBe('/'))

    // 5. logout -> Login/Register buttons come back, and it STAYS logged out after refresh
    await user.click(screen.getByRole('button', { name: /logout/i }))
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument()
    app.unmount(); app = await boot('/')
    expect(await screen.findByRole('link', { name: 'Register' })).toBeInTheDocument()
    expect(screen.queryByText(/Hi, Abi/)).not.toBeInTheDocument()

    // 6. login again with the saved account
    app.unmount(); app = await boot('/login')
    await fill(user, /^email/i, 'ABI@test.com') // email is case-insensitive
    await fill(user, /^password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByText('Hi, Abi')).toBeInTheDocument()
    expect(cartBtn(1)).toBeInTheDocument() // cart was kept

    expect(fetchSpy).not.toHaveBeenCalled()
  }, 30000)

  it('uses the rupee sign everywhere (no $ on any page) through the whole purchase', async () => {
    vi.stubGlobal('fetch', vi.fn(() => { throw new Error('no backend') }))
    const user = userEvent.setup()

    await boot('/shop')
    expect((await screen.findAllByText('₹78')).length).toBeGreaterThan(0)
    noDollar()

    await user.click((await screen.findAllByRole('button', { name: /add to cart/i }))[0]) // ₹78
    await user.click(screen.getAllByRole('button', { name: /open cart, 1 item/i })[0])
    expect(await screen.findByText(/Total Amount : ₹78/)).toBeInTheDocument()
    noDollar()

    await user.click(screen.getByRole('link', { name: /proceed to checkout/i }))
    // not logged in -> login page -> register
    await user.click(await screen.findByRole('link', { name: /create an account/i }))
    await fill(user, /full name/i, 'Abi'); await fill(user, /^email/i, 'a@a.com')
    await fill(user, /^password/i, 'secret1'); await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))

    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByText('₹83')).toBeInTheDocument() // 78 + 5 shipping
    noDollar()

    await user.click(screen.getByLabelText(/cash on delivery/i))
    await fill(user, /^phone/i, '9876543210'); await fill(user, /^address/i, '1 Road')
    await fill(user, /^city/i, 'Hyderabad'); await fill(user, /^state/i, 'Telangana'); await fill(user, /pin code/i, '500081')
    await user.click(screen.getByRole('button', { name: /place order/i }))

    expect(await screen.findByText(/Order placed/i, {}, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByText('₹83', { selector: 'span' })).toBeInTheDocument()
    noDollar()
    expect(JSON.parse(localStorage.getItem('cfh_cart'))).toEqual([]) // cart emptied after order
  }, 30000)
})
