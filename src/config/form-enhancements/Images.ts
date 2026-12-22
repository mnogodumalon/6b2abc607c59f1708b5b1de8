// Auto-generated. Per-entity form-enhancements config for "Images".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["image_name", "tag"], "cols": "2fr 1fr"}, "status", "registry", "repository_pfad", "basis_image", "digest", "architektur", "groesse_mb", "exponierte_ports", "erstellt_am", "letzter_pull", "sicherheitsstatus", {"row": ["verantwortlicher_vorname", "verantwortlicher_nachname"]}, "bemerkungen"],
  defaults: {
    'status': { kind: 'lookup', key: 'aktiv', label: 'Aktiv' },
    'sicherheitsstatus': { kind: 'lookup', key: 'nicht_geprueft', label: 'Nicht geprüft' },
    'erstellt_am': { kind: 'today' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
