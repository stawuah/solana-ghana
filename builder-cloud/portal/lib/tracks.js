const CURRICULUM = 'https://github.com/stawuah/solana-ghana/tree/main/curriculum';
export const WEBSITE = 'https://solana-ghana-community.onrender.com';

export const COURSES = {
  rustlings: { name: 'Rustlings Core', summary: 'Practical Rust, from the first binding up.', exercises: 16, url: `${CURRICULUM}/rustlings-core` },
  anchor: { name: 'Anchor Core', summary: 'Accounts, PDAs, CPIs and validation.', exercises: 10, url: `${CURRICULUM}/anchor-core` },
  protocol: { name: 'Protocol Core', summary: 'Economics, oracles, security and fuzzing.', exercises: 48, url: `${CURRICULUM}/protocol-core` },
  systems: { name: 'Systems Core', summary: 'Concurrency, consensus and validator internals.', exercises: 24, url: `${CURRICULUM}/systems-core` },
};

// One track per team on the website's Teams page. `courses` is the order to take
// them in. The website links to /signup?track=<id>, so keep the ids in step.
export const TRACKS = [
  { id: 'stablecoin-sandbox', name: 'Stablecoin Sandbox', summary: 'Issuance, settlement and Token-2022.', courses: ['rustlings', 'anchor', 'protocol'], links: [
    ['Token-2022 examples', 'https://solana.com/docs/programs/examples'],
    ['Solana Foundation grants', 'https://solana.com/grants'],
  ] },
  { id: 'agentic-payments', name: 'Agentic Payments', summary: 'x402 and MCP tools for agents that pay.', courses: ['rustlings', 'anchor'], links: [
    ['Solana x402 overview', 'https://solana.com/x402'],
    ['x402 getting started', 'https://solana.com/developers/guides/getstarted/intro-to-x402'],
  ] },
  { id: 'tokenization', name: 'Tokenization', summary: 'Real-world assets with Token-2022, on devnet.', courses: ['rustlings', 'anchor', 'protocol'], links: [
    ['Token-2022 program', 'https://github.com/solana-program/token-2022'],
    ['Token extensions', 'https://solana.com/docs/tokens/extensions'],
  ] },
  { id: 'mobile-consumer', name: 'Mobile & Consumer', summary: 'Useful Solana apps for Ghana and beyond.', courses: ['rustlings', 'anchor'], links: [
    ['dApp Store developer docs', 'https://docs.solanamobile.com/solana-mobile-stack/dapp-store'],
    ['Publisher portal', 'https://publish.solanamobile.com'],
  ] },
  { id: 'core-research', name: 'Core Research', summary: 'Study how Solana works and publish it.', courses: ['rustlings', 'systems'], links: [
    ['Agave validator source', 'https://github.com/anza-xyz/agave'],
    ['Solana improvement documents', 'https://github.com/solana-foundation/solana-improvement-documents'],
  ] },
];

export const findTrack = (id) => TRACKS.find((track) => track.id === id);
