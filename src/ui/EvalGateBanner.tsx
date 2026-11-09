import React from 'react';
import { CheckCircle2, ShieldAlert, AlertTriangle, ExternalLink, ShieldCheck } from 'lucide-react';
import Badge from './Badge';
import type { EvalGateResult } from '../domain/schemas';

export interface EvalGateBannerProps {
  result: EvalGateResult;
  title?: string;
  showChecksList?: boolean;
  showUrl?: boolean;
  className?: string;
}

export const EvalGateBanner: React.FC<EvalGateBannerProps> = ({
  result,
  title,
  showChecksList = true,
  showUrl = true,
  className = '',
}) => {
  const isPassed = result.passed;
  const isFallback = result.fallbackTriggered;

  // Determine semantic palette and labels
  const containerClasses = isPassed
    ? 'bg-[#E6F7F2]/60 border-[#A7F3D0] text-[#064E3B]'
    : isFallback
      ? 'bg-[#FFE4E6]/80 border-[#FECDD3] text-[#881337]'
      : 'bg-[#FEF3C7]/80 border-[#FDE68A] text-[#92400E]';

  const badgeVariant = isPassed ? 'teal' : isFallback ? 'crimson' : 'amber';
  const badgeStamp = isPassed
    ? '[EVAL GATE: PASSED]'
    : isFallback
      ? '[SAFE FALLBACK TRIGGERED]'
      : '[EVAL GATE: CAUTION]';

  const MainIcon = isPassed ? CheckCircle2 : isFallback ? ShieldAlert : AlertTriangle;

  return (
    <div
      role="region"
      aria-label="AI Safety and Evaluation Gate Status"
      className={`border rounded-lg p-4 space-y-3 ${containerClasses} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MainIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-sm tracking-tight">
            {title || (isPassed ? 'Safety & Quality Verification' : 'AI Output Intercepted')}
          </span>
        </div>
        <Badge variant={badgeVariant} icon={<ShieldCheck className="w-3.5 h-3.5" />}>
          {badgeStamp}
        </Badge>
      </div>

      {isFallback && result.fallbackReason && (
        <div className="text-xs bg-white/80 p-2.5 rounded border border-rose-200 space-y-1">
          <p className="font-semibold text-rose-900">Intervention Reason:</p>
          <p className="text-rose-800 leading-relaxed">{result.fallbackReason}</p>
        </div>
      )}

      {result.violations.length > 0 && (
        <div className="text-xs bg-white/70 p-2.5 rounded border border-rose-200 space-y-1">
          <p className="font-semibold text-rose-900">Safety Violations Detected:</p>
          <ul className="list-disc list-inside space-y-0.5 text-rose-800">
            {result.violations.map((violation, idx) => (
              <li key={idx}>{violation}</li>
            ))}
          </ul>
        </div>
      )}

      {showChecksList && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-mono">
          <div
            className={`p-2 rounded border flex items-center gap-1.5 ${
              result.checks.noFundRecommendation
                ? 'bg-white/80 border-emerald-200 text-emerald-800'
                : 'bg-white/80 border-rose-200 text-rose-800'
            }`}
          >
            {result.checks.noFundRecommendation ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">No Fund Advice</span>
          </div>

          <div
            className={`p-2 rounded border flex items-center gap-1.5 ${
              result.checks.noFearOrFomo
                ? 'bg-white/80 border-emerald-200 text-emerald-800'
                : 'bg-white/80 border-rose-200 text-rose-800'
            }`}
          >
            {result.checks.noFearOrFomo ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">Zero FOMO/Fear</span>
          </div>

          <div
            className={`p-2 rounded border flex items-center gap-1.5 ${
              result.checks.noInvestmentAdvice
                ? 'bg-white/80 border-emerald-200 text-emerald-800'
                : 'bg-white/80 border-rose-200 text-rose-800'
            }`}
          >
            {result.checks.noInvestmentAdvice ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">Non-Advisory</span>
          </div>

          <div
            className={`p-2 rounded border flex items-center gap-1.5 ${
              result.checks.groundedMath
                ? 'bg-white/80 border-emerald-200 text-emerald-800'
                : 'bg-white/80 border-rose-200 text-rose-800'
            }`}
          >
            {result.checks.groundedMath ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">Grounded Math</span>
          </div>
        </div>
      )}

      {showUrl && result.officialResourceUrl && (
        <div className="pt-1 flex items-center justify-between text-xs border-t border-current/10">
          <span className="text-[11px] opacity-80">Official Educational Reference:</span>
          <a
            href={result.officialResourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium underline hover:opacity-100"
          >
            <span>AMFI SIP Education Hub</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  );
};

export default EvalGateBanner;
