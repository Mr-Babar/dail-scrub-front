import { useEffect, useMemo, useRef, useState } from 'react'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Loader from '../../components/Loader/Loader'
import Page from '../../components/Page/Page'
import { useToast } from '../../hooks/useToast'
import { useCompanySettings, useUpdateCompanySettings } from '../../queries/useCompany'
import {
  DEFAULT_COLOR,
  DEFAULT_LOGO,
  MIN_CONTRAST,
  assetUrl,
  contrastWithWhite,
  isHexColor,
} from '../../utils/brand'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'

const ACCEPT = 'image/png,image/jpeg,image/webp'
const MAX_BYTES = 1024 * 1024

// A picked file shown before saving (object URL, freed when replaced / unmounted).
function usePreview(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])
  return url
}

function checkFile(file) {
  if (!file) return ''
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return 'Use a PNG, JPG or WebP image.'
  if (file.size > MAX_BYTES) return 'The image must be 1 MB or smaller.'
  return ''
}

function ImagePicker({ label, hint, current, file, onFile, onRemove, removed, error }) {
  const inputRef = useRef(null)
  const preview = usePreview(file)
  const shown = preview ?? (removed ? null : current)
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="brand-picker">
        <div className="brand-picker__preview">
          {shown ? <img src={shown} alt="" /> : <span className="text-muted text-small">None</span>}
        </div>
        <div className="brand-picker__actions">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(event) => {
              onFile(event.target.files?.[0] ?? null)
              event.target.value = ''
            }}
          />
          <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            {shown ? 'Change' : 'Upload'}
          </Button>
          {(file || (current && !removed)) && (
            <Button variant="ghost" size="sm" onClick={onRemove}>
              Remove
            </Button>
          )}
        </div>
      </div>
      <p className={error ? 'field__error' : 'field__hint'}>{error || hint}</p>
    </div>
  )
}

