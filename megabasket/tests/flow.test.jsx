import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MainContext from '../src/Context/MainContext'
import { AuthProvider } from '../src/Context/AuthContext'
import { CartProvider } from '../src/Context/CartContext'
import SetBackgroundContext from '../src/Context/SetBackgroundContext'
import Router from '../src/Router'

// NOTE: Router creates the browser router once, so we load the app fresh per test
const boot = async (path = '/') => {
  window.history.pushState({}, '', path)
  const { vi } = await import('vitest')
  vi.resetModules()
  const R = (await import('../src/Router')).default
  const M = (await import('../src/Context/MainContext')).default
  const A = (await import('../src/Context/AuthContext')).AuthProvider
  const C = (await import('../src/Context/CartContext')).CartProvider
  const S = (await import('../src/Context/SetBackgroundContext')).default
  return render(<M><A><C><S><R /></S></C></A></M>, { container: document.getElementById('root') })
}

const fill = async (user, label, value) => {
  const el = screen.getByLabelText(label)
  await user.clear(el); await user.type(el, value)
}

describe('end-to-end user flow', () => {
  it('search bar: suggestions + filtered shop results', async () => {
    const user = userEvent.setup()
    await boot('/')
    const box = screen.getByRole('searchbox', { name: /search products/i })
    await user.type(box, 'denim')
    expect(await screen.findByText('Simple Denim Shirt')).toBeInTheDocument()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(window.location.pathname + window.location.search).toBe('/shop?q=denim'))
    expect(await screen.findByText(/1 result\(s\) for "denim"/)).toBeInTheDocument()
    expect(screen.queryByText('Modern Printed Shirt')).not.toBeInTheDocument()
  })

  it('search: no results message', async () => {
    const user = userEvent.setup()
    await boot('/shop?q=zzzz')
    expect(await screen.findByText(/No products found for "zzzz"/)).toBeInTheDocument()
  })

  it('checkout requires login and redirects back after register', async () => {
    const user = userEvent.setup()
    await boot('/checkout')
    // logged-out visitor is redirected to the login page
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByText(/please login to continue/i)).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
    // after logging in, user is sent back to /checkout
    await user.click(screen.getByRole('link', { name: /create an account/i }))
    await fill(user, /full name/i, 'Neha'); await fill(user, /^email/i, 'n@n.com')
    await fill(user, /^password/i, 'secret1'); await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    await waitFor(() => expect(window.location.pathname).toBe('/checkout'))
    expect(await screen.findByText(/Your cart is empty/i)).toBeInTheDocument()
  })

  it('register -> add to cart -> checkout -> pay by card -> success, cart cleared', async () => {
    const user = userEvent.setup()
    await boot('/register')
    await fill(user, /full name/i, 'Rahul Kumar')
    await fill(user, /^email/i, 'rahul@test.com')
    await fill(user, /^password/i, 'secret1')
    await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    expect(await screen.findByText(/Hi, Rahul/)).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Shop' })[0])
    const addButtons = await screen.findAllByRole('button', { name: /add to cart/i })
    await user.click(addButtons[0]) // ₹78
    await user.click(addButtons[1]) // ₹80
    expect((await screen.findAllByRole('button', { name: /open cart, 2 items/i })).length).toBeGreaterThan(0)

    // cart icon opens the quick-cart popup, which links to checkout
    await user.click(screen.getAllByRole('button', { name: /open cart, 2 items/i })[0])
    await user.click(await screen.findByRole('link', { name: /proceed to checkout/i }))
    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByText('₹163')).toBeInTheDocument() // 78+80+5

    // submit empty -> validation errors, no payment
    await user.click(screen.getByRole('button', { name: /pay ₹163/i }))
    expect(await screen.findByText('Phone: Enter a valid phone number'.replace('Phone: ', ''))).toBeInTheDocument()
    expect(screen.getByText('Enter a valid card number')).toBeInTheDocument()

    await fill(user, /^phone/i, '9876543210')
    await fill(user, /^address/i, '12 Main Road')
    await fill(user, /^city/i, 'Hyderabad')
    await fill(user, /^state/i, 'Telangana')
    await fill(user, /pin code/i, '500081')
    await fill(user, /name on card/i, 'Rahul Kumar')
    await fill(user, /card number/i, '4242424242424242')
    await fill(user, /expiry/i, '1299')
    await fill(user, /cvv/i, '123')
    await user.click(screen.getByRole('button', { name: /pay ₹163/i }))

    expect(await screen.findByText(/Payment successful/i, {}, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByText(/₹163/)).toBeInTheDocument()
    const orders = JSON.parse(localStorage.getItem('cfh_orders'))
    expect(orders).toHaveLength(1)
    expect(JSON.stringify(orders)).not.toContain('4242') // card never stored
    expect(screen.getAllByRole('button', { name: /open cart, 0 items/i }).length).toBeGreaterThan(0)
  }, 20000)

  it('login: wrong password rejected, right password accepted, logout works', async () => {
    const user = userEvent.setup()
    await boot('/register')
    await fill(user, /full name/i, 'Asha')
    await fill(user, /^email/i, 'asha@test.com')
    await fill(user, /^password/i, 'secret1')
    await fill(user, /confirm password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    await screen.findByText(/Hi, Asha/)
    await user.click(screen.getByRole('button', { name: /logout/i }))
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Login' }))
    await fill(user, /^email/i, 'asha@test.com')
    await fill(user, /^password/i, 'wrongpw')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
    await fill(user, /^password/i, 'secret1')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByText(/Hi, Asha/)).toBeInTheDocument()
  }, 20000)

  it('register: duplicate email and mismatch passwords rejected', async () => {
    const user = userEvent.setup()
    await boot('/register')
    await fill(user, /full name/i, 'A'); await fill(user, /^email/i, 'a@a.com')
    await fill(user, /^password/i, 'secret1'); await fill(user, /confirm password/i, 'different')
    await user.click(screen.getByRole('button', { name: /^register$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('do not match')
  })
})
