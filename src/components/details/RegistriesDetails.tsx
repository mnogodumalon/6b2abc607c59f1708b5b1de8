import type { Registries, Images } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface RegistriesDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Registries;
  /** 1:N „Images" (registry): VOLLE Liste — der Block filtert auf diesen Record. */
  imagesList: Images[];
  /** Zeilen-Klick → overlay.push auf das Images-Detail (nie der Edit-Dialog). */
  onOpenImages: (record: Images) => void;
  /** Kontextuelles „+": öffnet den Images-Dialog mit diesem Record vorgesetzt. */
  onAddImages?: () => void;
}

export function RegistriesDetails({
  record,
  imagesList,
  onOpenImages,
  onAddImages,
}: RegistriesDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('registries', 'registry_name')} value={record.fields.registry_name} format="text" />
        <RecordField label={fieldLabel('registries', 'registry_typ')} value={record.fields.registry_typ} format="pill" />
        <RecordField label={fieldLabel('registries', 'registry_url')} value={record.fields.registry_url} format="url" />
        <RecordField label={fieldLabel('registries', 'benutzername')} value={record.fields.benutzername} format="text" />
        <RecordField label={fieldLabel('registries', 'ist_privat')} value={record.fields.ist_privat} format="bool" />
        <RecordField label={fieldLabel('registries', 'registry_beschreibung')} value={record.fields.registry_beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('images')}
        items={imagesList.filter(r => extractRecordId(r.fields.registry) === record.record_id)}
        map={r => ({ name: displayNameOf('images', r.fields as Record<string, unknown>) || appLabel('images'), meta: displayPart(r.fields.erstellt_am) })}
        onOpen={onOpenImages}
        onAdd={onAddImages}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.REGISTRIES} recordId={record.record_id} readOnly={!perms.canWrite('registries')} />
    </>
  );
}
