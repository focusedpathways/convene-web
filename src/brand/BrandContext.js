import { createContext, useContext } from 'react'
import { brand as standard } from '../data/brand.js'

// Without a provider (small tests) the neutral brand is used.
export const BrandContext = createContext({ brand: standard, setBrand: () => {} })

export const useBrand = () => useContext(BrandContext)
