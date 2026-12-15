// The business's name as plain text, for places that cannot show the card's header (such as the
// organization in a saved contact): "Resilient Leaders™" becomes "Resilient Leaders".
export const businessName = ({ name }) => name.replace(/[™®]/g, '').replace(/\s+/g, ' ').trim()
