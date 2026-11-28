import { Link } from 'react-router-dom';

/** Dashboard metric card. Pass `to` to make the whole card a link. */
export default function StatCard({ icon: Icon, label, value, hint, color = 'blue', to }) {
  const content = (
    <>
      <div className={`stat-icon stat-icon-${color}`}>
        <Icon size={22} />
      </div>
      <div className="stat-content">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {hint && <p className="stat-hint">{hint}</p>}
      </div>
    </>
  );

  return to ? (
    <Link to={to} className="stat-card stat-card-link">
      {content}
    </Link>
  ) : (
    <div className="stat-card">{content}</div>
  );
}
