import type {
  AnyLanguageCartridge,
  CartridgeCategory,
} from '../types/cartridge';
import { bctCartridge } from './bct';
import { befungeCartridge } from './befunge';
import { brainfuckCartridge } from './brainfuck';
import { chefCartridge } from './chef';
import { deadfishCartridge } from './deadfish';
import { forthCartridge } from './forth';
import { fractranCartridge } from './fractran';
import { jqCartridge } from './jq';
import { lambdaCartridge } from './lambda';
import { logicCartridge } from './logic';
import { lolcodeCartridge } from './lolcode';
import { minisqlCartridge } from './minisql';
import { pietCartridge } from './piet';
import { regexCartridge } from './regex';
import { subleqCartridge } from './subleq';
import { turingCartridge } from './turing';
import { ves8Cartridge } from './ves8';
import { whitespaceCartridge } from './whitespace';

export const cartridges: AnyLanguageCartridge[] = [
  brainfuckCartridge,
  befungeCartridge,
  deadfishCartridge,
  whitespaceCartridge,
  lolcodeCartridge,
  bctCartridge,
  pietCartridge,
  chefCartridge,
  fractranCartridge,
  forthCartridge,
  ves8Cartridge,
  subleqCartridge,
  turingCartridge,
  minisqlCartridge,
  regexCartridge,
  lambdaCartridge,
  jqCartridge,
  logicCartridge,
];

export const DEFAULT_CARTRIDGE_ID = brainfuckCartridge.id;

export interface LanguageGroupDefinition {
  id: CartridgeCategory;
  label: string;
}

export interface LanguageGroup extends LanguageGroupDefinition {
  languages: AnyLanguageCartridge[];
  count: number;
}

export const LANGUAGE_GROUP_DEFINITIONS: LanguageGroupDefinition[] = [
  {
    id: 'esoteric',
    label: 'Esoteric Languages',
  },
  {
    id: 'low-level',
    label: 'Low-level Languages',
  },
  {
    id: 'story',
    label: 'Story machines',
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
  return LANGUAGE_GROUP_DEFINITIONS.map((group) => {
    const languages = cartridges.filter((cartridge) => cartridge.category === group.id);
    return {
      ...group,
      languages,
      count: languages.length,
    };
  });
}
