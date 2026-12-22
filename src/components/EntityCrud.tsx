/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'registries'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.registries.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.registries.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.registries.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.registries              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   registries: registry_name, registry_typ, registry_url, benutzername, ist_privat, registry_beschreibung  ·  ← images (list + contextual +)
 *   images: image_name, repository_pfad, tag, registry, digest, basis_image, architektur, groesse_mb, …  ·  → registries · ← einsaetze (list + contextual +)
 *   einsaetze: image, umgebung, servername, container_name, port_mapping, deployment_datum, deployment_status, betreiber_vorname, …  ·  → images
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Registries, Images, Einsaetze } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichImages, enrichEinsaetze } from '@/lib/enrich';
import type { EnrichedImages, EnrichedEinsaetze } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { RegistriesDialog, type RegistriesDialogDefaults } from '@/components/dialogs/RegistriesDialog';
import { RegistriesDetails } from '@/components/details/RegistriesDetails';
import { ImagesDialog, type ImagesDialogDefaults } from '@/components/dialogs/ImagesDialog';
import { ImagesDetails } from '@/components/details/ImagesDetails';
import { EinsaetzeDialog, type EinsaetzeDialogDefaults } from '@/components/dialogs/EinsaetzeDialog';
import { EinsaetzeDetails } from '@/components/details/EinsaetzeDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'registries'; record: Registries }
  | { type: 'images'; record: EnrichedImages }
  | { type: 'einsaetze'; record: EnrichedEinsaetze };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  registries: EntityCrudApi<Registries, RegistriesDialogDefaults>;
  images: EntityCrudApi<Images, ImagesDialogDefaults>;
  einsaetze: EntityCrudApi<Einsaetze, EinsaetzeDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { registries: Registries[]; images: EnrichedImages[]; einsaetze: EnrichedEinsaetze[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [registriesDialog, setRegistriesDialog] = useState<{ defaults?: RegistriesDialogDefaults; editing?: Registries } | null>(null);
  const [imagesDialog, setImagesDialog] = useState<{ defaults?: ImagesDialogDefaults; editing?: Images } | null>(null);
  const [einsaetzeDialog, setEinsaetzeDialog] = useState<{ defaults?: EinsaetzeDialogDefaults; editing?: Einsaetze } | null>(null);
  const enrichedImages = useMemo(() => enrichImages(data.images, { registriesMap: data.registriesMap }), [data.images, data.registriesMap]);
  const enrichedEinsaetze = useMemo(() => enrichEinsaetze(data.einsaetze, { imagesMap: data.imagesMap }), [data.einsaetze, data.imagesMap]);

  function detailRegistries(record: Registries, push = false) {
    const item: OverlayItem = { type: 'registries', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitRegistries(fields: Registries['fields']) {
    const editing = registriesDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setRegistries(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateRegistrie(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('registries')} — ${t('crud_updated')}`, async () => {
        data.setRegistries(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateRegistrie(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('registries', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createRegistrie(fields);
      undoToast(`${appLabel('registries')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('registries', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailImages(record: Images, push = false) {
    const rec = enrichedImages.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'images', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitImages(fields: Images['fields']) {
    const editing = imagesDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setImages(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateImage(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('images')} — ${t('crud_updated')}`, async () => {
        data.setImages(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateImage(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('images', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createImage(fields);
      undoToast(`${appLabel('images')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('images', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailEinsaetze(record: Einsaetze, push = false) {
    const rec = enrichedEinsaetze.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'einsaetze', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitEinsaetze(fields: Einsaetze['fields']) {
    const editing = einsaetzeDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setEinsaetze(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateEinsaetzeEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('einsaetze')} — ${t('crud_updated')}`, async () => {
        data.setEinsaetze(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateEinsaetzeEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('einsaetze', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createEinsaetzeEntry(fields);
      undoToast(`${appLabel('einsaetze')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('einsaetze', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <RegistriesDialog
        open={registriesDialog !== null}
        onClose={() => setRegistriesDialog(null)}
        onSubmit={submitRegistries}
        defaultValues={registriesDialog?.defaults}
        recordId={registriesDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Registries']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Registries']}
      />
      <ImagesDialog
        open={imagesDialog !== null}
        onClose={() => setImagesDialog(null)}
        onSubmit={submitImages}
        defaultValues={imagesDialog?.defaults}
        recordId={imagesDialog?.editing?.record_id}
        registriesList={data.registries}
        enablePhotoScan={AI_PHOTO_SCAN['Images']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Images']}
      />
      <EinsaetzeDialog
        open={einsaetzeDialog !== null}
        onClose={() => setEinsaetzeDialog(null)}
        onSubmit={submitEinsaetze}
        defaultValues={einsaetzeDialog?.defaults}
        recordId={einsaetzeDialog?.editing?.record_id}
        imagesList={data.images}
        enablePhotoScan={AI_PHOTO_SCAN['Einsaetze']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Einsaetze']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'registries') {
            return (
              <>
                <RecordHeader title={displayNameOf('registries', top.record.fields as Record<string, unknown>) || appLabel('registries')} subtitle={undefined} />
                <RegistriesDetails
                  record={top.record}
                  imagesList={data.images}
                  onOpenImages={(r) => detailImages(r, true)}
                  onAddImages={perms.canWrite('images') ? () => setImagesDialog({ defaults: { registry: createRecordUrl(APP_IDS.REGISTRIES, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'images') {
            return (
              <>
                <RecordHeader title={displayNameOf('images', top.record.fields as Record<string, unknown>) || appLabel('images')} subtitle={top.record.fields.erstellt_am ? formatDate(top.record.fields.erstellt_am) : undefined} />
                <ImagesDetails
                  record={top.record}
                  registriesList={data.registries}
                  onOpenRegistries={(r) => detailRegistries(r, true)}
                  einsaetzeList={data.einsaetze}
                  onOpenEinsaetze={(r) => detailEinsaetze(r, true)}
                  onAddEinsaetze={perms.canWrite('einsaetze') ? () => setEinsaetzeDialog({ defaults: { image: createRecordUrl(APP_IDS.IMAGES, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'einsaetze') {
            return (
              <>
                <RecordHeader title={displayNameOf('einsaetze', top.record.fields as Record<string, unknown>) || appLabel('einsaetze')} subtitle={top.record.fields.deployment_datum ? formatDate(top.record.fields.deployment_datum) : undefined} />
                <EinsaetzeDetails
                  record={top.record}
                  imagesList={data.images}
                  onOpenImages={(r) => detailImages(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'registries') return perms.canWrite('registries');
          if (top.type === 'images') return perms.canWrite('images');
          if (top.type === 'einsaetze') return perms.canWrite('einsaetze');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'registries') setRegistriesDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'images') setImagesDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'einsaetze') setEinsaetzeDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    registries: {
      openCreate: (defaults?: RegistriesDialogDefaults) => (perms.canWrite('registries') ? setRegistriesDialog({ defaults }) : refuse()),
      openEdit: (record: Registries) => (perms.canWrite('registries') ? setRegistriesDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Registries) => detailRegistries(record, false),
      canWrite: perms.canWrite('registries'),
    },
    images: {
      openCreate: (defaults?: ImagesDialogDefaults) => (perms.canWrite('images') ? setImagesDialog({ defaults }) : refuse()),
      openEdit: (record: Images) => (perms.canWrite('images') ? setImagesDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Images) => detailImages(record, false),
      canWrite: perms.canWrite('images'),
    },
    einsaetze: {
      openCreate: (defaults?: EinsaetzeDialogDefaults) => (perms.canWrite('einsaetze') ? setEinsaetzeDialog({ defaults }) : refuse()),
      openEdit: (record: Einsaetze) => (perms.canWrite('einsaetze') ? setEinsaetzeDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Einsaetze) => detailEinsaetze(record, false),
      canWrite: perms.canWrite('einsaetze'),
    },
    enriched: { registries: data.registries, images: enrichedImages, einsaetze: enrichedEinsaetze },
  };
}
