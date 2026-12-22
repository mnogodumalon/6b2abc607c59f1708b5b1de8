import type { Einsaetze, Images } from './app';

export type EnrichedImages = Images & {
  registryName: string;
};

export type EnrichedEinsaetze = Einsaetze & {
  imageName: string;
};
