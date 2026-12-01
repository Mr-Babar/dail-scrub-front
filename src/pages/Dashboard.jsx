import { RoleBadge } from '../components/Badge/Badge'
import Page from '../components/Page/Page'
import { useAuth } from '../hooks/useAuth'
import { formatDateTime } from '../utils/formatDate'

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <Page title={`Welcome, ${user.name}`} subtitle="Here is a quick summary of your account.">
      <div className="card-grid">
        <article className="card">
          <h2 className="card__label">Role</h2>
          <p className="card__value">
            <RoleBadge role={user.role} />
          </p>
        </article>
        <article className="card">
          <h2 className="card__label">Branch</h2>
          <p className="card__value">{user.branch?.name ?? 'All branches'}</p>
        </article>
        <article className="card">
          <h2 className="card__label">Email</h2>
          <p className="card__value card__value--text">{user.email}</p>
        </article>
        <article className="card">
          <h2 className="card__label">Last login</h2>
          <p className="card__value card__value--text">{formatDateTime(user.last_login)}</p>
        </article>
      </div>
    </Page>
  )
}
