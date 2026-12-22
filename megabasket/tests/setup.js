import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = '<div id="root"></div><div id="modal-root"></div>'
  window.scrollTo = () => {}
  window.alert = vi.fn()
  window.history.pushState({}, '', '/')
})
afterEach(() => cleanup())
