import LoginForm from '../components/Auth/LoginForm'
import { useCompany } from '../queries/useCompany'

// The sign-in card (same layout as the Mail Platform): brand copy on the left,
// the form on the right, three soft rings in the bottom-left corner.
export default function Login() {
  const { name, logoSrc } = useCompany()

  return (
    <div className="auth-split">
      <div className="auth-split__rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="auth-split__grid">
        <div className="auth-split__intro">
          <img src={logoSrc} alt={name || 'Logo'} className="auth-split__logo" />
          {name && <p className="auth-split__company">{name}</p>}
          <h1 className="auth-split__title">Sign in</h1>
          <p className="auth-split__text">
            Use the email and password given to you by your administrator to continue securely.
          </p>
        </div>

        <div className="auth-split__form">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
