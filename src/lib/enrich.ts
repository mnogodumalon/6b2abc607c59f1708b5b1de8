import type { EnrichedEinsaetze, EnrichedImages } from '@/types/enriched';
import type { Einsaetze, Images, Registries } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface ImagesMaps {
  registriesMap: Map<string, Registries>;
}

export function enrichImages(
  images: Images[],
  maps: ImagesMaps
): EnrichedImages[] {
  return images.map(r => ({
    ...r,
    registryName: resolveDisplay(r.fields.registry, maps.registriesMap, 'registry_name'),
  }));
}

interface EinsaetzeMaps {
  imagesMap: Map<string, Images>;
}

export function enrichEinsaetze(
  einsaetze: Einsaetze[],
  maps: EinsaetzeMaps
): EnrichedEinsaetze[] {
  return einsaetze.map(r => ({
    ...r,
    imageName: resolveDisplay(r.fields.image, maps.imagesMap, 'image_name'),
  }));
}
