<p align="center">
  <img src="public/logo-mark.svg" width="72" height="72" alt="vesolize logo" />
</p>

<h1 align="center">vesolize</h1>

<p align="center"><strong>Interactive visual machines for esoteric and low-level languages.</strong></p>

<p align="center">
  <a href="https://velo4705.github.io/vesolize/"><img alt="Live playground" src="https://img.shields.io/badge/playground-live-62e6a3?style=flat-square&labelColor=080808" /></a>
  <a href="#cartridge-catalog"><img alt="30 cartridges" src="https://img.shields.io/badge/cartridges-30-ff5d5d?style=flat-square&labelColor=080808" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-69a7ff?style=flat-square&labelColor=080808" /></a>
  <a href="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml"><img alt="Deploy status" src="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml/badge.svg" /></a>
</p>

---

## What is this?

Vesolize turns a program into a timeline you can step through.

Code on the left is compiled once into immutable execution snapshots. The machine on the right draws the snapshot for the current step. Going backward, scrubbing, or resetting is instant because nothing runs twice.

It is a playground for weird machines: a Brainfuck tape, a Forth stack, a Piet canvas, a Turing tape, a cache hierarchy, a TCP handshake, and a lot more.

```text
write code  ->  compile trace  ->  step the machine  ->  read the narrator  ->  share the URL
```

Everything runs in the browser, with no backend.

## At a glance

| Area | Detail |
| --- | --- |
| Cartridges | **30**, split evenly between Esoteric Languages and Low-level Languages |
| Difficulty bands | beginner, intermediate, mind-bending |
| Visual models | tapes, stacks, heaps, grids, queues, page tables, pipelines, state machines |
| Themes | warm paper and black-dominant dark |
| Input | mouse, touch, and keyboard shortcuts |
| Sharing | compressed URL hash, no account needed |

## Quick start

```bash
npm install
npm run dev
```

Open the local Vite URL. The first cartridge is Brainfuck.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run typecheck` | Run TypeScript across the app and Vite config |
| `npm run build` | Typecheck and build `dist/` |
| `npm run preview` | Serve the production build locally |

## Features

- **Time-travel debugging**: every step is a precomputed, immutable snapshot.
- **Live trace**: typing recompiles after 200 ms and jumps to the latest executed step.
- **Exact spans**: the editor highlights the active character or token, and scrolls it into view.
- **Run log**: every step with its narration, active token, output delta, status, and an expandable machine-state snapshot.
- **Cartridge architecture**: each language owns its interpreter and visual stage.
- **Custom editors**: Piet swaps CodeMirror for a pixel-canvas painter.
- **Searchable cartridge browser**: filter by language name or CS concept, with category tabs and difficulty badges.
- **Share links**: `{ lang, code }` is compressed into the URL hash with `lz-string`.
- **Keyboard-first controls**: play, step, scrub, reset, theme, and sound.
- **Two themes**: warm drafting paper and a black-dominant dark mode with green, red, and blue highlights.
- **Optional sound**: short Web Audio cues, off by default.

## Cartridge catalog

The selector opens a searchable browser with **All (30)**, **Esolangs (15)**, and **Low-level & systems (15)** tabs.

<details>
<summary><strong>Esoteric Languages</strong> (15 cartridges)</summary>

| Cartridge | CS concept | Difficulty |
| --- | --- | --- |
| [Brainfuck](src/cartridges/brainfuck/) | Arrays & Pointers | `beginner` |
| [Befunge-93](src/cartridges/befunge/) | 2D Grids & Instruction Pointers | `intermediate` |
| [Deadfish](src/cartridges/deadfish/) | Accumulators & State Machines | `beginner` |
| [Whitespace](src/cartridges/whitespace/) | Invisible Lexing + Stack & Heap | `intermediate` |
| [LOLCODE](src/cartridges/lolcode/) | Dynamic Variables & Branching | `intermediate` |
| [Bitwise Cyclic Tag](src/cartridges/bct/) | FIFO Queues & Bit Streams | `intermediate` |
| [Piet](src/cartridges/piet/) | 2D Color Regions & Stack | `intermediate` |
| [Chef](src/cartridges/chef/) | Multi-Stack Manipulation | `intermediate` |
| [Fractran](src/cartridges/fractran/) | Prime-Exponent Registers | `intermediate` |
| [Game of Life](src/cartridges/life/) | 2D Cellular Automata | `beginner` |
| [Shakespeare](src/cartridges/shakespeare/) | Named Registers & Conditional Jumps | `intermediate` |
| [ORCA](src/cartridges/orca/) | Spatial Grid & Signal Propagation | `intermediate` |
| [Malbolge](src/cartridges/malbolge/) | Ternary ALU & Self-Modifying Code | `mind-bending` |
| [INTERCAL](src/cartridges/intercal/) | Politeness Ratio & Bit Interleaving | `intermediate` |
| [Velato](src/cartridges/velato/) | Interval Deltas & Stack VM | `intermediate` |

</details>

<details>
<summary><strong>Low-level Languages & Systems</strong> (15 cartridges)</summary>

| Cartridge | CS concept | Difficulty |
| --- | --- | --- |
| [Forth](src/cartridges/forth/) | LIFO Stacks | `intermediate` |
| [VES-8 Assembly](src/cartridges/ves8/) | Registers, Memory & Control Flow | `intermediate` |
| [Subleq](src/cartridges/subleq/) | Memory Arrays & Program Counters | `intermediate` |
| [Turing Machine](src/cartridges/turing/) | Finite State Automata | `beginner` |
| [Mini-SQL](src/cartridges/minisql/) | Relational Table Pipelines | `beginner` |
| [Regex Engine](src/cartridges/regex/) | NFA State Graphs & Backtracking | `intermediate` |
| [Lambda Calculus](src/cartridges/lambda/) | AST Trees & Beta-Reduction | `mind-bending` |
| [jq Stream](src/cartridges/jq/) | JSON Tree & Pipe Filters | `beginner` |
| [Logic Gate HDL](src/cartridges/logic/) | Boolean Circuits & Timing | `intermediate` |
| [L1 Cache Simulator](src/cartridges/cache/) | Memory Hierarchy & LRU Eviction | `intermediate` |
| [Lexer & Pratt Parser](src/cartridges/parser/) | Tokenization & AST Trees | `intermediate` |
| [RISC-V RV32I](src/cartridges/riscv/) | 32-Bit RISC Architecture & Pipeline | `intermediate` |
| [Virtual Memory & TLB](src/cartridges/vmem/) | Page Tables, TLB & Page Faults | `intermediate` |
| [Mark-and-Sweep GC](src/cartridges/gc/) | Reachability Graphs & Heap GC | `beginner` |
| [TCP State Machine](src/cartridges/tcp/) | Network Automata & Handshakes | `beginner` |

</details>

## How a cartridge works

Each language is a self-contained folder under `src/cartridges/<lang>/`. It implements `LanguageCartridge` from [`src/types/cartridge.ts`](src/types/cartridge.ts).

```ts
interface LanguageCartridge<TState> {
  id: string;
  name: string;
  category: 'esoteric' | 'low-level' | 'story';
  difficulty: 'beginner' | 'intermediate' | 'mind-bending';
  dsaConceptTag: string;
  summary: string;
  dsaTakeaway: string;
  cheatSheet: CheatSheetItem[];
  concepts?: ConceptNote[];
  examples: CodeExample[];
  compileTrace(code: string, input?: string, maxSteps?: number): ExecutionStep<TState>[];
  StageComponent: React.FC<{ state: TState; output: string }>;
  CustomEditorComponent?: React.FC<CustomEditorProps>;
}
```

The core is `compileTrace`. It runs the program up to a step limit, usually 5000, and returns an array of snapshots. The playback engine only indexes into that array.

## Architecture

```text
src/
  cartridges/          one folder per language, plus the registry
    <lang>/
      index.ts         cartridge metadata, examples, cheat sheet
      interpreter.ts   compileTrace and machine-state types
      <Lang>Stage.tsx  visual stage
  components/          shell, editor, dock, browser, drawer
  hooks/               theme and sound
  types/
    cartridge.ts       shared cartridge contract
  utils/               sharing, formatting, clipboard
  App.tsx              playback state and screen composition
