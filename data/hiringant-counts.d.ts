// Replaced with HiringAnt's live counts at build time by modules/hiringant-stats.ts
// (Vite `define` for the pages, Nitro `replace` for the server routes).
// Declared here, not in data/stats.ts: Nitro replaces the name before it strips
// TypeScript, which would break a `declare const` line inside a bundled file.
declare const __HIRINGANT_COUNTS__: import('./stats').HiringantCounts | undefined
