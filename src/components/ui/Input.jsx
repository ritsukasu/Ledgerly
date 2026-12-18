export default function Input({ className = '', ...props }) {
  return <input className={`input ${props.type === 'number' || props.inputMode === 'decimal' ? 'num' : ''} ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`input cursor-pointer pr-8 ${className}`} {...props}>
      {children}
    </select>
  );
}
