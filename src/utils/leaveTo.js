// Goes to an address outside the app, in this tab. Kept apart so tests can replace it.
export const leaveTo = (url) => window.location.assign(url)
