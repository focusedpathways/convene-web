import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { resetApi } from './api.js'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  resetApi()
})
