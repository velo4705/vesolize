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
- **Forth** (`LIFO Stacks`, Low-level Languages): a data-stack tower,
  return-stack loop frames, and a custom dictionary. It supports arithmetic,
  stack words, `.` output, colon definitions, and `DO ... LOOP`.
- **VES-8 Assembly** (`Registers, Memory & Control Flow`, Low-level Languages):
  an 8-bit accumulator machine with memory, flags, labels, branches, and a
  program listing.
- **Subleq** (`Memory Arrays & Program Counters`, Low-level Languages): a
  one-instruction computer where code and data share one memory array.

The language menu keeps the groups separate. The catalog requires at least 30%
of its languages in Esoteric Languages and at least 30% in Low-level Languages.
With six cartridges, each required group is 50%.

## Playback and checks

The bottom dock steps, plays, scrubs, and changes speed. The live step check
inspects the current snapshot as you move: it verifies the step index, the active
token span, cumulative output, the machine snapshot, and halt state, then reports
how many steps in the whole trace pass.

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
