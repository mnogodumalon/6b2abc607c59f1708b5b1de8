import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconAlertTriangle, IconShieldQuestion, IconBug, IconPlayerPlay, IconPlus, IconPackage } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { EnrichedImages, EnrichedEinsaetze } from '@/types/enriched';
import type { Einsaetze } from '@/types/app';
import { LOOKUP_OPTIONS, lookupOption } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { KanbanWidget, type KanbanCard } from '@/components/widgets/KanbanWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';

const NEXT_STATUS: Record<string, string> = {
  geplant: 'laeuft',
  laeuft: 'gestoppt',
  gestoppt: 'laeuft',
  fehlgeschlagen: 'geplant',
};

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { setEinsaetze, fetchAll } = data;
  const clock = useClock();
  const [reviewFilter, setReviewFilter] = useState<'schwachstellen' | 'nicht_geprueft' | null>(null);
  const [failedOnly, setFailedOnly] = useState(false);

  // Shared write path: kanban drag, overlay footer — optimistic + Undo.
  const setStatus = (rec: Einsaetze, key: string) => {
    const before = lookupKey(rec.fields.deployment_status) ?? '';
    const apply = (k: string) =>
      setEinsaetze(prev => prev.map(r => r.record_id === rec.record_id
        ? { ...r, fields: { ...r.fields, deployment_status: lookupOption('einsaetze', 'deployment_status', k) } }
        : r));
    apply(key);
    LivingAppsService.updateEinsaetzeEntry(rec.record_id, { deployment_status: key }).catch(() => fetchAll());
    undoToast(tx`Status geändert: ${lookupOption('einsaetze', 'deployment_status', key).label}`, () => {
      apply(before);
      LivingAppsService.updateEinsaetzeEntry(rec.record_id, { deployment_status: before }).catch(() => fetchAll());
    });
  };

  const crud = useEntityCrud(data, {
    footer: top => {
      if (top.type === 'einsaetze') {
        const cur = lookupKey(top.record.fields.deployment_status) ?? '';
        const next = NEXT_STATUS[cur];
        if (!next) return undefined;
        return {
          label: tx`Setzen auf: ${lookupOption('einsaetze', 'deployment_status', next).label}`,
          onClick: () => setStatus(top.record, next),
        };
      }
      if (top.type === 'images') {
        const go = flowActionFor('images', 'sicherheitsstatus', top.record.record_id);
        return go ? { label: tx('Image prüfen'), onClick: go } : undefined;
      }
      return undefined;
    },
  });
  const images: EnrichedImages[] = crud.enriched.images;
  const einsaetze: EnrichedEinsaetze[] = crud.enriched.einsaetze;

  const running = useMemo(() => einsaetze.filter(e => lookupKey(e.fields.deployment_status) === 'laeuft'), [einsaetze]);
  const failed = useMemo(() => einsaetze.filter(e => lookupKey(e.fields.deployment_status) === 'fehlgeschlagen'), [einsaetze]);

  // Veraltete Images, die noch laufen
  const staleRunning = useMemo(() => {
    const runningIds = new Set(running.map(e => (e.fields.image ?? '').split('/').pop()));
    return images.filter(i => lookupKey(i.fields.status) === 'veraltet' && runningIds.has(i.record_id));
  }, [images, running]);

  const needsReview = useMemo(
    () => images.filter(i => lookupKey(i.fields.status) !== 'archiviert' && ['schwachstellen', 'nicht_geprueft'].includes(lookupKey(i.fields.sicherheitsstatus) ?? 'nicht_geprueft')),
    [images],
  );
  const vulnCount = needsReview.filter(i => lookupKey(i.fields.sicherheitsstatus) === 'schwachstellen').length;
  const unchecked = needsReview.length - vulnCount;
  const reviewList = needsReview.filter(i => {
    const k = lookupKey(i.fields.sicherheitsstatus) ?? 'nicht_geprueft';
    return !reviewFilter || k === reviewFilter;
  });

  const columns = (LOOKUP_OPTIONS['einsaetze']?.['deployment_status'] ?? []).map(o => ({
    key: o.key,
    label: o.label,
    tone: (o.key === 'laeuft' ? 'success' : o.key === 'fehlgeschlagen' ? 'destructive' : o.key === 'gestoppt' ? 'warning' : 'default') as 'success' | 'destructive' | 'warning' | 'default',
  }));

  const cards: KanbanCard[] = einsaetze
    .filter(e => !failedOnly || lookupKey(e.fields.deployment_status) === 'fehlgeschlagen')
    .map(e => ({
      id: e.record_id,
      column: lookupKey(e.fields.deployment_status) ?? '',
      title: e.fields.container_name || e.imageName,
      subtitle: [e.fields.umgebung?.label, e.fields.servername, e.imageName].filter(Boolean).join(' · '),
      tone: e.fields.umgebung && lookupKey(e.fields.umgebung) === 'produktion' ? 'primary' : 'default',
    }));

  const imageRows: ChartRow<EnrichedImages>[] = images.map(i => ({ id: `images:${i.record_id}`, data: i }));
  const runningRows: ChartRow<EnrichedEinsaetze>[] = running.map(e => ({ id: `einsaetze:${e.record_id}`, data: e }));

  const reviewAction = (id: string) => {
    const go = flowActionFor('images', 'sicherheitsstatus', id);
    return go ? { label: tx('Prüfen'), onClick: go } : undefined;
  };

  const hero = staleRunning[0];
  const heroGo = hero ? flowActionFor('images', 'sicherheitsstatus', hero.record_id) : null;

  const staleNames = namen(staleRunning.map(i => i.fields.image_name ?? ''));
  const empty = images.length === 0 && einsaetze.length === 0;

  let context: string;
  if (empty) context = tx('Erfasse deine erste Registry und dein erstes Image, dann siehst du hier, was läuft.');
  else if (staleRunning.length > 0) context = tx`${staleNames} ist veraltet und läuft noch.`;
  else if (failed.length > 0) context = tx`Fehlgeschlagen: ${namen(failed.map(e => e.fields.container_name || e.imageName))}.`;
  else if (needsReview.length > 0) context = tx`Zu prüfen: ${namen(needsReview.map(i => i.fields.image_name ?? ''))}.`;
  else context = tx`${countOf('einsaetze', running.length, appLabel('einsaetze'))} laufen — alle Images sind geprüft.`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{context}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{format(clock, 'dd.MM.yyyy HH:mm')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="#/intents/image-erfassen" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <IconPlus size={16} className="shrink-0" />{tx('Image erfassen')}
          </a>
          <a href="#/intents/einsatz-anlegen" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground">
            <IconPlayerPlay size={16} className="shrink-0" />{tx('Einsatz anlegen')}
          </a>
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        hero={hero ? (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={{ label: heroGo ? tx('Image prüfen') : tx('Image öffnen'), onClick: () => (heroGo ? heroGo() : crud.images.openDetail(hero)) }}
          >
            <b>{staleNames}</b> {tx('ist veraltet, läuft aber noch in einem Einsatz.')}
          </HeroBanner>
        ) : undefined}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Fehlgeschlagen')}
              value={failed.length}
              icon={<IconAlertTriangle size={16} />}
              tone={failed.length > 0 ? 'destructive' : 'default'}
              onClick={() => setFailedOnly(v => !v)}
              active={failedOnly}
            />
            <StatStripItem
              title={tx('Schwachstellen')}
              value={vulnCount}
              icon={<IconBug size={16} />}
              tone={vulnCount > 0 ? 'warning' : 'default'}
              onClick={() => setReviewFilter(f => (f === 'schwachstellen' ? null : 'schwachstellen'))}
              active={reviewFilter === 'schwachstellen'}
            />
            <StatStripItem
              title={tx('Nicht geprüft')}
              value={unchecked}
              icon={<IconShieldQuestion size={16} />}
              onClick={() => setReviewFilter(f => (f === 'nicht_geprueft' ? null : 'nicht_geprueft'))}
              active={reviewFilter === 'nicht_geprueft'}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            defaultCollapsed={['entfernt']}
            onCardClick={c => {
              const rec = data.einsaetze.find(e => e.record_id === c.id);
              if (rec) crud.einsaetze.openDetail(rec);
            }}
            onCardMove={(id, col) => {
              const rec = data.einsaetze.find(e => e.record_id === id);
              if (rec) setStatus(rec, col);
            }}
            onAddCard={col => crud.einsaetze.canWrite && crud.einsaetze.openCreate({ deployment_status: col })}
          />
        }
        aside={
          <>
            <WorkList
              title={reviewFilter === 'schwachstellen' ? tx('Mit Schwachstellen') : reviewFilter === 'nicht_geprueft' ? tx('Noch nicht geprüft') : tx('Images zu prüfen')}
              icon={<IconShieldQuestion size={16} />}
              items={reviewList.map(i => ({
                id: i.record_id,
                title: `${i.fields.image_name ?? ''}${i.fields.tag ? `:${i.fields.tag}` : ''}`,
                secondLine: lookupKey(i.fields.sicherheitsstatus) === 'schwachstellen'
                  ? <span className="font-medium text-amber-600">{tx('Schwachstellen gefunden')}</span>
                  : <span className="font-medium text-muted-foreground">{tx('Nicht geprüft')}</span>,
                action: reviewAction(i.record_id),
              }))}
              onItemClick={id => { const r = images.find(x => x.record_id === id); if (r) crud.images.openDetail(r); }}
              empty={{ text: tx('Alle Images sind geprüft.'), action: { label: tx('Image erfassen'), onClick: () => { window.location.hash = '#/intents/image-erfassen'; } } }}
            />
            <ChartWidget<EnrichedImages>
              title={tx('Images je Status')}
              rows={imageRows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.status, label: tx('Status'), mark: 'donut' }}
              tone={seg => (seg.key === 'veraltet' ? 'warning' : 'default')}
            />
            <ChartWidget<EnrichedImages>
              title={tx('Images je Registry')}
              rows={imageRows}
              dimension={{ kind: 'category', accessor: r => r.data.registryName || null, label: appLabel('registries') }}
            />
            <ChartWidget<EnrichedEinsaetze>
              title={tx('Laufende Einsätze je Umgebung')}
              rows={runningRows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.umgebung, label: tx('Umgebung') }}
            />
          </>
        }
      />
      {empty && (
        <div className="flex items-center gap-3 text-muted-foreground">
          <IconPackage size={48} className="shrink-0" stroke={1.5} />
        </div>
      )}
      {crud.surfaces}
    </div>
  );
}
