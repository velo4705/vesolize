import type {
  AnyLanguageCartridge,
  CartridgeCategory,
} from '../types/cartridge';
import { befungeCartridge } from './befunge';
import { brainfuckCartridge } from './brainfuck';
import { deadfishCartridge } from './deadfish';
import { forthCartridge } from './forth';
import { subleqCartridge } from './subleq';
import { ves8Cartridge } from './ves8';

export const cartridges: AnyLanguageCartridge[] = [
  brainfuckCartridge,
  befungeCartridge,
  deadfishCartridge,
  forthCartridge,
  ves8Cartridge,
  subleqCartridge,
];

export const DEFAULT_CARTRIDGE_ID = brainfuckCartridge.id;

export const MINIMUM_LANGUAGE_SHARE = 0.3;

export interface LanguageGroupDefinition {
  id: CartridgeCategory;
  label: string;
  shortLabel: string;
  description: string;
  requiredForMix: boolean;
}

export interface LanguageGroup extends LanguageGroupDefinition {
  languages: AnyLanguageCartridge[];
  count: number;
  share: number;
  meetsMinimum: boolean | null;
}

export const LANGUAGE_GROUP_DEFINITIONS: LanguageGroupDefinition[] = [
  {
    id: 'esoteric',
    label: 'Esoteric Languages',
    shortLabel: 'Esoteric',
    description: 'Puzzle languages built around unusual constraints.',
    requiredForMix: true,
  },
  {
    id: 'low-level',
    label: 'Low-level Languages',
    shortLabel: 'Low-level',
    description: 'Languages that work close to the machine.',
    requiredForMix: true,
  },
  {
    id: 'story',
    label: 'Story machines',
    shortLabel: 'Story',
    description: 'Narrative machines that unfold over time.',
    requiredForMix: false,
  },
];

export function getCartridge(id: string): AnyLanguageCartridge {
  return cartridges.find((cartridge) => cartridge.id === id) ?? brainfuckCartridge;
}

export function findCartridge(id: string): AnyLanguageCartridge | null {
  return cartridges.find((cartridge) => cartridge.id === id) ?? null;
}

export function getCategoryLabel(category: CartridgeCategory): string {
  return (
    LANGUAGE_GROUP_DEFINITIONS.find((group) => group.id === category)?.label ??
    'Uncategorized'
  );
}

export function getLanguageGroups(): LanguageGroup[] {
  const total = cartridges.length;

  return LANGUAGE_GROUP_DEFINITIONS.map((group) => {
    const languages = cartridges.filter((cartridge) => cartridge.category === group.id);
    const count = languages.length;
    const share = total === 0 ? 0 : count / total;

    return {
      ...group,
      languages,
      count,
      share,
      meetsMinimum: group.requiredForMix ? share >= MINIMUM_LANGUAGE_SHARE : null,
    };
  });
}
