import type { AnyLanguageCartridge } from '../types/cartridge';

const MODULES: Record<string, () => Promise<Record<string, unknown>>> = {
  brainfuck: () => import('./brainfuck'),
  befunge: () => import('./befunge'),
  deadfish: () => import('./deadfish'),
  whitespace: () => import('./whitespace'),
  lolcode: () => import('./lolcode'),
  bct: () => import('./bct'),
  piet: () => import('./piet'),
  chef: () => import('./chef'),
  fractran: () => import('./fractran'),
  life: () => import('./life'),
  shakespeare: () => import('./shakespeare'),
  orca: () => import('./orca'),
  malbolge: () => import('./malbolge'),
  intercal: () => import('./intercal'),
  velato: () => import('./velato'),
  thue: () => import('./thue'),
  false: () => import('./false'),
  treelang: () => import('./treelang'),
  arnoldc: () => import('./arnoldc'),
  rockstar: () => import('./rockstar'),
  grass: () => import('./grass'),
  hexagony: () => import('./hexagony'),
  pathwalk: () => import('./pathwalk'),
  underload: () => import('./underload'),
  ski: () => import('./ski'),
  wireworld: () => import('./wireworld'),
  fish: () => import('./fish'),
  wierd: () => import('./wierd'),
  turtlestack: () => import('./turtlestack'),
  qtape: () => import('./qtape'),
  forth: () => import('./forth'),
  assembly: () => import('./assembly'),
  subleq: () => import('./subleq'),
  turing: () => import('./turing'),
  minisql: () => import('./minisql'),
  regex: () => import('./regex'),
  lambda: () => import('./lambda'),
  jq: () => import('./jq'),
  logic: () => import('./logic'),
  cache: () => import('./cache'),
  parser: () => import('./parser'),
  vmem: () => import('./vmem'),
  gc: () => import('./gc'),
  tcp: () => import('./tcp'),
  gpu: () => import('./gpu'),
  raft: () => import('./raft'),
  bloom: () => import('./bloom'),
  chip8: () => import('./chip8'),
  enigma: () => import('./enigma'),
  btree: () => import('./btree'),
  compression: () => import('./compression'),
  pathfinding: () => import('./pathfinding'),
  crypto: () => import('./crypto'),
  skiplist: () => import('./skiplist'),
  hamming: () => import('./hamming'),
  deadlock: () => import('./deadlock'),
  merkle: () => import('./merkle'),
  scheduler: () => import('./scheduler'),
  hashring: () => import('./hashring'),
  cuckoo: () => import('./cuckoo'),
};

function isCartridge(value: unknown): value is AnyLanguageCartridge {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.compileTrace === 'function' &&
    typeof record.StageComponent === 'function'
  );
}

const cartridgePromises = new Map<string, Promise<AnyLanguageCartridge>>();

export function loadCartridge(id: string): Promise<AnyLanguageCartridge> {
  const existing = cartridgePromises.get(id);
  if (existing) return existing;
  const loader = MODULES[id];
  if (!loader) return Promise.reject(new Error(`Unknown cartridge ${id}.`));
  const promise = loader().then((module) => {
    const cartridge = Object.values(module).find(isCartridge);
    if (!cartridge) throw new Error(`No cartridge export found in ${id}.`);
    return cartridge;
  });
  cartridgePromises.set(id, promise);
  return promise;
}
