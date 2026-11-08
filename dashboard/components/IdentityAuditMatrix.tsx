'use client';

import React from 'react';
import { IdentityCoherenceAudit } from '@/lib/identityAuditor';
import { ShieldCheck, ShieldAlert, AlertTriangle, Check, X, Info } from 'lucide-react';

interface IdentityAuditMatrixProps {
  audit: IdentityCoherenceAudit;
}

export function IdentityAuditMatrix({ audit }: IdentityAuditMatrixProps) {
  const isHighRisk = audit.riskLevel === 'HIGH';
  const isMedRisk = audit.riskLevel === 'MEDIUM';

  const riskBadgeClass = isHighRisk
    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    : isMedRisk
    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

  const scoreBarColor = isHighRisk
    ? 'bg-rose-500'
    : isMedRisk
    ? 'bg-amber-500'
    : 'bg-emerald-500';

  const vectorKeys: Array<'dni' | 'name' | 'phone' | 'email' | 'address' | 'ip' | 'cadence'> = [
    'dni',
    'name',
    'phone',
    'email',
    'address',
    'ip',
    'cadence',
  ];

  return (
    <div
      className={`p-3.5 rounded-xl border space-y-3 font-sans ${
        isHighRisk
          ? 'bg-rose-950/20 border-rose-800/60'
          : isMedRisk
          ? 'bg-amber-950/20 border-amber-800/50'
          : 'bg-zinc-900/40 border-zinc-800'
      }`}
    >
      {/* Header: Score & Risk Pill */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isHighRisk ? (
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          ) : isMedRisk ? (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="text-xs font-bold text-white font-mono">
            Matriz de Coherencia de Identidad
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-zinc-300">
            {audit.trustScore}% Confianza
          </span>
          <span
            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase border ${riskBadgeClass}`}
          >
            {isHighRisk ? 'Riesgo Alto' : isMedRisk ? 'Revisión Manual' : 'Riesgo Mínimo'}
          </span>
        </div>
      </div>

      {/* Progress Score Bar */}
      <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${scoreBarColor}`}
          style={{ width: `${audit.trustScore}%` }}
        />
      </div>

      {/* 6 Vectors Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
        {vectorKeys.map((key) => {
          const v = audit.vectors[key];
          const isMatch = v.status === 'match';
          const isMismatch = v.status === 'mismatch';

          return (
            <div
              key={key}
              className={`p-2 rounded-lg border flex flex-col justify-between ${
                isMismatch
                  ? 'bg-rose-950/50 border-rose-800/60 text-rose-200'
                  : isMatch
                  ? 'bg-zinc-900/60 border-zinc-800/80 text-zinc-300'
                  : 'bg-zinc-950/40 border-zinc-800/40 text-zinc-500'
              }`}
            >
              <div className="flex items-center gap-1 font-semibold mb-0.5">
                {isMismatch ? (
                  <X className="w-3 h-3 text-rose-400 shrink-0" />
                ) : isMatch ? (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : (
                  <Info className="w-3 h-3 text-zinc-500 shrink-0" />
                )}
                <span className="truncate">{v.label}</span>
              </div>
              <span className="text-[9px] font-mono text-zinc-400 truncate" title={v.detail}>
                {v.detail}
              </span>
            </div>
          );
        })}
      </div>

      {/* Forensic Diagnosis Box */}
      <div
        className={`p-2.5 rounded-lg border text-[11px] leading-relaxed ${
          isHighRisk
            ? 'bg-rose-950/40 border-rose-800/50 text-rose-200'
            : isMedRisk
            ? 'bg-amber-950/30 border-amber-800/40 text-amber-200'
            : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300'
        }`}
      >
        <div className="font-semibold text-white mb-0.5 flex items-center gap-1">
          <span>{audit.diagnosisTitle}</span>
        </div>
        <p className="text-[10px] text-zinc-400">{audit.diagnosisText}</p>
      </div>
    </div>
  );
}

