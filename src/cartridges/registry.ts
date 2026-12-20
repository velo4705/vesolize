import type {
  CartridgeCategory,
  CartridgeMetadata,
  CodeExample,
  SubCartridgeMetadata,
} from '../types/cartridge';
import { CARTRIDGE_METADATA } from './metadata.generated';

export const DEFAULT_CARTRIDGE_ID = 'brainfuck';
export const cartridgeRegistry: CartridgeMetadata[] = CARTRIDGE_METADATA;

const CATEGORY_LABELS: Record<CartridgeCategory, string> = {
  esoteric: 'Esoteric Languages',
  'low-level': 'Low-level Languages',
  story: 'Story machines',
};

export function getCategoryLabel(category: CartridgeCategory): string {
  return CATEGORY_LABELS[category];
}

export function findCartridgeMetadata(id: string): CartridgeMetadata | null {
  return cartridgeRegistry.find((cartridge) => cartridge.id === id) ?? null;
}

export function getCartridgeMetadata(id: string): CartridgeMetadata {
  return findCartridgeMetadata(id) ?? cartridgeRegistry[0];
}

export function findSubCartridgeMetadata(
  family: CartridgeMetadata,
  subId: string | null | undefined,
): SubCartridgeMetadata | null {
  if (!subId) return null;
  return family.subCartridges?.find((sub) => sub.id === subId) ?? null;
}

export function defaultSubCartridgeMetadata(
  family: CartridgeMetadata,
): SubCartridgeMetadata | null {
  return family.subCartridges?.[0] ?? null;
}

export function examplesForMetadata(
  family: CartridgeMetadata,
  sub: SubCartridgeMetadata | null,
): CodeExample[] {
  return sub?.examples ?? family.examples;
}

export function variantDisplayMetadata(
  family: CartridgeMetadata,
  sub: SubCartridgeMetadata | null,
): CartridgeMetadata {
  if (!sub) return family;
  return {
    ...family,
    name: `${family.name} / ${sub.name}`,
    summary: sub.summary,
    dsaTakeaway: sub.dsaTakeaway ?? family.dsaTakeaway,
    cheatSheet: sub.cheatSheet,
    examples: sub.examples,
    concepts: sub.concepts ?? family.concepts,
  };
}

export const LEGACY_CARTRIDGE_ALIASES: Record<
  string,
  { familyId: string; subId?: string }
> = {
  ves8: { familyId: 'assembly', subId: 'ves8' },
  riscv: { familyId: 'assembly', subId: 'riscv' },
};

export function resolveLegacyLocation(
  id: string,
  subId?: string | null,
): { familyId: string; subId: string | null } {
  const alias = LEGACY_CARTRIDGE_ALIASES[id];
  if (alias) return { familyId: alias.familyId, subId: subId ?? alias.subId ?? null };
  return { familyId: id, subId: subId ?? null };
}
