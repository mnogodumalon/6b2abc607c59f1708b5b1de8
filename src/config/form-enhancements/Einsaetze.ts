// Auto-generated. Per-entity form-enhancements config for "Einsätze".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["image", "container_name", "umgebung", "deployment_status", {"row": ["servername", "port_mapping"], "cols": "2fr 1fr"}, "deployment_datum", {"row": ["betreiber_vorname", "betreiber_nachname"]}, "deployment_bemerkungen"],
  defaults: {
    'deployment_datum': { kind: 'today', withTime: true },
    'deployment_status': { kind: 'lookup', key: 'geplant', label: 'Geplant' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
