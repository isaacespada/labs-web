/**
 * @file AnalysisCriticCard.tsx
 * @module inbox
 * @tags @tag:ui:card @tag:flow:url-analyzer @tag:data:url_analyses
 * @summary Tarjeta lateral del Abogado del Diablo (auditoría crítica de un análisis).
 */
'use client';

import { CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import type { UrlAnalysis } from '@/lib/brain/brain.schemas';

interface AnalysisCriticCardProps {
  critic: NonNullable<UrlAnalysis['critic_json']>;
  provider: string | null;
  model: string | null;
}

export function AnalysisCriticCard({ critic, provider, model }: AnalysisCriticCardProps) {
  return (
    <SurfaceCard className="space-y-3 border-amber-500/30 bg-amber-500/5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">😈 Abogado del Diablo</h2>
        <StatusBadge tone={critic.agrees_with_verdict ? 'info' : 'warning'}>
          Ajustado: {critic.adjusted_impact_score}/100
        </StatusBadge>
      </div>
      <p className="text-xs leading-relaxed text-fg">{critic.challenge_summary}</p>
      {critic.hidden_costs_or_risks.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold uppercase text-fg-muted">
            Costes / riesgos ocultos
          </div>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
            {critic.hidden_costs_or_risks.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {critic.hype_warnings.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold uppercase text-fg-muted">Alertas de humo</div>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
            {critic.hype_warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="font-mono text-[10px] text-fg-muted">
        Critic: {provider ?? '-'} / {model ?? '-'}
      </div>
    </SurfaceCard>
  );
}

const ALTER_EGO_LEVER_LABELS: Record<string, string> = {
  model_inversion: 'Inversión 1→N',
  trojan_horse: 'Caballo de Troya',
  unexpected_cross: 'Cruce inesperado',
  asymmetry_10x: 'Asimetría 10×',
};

const ALTER_EGO_AXIS_LABELS: Record<string, string> = {
  brain_self: 'Propio Brain',
  core_engine: 'Motor Core',
  new_asset: 'Nuevo Activo',
};

export function AnalysisAlterEgoCard({
  alterEgo,
}: {
  alterEgo: NonNullable<NonNullable<UrlAnalysis['verdict_json']>['alter_ego']>;
}) {
  const badgeParts = [
    alterEgo.lever ? ALTER_EGO_LEVER_LABELS[alterEgo.lever] ?? alterEgo.lever : null,
    alterEgo.axis ? ALTER_EGO_AXIS_LABELS[alterEgo.axis] ?? alterEgo.axis : null,
  ].filter(Boolean);

  return (
    <SurfaceCard className="space-y-3 border-violet-500/35 bg-violet-500/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">🧪 Ricky · ¿Y si...?</h2>
        {badgeParts.length > 0 && <StatusBadge tone="info">{badgeParts.join(' · ')}</StatusBadge>}
      </div>
      <p className="text-xs leading-relaxed text-fg">{alterEgo.spark}</p>
      {alterEgo.unfair_advantage && (
        <div>
          <div className="text-[11px] font-semibold uppercase text-fg-muted">Ventaja injusta</div>
          <p className="mt-0.5 text-xs text-fg-muted">{alterEgo.unfair_advantage}</p>
        </div>
      )}
      {alterEgo.test_48h && (
        <div>
          <div className="text-[11px] font-semibold uppercase text-fg-muted">Test de 48 h</div>
          <p className="mt-0.5 text-xs text-fg-muted">{alterEgo.test_48h}</p>
        </div>
      )}
      <div className="font-mono text-[10px] text-fg-muted">
        Ricky: {alterEgo.provider ?? '-'} / {alterEgo.model ?? '-'}
      </div>
    </SurfaceCard>
  );
}

export function AnalysisMatchedAssetsCard({
  assets,
}: {
  assets: NonNullable<UrlAnalysis['verdict_json']>['matched_assets'];
}) {
  return (
    <SurfaceCard className="space-y-3">
      <h2 className="text-sm font-semibold">Activos impactados</h2>
      {assets.length === 0 ? (
        <p className="text-xs text-fg-muted">Sin encaje directo con activos actuales.</p>
      ) : (
        <div className="space-y-2">
          {assets.map((m) => (
            <div key={m.slug} className="rounded-lg border border-border bg-bg p-2.5 text-xs">
              <div className="font-mono font-semibold text-fg">{m.slug}</div>
              <p className="mt-1 text-fg-muted">{m.reason}</p>
            </div>
          ))}
        </div>
      )}
    </SurfaceCard>
  );
}

export function AnalysisSummaryCard({
  verdict,
}: {
  verdict: NonNullable<UrlAnalysis['verdict_json']>;
}) {
  return (
    <SurfaceCard className="space-y-3">
      <h2 className="text-base font-semibold">Resumen ejecutivo</h2>
      <p className="text-sm leading-relaxed text-fg">{verdict.executive_summary}</p>
      <div className="grid gap-4 pt-2 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Por qué importa
          </h3>
          <p className="mt-1 text-sm text-fg-muted">{verdict.why_it_matters}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
            Riesgos o ruido
          </h3>
          <p className="mt-1 text-sm text-fg-muted">{verdict.risks_or_noise}</p>
        </div>
      </div>
    </SurfaceCard>
  );
}

export function AnalysisEvidenceSections({
  facts,
  nextSteps,
}: {
  facts: string[];
  nextSteps: string[];
}) {
  return (
    <>
      <SurfaceCard className="space-y-3">
        <h2 className="text-base font-semibold">Evidencia citada de la fuente</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-fg-muted">
          {facts.map((fact, idx) => (
            <li key={idx}>{fact}</li>
          ))}
        </ul>
      </SurfaceCard>

      {nextSteps.length > 0 && (
        <SurfaceCard className="space-y-3">
          <h2 className="text-base font-semibold">Siguientes pasos sugeridos</h2>
          <ul className="space-y-2 text-sm">
            {nextSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </SurfaceCard>
      )}
    </>
  );
}
