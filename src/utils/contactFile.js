// Builds a vCard, the file format phones and mail apps import as a contact.
const escape = (value) => value.replace(/[\\,;]/g, '\\$&')

// vCard lines are limited to 75 characters; longer ones continue after a space.
const fold = (line) => line.match(/.{1,74}/g).join('\r\n ')

// organization is the business's name; photo is a data URL; links are { label, url }.
export function contactFile(person, { organization = '', photo, links = [] } = {}) {
  const { firstName, lastName, suffix, title, phones, email } = person
  const [, type, data] = photo?.match(/^data:image\/(\w+);base64,(.+)$/) ?? []

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escape(lastName)};${escape(firstName)};;;${escape(suffix)}`,
    `FN:${escape(`${firstName} ${lastName}${suffix ? `, ${suffix}` : ''}`)}`,
    `TITLE:${escape(title)}`,
    `ORG:${escape(organization)}`,
    ...phones.map((phone) => `TEL;TYPE=WORK,VOICE:${phone.number}`),
    `EMAIL;TYPE=INTERNET:${email}`,
    // The item prefix pairs each address with its name on iPhone and Mac.
    ...links.flatMap(({ label, url }, index) => [
      `item${index + 1}.URL:${url}`,
      `item${index + 1}.X-ABLabel:${escape(label)}`,
    ]),
    ...(data ? [fold(`PHOTO;ENCODING=b;TYPE=${type.toUpperCase()}:${data}`)] : []),
    'END:VCARD',
  ].join('\r\n')
}
