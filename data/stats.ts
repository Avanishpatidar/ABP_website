// HiringAnt's public numbers, worded the way the resume, Naukri and LinkedIn
// state them.
//
// Each build reads the live counts from HiringAnt's public stats endpoints
// (modules/hiringant-stats.ts) and bakes them in, so every deploy carries the
// current numbers. FALLBACK_COUNTS is what those endpoints returned on
// 27 Nov 2026; any count the build cannot read uses it instead.

export interface HiringantCounts {
  jobSeekers: number
  employers: number
  applications: number
  aiInterviews: number
  listingsRead: number
  jobMatches: number
}

export const FALLBACK_COUNTS: HiringantCounts = {
  jobSeekers: 4655,
  employers: 209,
  applications: 5845,
  aiInterviews: 162,
  listingsRead: 1269709,
  jobMatches: 59714
}

// __HIRINGANT_COUNTS__ is set by the build (see data/hiringant-counts.d.ts). It is
// undefined when this file is loaded outside the bundle, as nuxt.config.ts does.
const counts: HiringantCounts =
  typeof __HIRINGANT_COUNTS__ !== 'undefined' ? __HIRINGANT_COUNTS__ : FALLBACK_COUNTS

// Rounded down to two significant figures: 4,655 -> 4,600, 209 -> 200,
// 162 -> 160, 59,714 -> 59,000, 1,269,709 -> 1,200,000.
const roundDown = (n: number) => {
  const step = 10 ** Math.max(0, String(Math.floor(n)).length - 2)
  return Math.floor(n / step) * step
}
const format = (n: number) => roundDown(n).toLocaleString('en-US')

// Ready for a sentence: "More than 4,600 job seekers", "4,600+ job seekers",
// "over 12 lakh job listings".
export const hiringantStats = {
  jobSeekers: format(counts.jobSeekers),
  employers: format(counts.employers),
  applications: format(counts.applications),
  aiInterviews: format(counts.aiInterviews),
  jobMatches: format(counts.jobMatches),
  listings: `${roundDown(counts.listingsRead) / 100_000} lakh`
}
