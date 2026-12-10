import React from "react";
import { GlassCard } from "@/components/ui";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
}

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <GlassCard coveGlow padding="sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
          <p className="mt-1.5 font-serif text-3xl font-semibold text-walnut">{value}</p>
          {hint && <p className="mt-1 text-xs text-olive">{hint}</p>}
        </div>
        {icon && (
          <div className="rounded-xl border border-gold/40 bg-sand/50 p-2.5 text-terracotta">
            {icon}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
