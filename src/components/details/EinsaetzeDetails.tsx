import type { Einsaetze, Images } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface EinsaetzeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Einsaetze;
  /** N:1-Ziel „Images": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  imagesList: Images[];
  /** Klick auf die Images-Relation → overlay.push auf dessen Detail. */
  onOpenImages?: (record: Images) => void;
}

export function EinsaetzeDetails({
  record,
  imagesList,
  onOpenImages,
}: EinsaetzeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const imageTarget = imagesList.find(r => r.record_id === extractRecordId(record.fields.image));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('einsaetze', 'umgebung')} value={record.fields.umgebung} format="pill" />
        <RecordField label={fieldLabel('einsaetze', 'servername')} value={record.fields.servername} format="text" />
        <RecordField label={fieldLabel('einsaetze', 'container_name')} value={record.fields.container_name} format="text" />
        <RecordField label={fieldLabel('einsaetze', 'port_mapping')} value={record.fields.port_mapping} format="text" />
        <RecordField label={fieldLabel('einsaetze', 'deployment_datum')} value={record.fields.deployment_datum} format="datetime" />
        <RecordField label={fieldLabel('einsaetze', 'deployment_status')} value={record.fields.deployment_status} format="pill" />
        <RecordField label={fieldLabel('einsaetze', 'betreiber_vorname')} value={record.fields.betreiber_vorname} format="text" />
        <RecordField label={fieldLabel('einsaetze', 'betreiber_nachname')} value={record.fields.betreiber_nachname} format="text" />
        <RecordField label={fieldLabel('einsaetze', 'deployment_bemerkungen')} value={record.fields.deployment_bemerkungen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('einsaetze', 'image')}
          name={imageTarget ? (displayNameOf('images', imageTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[imageTarget?.fields.repository_pfad, imageTarget?.fields.tag].filter(Boolean).join(' · ') || undefined}
          onClick={imageTarget && onOpenImages ? () => onOpenImages!(imageTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.EINSAETZE} recordId={record.record_id} readOnly={!perms.canWrite('einsaetze')} />
    </>
  );
}