function SettingsForm({ settings }) {
  const toast = useToast()
  const update = useUpdateCompanySettings()
  const [name, setName] = useState(settings.name)
  const [color, setColor] = useState(settings.primary_color)
  const [logo, setLogo] = useState(null)
  const [favicon, setFavicon] = useState(null)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [removeFavicon, setRemoveFavicon] = useState(false)
  const [fileErrors, setFileErrors] = useState({})
  const serverErrors = update.isError ? getFieldErrors(update.error) : {}

  const currentLogo = assetUrl(settings.logo_url)
  const currentFavicon = settings.favicon_is_custom ? assetUrl(settings.favicon_url) : null
  const logoPreview = usePreview(logo)

  const colorValid = isHexColor(color)
  const readable = colorValid && contrastWithWhite(color) >= MIN_CONTRAST
  const colorError = !colorValid
    ? 'Use a color like #3f68eb.'
    : !readable
      ? 'Too light: white text on buttons would be hard to read. Choose a darker color.'
      : serverErrors.primary_color

  const changed =
    name.trim() !== settings.name ||
    color.toLowerCase() !== settings.primary_color ||
    logo || favicon || removeLogo || removeFavicon

  const pick = (field, setter, removeSetter) => (file) => {
    const problem = checkFile(file)
    setFileErrors((previous) => ({ ...previous, [field]: problem }))
    if (problem) return
    setter(file)
    removeSetter(false)
  }

  const save = (event) => {
    event.preventDefault()
    const form = new FormData()
    if (name.trim() !== settings.name) form.append('name', name.trim())
    if (color.toLowerCase() !== settings.primary_color) form.append('primary_color', color.toLowerCase())
    if (logo) form.append('logo', logo)
    else if (removeLogo) form.append('remove_logo', 'true')
    if (favicon) form.append('favicon', favicon)
    else if (removeFavicon) form.append('remove_favicon', 'true')
    update.mutate(form, {
      onSuccess: () => {
        setLogo(null)
        setFavicon(null)
        setRemoveLogo(false)
        setRemoveFavicon(false)
        toast.success('Company settings saved. Everyone sees the new brand now.')
      },
      onError: (error) => {
        if (!Object.keys(getFieldErrors(error)).length) toast.error(getErrorMessage(error))
      },
    })
  }

  const previewLogo = logoPreview ?? (removeLogo ? DEFAULT_LOGO : currentLogo ?? DEFAULT_LOGO)

  return (
    <form className="company-settings" onSubmit={save} noValidate>
      <section className="panel form">
        <Input
          label="Company name"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={serverErrors.name}
          hint="Shown in the sidebar, the login page and the browser tab."
        />

        <div className="field">
          <label className="field__label" htmlFor="brand-color">
            Main color
          </label>
          <div className="color-field">
            <input
              id="brand-color-picker"
              type="color"
              aria-label="Pick a color"
              value={colorValid ? color : DEFAULT_COLOR}
              onChange={(event) => setColor(event.target.value)}
            />
            <input
              id="brand-color"
              className="field__control"
              value={color}
              maxLength={7}
              onChange={(event) => setColor(event.target.value.trim())}
              aria-invalid={colorError ? true : undefined}
            />
            <Button variant="ghost" size="sm" onClick={() => setColor(DEFAULT_COLOR)}>
              Default
            </Button>
          </div>
          <p className={colorError ? 'field__error' : 'field__hint'}>
            {colorError || 'Buttons, links and highlights use this color.'}
          </p>
        </div>

        <ImagePicker
          label="Logo"
          hint="PNG, JPG or WebP, max 1 MB. Resized to fit 512 × 512. A wide logo works best."
          current={currentLogo}
          file={logo}
          removed={removeLogo}
          error={fileErrors.logo || serverErrors.logo}
          onFile={pick('logo', setLogo, setRemoveLogo)}
          onRemove={() => {
            setLogo(null)
            setRemoveLogo(Boolean(currentLogo))
          }}
        />

        <ImagePicker
          label="Favicon (browser tab icon)"
          hint="Optional. Without one, a square icon is made from the logo. Square images work best."
          current={currentFavicon}
          file={favicon}
          removed={removeFavicon}
          error={fileErrors.favicon || serverErrors.favicon}
          onFile={pick('favicon', setFavicon, setRemoveFavicon)}
          onRemove={() => {
            setFavicon(null)
            setRemoveFavicon(Boolean(currentFavicon))
          }}
        />

        <div className="company-settings__footer">
          {settings.updated_at && (
            <span className="text-muted text-small">
              Last changed {formatDateTime(settings.updated_at)}
              {settings.updated_by ? ` by ${settings.updated_by.name}` : ''}
            </span>
          )}
          <Button type="submit" loading={update.isPending} disabled={!changed || !readable || !name.trim()}>
            Save changes
          </Button>
        </div>
      </section>

      <aside className="panel brand-preview" aria-label="Preview">
        <h2 className="section-title">Preview</h2>
        <div className="brand-preview__bar">
          <img src={previewLogo} alt="" className="brand-preview__logo" />
          <span className="brand-preview__name">{name.trim() || 'Company name'}</span>
        </div>
        <button type="button" className="brand-preview__button" style={{ background: colorValid ? color : undefined }}>
          Sample button
        </button>
        <p className="text-muted text-small">Saved changes appear for everyone right away.</p>
      </aside>
    </form>
  )
}

export default function CompanySettingsPage() {
  const { data, isPending, isError, error } = useCompanySettings()
  return (
    <Page
      section="Administration"
      title="Company settings"
      subtitle="Company name, logo, browser icon and main color. Only the Company Admin can change them."
    >
      {isPending ? (
        <Loader />
      ) : isError ? (
        <div className="alert alert--error" role="alert">
          {getErrorMessage(error)}
        </div>
      ) : (
        // key: a fresh form after every save (new values from the server)
        <SettingsForm key={data.updated_at ?? 'new'} settings={data} />
      )}
    </Page>
  )
}
