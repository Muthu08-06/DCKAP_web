import { Link } from 'react-router';
import './Button.css';

export function Button({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}) {
  const classes = `ui-btn ui-btn--${variant} ${size !== 'md' ? `ui-btn--${size}` : ''} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    const safeRel =
      rest.target === '_blank' && !rest.rel
        ? 'noopener noreferrer'
        : rest.rel;
    return (
      <a href={href} className={classes} {...rest} rel={safeRel}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
