<p align="center">
  <img src="public/logo-mark.svg" width="72" height="72" alt="vesolize logo" />
</p>

<h1 align="center">Vesolize</h1>

<p align="center"><strong>An Online Compiler and Visualizer for Esolangs, Low-level Languages and Systems</strong></p>

<p align="center">
  <a href="#cartridge-catalog"><img alt="60 cartridge families" src="https://img.shields.io/badge/cartridge%20families-60-ff5d5d?style=flat-square&labelColor=080808" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-69a7ff?style=flat-square&labelColor=080808" /></a>
  <a href="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml"><img alt="Deploy status" src="https://github.com/velo4705/vesolize/actions/workflows/deploy.yml/badge.svg" /></a>
</p>

<h3 align="center"><a href="https://velo4705.github.io/vesolize"><strong> > Live Playground < </strong></a></h3>

<p align="center">
  <img src="media/vesolize-brainfuck.gif" width="800" alt="Brainfuck program running in Vesolize: the code at the top, the memory tape stepping with the pointer in the middle, and the output below" />
</p>

---

## What is this?

Troubled by the troublesome syntax of Esolangs and the confusion of Low-level languages? Vesolize clears that by enabling Visualization of machines on how the code really works, step-by-step.

Vesolize (ESOlang VisuaLIZEr) is an Online Playground containing 60 cartridge families and 73 dialects (and still updating...) of covered step-by-step visualizations according to its code. Visualizations can be of Weird machines such as a 1D pointer array (Brainfuck), A colour palette (Piet), or a regular stack (Forth), and so on.

Everything is simple as in coding from a side editor, and observing the changes live on the machine itself. The user can replay the entire thing, speed up, step forward/backward and much more.

## Features

- **Languages**: 60 families and 73 dialects available to discover behind the scenes.
- **Narrator**: To Narrate the step-by-step process, with explanations.
- **Difficulties**: It's not a game :P. Difficulties can be of:
    - **Beginner** (Easy to know of)
    - **Intermediate** (Needs time to understand)
    - **Mind-Bending** (Still confusing to understand)
- **Logs**: Check the logs what narration has saved to read for.
- **Code Editor**: Play, Step, Speed up, etc.
- **Share**: Shareable Links to provide users to test your code.
- **Info**: Helpful reference for syntaxes, keywords and other stuff for each language.
- **Examples**: Test Examples to see how they work with Machines, before you try them.
- **Input**: Useful for Some Esolangs/Languages.
- **Export**: You can Export it as Media such as GIFs and Videos.

## Cartridge catalog

The selector opens a searchable browser with **All (60)**, **Esolangs (30)**, and **Low-level & systems (30)** tabs. Sort by **Popular**, **A-Z**, or **Difficulty**.

<details>
<summary><strong>Esoteric Languages</strong> (30 families)</summary>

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
| [Thue](src/cartridges/thue/) | String Rewriting & Formal Grammars | `beginner` |
| [FALSE](src/cartridges/false/) | Stack-Based Lambda Execution | `mind-bending` |
| [TreeLang](src/cartridges/treelang/) | N-Ary Tree Traversal (DFS) | `beginner` |
| [ArnoldC](src/cartridges/arnoldc/) | Imperative Keyword VM | `beginner` |
| [Rockstar](src/cartridges/rockstar/) | Poetic-Literal Lexing & Variables | `intermediate` |
| [Grass](src/cartridges/grass/) | De Bruijn Closures & Functional VM | `mind-bending` |
| [Hexagony](src/cartridges/hexagony/) | Hexagonal Grids & 6-Way Vectors | `mind-bending` |
| [PathWalk / FolderTree](src/cartridges/pathwalk/) | Directory Trees & Depth-First Execution | `beginner` |
| [Underload](src/cartridges/underload/) | Concatenative String Stacks | `intermediate` |
| [SKI Combinator Calculus](src/cartridges/ski/) | Combinator Trees & Graph Reduction | `mind-bending` |
| [WireWorld](src/cartridges/wireworld/) | Cellular Electron Circuits | `beginner` |
| [><> (Fish)](src/cartridges/fish/) | 2D Swimming IP & Multi-Register Stacks | `intermediate` |
| [Wierd](src/cartridges/wierd/) | Geometric Turn-Angle Opcodes | `mind-bending` |
| [TurtleStack](src/cartridges/turtlestack/) | 2D Vector Graphics & Stack VM | `beginner` |
| [Q-Tape](src/cartridges/qtape/) | Superposition States & Wave Collapse | `intermediate` |

</details>

<details>
<summary><strong>Low-level Languages & Systems</strong> (30 families)</summary>

