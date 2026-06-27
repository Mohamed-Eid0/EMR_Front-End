import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import './Button.css';

/* Button
   variants: primary | secondary | danger | success | ghost | outline | subtle
   sizes:    sm | md | lg | icon
   icons:    pass <Icon name="..." /> as startIcon / endIcon
   loading:  shows spinner + disables clicks */
const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    disabled = false,
    loading = false,
    startIcon,
    endIcon,
    onClick,
    type = 'button',
    className = '',
    ...props
  },
  ref,
) {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth && 'btn-full',
    loading && 'btn-loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="btn-spinner" size={16} strokeWidth={2.5} />
      ) : (
        startIcon && <span className="btn-icon btn-icon-start">{startIcon}</span>
      )}
      {children && <span className="btn-label">{children}</span>}
      {endIcon && !loading && <span className="btn-icon btn-icon-end">{endIcon}</span>}
    </button>
  );
});

export default Button;
