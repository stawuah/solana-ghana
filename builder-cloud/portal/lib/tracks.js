const CURRICULUM = 'https://github.com/stawuah/solana-ghana/tree/main/curriculum';

export const TRACKS = [
  { id: 'rustlings', name: 'Rustlings Core', summary: 'New to Rust? Start here.', url: `${CURRICULUM}/rustlings-core` },
  { id: 'anchor', name: 'Anchor Core', summary: 'Accounts, PDAs and Solana programs.', url: `${CURRICULUM}/anchor-core` },
  { id: 'protocol', name: 'Protocol Core', summary: 'Safe, production-grade protocols.', url: `${CURRICULUM}/protocol-core` },
  { id: 'systems', name: 'Systems Core', summary: 'Validators, networks and consensus.', url: `${CURRICULUM}/systems-core` },
];

export const findTrack = (id) => TRACKS.find((track) => track.id === id);