```

The app shell has three parts: the controller on the left, the machine on the right, and the playback dock below. On mobile, the panes stack.

## Playback, themes, and sound

The bottom dock steps, plays, pauses, scrubs, and changes speed from 0.5x to 20x.

Typing in the controller recompiles the trace after 200 ms and jumps to the latest executed step. Manual controls take over from there.

The machine header switches between **Machine** and **Run log**. The log lists every step with its narration, active token, output delta, halt or error status, and a machine snapshot you can expand. Use **go to step** to jump the playback position, or **copy log** to export the narration as text.

The header holds three utility controls:

- **Theme**: warm paper or black-dominant dark mode. The choice persists.
- **Sound**: short Web Audio cues for stepping, play, pause, reset, and halt. Off by default.
- **Share**: compress the current cartridge and code into the URL hash.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `Left` / `Right` | Step back or forward |
| `Home` | Reset to step 0 |
| `-` / `=` | Speed down or up |
| `T` | Switch theme |
| `M` | Mute or unmute sound |
| `?` | Open the info panel |

Shortcuts are ignored while focus is in the editor, a text field, a slider, a menu, or a dialog.

## Sharing

The Share button compresses `{ lang, code }` with `lz-string.compressToEncodedURIComponent` and writes it to the URL hash. Loading a page with a valid hash restores the cartridge and code.

```text
https://velo4705.github.io/vesolize/#s=...
```

## Deployment

The site deploys to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. In repository settings, open **Pages**.
2. Set **Build and deployment** to **GitHub Actions**.
3. Push to `main`.

Vite uses `base: './'`, so the build works at `https://user.github.io/vesolize/` without hard-coding the repository name. `public/.nojekyll` is copied into the build so Pages serves the Vite assets as-is.

<details>
<summary>Pages troubleshooting</summary>

If the workflow fails at `actions/configure-pages` with `Get Pages site failed`, Pages is still set to deploy from a branch. Set **Settings → Pages → Build and deployment** to **GitHub Actions**.

Keep only `.github/workflows/deploy.yml` as the Pages workflow. A Jekyll Pages workflow publishes the raw repository root, which serves `index.html` with an unprocessed `/src/main.tsx` reference and leaves the app on a white screen.

</details>

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the cartridge checklist, project map, test pass, and pull request notes.

## License

[MIT](LICENSE) © 2026 velo4705
