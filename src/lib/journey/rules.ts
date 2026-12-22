/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'registries' | 'images' | 'einsaetze';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "registries": "registry_name" | "registry_url" | "benutzername" | "registry_beschreibung";
  "images": "image_name" | "repository_pfad" | "tag" | "digest" | "basis_image" | "exponierte_ports" | "verantwortlicher_vorname" | "verantwortlicher_nachname" | "bemerkungen";
  "einsaetze": "servername" | "container_name" | "port_mapping" | "betreiber_vorname" | "betreiber_nachname" | "deployment_bemerkungen";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "registries": never;
  "images": "registry";
  "einsaetze": "image";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "registries": {
    "key": "registries",
    "appId": "6b2abc48e6a057876f2e6835",
    "label": "Registries",
    "pascal": "Registries",
    "single": "Registrie"
  },
  "images": {
    "key": "images",
    "appId": "6b2abc4d8dc77d77df44d88d",
    "label": "Images",
    "pascal": "Images",
    "single": "Image"
  },
  "einsaetze": {
    "key": "einsaetze",
    "appId": "6b2abc4e470adb6518b63bb6",
    "label": "Einsätze",
    "pascal": "Einsaetze",
    "single": "EinsaetzeEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "registries": {
    "registry_name": {
      "key": "registry_name",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Name der Registry",
      "writable": true,
      "maxLength": 4000
    },
    "registry_typ": {
      "key": "registry_typ",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Typ",
      "writable": true,
      "options": [
        "docker_hub",
        "github",
        "gitlab",
        "aws_ecr",
        "azure_acr",
        "google_artifact",
        "privat",
        "sonstige"
      ]
    },
    "registry_url": {
      "key": "registry_url",
      "fulltype": "string/url",
      "kind": "url",
      "required": false,
      "label": "URL",
      "writable": true,
      "autoComplete": "url"
    },
    "benutzername": {
      "key": "benutzername",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Benutzername",
      "writable": true,
      "maxLength": 4000
    },
    "ist_privat": {
      "key": "ist_privat",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Zugriff nur mit Anmeldung",
      "writable": true
    },
    "registry_beschreibung": {
      "key": "registry_beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    }
  },
  "images": {
    "image_name": {
      "key": "image_name",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Image-Name",
      "writable": true,
      "maxLength": 4000
    },
    "repository_pfad": {
      "key": "repository_pfad",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Repository-Pfad",
      "writable": true,
      "maxLength": 4000
    },
    "tag": {
      "key": "tag",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Tag / Version",
      "writable": true,
      "maxLength": 4000
    },
    "registry": {
      "key": "registry",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Registry",
      "writable": true,
      "targetAppId": "6b2abc48e6a057876f2e6835",
      "targetEntity": "registries"
    },
    "digest": {
      "key": "digest",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Image-Digest",
      "writable": true,
      "maxLength": 4000
    },
    "basis_image": {
      "key": "basis_image",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Basis-Image",
      "writable": true,
      "maxLength": 4000
    },
    "architektur": {
      "key": "architektur",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Architektur",
      "writable": true,
      "options": [
        "amd64",
        "arm64",
        "arm_v7",
        "sonstige"
      ]
    },
    "groesse_mb": {
      "key": "groesse_mb",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Größe in MB",
      "writable": true
    },
    "exponierte_ports": {
      "key": "exponierte_ports",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Exponierte Ports",
      "writable": true,
      "maxLength": 4000
    },
    "erstellt_am": {
      "key": "erstellt_am",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Erstellungsdatum",
      "writable": true
    },
    "letzter_pull": {
      "key": "letzter_pull",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Letzter Pull",
      "writable": true
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "aktiv",
        "veraltet",
        "archiviert"
      ]
    },
    "sicherheitsstatus": {
      "key": "sicherheitsstatus",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Sicherheitsstatus",
      "writable": true,
      "options": [
        "nicht_geprueft",
        "unkritisch",
        "schwachstellen"
      ]
    },
    "verantwortlicher_vorname": {
      "key": "verantwortlicher_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Vorname des Verantwortlichen",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "verantwortlicher_nachname": {
      "key": "verantwortlicher_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Nachname des Verantwortlichen",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "bemerkungen": {
      "key": "bemerkungen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkungen",
      "writable": true
    }
  },
  "einsaetze": {
    "image": {
      "key": "image",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Image",
      "writable": true,
      "targetAppId": "6b2abc4d8dc77d77df44d88d",
      "targetEntity": "images"
    },
    "umgebung": {
      "key": "umgebung",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Umgebung",
      "writable": true,
      "options": [
        "entwicklung",
        "test",
        "staging",
        "produktion"
      ]
    },
    "servername": {
      "key": "servername",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Servername / Host",
      "writable": true,
      "maxLength": 4000
    },
    "container_name": {
      "key": "container_name",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Container-Name",
      "writable": true,
      "maxLength": 4000
    },
    "port_mapping": {
      "key": "port_mapping",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Port-Mapping",
      "writable": true,
      "maxLength": 4000
    },
    "deployment_datum": {
      "key": "deployment_datum",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Zeitpunkt des Einsatzes",
      "writable": true
    },
    "deployment_status": {
      "key": "deployment_status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "geplant",
        "laeuft",
        "gestoppt",
        "fehlgeschlagen",
        "entfernt"
      ]
    },
    "betreiber_vorname": {
      "key": "betreiber_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Vorname des Verantwortlichen",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "betreiber_nachname": {
      "key": "betreiber_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Nachname des Verantwortlichen",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "deployment_bemerkungen": {
      "key": "deployment_bemerkungen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkungen",
      "writable": true
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "registries": [],
  "images": [
    {
      "kind": "choice",
      "field": "status",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "sicherheitsstatus",
      "count": 3
    },
    {
      "kind": "record",
      "field": "registry",
      "targetEntity": "registries"
    }
  ],
  "einsaetze": [
    {
      "kind": "choice",
      "field": "umgebung",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "deployment_status",
      "count": 5
    },
    {
      "kind": "record",
      "field": "image",
      "targetEntity": "images"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "registries": [
    "registry_name"
  ],
  "images": [
    "image_name"
  ],
  "einsaetze": [
    "servername"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
