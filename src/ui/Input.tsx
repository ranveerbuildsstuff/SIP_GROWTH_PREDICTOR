import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  prefixElement?: React.ReactNode;
  suffixElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  errorMessage,
  prefixElement,
  suffixElement,
  id,
  className = '',
  disabled,
  ...props
}) => {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-slate-700 select-none flex items-center justify-between"
        >
          <span>{label}</span>
        </label>
      )}

      <div
        className={`flex items-center rounded-lg border bg-white px-3 transition-colors ${
          errorMessage
            ? 'border-[#BE123C] focus-within:ring-2 focus-within:ring-[#BE123C]/20'
            : 'border-slate-300 focus-within:border-[#00A37A] focus-within:ring-2 focus-within:ring-[#00A37A]/20'
        } ${disabled ? 'bg-slate-50 cursor-not-allowed opacity-60' : ''}`}
      >
        {prefixElement && (
          <span className="text-xs font-mono text-slate-500 mr-2 shrink-0 select-none">
            {prefixElement}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={
            errorMessage ? errorId : helperText ? helperId : undefined
          }
          className={`w-full py-2 text-sm text-slate-900 bg-transparent placeholder-slate-400 focus:outline-none min-h-[40px] ${className}`}
          {...props}
        />

        {suffixElement && (
          <span className="text-xs font-mono text-slate-500 ml-2 shrink-0 select-none">
            {suffixElement}
          </span>
        )}
      </div>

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

export default Input;
