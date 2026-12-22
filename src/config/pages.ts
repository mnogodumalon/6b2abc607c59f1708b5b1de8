/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "image-eintragen": {
    "slug": "image-eintragen",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "registries",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "registry_name",
        "body": [
          "registry_typ",
          "registry_url"
        ],
        "scopedByDoor": false
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "images",
        "fields": [
          {
            "key": "tag",
            "required": true
          },
          {
            "key": "digest",
            "required": false
          },
          {
            "key": "groesse_mb",
            "required": false
          },
          {
            "key": "image_name",
            "required": true
          },
          {
            "key": "architektur",
            "required": false
          },
          {
            "key": "basis_image",
            "required": false
          },
          {
            "key": "bemerkungen",
            "required": false
          },
          {
            "key": "erstellt_am",
            "required": false
          },
          {
            "key": "repository_pfad",
            "required": false
          },
          {
            "key": "exponierte_ports",
            "required": false
          },
          {
            "key": "verantwortlicher_vorname",
            "required": false
          },
          {
            "key": "verantwortlicher_nachname",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "registry"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "registry",
        "source": "registries"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "registries": []
    },
    "choices": []
  }
};
