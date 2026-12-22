// Generated from the plan — the page „image-eintragen“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useImageEintragenPage } from '@/lib/journey/pages/ImageEintragen';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function ImageEintragen() {
  return <DesignedPage slug="image-eintragen" blocks={PAGE_BLOCKS['image-eintragen']} page={useImageEintragenPage()} draw={DRAW} />;
}
