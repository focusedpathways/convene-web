import { serverUrl } from '../api/http.js'

// The link that gets shared is the server's card page, not this page's own address. Messaging and
// social apps read a link without running JavaScript, so this static site cannot tell them whose
// card it is; the server's page can (name, photo, a short invitation) and then sends people on here.
export const cardLink = () => new URL(serverUrl('/api/card/'), window.location.href).href
