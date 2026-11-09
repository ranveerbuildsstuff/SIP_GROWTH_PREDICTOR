import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  helperText,
  errorMessage,
  id,
  className = '',
  disabled,
  rows = 3,
  ...props
}) => {
  const generatedId = React.useId();
  const textareaId = id || generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="text-xs font-semibold text-slate-700 select-none flex items-center justify-between"
        >
          <span>{label}</span>
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={
          errorMessage ? errorId : helperText ? helperId : undefined
        }
        className={`w-full rounded-lg border bg-white p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none transition-colors ${
          errorMessage
            ? 'border-[#BE123C] focus:ring-2 focus:ring-[#BE123C]/20'
            : 'border-slate-300 focus:border-[#00A37A] focus:ring-2 focus:ring-[#00A37A]/20'
        } ${disabled ? 'bg-slate-50 cursor-not-allowed opacity-60' : ''} ${className}`}
        {...props}
      />

      {errorMessage && (
        <p id={errorId} className="text-xs text-[#BE123C] font-medium" role="alert">
          {errorMessage}
        </p>
      )}

      {!errorMessage && helperText && (
        <p id={helperId} className="text-xs text-slate-500 leading-relaxed">
          {helperText}
        </p>
      )}
    </div>
  );
};

export default Textarea;
