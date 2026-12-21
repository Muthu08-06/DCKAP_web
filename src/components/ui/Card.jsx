import './Card.css';

export function Card({
  children,
  as: Tag = 'div',
  variant = 'default',
  interactive = false,
  className = '',
  ...rest
}) {
  const classes = [
    'ui-card',
    variant === 'subtle' ? 'ui-card--subtle' : '',
    interactive ? 'ui-card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
