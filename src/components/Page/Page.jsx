/**
 * The page kit (same look as the Mail Platform): breadcrumb, a large title
 * with an optional count pill, a subtitle and the page's actions sit on the
 * lavender canvas; content goes in white cards (PageCard, .panel, .card).
 *
 *   <Page section="Administration" title="Users" count={42} actions={...}>
 *     <PageCard> toolbar, table, pagination </PageCard>
 *   </Page>
 */
export default function Page({ section, title, count, subtitle, actions, children }) {
  return (
    <section className="page">
      <header className="page__header">
        <div className="page__heading">
          {section && (
            <nav aria-label="Breadcrumb" className="page__crumb">
              {section}
              <span className="page__crumb-sep">/</span>
              <span className="page__crumb-current">{title}</span>
            </nav>
          )}
          <div className="page__title-row">
            <h1 className="page__title">{title}</h1>
            {typeof count === 'number' && <span className="page__count">{count}</span>}
          </div>
          {subtitle && <p className="page__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page__actions">{actions}</div>}
      </header>
      {children}
    </section>
  )
}

/** The white card that holds a list (toolbar, table, pager) or any block. */
export function PageCard({ children, className = '' }) {
  return <section className={`page-card ${className}`.trim()}>{children}</section>
}
