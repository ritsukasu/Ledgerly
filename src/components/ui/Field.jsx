import { cloneElement, useId } from 'react';

export default function Field({ label, error, hint, children, className = '' }) {
  const id = useId();
  const messageId = `${id}-msg`;
  const control = cloneElement(children, {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error || hint ? messageId : undefined,
  });
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {control}
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-xs ${error ? 'font-medium text-expense' : 'text-muted'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
