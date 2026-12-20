import type {
  AnyLanguageCartridge,
  CartridgeCategory,
} from '../types/cartridge';
import { arnoldcCartridge } from './arnoldc';
import { assemblyCartridge } from './assembly';
import { bctCartridge } from './bct';
import { befungeCartridge } from './befunge';
import { brainfuckCartridge } from './brainfuck';
import { cacheCartridge } from './cache';
import { chefCartridge } from './chef';
import { chip8Cartridge } from './chip8';
import { compressionCartridge } from './compression';
import { deadfishCartridge } from './deadfish';
import { enigmaCartridge } from './enigma';
import { falseCartridge } from './false';
import { forthCartridge } from './forth';
import { fishCartridge } from './fish';
import { fractranCartridge } from './fractran';
import { gcCartridge } from './gc';
import { gpuCartridge } from './gpu';
import { grassCartridge } from './grass';
import { hexagonyCartridge } from './hexagony';
import { hammingCartridge } from './hamming';
import { intercalCartridge } from './intercal';
import { jqCartridge } from './jq';
import { lambdaCartridge } from './lambda';
import { lifeCartridge } from './life';
import { logicCartridge } from './logic';
import { deadlockCartridge } from './deadlock';
import { lolcodeCartridge } from './lolcode';
import { malbolgeCartridge } from './malbolge';
import { merkleCartridge } from './merkle';
import { minisqlCartridge } from './minisql';
import { orcaCartridge } from './orca';
import { parserCartridge } from './parser';
import { pathfindingCartridge } from './pathfinding';
import { pathwalkCartridge } from './pathwalk';
import { pietCartridge } from './piet';
import { regexCartridge } from './regex';
import { raftCartridge } from './raft';
import { rockstarCartridge } from './rockstar';
import { shakespeareCartridge } from './shakespeare';
import { skiCartridge } from './ski';
import { skiplistCartridge } from './skiplist';
import { subleqCartridge } from './subleq';
import { tcpCartridge } from './tcp';
import { thueCartridge } from './thue';
import { treelangCartridge } from './treelang';
import { turingCartridge } from './turing';
import { qtapeCartridge } from './qtape';
import { schedulerCartridge } from './scheduler';
import { turtlestackCartridge } from './turtlestack';
import { underloadCartridge } from './underload';
import { velatoCartridge } from './velato';
import { vmemCartridge } from './vmem';
import { whitespaceCartridge } from './whitespace';
import { wireworldCartridge } from './wireworld';
import { wierdCartridge } from './wierd';
import { bloomCartridge } from './bloom';
import { cuckooCartridge } from './cuckoo';
import { hashringCartridge } from './hashring';
import { btreeCartridge } from './btree';
import { cryptoCartridge } from './crypto';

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
  lifeCartridge,
  shakespeareCartridge,
  orcaCartridge,
  malbolgeCartridge,
  intercalCartridge,
  velatoCartridge,
  thueCartridge,
  falseCartridge,
  treelangCartridge,
  arnoldcCartridge,
  rockstarCartridge,
  grassCartridge,
  hexagonyCartridge,
  pathwalkCartridge,
  underloadCartridge,
  skiCartridge,
  wireworldCartridge,
  fishCartridge,
  wierdCartridge,
  turtlestackCartridge,
  qtapeCartridge,
  forthCartridge,
  assemblyCartridge,
  subleqCartridge,
  turingCartridge,
  minisqlCartridge,
  regexCartridge,
  lambdaCartridge,
  jqCartridge,
  logicCartridge,
  cacheCartridge,
  parserCartridge,
  vmemCartridge,
  gcCartridge,
  tcpCartridge,
  gpuCartridge,
  raftCartridge,
  bloomCartridge,
  chip8Cartridge,
  enigmaCartridge,
  btreeCartridge,
  compressionCartridge,
  pathfindingCartridge,
  cryptoCartridge,
  skiplistCartridge,
  hammingCartridge,
  deadlockCartridge,
  merkleCartridge,
  schedulerCartridge,
  hashringCartridge,
  cuckooCartridge,
];

export const DEFAULT_CARTRIDGE_ID = brainfuckCartridge.id;

const CATEGORY_LABELS: Record<CartridgeCategory, string> = {
  esoteric: 'Esoteric Languages',
  'low-level': 'Low-level Languages',
  story: 'Story machines',
};

export function getCartridge(id: string): AnyLanguageCartridge {
  return cartridges.find((cartridge) => cartridge.id === id) ?? brainfuckCartridge;
}

export function findCartridge(id: string): AnyLanguageCartridge | null {
  return cartridges.find((cartridge) => cartridge.id === id) ?? null;
}

export function getCategoryLabel(category: CartridgeCategory): string {
  return CATEGORY_LABELS[category];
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
  if (alias) {
    return { familyId: alias.familyId, subId: subId ?? alias.subId ?? null };
  }
  return { familyId: id, subId: subId ?? null };
}
