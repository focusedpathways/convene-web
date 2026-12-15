import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { cardLink } from '../../utils/cardLink.js'
import ShareButton from './ShareButton.jsx'

afterEach(() => {
  delete navigator.share
})

describe('ShareButton', () => {
  it('links to the server card page, which tells link previews whose card it is', () => {
    expect(cardLink()).toMatch(/\/api\/card\/$/)
  })

  it('shares that link, not the page address', () => {
    navigator.share = vi.fn().mockResolvedValue()
    render(<ShareButton title="Rae Lee" />)
    fireEvent.click(screen.getByRole('button'))
    expect(navigator.share).toHaveBeenCalledWith({ title: 'Rae Lee', url: cardLink() })
  })
})
