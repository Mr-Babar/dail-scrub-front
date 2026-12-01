import { Link } from 'react-router-dom'
import Page from '../components/Page/Page'

export default function NotFound() {
  return (
    <Page title="404 — Page not found">
      <p>The page you are looking for does not exist.</p>
      <p>
        <Link to="/">Back to dashboard</Link>
      </p>
    </Page>
  )
}
