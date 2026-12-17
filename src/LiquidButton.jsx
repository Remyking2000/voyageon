export function LiquidButtonContent({ children }) {
  return (
    <>
      <span className="liquid-button-label">{children}</span>
      <span className="liquid-button-fill" aria-hidden="true">{children}</span>
    </>
  );
}

export function LiquidLink({ className, children, ...props }) {
  return (
    <a className={`button liquid-button ${className}`} {...props}>
      <LiquidButtonContent>{children}</LiquidButtonContent>
    </a>
  );
}

export function LiquidButton({ className = "", children, ...props }) {
  return (
    <button className={`liquid-button ${className}`.trim()} {...props}>
      <LiquidButtonContent>{children}</LiquidButtonContent>
    </button>
  );
}
