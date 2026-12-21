import { ExternalLinkIcon } from './Icons.jsx';
import './ExternalLink.css';

/*
 * Safely renders external links only when a verified href exists.
 * Prevents dead href="#" links.
 */
export function ExternalLink({
  href,
  children,
  className = '',
  showIcon = true,
  fallbackText,
  ...rest
}) {
  if (!href) {
    return (
      <span
        className={`ui-external-link ui-external-link--disabled ${className}`.trim()}
        aria-disabled="true"
      >
        {fallbackText || children}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ui-external-link ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
      {showIcon ? <ExternalLinkIcon size={14} /> : null}
    </a>
  );
}
