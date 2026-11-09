import React from 'react';

export type BadgeVariant =
  | 'teal'
  | 'blue'
  | 'amber'
  | 'crimson'
  | 'slate'
  | 'telemetry';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'teal',
  icon,
  children,
  className = '',
  ...props
}) => {
  const variantStyles: Record<BadgeVariant, string> = {
    teal: 'bg-[#E6F7F2] text-[#064E3B] border-[#A7F3D0]',
    blue: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
    amber: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    crimson: 'bg-[#FFE4E6] text-[#881337] border-[#FECDD3]',
    slate: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    telemetry: 'bg-[#1E293B] text-[#94A3B8] border-[#334155]',
  };

  return (
    <span
      className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border tracking-wide inline-flex items-center gap-1.5 select-none ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
