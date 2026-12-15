# vesolize

Interactive visual machines for esoteric and low-level languages.

Vesolize turns a program into a timeline you can step through. The code on the
left is compiled once into execution snapshots, and the machine on the right
draws the snapshot for the current step. Going backward, scrubbing, or resetting
is instant because nothing runs twice.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- CodeMirror 6 with custom token-span decorations
- Lucide icons
- lz-string for URL sharing

## Development

```bash
npm install
npm run dev
```

Before shipping:

```bash
npm run typecheck
npm run build
npm run preview
```

## Deployment

The site deploys to GitHub Pages through `.github/workflows/deploy.yml`.
In the repository settings, set Pages to deploy from GitHub Actions. A push to
`main` builds `dist/` and publishes it.

Vite uses `base: './'`, so the build works at a project URL such as
`https://user.github.io/vesolize/` without hard-coding the repository name.
`public/.nojekyll` is copied into the build so GitHub Pages serves the Vite
asset files as-is.

If the workflow fails at `actions/configure-pages` with `Get Pages site failed`,
Pages is still set to deploy from a branch. In the repository, open Settings,
then Pages, then set Build and deployment to GitHub Actions. The Jekyll build
that GitHub runs for branch-based Pages is not used by this project.

Keep only `.github/workflows/deploy.yml` as the Pages workflow. A Jekyll Pages
workflow publishes the raw repository root, which serves `index.html` with an
unprocessed `/src/main.tsx` reference and leaves the app on a white screen.

## Cartridges

Each language lives in `src/cartridges/<lang>/` and implements
`LanguageCartridge` from `src/types/cartridge.ts`:

```ts
compileTrace(code, input?, maxSteps?): ExecutionStep<TState>[]
StageComponent: React.FC<{ state: TState; output: string }>
```

`compileTrace` runs the program up to a step limit (5000 by default) and returns
immutable snapshots. That is what makes time-travel debugging cheap.

The cartridges:

- **Brainfuck** (`Arrays & Pointers`, Esoteric Languages): a horizontal tape
  with a sliding pointer arm, min/max visited cells, ASCII and hex previews, and
  stdin support.
- **Befunge-93** (`2D Grids & Instruction Pointers`, Esoteric Languages): a 2D
  playfield, direction pointer, string mode, stack, and grid read/write.
- **Deadfish** (`Accumulators & State Machines`, Esoteric Languages): one
  accumulator, four commands, a reset window, and a history trail.
- **Whitespace** (`Invisible Lexing + Stack & Heap`, Esoteric Languages):
  visible [SPC], [TAB], and [LF] overlays in the editor, with a LIFO stack and a
  key-value heap stage.
- **LOLCODE** (`Dynamic Variables & Branching`, Esoteric Languages): dynamic
  variable cards, a decision gate, branches, loops, and a terminal stage.
- **Bitwise Cyclic Tag** (`FIFO Queues & Bit Streams`, Esoteric Languages): a
  cyclic program ring above a FIFO data queue.
- **Piet** (`2D Color Regions & Stack`, Esoteric Languages): a pixel-canvas
  painter with a custom editor, color-transition opcodes, direction pointer,
  codel chooser, and stack stage.
- **Chef** (`Multi-Stack Manipulation`, Esoteric Languages): recipe parsing,
  ingredient jars, numbered mixing bowls, and baking dishes.
- **Fractran** (`Prime-Exponent Registers`, Esoteric Languages): a fraction
  program with an integer N and a live prime-factorization register board.
- **Forth** (`LIFO Stacks`, Low-level Languages): a data-stack tower,
  return-stack loop frames, and a custom dictionary. It supports arithmetic,
  stack words, `.` output, colon definitions, and `DO ... LOOP`.
- **VES-8 Assembly** (`Registers, Memory & Control Flow`, Low-level Languages):
  an 8-bit accumulator machine with memory, flags, labels, branches, and a
  program listing.
- **Subleq** (`Memory Arrays & Program Counters`, Low-level Languages): a
  one-instruction computer where code and data share one memory array.
- **Turing Machine** (`Finite State Automata`, Low-level Languages): a state
  graph, transition table, and a bidirectional symbolic tape.
- **Mini-SQL** (`Relational Table Pipelines`, Low-level Languages): SELECT,
  WHERE, ORDER BY, projection, and LIMIT over preloaded users and orders tables.
- **Regex Engine** (`NFA State Graphs & Backtracking`, Low-level Languages): a
  Thompson NFA matcher with a pattern rail, character strip, and backtracking
  counter.
- **Lambda Calculus** (`AST Trees & Beta-Reduction`, Low-level Languages):
  normal-order beta reduction with alpha-renaming and a live expression tree.
- **jq Stream** (`JSON Tree & Pipe Filters`, Low-level Languages): JSON pipeline
  stages with field access, iteration, slicing, select, map, length, and keys.
- **Logic Gate HDL** (`Boolean Circuits & Timing`, Low-level Languages): a
  netlist parser with input sequences, gate propagation, DFF state, and a
  waveform history.

The language menu keeps the Esoteric Languages and Low-level Languages groups
separate.

## Playback and live trace

The bottom dock steps, plays, scrubs, and changes speed. Typing in the controller
recompiles the trace after 200 ms and jumps to the latest executed step, so an
edit shows its effect on the machine immediately. Manual transport controls take
over from there.

The header theme button switches between the light and dark palettes and stores
the choice in `localStorage`. It uses a View Transition crossfade where the API
is supported, with an instant fallback. The info drawer also renders cartridge
concept notes, including the full ASCII reference for Brainfuck.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `Left` / `Right` | Step back or forward |
| `Home` | Reset to step 0 |
| `-` / `=` | Speed down or up |
| `T` | Switch theme |
| `?` | Open the info panel |

Shortcuts are ignored while focus is in the editor, a text field, a slider, a
menu, or the info panel.

## Sharing

The Share button compresses `{ lang, code }` with
`lz-string.compressToEncodedURIComponent` and writes it to the URL hash. Loading
a page with a valid hash restores the cartridge and code. There is no backend.
