const variants = { primary: 'btn-primary', secondary: 'btn-secondary', danger: 'btn-danger', ghost: 'btn-ghost' };

export default function Button({ variant = 'secondary', size = 'md', icon: Icon, children, className = '', type = 'button', ...props }) {
  return (
    <button type={type} className={`btn ${variants[variant]} ${size === 'sm' ? 'btn-sm' : ''} ${className}`} {...props}>
      {Icon && <Icon size={16} aria-hidden className="shrink-0" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className = '', size = 16, ...props }) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...props}>
      <Icon size={size} aria-hidden />
    </button>
  );
}
