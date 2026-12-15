import { useEffect, useMemo, useState } from 'react'
import { fetchBrand } from '../api/brand.js'
import { brand as standard } from '../data/brand.js'
import { BrandContext } from './BrandContext.js'

// Loads the business's look once, and names the page after it. Until it arrives
// (or if it cannot be reached) the neutral look shows, so the card is never empty.
export default function BrandProvider({ children }) {
  const [brand, setBrand] = useState(standard)

  useEffect(() => {
    let current = true
    fetchBrand()
      .then((found) => current && setBrand(found))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [])

  useEffect(() => {
    document.title = brand.name
  }, [brand])

  const value = useMemo(() => ({ brand, setBrand }), [brand])
  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>
}
