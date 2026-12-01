import LoginForm from '../components/Auth/LoginForm'

export default function Login() {
  return (
    <>
      <h2 className="auth-card__heading">Sign in</h2>
      <p className="auth-card__sub">Use the email and password given to you by your administrator.</p>
      <LoginForm />
    </>
  )
}
