export default function LiquidLink({ href, className, children }) {
  return (
    <a className={`button liquid-button ${className}`} href={href}>
      <span>{children}</span>
      <span className="liquid-button-fill" aria-hidden="true">{children}</span>
    </a>
  );
}
