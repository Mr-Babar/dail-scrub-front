import { Link } from 'react-router-dom'
import Page from '../components/Page/Page'

export default function Forbidden() {
  return (
    <Page title="403 — Access denied">
      <p>You do not have permission to open this page.</p>
      <p>
        <Link to="/">Back to dashboard</Link>
      </p>
    </Page>
  )
}
