import photo from '../assets/images/PLACEHOLDER-profile-photo.jpg'

// The person shown on the card, used by both the page and the saved contact file.
// This will come from the backend once users can edit their profile.
export const profile = {
  photo,
  firstName: 'Ryan',
  lastName: 'McCollum',
  suffix: 'MDiv',
  title: 'Founder · Resilience & Relationship Educator',
  organization: 'Institute for Resilient Leaders',
  phones: [
    { label: 'Direct', icon: 'phone', display: '407 457 2509', number: '+14074572509' },
    { label: 'Admin', icon: 'building', display: '407 205 8685', number: '+14072058685' },
  ],
  email: 'ryan@focusedpathways.com',
  profileUrl: 'https://focusedpathways.com/network/ryan-mccollum',
}

export const fullName = `${profile.firstName} ${profile.lastName}, ${profile.suffix}`
