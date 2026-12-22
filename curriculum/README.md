# Rust-to-Solana Memory

**A hands-on path from Rust basics to production Solana programs: 98 exercises across four tracks.**

You learn by completing small functions until their tests pass. Each exercise has its
own README, numbered steps in the source, and tests that show what correct means. The
aim is not to memorise framework syntax. It is to understand why the Solana runtime
needs each check, and how a protocol can break even when its code compiles.

## The tracks

| Track | Exercises | What you learn | Start when |
| --- | --- | --- | --- |
| [Rustlings Core](rustlings-core/README.md) | 16 | Practical Rust through protocol-style examples | You are new to Rust |
| [Anchor Core](anchor-core/README.md) | 10 | Accounts, PDAs, CPIs, validation, compute | Rustlings Core passes |
| [Protocol Core](protocol-core/README.md) | 48 | Economics, oracles, MEV, security, fuzzing, ZK | Anchor Core passes |
| [Systems Core](systems-core/README.md) | 24 | Concurrency, durability, consensus, validator internals | Rustlings Core passes |

## Quick start

Install [Rust](https://rustup.rs), then run the first exercise:

```bash
git clone https://github.com/stawuah/solana-ghana.git
cd solana-ghana/curriculum/rustlings-core
cargo test -p ex01-let-mut
```

The first few Rust exercises are already solved, so you can see what a finished one
looks like. Your first unsolved exercise is the first one that still contains
`todo!()`.

**Failing tests are expected.** Unfinished exercises panic at `todo!()` until you
complete them, so test one exercise at a time with `-p` rather than a whole track.

## How to study

For each exercise, in any track:

1. Read the exercise folder's `README.md`.
2. Read the function signatures and tests in `src/lib.rs`.
3. Predict ownership, state changes, success, and failure cases.
4. Follow the numbered coding map beside each `todo!()`.
5. Implement one function at a time.
6. Run only that package's tests until it passes.
7. Add at least one boundary or adversarial test of your own.
8. Explain the Solana (or, in Protocol Core, the economic/security) connection
   before continuing. If you can't explain *why* the check exists, re-read
   the module README before moving on.

Systems Core can run in parallel with Anchor Core and Protocol Core. Its
[README](systems-core/README.md) has a 16-week plan that interleaves them.

## What each track covers

<details>
<summary><strong>Rustlings Core</strong>: Rust fluency</summary>

- bindings, mutability, ownership, and borrowing;
- string slices, byte slices, and UTF-8 boundaries;
- structs, methods, enums, and exhaustive state transitions;
- `Option`, `Result`, custom errors, and `?`;
- traits, associated types, generics, and trait bounds;
- bounded vectors, maps, and duplicate detection;
- lazy iterators and checked aggregation;
- lifetimes and borrowed contexts;
- checked arithmetic, wide intermediates, fixed-point units, and rounding.

</details>

<details>
<summary><strong>Anchor Core</strong>: the Solana account model</summary>

- programs versus persistent state accounts;
- account owners, signers, authorities, and writable accounts;
- deterministic PDA identity and seed design;
- cross-program invocation boundaries;
- Anchor-style account validation;
- privacy properties and metadata leakage;
- lifetimes inside account contexts;
- serialization and account-space calculations;
- protocol error codes and transaction failure;
- compute budgets and worst-case execution.

</details>

<details>
<summary><strong>Protocol Core</strong>: reasoning about real money</summary>

- fixed-point economic modeling: rounding direction, share-based vault
  accounting, fee accrual, slippage, interest curves, liquidation math, and
  overcollateralized stablecoin mechanics;
- oracle integration: confidence intervals, staleness defense, TWAP vs spot
  pricing, and multi-oracle aggregation;
- MEV and ordering: sandwich attacks, commit-reveal patterns, confidential
  transfers, and encrypted trigger orders;
- cross-program security: arbitrary CPI validation, multi-hop CPI privilege
  tracking, and account-substitution exploits;
- upgrade authority and governance: multisig gating, timelocks, and the
  immutability/flexibility tradeoff;
- deployment and operations: devnet/mainnet pipelines, IDL versioning,
  transaction failure monitoring, and compute budget tuning;
- security review methodology: reading real audit reports and conducting a
  mock audit of an existing open-source program;
- fuzz testing on-chain programs with Trident;
- zero-knowledge proofs: prover/verifier intuition, ZK compression, on-chain
  proof verification, and range proofs in confidential transfers;
- optimization: account layout, zero-copy deserialization, compute unit
  profiling, and instruction batching.

</details>

<details>
<summary><strong>Systems Core</strong>: everything outside the program</summary>

- scoped and owned threads, `Send`/`Sync`/`'static`, panic handling;
- lock ordering, atomics and memory ordering, snapshot swapping;
- bounded pipelines, actors with one-shot replies, graceful shutdown;
- write-ahead logs, crash recovery, group commit, replay protection;
- logical clocks, failure detection, retries with backoff and budgets;
- BFT stake quorums, Raft leader election, heaviest-subtree fork choice;
- Sealevel-style account-lock scheduling, leader schedules, Turbine fanout,
  gossip CRDTs, and Proof of History verification;
- tokio actors and bounded concurrent fan-out.

It includes [`strand`](systems-core/strand/README.md), a lab crate that rebuilds `Arc`,
`Mutex`, channels, `select!` and a tiny async executor from atomics.

</details>

## How the skills build up

Systems Core runs alongside this progression and covers the off-chain side.

| Rust / Anchor skill          | Junior application (Anchor Core)                    | Production application (Protocol Core)                  |
| ----------------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| Ownership and borrowing       | Safely reading and mutating account state            | Zero-copy account access under compute pressure            |
| Structs                       | Serialized account and instruction data              | Fixed-point balance and share accounting                   |
| Enums and `match`             | Protocol phases, commands, and legal transitions     | Liquidation states, order lifecycle, governance phases      |
| `Result` and custom errors    | Failed instructions and client-readable errors       | Oracle-staleness and solvency-check failure paths           |
| Slices and lifetimes          | Borrowed instruction bytes and account contexts      | Range-proof and ciphertext handling in confidential transfers |
| Traits and generics           | Anchor account, serialization, and validation APIs   | Verifier interfaces for ZK proof programs                    |
| Collections                   | Bounded account data and predictable compute         | Multi-oracle aggregation and keeper registries               |
| Checked arithmetic            | Safe balances, fees, shares, prices, and interest    | Overflow-safe liquidation, funding rate, and peg mechanics    |
| CPI                            | One constrained cross-program call                   | Multi-hop CPI graphs and arbitrary-CPI exploit defense        |
| Tests                          | Proving authorization, boundaries, and invariants    | Fuzzing, adversarial testing, and mock security audits        |

## Capstones

When the exercises feel comfortable, build something whole:

- [Ten Protocol Core capstones](protocol-core/CAPSTONES.md), from an
  overcollateralized stablecoin to a fuzzed and audited mystery vault
- [Six Systems Core capstones](systems-core/CAPSTONES.md), including a mini TPU, a
  Raft key-value store and a consensus simulator

## Reference

- [Glossary](GLOSSARY.md): Rust, Solana, DeFi, MEV and cryptography terms in plain language
- [Rust and Anchor cheat sheet](rustlings-core/RUST-ANCHOR-CHEAT-SHEET.md)
- [Systems function signatures](systems-core/SIGNATURES.md): what to use, and when not to

## What this will and won't do

Working through the tracks thoughtfully builds the judgment behind practical,
mid-level protocol engineering: economic invariants, oracle risk, MEV, cross-program
trust and testing your own code adversarially.

It does not replace deployment history, live incident experience or an independent
security review. Get all three before trusting your code with real funds.

## Related

- [Community website](../README.md): its courses are based on this curriculum
- [maxcth](https://github.com/stawuah/maxcth): a small Token-2022 practice program
