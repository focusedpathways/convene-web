import { brand as standard } from '../data/brand.js'

// A business that has not named itself yet still shows the neutral card.
export const isBrandSet = (brand) => brand.name !== standard.name
