// Builds a vCard, the file format phones and mail apps import as a contact.
const escape = (value) => value.replace(/[\\,;]/g, '\\$&')

export function contactFile({ firstName, lastName, suffix, title, organization, phones, email }) {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escape(lastName)};${escape(firstName)};;;${escape(suffix)}`,
    `FN:${escape(`${firstName} ${lastName}, ${suffix}`)}`,
    `TITLE:${escape(title)}`,
    `ORG:${escape(organization)}`,
    ...phones.map((phone) => `TEL;TYPE=WORK,VOICE:${phone.number}`),
    `EMAIL;TYPE=INTERNET:${email}`,
    'END:VCARD',
  ].join('\r\n')
}
