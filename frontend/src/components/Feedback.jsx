export function PageHeading({ eyebrow, title, detail, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingLine({ label = 'Loading' }) {
  return <div className="loading-line"><span className="spinner-border spinner-border-sm" role="status" /> {label}...</div>;
}

export function ErrorNotice({ error }) {
  if (!error) return null;
  const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Something went wrong.';
  return <div className="alert alert-danger" role="alert">{message}</div>;
}

export function EmptyState({ title, detail }) {
  return <div className="empty-state"><span className="empty-mark">—</span><h3>{title}</h3><p>{detail}</p></div>;
}