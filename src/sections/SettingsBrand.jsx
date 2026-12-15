import { useState } from 'react'
import { Navigate } from 'react-router'
import { removeBrandPicture, saveBrand, uploadBrandPicture } from '../api/brand.js'
import { useAuth } from '../auth/AuthContext.js'
import { useBrand } from '../brand/BrandContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './Settings.css'

const FORM = 'settings-brand-form'

// The business's own look: the names on the card, its logo and banner photo.
export default function SettingsBrand() {
  const { token, isOwner } = useAuth()
  const { brand, setBrand } = useBrand()
  const [values, setValues] = useState(brand)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  const change = (name) => (event) => {
    setValues({ ...values, [name]: event.target.value })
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
    const found = await run(() => saveBrand(token, values))
    if (found) {
      setBrand(found)
      setValues(found)
      setSaved(true)
    }
  }

  // A picture is saved on its own, as soon as it is chosen. Text still being typed is kept.
  const picture = (which) => async (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    const found = await run(() => uploadBrandPicture(token, which, file))
    if (found) {
      setBrand(found)
      setValues({ ...values, [which]: found[which] })
    }
  }

  const remove = (which) => async () => {
    const found = await run(() => removeBrandPicture(token, which))
    if (found) {
      setBrand(found)
      setValues({ ...values, [which]: found[which] })
    }
  }

  return (
    <div className="settings">
      <form
        id={FORM}
        className="settings-body"
        onSubmit={handleSubmit}
        aria-labelledby="settings-brand-title"
      >
        <StepTitle as="h1" id="settings-brand-title">
          Branding
        </StepTitle>
        <div className="settings-fields">
          <CardField label="Business name" value={values.name} onChange={change('name')} />
          <CardField
            label="Small line above the name"
            optional
            value={values.eyebrow}
            onChange={change('eyebrow')}
          />
          <CardField
            label="Line under the name"
            optional
            value={values.tagline}
            onChange={change('tagline')}
          />
        </div>
        {[
          ['logo', 'Logo'],
          ['hero', 'Banner photo'],
        ].map(([which, label]) => (
          <div className="settings-photo" key={which}>
            {values[which] ? (
              <img className="settings-picture" src={values[which]} alt={label} />
            ) : (
              <span className="settings-photo-empty">None</span>
            )}
            <div className="settings-photo-buttons">
              <label>
                {values[which] ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={picture(which)}
                />
              </label>
              {values[which] && (
                <button type="button" onClick={remove(which)}>
                  Remove {label.toLowerCase()}
                </button>
              )}
            </div>
          </div>
        ))}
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
