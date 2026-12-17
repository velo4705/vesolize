<p align="center">
  <img src="public/logo-mark.svg" width="72" height="72" alt="vesolize logo" />
</p>

<h1 align="center">Vesolize</h1>

<p align="center"><strong>An Online Compiler and Visualizer for Esolang and Low-level Systems</strong></p>

<p align="center">
  <a href="https://velo4705.github.io/vesolize/"><img alt="Live playground" src="https://img.shields.io/badge/playground-live-62e6a3?style=flat-square&labelColor=080808" /></a>
  <a href="#cartridge-catalog"><img alt="30 cartridges" src="https://img.shields.io/badge/cartridges-30-ff5d5d?style=flat-square&labelColor=080808" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-69a7ff?style=flat-square&labelColor=080808" /></a>
  <a href="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml"><img alt="Deploy status" src="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml/badge.svg" /></a>
</p>

---

## What is this?

Troubled by the troublesome syntax of Esolangs and the confusion of Low-level System languages? Vesolize clears that by enabling Visualization of machines on how the code really works, step-by-step.

Vesolize (ESOlang VisuaLIZEr) is an Online Playground containing 15+ Languages (and still updating...) of covered step-by-step visualizations according to its code. Visualizations can be of Weird machines such as a 1D pointer array (Brainfuck), A colour palette (Piet), or a regular stack (Forth), and so on.

Everything is simple as in coding from a side editor, and observing the changes live on the machine itself. The user can replay the entire thing, speed up, step forward/backward and much more.

## Features

- **Languages**: 15+ Languages available to discover behind the scenes.
- **Narrator**: To Narrate the step-by-step process.
- **Difficulties**: It's not a game :P. Difficulties can be of:
    - **Beginner** (Easy to know of)
    - **Intermediate** (Needs time to understand)
    - **Mind-Bending** (Still confusing to understand)
- **Logs**: Check the logs what narration has saved to read for.
- **Controller**: Play, Step, Speed up, etc.
- **Share**: Shareable Links to provide users to test your code.
- **Info**: Helpful reference for syntaxes, keywords and other stuff for each language.
- **Examples**: Test Examples to see how they work with Machines, before you try them.
- **Input**: Useful for Some Esolangs/Languages.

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


## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) if you want to be welcome as an incoming contributor.

## License

[MIT](LICENSE)
