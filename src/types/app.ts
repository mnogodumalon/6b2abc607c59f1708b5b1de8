import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Registries {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    registry_name?: string;
    registry_typ?: LookupValue;
    registry_url?: string;
    benutzername?: string;
    ist_privat?: boolean;
    registry_beschreibung?: string;
  };
}

export interface Images {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    image_name?: string;
    repository_pfad?: string;
    tag?: string;
    registry?: RecordUrl; // applookup -> URL zu 'Registries' Record
    digest?: string;
    basis_image?: string;
    architektur?: LookupValue[];
    groesse_mb?: number;
    exponierte_ports?: string;
    erstellt_am?: string; // Format: YYYY-MM-DD oder ISO String
    letzter_pull?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    sicherheitsstatus?: LookupValue;
    verantwortlicher_vorname?: string;
    verantwortlicher_nachname?: string;
    bemerkungen?: string;
  };
}

export interface Einsaetze {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    image?: RecordUrl; // applookup -> URL zu 'Images' Record
    umgebung?: LookupValue;
    servername?: string;
    container_name?: string;
    port_mapping?: string;
    deployment_datum?: string; // Format: YYYY-MM-DD oder ISO String
    deployment_status?: LookupValue;
    betreiber_vorname?: string;
    betreiber_nachname?: string;
    deployment_bemerkungen?: string;
  };
}

export const APP_IDS = {
  REGISTRIES: '6b2abc48e6a057876f2e6835',
  IMAGES: '6b2abc4d8dc77d77df44d88d',
  EINSAETZE: '6b2abc4e470adb6518b63bb6',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'registries': {
    registry_typ: [{ key: "docker_hub", get label() { return lookupLabel('registries', 'registry_typ', "docker_hub") ?? "Docker Hub"; } }, { key: "github", get label() { return lookupLabel('registries', 'registry_typ', "github") ?? "GitHub Container Registry"; } }, { key: "gitlab", get label() { return lookupLabel('registries', 'registry_typ', "gitlab") ?? "GitLab Registry"; } }, { key: "aws_ecr", get label() { return lookupLabel('registries', 'registry_typ', "aws_ecr") ?? "AWS ECR"; } }, { key: "azure_acr", get label() { return lookupLabel('registries', 'registry_typ', "azure_acr") ?? "Azure Container Registry"; } }, { key: "google_artifact", get label() { return lookupLabel('registries', 'registry_typ', "google_artifact") ?? "Google Artifact Registry"; } }, { key: "privat", get label() { return lookupLabel('registries', 'registry_typ', "privat") ?? "Private Registry"; } }, { key: "sonstige", get label() { return lookupLabel('registries', 'registry_typ', "sonstige") ?? "Sonstige"; } }],
  },
  'images': {
    architektur: [{ key: "amd64", get label() { return lookupLabel('images', 'architektur', "amd64") ?? "amd64"; } }, { key: "arm64", get label() { return lookupLabel('images', 'architektur', "arm64") ?? "arm64"; } }, { key: "arm_v7", get label() { return lookupLabel('images', 'architektur', "arm_v7") ?? "arm/v7"; } }, { key: "sonstige", get label() { return lookupLabel('images', 'architektur', "sonstige") ?? "Sonstige"; } }],
    status: [{ key: "aktiv", get label() { return lookupLabel('images', 'status', "aktiv") ?? "Aktiv"; } }, { key: "veraltet", get label() { return lookupLabel('images', 'status', "veraltet") ?? "Veraltet"; } }, { key: "archiviert", get label() { return lookupLabel('images', 'status', "archiviert") ?? "Archiviert"; } }],
    sicherheitsstatus: [{ key: "nicht_geprueft", get label() { return lookupLabel('images', 'sicherheitsstatus', "nicht_geprueft") ?? "Nicht geprüft"; } }, { key: "unkritisch", get label() { return lookupLabel('images', 'sicherheitsstatus', "unkritisch") ?? "Unkritisch"; } }, { key: "schwachstellen", get label() { return lookupLabel('images', 'sicherheitsstatus', "schwachstellen") ?? "Schwachstellen gefunden"; } }],
  },
  'einsaetze': {
    umgebung: [{ key: "entwicklung", get label() { return lookupLabel('einsaetze', 'umgebung', "entwicklung") ?? "Entwicklung"; } }, { key: "test", get label() { return lookupLabel('einsaetze', 'umgebung', "test") ?? "Test"; } }, { key: "staging", get label() { return lookupLabel('einsaetze', 'umgebung', "staging") ?? "Staging"; } }, { key: "produktion", get label() { return lookupLabel('einsaetze', 'umgebung', "produktion") ?? "Produktion"; } }],
    deployment_status: [{ key: "geplant", get label() { return lookupLabel('einsaetze', 'deployment_status', "geplant") ?? "Geplant"; } }, { key: "laeuft", get label() { return lookupLabel('einsaetze', 'deployment_status', "laeuft") ?? "Läuft"; } }, { key: "gestoppt", get label() { return lookupLabel('einsaetze', 'deployment_status', "gestoppt") ?? "Gestoppt"; } }, { key: "fehlgeschlagen", get label() { return lookupLabel('einsaetze', 'deployment_status', "fehlgeschlagen") ?? "Fehlgeschlagen"; } }, { key: "entfernt", get label() { return lookupLabel('einsaetze', 'deployment_status', "entfernt") ?? "Entfernt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'registries': {
    'registry_name': 'string/text',
    'registry_typ': 'lookup/select',
    'registry_url': 'string/url',
    'benutzername': 'string/text',
    'ist_privat': 'bool',
    'registry_beschreibung': 'string/textarea',
  },
  'images': {
    'image_name': 'string/text',
    'repository_pfad': 'string/text',
    'tag': 'string/text',
    'registry': 'applookup/select',
    'digest': 'string/text',
    'basis_image': 'string/text',
    'architektur': 'multiplelookup/checkbox',
    'groesse_mb': 'number',
    'exponierte_ports': 'string/text',
    'erstellt_am': 'date/date',
    'letzter_pull': 'date/datetimeminute',
    'status': 'lookup/radio',
    'sicherheitsstatus': 'lookup/select',
    'verantwortlicher_vorname': 'string/text',
    'verantwortlicher_nachname': 'string/text',
    'bemerkungen': 'string/textarea',
  },
  'einsaetze': {
    'image': 'applookup/select',
    'umgebung': 'lookup/radio',
    'servername': 'string/text',
    'container_name': 'string/text',
    'port_mapping': 'string/text',
    'deployment_datum': 'date/datetimeminute',
    'deployment_status': 'lookup/select',
    'betreiber_vorname': 'string/text',
    'betreiber_nachname': 'string/text',
    'deployment_bemerkungen': 'string/textarea',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateRegistries = StripLookup<Registries['fields']>;
export type CreateImages = StripLookup<Images['fields']>;
export type CreateEinsaetze = StripLookup<Einsaetze['fields']>;