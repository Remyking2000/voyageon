export default function LiquidLink({ href, className, children, ...props }) {
  return (
    <a className={`button liquid-button ${className}`} href={href} {...props}>
      <span>{children}</span>
      <span className="liquid-button-fill" aria-hidden="true">{children}</span>
    </a>
  );
}
