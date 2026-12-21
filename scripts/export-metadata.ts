import { writeFileSync } from 'node:fs';
import { cartridges } from '../src/cartridges';
import type {
  CartridgeMetadata,
  SubCartridgeMetadata,
} from '../src/types/cartridge';

const subMetadata = (sub: NonNullable<CartridgeMetadata['subCartridges']>[number]): SubCartridgeMetadata => ({
  id: sub.id,
  name: sub.name,
  badge: sub.badge,
  summary: sub.summary,
  dsaTakeaway: sub.dsaTakeaway,
  cheatSheet: sub.cheatSheet,
  examples: sub.examples,
  concepts: sub.concepts,
});

const metadata: CartridgeMetadata[] = cartridges.map((cartridge) => ({
  id: cartridge.id,
  name: cartridge.name,
  category: cartridge.category,
  difficulty: cartridge.difficulty,
  featuredRank: cartridge.featuredRank,
  dsaConceptTag: cartridge.dsaConceptTag,
  summary: cartridge.summary,
  dsaTakeaway: cartridge.dsaTakeaway,
  cheatSheet: cartridge.cheatSheet,
  concepts: cartridge.concepts,
  examples: cartridge.examples,
  acceptsInput: cartridge.acceptsInput,
  inputLabel: cartridge.inputLabel,
  inputPlaceholder: cartridge.inputPlaceholder,
  inputHint: cartridge.inputHint,
  defaultInputOpen: cartridge.defaultInputOpen,
  subCartridges: cartridge.subCartridges?.map(subMetadata),
  hasCustomEditor: Boolean(cartridge.CustomEditorComponent),
}));

const output = `import type { CartridgeMetadata } from '../types/cartridge';

export const CARTRIDGE_METADATA: CartridgeMetadata[] = ${JSON.stringify(metadata, null, 2)};
`;

writeFileSync('src/cartridges/metadata.generated.ts', output);
console.log(`Wrote ${metadata.length} cartridge metadata entries.`);
