import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const boot = async (path) => {
  window.history.pushState({}, '', path)
  vi.resetModules()
  const R = (await import('../src/Router')).default
  const M = (await import('../src/Context/MainContext')).default
  const A = (await import('../src/Context/AuthContext')).AuthProvider
  const C = (await import('../src/Context/CartContext')).CartProvider
  const S = (await import('../src/Context/SetBackgroundContext')).default
  const container = document.createElement('div'); document.body.appendChild(container)
  return render(<M><A><C><S><R /></S></C></A></M>, { container })
}

describe('every page renders and has no $ sign', () => {
  for (const path of ['/', '/shop', '/blog', '/about', '/contact', '/cart', '/login', '/register', '/1', '/16']) {
    it(path, async () => {
      await boot(path)
      expect(await screen.findAllByRole('link', { name: 'Home' })).not.toHaveLength(0) // navbar rendered = page did not crash
      expect(document.body.textContent).not.toMatch(/\$/)
    })
  }
})
