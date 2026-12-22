import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const boot = async (path) => {
  window.history.pushState({}, '', path)
  vi.resetModules()
  const R = (await import('../src/Router')).default
  const M = (await import('../src/Context/MainContext')).default
  const A = (await import('../src/Context/AuthContext')).AuthProvider
  const C = (await import('../src/Context/CartContext')).CartProvider
  const S = (await import('../src/Context/SetBackgroundContext')).default
  return render(<M><A><C><S><R /></S></C></A></M>, { container: document.getElementById('root') })
}
const cartBtn = (n) => screen.getAllByRole('button', { name: new RegExp(`open cart, ${n} item`, 'i') })[0]

describe('product details page: Add to cart', () => {
  it('requires a size, then adds the chosen quantity to the cart', async () => {
    const user = userEvent.setup()
    await boot('/10') // Plain Texture Shirt, ₹60
    expect(await screen.findByRole('heading', { name: 'Plain Texture Shirt' })).toBeInTheDocument()

    // no size -> error, nothing added
    await user.click(screen.getByRole('button', { name: /add to cart/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Please select a size')
    expect(cartBtn(0)).toBeInTheDocument()
    expect(window.alert).not.toHaveBeenCalled()

    // choose size M, quantity 3
    await user.selectOptions(screen.getByRole('combobox'), 'M')
    await user.click(screen.getByRole('button', { name: /increase quantity/i }))
    await user.click(screen.getByRole('button', { name: /increase quantity/i }))
    expect(screen.getByTestId('qty-value')).toHaveTextContent('3')
    await user.click(screen.getByRole('button', { name: /add to cart/i }))

    expect(window.alert).toHaveBeenCalledWith('Item added to cart')
    expect(await screen.findByRole('status')).toHaveTextContent('Added 3 × Plain Texture Shirt (size M)')
    expect(cartBtn(3)).toBeInTheDocument() // badge counts pieces

    // adding the same shirt/size again merges into ONE line (qty 3 + 3 = 6)
    await user.click(screen.getByRole('button', { name: /add to cart/i }))
    expect(cartBtn(6)).toBeInTheDocument()

    // popup shows one line with size, qty and correct total (6 x ₹60 = ₹360)
    await user.click(cartBtn(6))
    expect(await screen.findByText(/Total Amount : ₹360/)).toBeInTheDocument()
    const popup = within(document.getElementById('modal-root'))
    expect(popup.getAllByText('Plain Texture Shirt')).toHaveLength(1) // one merged line
    expect(popup.getByText('Size: M')).toBeInTheDocument()
    expect(popup.getByText(/₹60 × 6/)).toBeInTheDocument()
  })

  it('different sizes are separate lines; cart page +/- updates totals; remove works', async () => {
    const user = userEvent.setup()
    window.confirm = vi.fn(() => true)
    await boot('/10')
    await screen.findByRole('heading', { name: 'Plain Texture Shirt' })
    await user.selectOptions(screen.getByRole('combobox'), 'M')
    await user.click(screen.getByRole('button', { name: /add to cart/i }))
    await user.selectOptions(screen.getByRole('combobox'), 'L')
    await user.click(screen.getByRole('button', { name: /add to cart/i }))
    expect(cartBtn(2)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /view cart/i }))
    expect(await screen.findByText(/Total Amount : ₹120/)).toBeInTheDocument()
    expect(screen.getAllByText('Plain Texture Shirt')).toHaveLength(2)

    await user.click(screen.getAllByRole('button', { name: /increase quantity/i })[0])
    expect(await screen.findByText(/Total Amount : ₹180/)).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /remove/i })[0])
    expect(window.confirm).toHaveBeenCalled()
    expect(await screen.findByText(/Total Amount : ₹60/)).toBeInTheDocument()
  })

  it('unknown product id shows a friendly message', async () => {
    await boot('/9999')
    expect(await screen.findByText(/Product not found/i)).toBeInTheDocument()
  })
})
