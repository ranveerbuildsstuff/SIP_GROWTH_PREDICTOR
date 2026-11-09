import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  options: SelectOption[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  helperText,
  errorMessage,
  options,
  id,
  className = '',
  disabled,
  ...props
}) => {
  const generatedId = React.useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold text-slate-700 select-none flex items-center justify-between"
        >
          <span>{label}</span>
        </label>
      )}

      <div
        className={`relative rounded-lg border bg-white transition-colors ${
          errorMessage
            ? 'border-[#BE123C] focus-within:ring-2 focus-within:ring-[#BE123C]/20'
            : 'border-slate-300 focus-within:border-[#00A37A] focus-within:ring-2 focus-within:ring-[#00A37A]/20'
        } ${disabled ? 'bg-slate-50 cursor-not-allowed opacity-60' : ''}`}
      >
        <select
          id={selectId}
          disabled={disabled}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={
            errorMessage ? errorId : helperText ? helperId : undefined
          }
          className={`w-full py-2 px-3 text-sm text-slate-900 bg-transparent placeholder-slate-400 focus:outline-none min-h-[40px] cursor-pointer appearance-none ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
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

export default Select;
