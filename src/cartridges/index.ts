import type {
  AnyLanguageCartridge,
  CartridgeCategory,
} from '../types/cartridge';
import { arnoldcCartridge } from './arnoldc';
import { bctCartridge } from './bct';
import { befungeCartridge } from './befunge';
import { brainfuckCartridge } from './brainfuck';
import { cacheCartridge } from './cache';
import { chefCartridge } from './chef';
import { chip8Cartridge } from './chip8';
import { deadfishCartridge } from './deadfish';
import { enigmaCartridge } from './enigma';
import { falseCartridge } from './false';
import { forthCartridge } from './forth';
import { fractranCartridge } from './fractran';
import { gcCartridge } from './gc';
import { gpuCartridge } from './gpu';
import { grassCartridge } from './grass';
import { intercalCartridge } from './intercal';
import { jqCartridge } from './jq';
import { lambdaCartridge } from './lambda';
import { lifeCartridge } from './life';
import { logicCartridge } from './logic';
import { lolcodeCartridge } from './lolcode';
import { malbolgeCartridge } from './malbolge';
import { minisqlCartridge } from './minisql';
import { orcaCartridge } from './orca';
import { parserCartridge } from './parser';
import { pietCartridge } from './piet';
import { regexCartridge } from './regex';
import { raftCartridge } from './raft';
import { riscvCartridge } from './riscv';
import { rockstarCartridge } from './rockstar';
import { shakespeareCartridge } from './shakespeare';
import { subleqCartridge } from './subleq';
import { tcpCartridge } from './tcp';
import { thueCartridge } from './thue';
import { treelangCartridge } from './treelang';
import { turingCartridge } from './turing';
import { velatoCartridge } from './velato';
import { ves8Cartridge } from './ves8';
import { vmemCartridge } from './vmem';
import { whitespaceCartridge } from './whitespace';
import { bloomCartridge } from './bloom';
import { btreeCartridge } from './btree';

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
  forthCartridge,
  ves8Cartridge,
  subleqCartridge,
  turingCartridge,
  minisqlCartridge,
  regexCartridge,
  lambdaCartridge,
  jqCartridge,
  logicCartridge,
  cacheCartridge,
  parserCartridge,
  riscvCartridge,
  vmemCartridge,
  gcCartridge,
  tcpCartridge,
  gpuCartridge,
  raftCartridge,
  bloomCartridge,
  chip8Cartridge,
  enigmaCartridge,
  btreeCartridge,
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