| Cartridge | CS concept | Difficulty |
| --- | --- | --- |
| [CPU Assembly](src/cartridges/assembly/) | Registers, Memory & Instruction Sets | `intermediate` |
| [Forth](src/cartridges/forth/) | LIFO Stacks | `intermediate` |
| [Subleq](src/cartridges/subleq/) | Memory Arrays & Program Counters | `intermediate` |
| [Turing Machine](src/cartridges/turing/) | Finite State Automata | `beginner` |
| [Mini-SQL](src/cartridges/minisql/) | Relational Table Pipelines | `beginner` |
| [Regex Engine](src/cartridges/regex/) | NFA State Graphs & Backtracking | `intermediate` |
| [Lambda Calculus](src/cartridges/lambda/) | AST Trees & Beta-Reduction | `mind-bending` |
| [jq Stream](src/cartridges/jq/) | JSON Tree & Pipe Filters | `beginner` |
| [Logic Gate HDL](src/cartridges/logic/) | Boolean Circuits & Timing | `intermediate` |
| [L1 Cache Simulator](src/cartridges/cache/) | Memory Hierarchy & LRU Eviction | `intermediate` |
| [Lexer & Pratt Parser](src/cartridges/parser/) | Tokenization & AST Trees | `intermediate` |
| [Virtual Memory & TLB](src/cartridges/vmem/) | Page Tables, TLB & Page Faults | `intermediate` |
| [Mark-and-Sweep GC](src/cartridges/gc/) | Reachability Graphs & Heap GC | `beginner` |
| [TCP State Machine](src/cartridges/tcp/) | Network Automata & Handshakes | `beginner` |
| [GPU SIMT Warp](src/cartridges/gpu/) | SIMT Parallelism & Branch Divergence | `intermediate` |
| [Raft Consensus](src/cartridges/raft/) | Distributed Consensus & State Replication | `intermediate` |
| [Bloom Filter](src/cartridges/bloom/) | Probabilistic Hashing & Bit Arrays | `beginner` |
| [CHIP-8 Fantasy Console](src/cartridges/chip8/) | Retro VM & 64×32 Framebuffer | `intermediate` |
| [Enigma Rotor Machine](src/cartridges/enigma/) | Polyalphabetic Ciphers & Rotor Stepping | `intermediate` |
| [B+ Tree Index](src/cartridges/btree/) | Balanced Search Trees & Node Splits | `intermediate` |
| [Compression Trees](src/cartridges/compression/) | Priority Queues & Prefix Trees | `beginner` |
| [Pathfinding Grid](src/cartridges/pathfinding/) | Shortest-Path Graphs & Priority Queues | `beginner` |
| [Public-Key Crypto](src/cartridges/crypto/) | Modular Arithmetic & Key Exchange | `intermediate` |
| [Skip List Index](src/cartridges/skiplist/) | Multi-Level Probabilistic Linked Lists | `intermediate` |
| [Hamming Error Correction](src/cartridges/hamming/) | Parity Bits & Single-Bit Error Repair | `beginner` |
| [Mutex & Deadlock Analyzer](src/cartridges/deadlock/) | Concurrency Locks & Cycle Detection | `intermediate` |
| [Merkle Hash Tree](src/cartridges/merkle/) | Cryptographic Hash Trees & Proofs | `beginner` |
| [OS Process Scheduler](src/cartridges/scheduler/) | CPU Preemption & Scheduling Queues | `beginner` |
| [Consistent Hash Ring](src/cartridges/hashring/) | Distributed Sharding & Ring Topology | `intermediate` |
| [Cuckoo Hash Table](src/cartridges/cuckoo/) | Dual-Table Hashing & Eviction Cycles | `intermediate` |

</details>

Eleven families currently expose dialects: Brainfuck (4), Deadfish (2), Funge (2), OISC (2), CPU Assembly (2), Turing Machines (2), Relational Query (2), Compression Trees (2), Pathfinding Grid (2), Public-Key Crypto (2), and OS Process Scheduler (2).

### Families and variants

A family shares one visual stage across its dialects. Use the variant selector beside the cartridge selector to switch. Share links use `#v2=<family>:<variant>:<compressed code>`. Older `#v1=<lang>:<compressed code>` and `#s=<compressed JSON>` links still load.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `Left` / `Right` | Step back or forward |
| `Home` / `Shift+R` | Reset to step 0 |
| `-` / `=` | Speed down or up |
| `T` | Switch theme |
| `M` | Mute or unmute sound |
| `?` | Open the info panel |


## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) if you want to be welcome as an incoming contributor.

## License

[MIT](LICENSE)
