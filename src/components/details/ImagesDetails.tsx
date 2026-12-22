import type { Images, Registries, Einsaetze } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface ImagesDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Images;
  /** N:1-Ziel „Registries": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  registriesList: Registries[];
  /** Klick auf die Registries-Relation → overlay.push auf dessen Detail. */
  onOpenRegistries?: (record: Registries) => void;
  /** 1:N „Einsätze" (image): VOLLE Liste — der Block filtert auf diesen Record. */
  einsaetzeList: Einsaetze[];
  /** Zeilen-Klick → overlay.push auf das Einsaetze-Detail (nie der Edit-Dialog). */
  onOpenEinsaetze: (record: Einsaetze) => void;
  /** Kontextuelles „+": öffnet den Einsaetze-Dialog mit diesem Record vorgesetzt. */
  onAddEinsaetze?: () => void;
}

export function ImagesDetails({
  record,
  registriesList,
  onOpenRegistries,
  einsaetzeList,
  onOpenEinsaetze,
  onAddEinsaetze,
}: ImagesDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const registryTarget = registriesList.find(r => r.record_id === extractRecordId(record.fields.registry));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('images', 'image_name')} value={record.fields.image_name} format="text" />
        <RecordField label={fieldLabel('images', 'repository_pfad')} value={record.fields.repository_pfad} format="text" />
        <RecordField label={fieldLabel('images', 'tag')} value={record.fields.tag} format="text" />
        <RecordField label={fieldLabel('images', 'digest')} value={record.fields.digest} format="text" />
        <RecordField label={fieldLabel('images', 'basis_image')} value={record.fields.basis_image} format="text" />
        <RecordField label={fieldLabel('images', 'architektur')} value={Array.isArray(record.fields.architektur) ? record.fields.architektur.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('images', 'groesse_mb')} value={record.fields.groesse_mb} format="text" />
        <RecordField label={fieldLabel('images', 'exponierte_ports')} value={record.fields.exponierte_ports} format="text" />
        <RecordField label={fieldLabel('images', 'erstellt_am')} value={record.fields.erstellt_am} format="date" />
        <RecordField label={fieldLabel('images', 'letzter_pull')} value={record.fields.letzter_pull} format="datetime" />
        <RecordField label={fieldLabel('images', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('images', 'sicherheitsstatus')} value={record.fields.sicherheitsstatus} format="pill" />
        <RecordField label={fieldLabel('images', 'verantwortlicher_vorname')} value={record.fields.verantwortlicher_vorname} format="text" />
        <RecordField label={fieldLabel('images', 'verantwortlicher_nachname')} value={record.fields.verantwortlicher_nachname} format="text" />
        <RecordField label={fieldLabel('images', 'bemerkungen')} value={record.fields.bemerkungen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('images', 'registry')}
          name={registryTarget ? (displayNameOf('registries', registryTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[registryTarget?.fields.benutzername].filter(Boolean).join(' · ') || undefined}
          onClick={registryTarget && onOpenRegistries ? () => onOpenRegistries!(registryTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('einsaetze')}
        items={einsaetzeList.filter(r => extractRecordId(r.fields.image) === record.record_id)}
        map={r => ({ name: displayNameOf('einsaetze', r.fields as Record<string, unknown>) || appLabel('einsaetze'), meta: displayPart(r.fields.deployment_datum) })}
        onOpen={onOpenEinsaetze}
        onAdd={onAddEinsaetze}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.IMAGES} recordId={record.record_id} readOnly={!perms.canWrite('images')} />
    </>
  );
}
