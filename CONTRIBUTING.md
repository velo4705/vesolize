# Contributing to vesolize

Thanks for helping build the playground. This is a small React app with a large cartridge catalog, so keep changes focused and easy to review.

> Be kind, assume good intent, and keep discussion on the work.

## Ways to help

- Add a new language cartridge.
- Fix an interpreter edge case.
- Improve a visual stage or mobile layout.
- Add a concept note, example, or cheat-sheet entry.
- Improve accessibility, keyboard behavior, or documentation.

## Set up

You need Node 22 or newer and npm.

```bash
git clone https://github.com/velo4705/vesolize.git
cd vesolize
npm install
npm run dev
```

Open the Vite URL. Most work happens in `src/`.

## Project map

```text
src/
  App.tsx                 playback state, shortcuts, screen composition
  cartridges/
    index.ts              cartridge registry
    <lang>/
      index.ts            metadata, examples, cheat sheet, concept notes
      interpreter.ts      compileTrace and machine-state types
      <Lang>Stage.tsx     visual stage
  components/
    AppHeader.tsx         brand, theme, sound, share, examples
    CartridgeBrowser.tsx  searchable cartridge modal
    ControllerPane.tsx    editor or custom editor, input drawer
    MachinePane.tsx       stage, console, error boundary
    PlaybackDock.tsx      transport, speed, scrubber, narrator
    InfoDrawer.tsx        summary, notes, ASCII/reference tables, commands
  hooks/                  theme and sound
  types/cartridge.ts      shared contract
  utils/                  sharing, formatting, clipboard
```

## The cartridge contract

Every language implements `LanguageCartridge` from `src/types/cartridge.ts`.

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
  acceptsInput?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
  inputHint?: string;
  defaultInputOpen?: boolean;
  compileTrace(code: string, input?: string, maxSteps?: number): ExecutionStep<TState>[];
  StageComponent: React.FC<{ state: TState; output: string }>;
  CustomEditorComponent?: React.FC<CustomEditorProps>;
  subCartridges?: SubCartridge<TState>[];
}
```

A cartridge can also be a family. Each `SubCartridge` shares the family stage and provides its own summary, cheat sheet, examples, and one of:

- `transpileToBase`: translate the dialect into the family's base language and return a `spanMap` so editor highlights still land on the original source.
- `compileTrace`: compile the dialect directly into the family's machine-state shape.

`compileTrace` must be safe to call with empty code, garbage code, and programs that never halt.

- Return at least one step.
- Cap execution at `maxSteps` and return a clear halt step.
- Produce immutable machine-state snapshots. Do not hand the same mutable array to multiple steps.
- Set `activeSpan` to the exact source offset of the command being executed when possible.
- Use `output` for cumulative text, not per-step deltas.

## Add a cartridge

1. Create `src/cartridges/<id>/`.
2. Add `interpreter.ts` with machine-state types and `compile<Trace>`.
3. Add `<Name>Stage.tsx`. Keep it dense, readable, and useful at both 390px and desktop widths.
4. Add `index.ts` with metadata, a cheat sheet, and 3 to 4 progressive examples.
5. Register the cartridge in `src/cartridges/index.ts`.
6. Give it a `difficulty` value.
7. For a family, add `subCartridges` and make sure the first variant is a useful default.
8. Test it in the browser. The cartridge browser counts and tabs update automatically.

If the language needs a non-CodeMirror surface, implement `CustomEditorComponent`. Piet is the reference example: its editor is a palette painter with grid import/export, and the cartridge still stores a plain string so Share works.

## Test before shipping

There is no automated test runner in the repository yet. Verify changes by hand with this checklist.

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] Empty code does not crash.
- [ ] Garbage input shows a friendly error or a safe idle state.
- [ ] An infinite program stops at the step limit with a clear narration.
- [ ] Step forward, step back, play, pause, and scrub all work.
- [ ] The active token tracks the current command and scrolls into view.
- [ ] Every variant switches cleanly and loads its first example.
- [ ] Share round-trips the exact family, variant, and source in a fresh tab.
- [ ] An old `#v1=` or `#s=` link still opens the right cartridge.
- [ ] Light and dark themes both look right.
- [ ] Mobile layout at about 390px has no horizontal page overflow.
- [ ] The browser console has no errors.
- [ ] If Hallmark is installed: `node ~/.agents/skills/hallmark/scripts/sloplint.mjs src --scope app --genre modern-minimal`

## Style notes

- Use the existing design tokens in `src/index.css`. Avoid raw colors in UI classes.
- Labels are sentence case by default. Commands, symbols, and data can stay in their native form.
- Prefer flat, ruled panels over stacked cards.
- Keep motion useful. Animate transforms and opacity, and respect reduced motion.
- Accessible names matter for icon-only buttons.
- Fill stage panels with meaningful content, and use empty space only for an intentional empty state.
- Write narration for a smart reader who does not know the language yet.

## Pull requests

Keep each PR focused on one idea when possible.

```text
feat: add Malbolge cartridge
fix: keep Turing tape inside mobile width
docs: clarify GitHub Pages setup
```

In the PR description, include:

- What changed.
- Which cartridge or screen is affected.
- What you tested.
- Screenshots or a short recording for visual changes, if you have them.

## Deployment

Deployment is documented in the README. The short version: GitHub Pages deploys `dist/` through `.github/workflows/deploy.yml`, and the repository Pages source must be set to **GitHub Actions**.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT License](LICENSE).
