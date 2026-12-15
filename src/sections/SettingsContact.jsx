import { useState } from 'react'
import { Navigate } from 'react-router'
import { removePhoto, saveProfile, uploadPhoto } from '../api/profile.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { useProfile } from '../profile/ProfileContext.js'
import './Settings.css'

const FORM = 'settings-contact-form'

// The details the landing card shows: name, photo, phones, email. What is saved here appears on
// the home page and in the contact file visitors save.
export default function SettingsContact() {
  const { token, isOwner } = useAuth()
  const { profile, setProfile } = useProfile()
  const [values, setValues] = useState(() => ({
    ...profile,
    phones: [0, 1].map((index) => profile.phones[index] ?? { label: '', display: '' }),
  }))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  const change = (name) => (event) => {
    setValues({ ...values, [name]: event.target.value })
    setSaved(false)
  }

  const changePhone = (index, name) => (event) => {
    const phones = values.phones.map((phone, at) =>
      at === index ? { ...phone, [name]: event.target.value } : phone,
    )
    setValues({ ...values, phones })
    setSaved(false)
  }

  async function run(action) {
    setError('')
    setSaving(true)
    try {
      return await action()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = await run(() => saveProfile(token, values))
    if (found) {
      setProfile(found)
      setSaved(true)
    }
  }

  // The picture is saved on its own, as soon as it is chosen.
  async function handlePhoto(event) {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    const found = await run(() => uploadPhoto(token, file))
    if (found) {
      setProfile(found)
      setValues({ ...values, photo: found.photo, hasPhoto: found.hasPhoto })
    }
  }

  async function handleRemove() {
    const found = await run(() => removePhoto(token))
    if (found) {
      setProfile(found)
      setValues({ ...values, photo: found.photo, hasPhoto: found.hasPhoto })
    }
  }

  return (
    <div className="settings">
      <form
        id={FORM}
        className="settings-body"
        onSubmit={handleSubmit}
        aria-labelledby="settings-contact-title"
      >
        <StepTitle as="h1" id="settings-contact-title">
          Contact details
        </StepTitle>
        <div className="settings-photo">
          <img src={values.photo} alt="Your photo" />
          <div className="settings-photo-buttons">
            <label>
              Change photo
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
            </label>
            {values.hasPhoto && (
              <button type="button" onClick={handleRemove}>
                Remove photo
              </button>
            )}
          </div>
        </div>
        <div className="settings-fields">
          <div className="settings-pair">
            <CardField label="First name" value={values.firstName} onChange={change('firstName')} />
            <CardField label="Last name" value={values.lastName} onChange={change('lastName')} />
          </div>
          <CardField label="Suffix" optional value={values.suffix} onChange={change('suffix')} />
          <CardField label="Title" optional value={values.title} onChange={change('title')} />
          <CardField
            label="Organization"
            optional
            value={values.organization}
            onChange={change('organization')}
          />
          <CardField
            label="One-line description"
            optional
            value={values.description}
            onChange={change('description')}
          />
          {values.phones.map((phone, index) => (
            <div className="settings-pair" key={index}>
              <CardField
                label={`Phone ${index + 1} name`}
                optional={index > 0}
                value={phone.label}
                onChange={changePhone(index, 'label')}
              />
              <CardField
                label={`Phone ${index + 1}`}
                optional={index > 0}
                type="tel"
                value={phone.display}
                onChange={changePhone(index, 'display')}
              />
            </div>
          ))}
          <CardField label="Email" type="email" value={values.email} onChange={change('email')} />
          <CardField
            label="Profile web address"
            optional
            type="url"
            value={values.profileUrl}
            onChange={change('profileUrl')}
          />
        </div>
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
        {saved && (
          <p className="settings-note" role="status">
            Saved.
          </p>
        )}
      </form>

      <nav className="settings-actions" aria-label="Actions">
        <ActionLink variant="text" to="/settings">
          Back
        </ActionLink>
        <ActionLink type="submit" form={FORM} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </ActionLink>
      </nav>
    </div>
  )
}
