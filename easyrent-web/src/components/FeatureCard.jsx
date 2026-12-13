import { Link } from "react-router";

function FeatureCard({
  icon: Icon,
  title,
  description,
  to,
  buttonLabel,
  comingSoon,
}) {
  return (
    <article className={comingSoon ? "home-card disabled" : "home-card"}>
      {comingSoon ? (
        <div className="card-header">
          <h3>
            {Icon && <Icon size={28} />}
            {title}
          </h3>
          <span className="badge">Coming soon</span>
        </div>
      ) : (
        <>
          {Icon && <Icon size={28} />}
          <h3>{title}</h3>
        </>
      )}
      <p>{description}</p>

      {to && (
        <Link to={to} className="card-button">
          {buttonLabel}
        </Link>
      )}
    </article>
  );
}

export default FeatureCard;
