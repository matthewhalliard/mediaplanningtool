// Simulation model for "Media Plan: The Game".
//
// Everything here is deliberately simple and illustrative: the numbers are
// round, plausible benchmarks, not anyone's rate card. The point is to make
// the real trade-offs of media planning visible: reach vs. frequency,
// diminishing returns, search capturing (not creating) demand, flighting
// against the moments that matter, and last-click attribution over-crediting
// the bottom of the funnel.

export const WEEKS = 8;

export type AudienceKey = 'genz' | 'parents' | 'b2b' | 'over55' | 'adults';
export type ChannelKey =
  | 'tv' | 'ctv' | 'olv' | 'social' | 'search' | 'audio' | 'ooh' | 'retail' | 'linkedin';
export type Objective = 'awareness' | 'sales';

export interface Channel {
  key: ChannelKey;
  name: string;
  emoji: string;
  blurb: string;
  /** Illustrative CPM in dollars. */
  cpm: number;
  /** Weekly spend below this buys worse inventory: half the impressions. */
  minWeekly: number;
  /** Brand-building power per effective impression. */
  aw: number;
  /** Direct-response power per 1,000 effective impressions. */
  cv: number;
  /** Share of this channel's conversions that would not have happened anyway. */
  incrementality: number;
  /** Share of its own conversions a last-click dashboard credits to it. */
  ownCredit: number;
  /** Share of *other* channels' conversions a last-click dashboard steals. */
  stealCredit: number;
  /** Cumulative exposures per person at which the channel is ~63% worn out. */
  wear: number;
  /** Share of each audience the channel can reach at all. */
  fit: Record<AudienceKey, number>;
  /** Directory listings that do this for real. */
  tools: { name: string; href: string }[];
}

export const CHANNELS: Channel[] = [
  {
    key: 'tv', wear: 10, name: 'Linear TV', emoji: '📺', blurb: 'Huge reach, big minimums, hard to track.',
    cpm: 30, minWeekly: 60_000, aw: 1.5, cv: 0.12, incrementality: 1, ownCredit: 0.05, stealCredit: 0,
    fit: { genz: 0.25, parents: 0.6, b2b: 0.45, over55: 0.9, adults: 0.7 },
    tools: [{ name: 'Nielsen', href: '/nielsen-media-impact' }, { name: 'SQAD', href: '/sqad' }],
  },
  {
    key: 'ctv', wear: 9, name: 'Connected TV', emoji: '🛋️', blurb: 'TV-grade attention with digital targeting.',
    cpm: 35, minWeekly: 20_000, aw: 1.35, cv: 0.2, incrementality: 1, ownCredit: 0.1, stealCredit: 0,
    fit: { genz: 0.65, parents: 0.75, b2b: 0.6, over55: 0.55, adults: 0.7 },
    tools: [{ name: 'Madhive', href: '/madhive' }, { name: 'The Trade Desk', href: '/the-trade-desk' }],
  },
  {
    key: 'olv', wear: 7, name: 'Online video', emoji: '▶️', blurb: 'Pre-roll at scale. Cheaper than TV, skippable.',
    cpm: 14, minWeekly: 5_000, aw: 0.7, cv: 0.18, incrementality: 1, ownCredit: 0.15, stealCredit: 0,
    fit: { genz: 0.85, parents: 0.75, b2b: 0.6, over55: 0.6, adults: 0.75 },
    tools: [{ name: 'Google DV360', href: '/google-dv360' }, { name: 'StackAdapt', href: '/stackadapt' }],
  },
  {
    key: 'social', wear: 4, name: 'Paid social', emoji: '📱', blurb: 'Cheap reach, strong response, fatigues fast.',
    cpm: 9, minWeekly: 2_000, aw: 0.25, cv: 0.3, incrementality: 0.7, ownCredit: 0.85, stealCredit: 0.1,
    fit: { genz: 0.9, parents: 0.8, b2b: 0.5, over55: 0.6, adults: 0.8 },
    tools: [{ name: 'Meta Business Manager', href: '/meta-business-manager' }, { name: 'TikTok Ads Manager', href: '/tiktok-ads-manager' }],
  },
  {
    key: 'search', wear: 20, name: 'Paid search', emoji: '🔍', blurb: 'Captures demand. Cannot create it.',
    cpm: 45, minWeekly: 1_000, aw: 0.15, cv: 9, incrementality: 0.35, ownCredit: 1, stealCredit: 0.35,
    fit: { genz: 0.5, parents: 0.5, b2b: 0.5, over55: 0.5, adults: 0.5 },
    tools: [{ name: 'Adobe Advertising', href: '/adobe-advertising-cloud' }, { name: 'Pixis', href: '/pixis' }],
  },
  {
    key: 'audio', wear: 8, name: 'Podcast & audio', emoji: '🎧', blurb: 'Trusted voices, loyal listeners, modest scale.',
    cpm: 22, minWeekly: 8_000, aw: 0.95, cv: 0.2, incrementality: 1, ownCredit: 0.05, stealCredit: 0,
    fit: { genz: 0.55, parents: 0.5, b2b: 0.6, over55: 0.35, adults: 0.5 },
    tools: [{ name: 'Nexxen', href: '/nexxen' }],
  },
  {
    key: 'ooh', wear: 10, name: 'Out-of-home', emoji: '🪧', blurb: 'Billboards and screens. Fame, not clicks.',
    cpm: 6, minWeekly: 15_000, aw: 0.3, cv: 0.06, incrementality: 1, ownCredit: 0, stealCredit: 0,
    fit: { genz: 0.6, parents: 0.55, b2b: 0.55, over55: 0.5, adults: 0.6 },
    tools: [{ name: 'Vistar Media', href: '/vistar-media' }, { name: 'Hivestack', href: '/hivestack' }, { name: 'Geopath', href: '/geopath' }],
  },
  {
    key: 'retail', wear: 6, name: 'Retail media', emoji: '🛒', blurb: 'Ads at the shelf. Great ROAS, partly organic.',
    cpm: 15, minWeekly: 5_000, aw: 0.3, cv: 0.7, incrementality: 0.45, ownCredit: 0.95, stealCredit: 0.1,
    fit: { genz: 0.4, parents: 0.75, b2b: 0.12, over55: 0.6, adults: 0.55 },
    tools: [{ name: 'Amazon DSP', href: '/amazon-dsp' }, { name: 'Criteo', href: '/criteo' }, { name: 'CommerceIQ', href: '/commerceiq' }],
  },
  {
    key: 'linkedin', wear: 5, name: 'LinkedIn', emoji: '💼', blurb: 'Job-title targeting at a job-title price.',
    cpm: 38, minWeekly: 3_000, aw: 0.7, cv: 0.9, incrementality: 0.8, ownCredit: 0.7, stealCredit: 0.05,
    fit: { genz: 0.12, parents: 0.2, b2b: 0.75, over55: 0.12, adults: 0.22 },
    tools: [{ name: 'LinkedIn Campaign Manager', href: '/linkedin-campaign-manager' }],
  },
];

/** Plain-language notes on each audience's media habits, for the briefing. */
export const AUDIENCE_NOTES: Record<AudienceKey, string> = {
  genz: 'Streams everything, scrolls constantly, rarely watches live TV.',
  parents: 'Time-poor. Streams after bedtime, shops online and in store, always on their phone.',
  b2b: 'Busy professionals. Reachable at work on LinkedIn, and off the clock like everyone else.',
  over55: 'Heavy linear TV viewers. Lighter on social, and almost never on LinkedIn.',
  adults: 'A broad mainstream audience. Most channels reach a good share of them.',
};

/**
 * 1–5 ratings derived from the model's own numbers, so the rate card the
 * player sees is honest: brand power per dollar, response per dollar, and how
 * long the channel lasts before wearing out.
 */
export function channelRatings(ch: Channel) {
  const bucket = (v: number, edges: number[]) => 1 + edges.filter((e) => v >= e).length;
  return {
    brand: bucket((ch.aw / ch.cpm) * 1000, [12, 22, 32, 42]),
    response: bucket((ch.cv / ch.cpm) * 1000, [6, 12, 25, 45]),
    stamina: bucket(ch.wear, [5, 6, 8, 10]),
  };
}

export const CHANNEL_BY_KEY = Object.fromEntries(CHANNELS.map((c) => [c.key, c])) as Record<ChannelKey, Channel>;

export interface ClientAsk {
  /** What the client says. */
  quote: string;
  /** Short rule shown on the brief. */
  rule: string;
  check: (plan: Plan) => boolean;
}

export interface Brief {
  id: string;
  client: string;
  emoji: string;
  product: string;
  objective: Objective;
  audience: AudienceKey;
  audienceLabel: string;
  universe: number;
  budget: number;
  /** What a conversion is, plural. */
  unit: string;
  /** Rough cost per conversion for an average plan; sets the scale of the numbers. */
  refCpa: number;
  /** Demand multiplier per week (seasonality, launch moments). */
  demand: number[];
  moment: string;
  stakeholder: string;
  ask: ClientAsk;
  /** Short labels for notable weeks (0-based), shown on the seasonality chart. */
  weekLabels: Record<number, string>;
  /** What happened last year, for the briefing. */
  lastYear: { plan: string; dashboard: string; reality: string };
  /** Planner's notes: hints that are true in the model. */
  notes: string[];
}

/** spend[channel][week] in dollars. */
export type Plan = Partial<Record<ChannelKey, number[]>>;

const share = (plan: Plan, keys: ChannelKey[]) => {
  const total = planTotal(plan);
  if (!total) return 0;
  return keys.reduce((s, k) => s + sum(plan[k] ?? []), 0) / total;
};

export const BRIEFS: Brief[] = [
  {
    id: 'gloam', client: 'Gloam Oat Milk', emoji: '🥛', product: 'a barista oat milk launching nationally',
    objective: 'awareness', audience: 'genz', audienceLabel: 'Adults 18–27', universe: 18_000_000,
    budget: 1_200_000, unit: 'trial purchases', refCpa: 60,
    demand: [1.3, 1.2, 1, 1, 1, 1, 1, 1], moment: 'Launch is week 1. First impressions count.',
    stakeholder: 'The founder',
    ask: { quote: '"Our customers live on their phones. I want social to be the backbone."', rule: 'Paid social ≥ 35% of budget', check: (p) => share(p, ['social']) >= 0.35 },
    weekLabels: { 0: 'Launch' },
    lastYear: {
      plan: 'Paid social only, always-on.',
      dashboard: 'Cheap CPMs and a great click-through rate. Social got the credit for every sale.',
      reality: 'Awareness barely moved. Frequency climbed past 10 and the ads wore out by week 4.',
    },
    notes: [
      'A launch builds awareness over time. Exposures in weeks 1–3 keep paying off for the rest of the flight.',
      'Gen Z is hard to reach on linear TV. Check how much of the audience a channel can reach before you pay for it.',
      'This KPI is awareness, so the last-click dashboard will tell you almost nothing useful.',
    ],
  },
  {
    id: 'hearthside', client: 'Hearthside Mattress', emoji: '🛏️', product: 'a bed-in-a-box brand going into Black Friday',
    objective: 'sales', audience: 'adults', audienceLabel: 'Adults 25–54', universe: 30_000_000,
    budget: 800_000, unit: 'mattresses sold', refCpa: 420,
    demand: [0.8, 0.8, 0.9, 1, 1.2, 1.6, 2.2, 1.4], moment: 'Black Friday is week 7. Demand more than doubles.',
    stakeholder: 'The CFO',
    ask: { quote: '"I read that CPMs are a scam. Keep the blended CPM under $18."', rule: 'Blended CPM under $18', check: (p) => blendedCpm(p) < 18 },
    weekLabels: { 5: 'Cyber', 6: 'Black Fri', 7: 'Holiday' },
    lastYear: {
      plan: '70% paid search, 30% paid social, spread evenly over 8 weeks.',
      dashboard: 'Search showed a 9x ROAS. The team called it the best channel by a mile.',
      reality: "Search hit its ceiling by week 2: there just weren't more mattress searches to buy. Incremental sales were flat.",
    },
    notes: [
      'Search can only capture demand that exists. Brand channels grow the number of people searching.',
      'Demand more than doubles in Black Friday week. Money spent in early October works much less hard.',
      "Watch the CFO's CPM cap. TV and CTV are expensive per thousand, so balance them with cheaper reach.",
    ],
  },
  {
    id: 'ledgerly', client: 'Ledgerly', emoji: '📒', product: 'accounting software for 50–500 person companies',
    objective: 'sales', audience: 'b2b', audienceLabel: 'Finance decision-makers', universe: 4_000_000,
    budget: 400_000, unit: 'demo requests', refCpa: 380,
    demand: [1, 1, 1, 1, 1.1, 1.2, 1.4, 1.5], moment: 'Fiscal year-end budgeting peaks in weeks 7–8.',
    stakeholder: 'The VP of Sales',
    ask: { quote: '"My reps only trust LinkedIn leads."', rule: 'LinkedIn ≥ 25% of budget', check: (p) => share(p, ['linkedin']) >= 0.25 },
    weekLabels: { 6: 'FY end', 7: 'Budgets' },
    lastYear: {
      plan: '100% LinkedIn, always-on.',
      dashboard: 'Cost per lead looked fine. Reps complained the same 40,000 people saw every ad.',
      reality: 'Frequency hit 20+. LinkedIn wore out halfway through and cost per demo doubled.',
    },
    notes: [
      'B2B audiences are small. Reach wears out fast, so rotate channels instead of hammering one.',
      "Finance leaders also watch online video, listen to podcasts and search. LinkedIn isn't the only place they are.",
      'Budgets get decided in weeks 7–8. Being remembered then matters most.',
    ],
  },
  {
    id: 'brightside', client: 'Brightside Dental Plans', emoji: '🦷', product: 'dental insurance for seniors during open enrollment',
    objective: 'sales', audience: 'over55', audienceLabel: 'Adults 60+', universe: 22_000_000,
    budget: 600_000, unit: 'policies sold', refCpa: 300,
    demand: [0.7, 0.7, 0.8, 1, 1.4, 1.6, 1.6, 1.3], moment: 'Open enrollment runs weeks 5–8.',
    stakeholder: 'The CMO',
    ask: { quote: '"My mom watches TV. Everyone\'s mom watches TV."', rule: 'Linear TV ≥ 30% of budget', check: (p) => share(p, ['tv']) >= 0.3 },
    weekLabels: { 4: 'Enroll opens', 7: 'Deadline' },
    lastYear: {
      plan: 'TV in weeks 1–4, then nothing during enrollment.',
      dashboard: "TV looked like it 'didn't work': the dashboard credited almost nothing to it.",
      reality: 'Awareness peaked before enrollment opened and had faded by the time people were choosing a plan.',
    },
    notes: [
      'Adults 60+ are the easiest audience for linear TV, and hard to reach on LinkedIn or retail media.',
      'Awareness fades about 20% a week without new exposures. Time your brand spend for when people decide.',
      "Open enrollment runs weeks 5–8. That's when searches for dental plans spike.",
    ],
  },
  {
    id: 'volt', client: 'Volt Kicks', emoji: '👟', product: 'a limited running shoe drop',
    objective: 'sales', audience: 'genz', audienceLabel: 'Adults 18–27', universe: 18_000_000,
    budget: 500_000, unit: 'pairs sold', refCpa: 140,
    demand: [0.6, 0.6, 0.7, 0.8, 0.9, 1.1, 2.4, 1.8], moment: 'The drop goes live in week 7.',
    stakeholder: 'The brand lead',
    ask: { quote: '"Hype is a feeling. We can\'t ever go quiet."', rule: 'No dark weeks: spend every week', check: (p) => weeklyTotals(p).every((w) => w > 0) },
    weekLabels: { 6: 'Drop day', 7: 'Restock' },
    lastYear: {
      plan: 'Social and search, both burst into the drop week only.',
      dashboard: 'Drop week sold out on the dashboard, then sales fell off a cliff.',
      reality: 'Nobody knew the drop was coming, so there were few searches to capture. Most buyers were already fans.',
    },
    notes: [
      'Hype builds before the drop. Awareness in weeks 4–6 turns into searches and sales in week 7.',
      'The brand lead wants spend every week. Light always-on with a heavy burst satisfies both of you.',
      'Gen Z: strong on social and online video, weak on TV.',
    ],
  },
  {
    id: 'pine', client: 'Pine & Pour Coffee', emoji: '☕', product: 'a 40-store regional coffee chain launching a loyalty app',
    objective: 'sales', audience: 'adults', audienceLabel: 'Adults 18–54 in-market', universe: 3_000_000,
    budget: 250_000, unit: 'app sign-ups', refCpa: 22,
    demand: [1, 1, 1, 1, 1, 1, 1.1, 1.1], moment: 'No big moment. Steady demand.',
    stakeholder: 'The owner',
    ask: { quote: '"I want to see a billboard on my drive to work."', rule: 'Out-of-home ≥ 10% of budget', check: (p) => share(p, ['ooh']) >= 0.1 },
    weekLabels: {},
    lastYear: {
      plan: 'Out-of-home only: 12 billboards for 8 weeks.',
      dashboard: 'No dashboard at all. The owner loved the boards.',
      reality: 'App sign-ups barely moved. Billboards build fame, but nothing told people to download the app.',
    },
    notes: [
      'A small, local audience: 3 million people. Every channel will wear out faster than you expect.',
      "Demand is steady, so there's no big moment to burst into. Pace yourself.",
      'Search, social and retail drive action. Out-of-home and audio make people familiar with you first.',
    ],
  },
  {
    id: 'northwind', client: 'Northwind Motors', emoji: '🚙', product: 'a new electric SUV',
    objective: 'awareness', audience: 'adults', audienceLabel: 'Adults 30–64', universe: 40_000_000,
    budget: 3_000_000, unit: 'test drives', refCpa: 900,
    demand: [1.2, 1.1, 1, 1, 1, 1, 1.1, 1.2], moment: 'Reveal in week 1, dealer weekend in week 8.',
    stakeholder: 'The CMO',
    ask: { quote: '"It\'s a car launch. It needs to be on TV."', rule: 'Linear TV + CTV ≥ 40% of budget', check: (p) => share(p, ['tv', 'ctv']) >= 0.4 },
    weekLabels: { 0: 'Reveal', 7: 'Dealer wknd' },
    lastYear: {
      plan: 'TV and CTV only, all in the reveal week.',
      dashboard: 'Huge reach in week 1. Nothing on the dashboard.',
      reality: 'Awareness spiked and then decayed for seven weeks. Few people remembered it by dealer weekend.',
    },
    notes: [
      'This KPI averages awareness across the whole flight. A single spike decays fast.',
      'With $3M, TV minimums are easy to meet. Smaller channels need real money per week to matter.',
      'Adults 30–64 are well covered by TV, CTV and online video. Combining them reaches people the others miss.',
    ],
  },
  {
    id: 'crunchwell', client: 'Crunchwell Snacks', emoji: '🥨', product: 'a better-for-you pretzel getting into a national grocer',
    objective: 'sales', audience: 'parents', audienceLabel: 'Parents of kids under 12', universe: 25_000_000,
    budget: 900_000, unit: 'units sold (thousands)', refCpa: 900,
    demand: [0.9, 0.9, 1, 1.2, 1.4, 1.2, 1, 0.9], moment: 'Back-to-school stock-up peaks week 5.',
    stakeholder: 'The grocer',
    ask: { quote: '"Our co-op deal needs retail media in the mix."', rule: 'Retail media ≥ 20% of budget', check: (p) => share(p, ['retail']) >= 0.2 },
    weekLabels: { 3: 'B2S', 4: 'Stock-up', 5: 'B2S' },
    lastYear: {
      plan: '90% retail media, always-on.',
      dashboard: 'Retail media showed an 8x ROAS. The grocer was thrilled.',
      reality: 'Most of those buyers were already loyal shoppers. Incremental sales were a fraction of what the dashboard said.',
    },
    notes: [
      'Retail media gets credit for shoppers who were going to buy anyway. Treat its ROAS with suspicion.',
      'Parents of young kids: strong on social, CTV and online video. Check reach before you pick.',
      'Back-to-school stock-up peaks in week 5. Build awareness before it, then convert during it.',
    ],
  },
];

// ---------------------------------------------------------------- helpers

export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
export const planTotal = (p: Plan) => Object.values(p).reduce((s, w) => s + sum(w ?? []), 0);
export const weeklyTotals = (p: Plan) =>
  Array.from({ length: WEEKS }, (_, w) => Object.values(p).reduce((s, row) => s + (row?.[w] ?? 0), 0));
export const planKeys = (p: Plan) => (Object.keys(p) as ChannelKey[]).filter((k) => sum(p[k] ?? []) > 0);

export function blendedCpm(p: Plan) {
  let imps = 0;
  for (const k of planKeys(p)) imps += (sum(p[k]!) / CHANNEL_BY_KEY[k].cpm) * 1000;
  return imps ? (planTotal(p) / imps) * 1000 : 0;
}

export function clonePlan(p: Plan): Plan {
  const out: Plan = {};
  for (const k of Object.keys(p) as ChannelKey[]) out[k] = [...p[k]!];
  return out;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// ---------------------------------------------------------------- flighting

export type Pattern = 'always' | 'early' | 'late' | 'pulse' | 'custom';
export const PATTERNS: { key: Exclude<Pattern, 'custom'>; label: string; weeks: boolean[] }[] = [
  { key: 'always', label: 'Always-on', weeks: [true, true, true, true, true, true, true, true] },
  { key: 'early', label: 'Burst early', weeks: [true, true, true, true, false, false, false, false] },
  { key: 'late', label: 'Burst late', weeks: [false, false, false, false, true, true, true, true] },
  { key: 'pulse', label: 'Pulse', weeks: [true, false, true, false, true, false, true, false] },
];

/** Spread each channel's budget evenly over its active weeks. */
export function buildPlan(budget: number, weights: Partial<Record<ChannelKey, number>>, flights: Partial<Record<ChannelKey, boolean[]>>): Plan {
  const keys = (Object.keys(weights) as ChannelKey[]).filter((k) => (weights[k] ?? 0) > 0 && flights[k]?.some(Boolean));
  const totalW = keys.reduce((s, k) => s + weights[k]!, 0);
  const plan: Plan = {};
  for (const k of keys) {
    const dollars = (budget * weights[k]!) / totalW;
    const on = flights[k]!.filter(Boolean).length;
    plan[k] = flights[k]!.map((x) => (x ? dollars / on : 0));
  }
  return plan;
}

// ---------------------------------------------------------------- simulation

/** Per-week multipliers set by events. */
export interface Modifiers {
  cpm: Partial<Record<ChannelKey, number[]>>;
  power: Partial<Record<ChannelKey, number[]>>; // scales both aw and cv
  awAll: number[]; // scales awareness for everyone (e.g. competitor goes dark)
  delivery: Partial<Record<ChannelKey, number[]>>; // 0 = outage
}

export const emptyMods = (): Modifiers => ({ cpm: {}, power: {}, awAll: Array(WEEKS).fill(1), delivery: {} });

export interface Calibration {
  convScale: number;
  kappa: number;
}

export interface WeekResult {
  spend: number;
  impressions: number;
  reachPct: number; // cumulative combined reach, % of audience
  frequency: number; // avg cumulative frequency among reached
  liftPts: number; // aided awareness lift, points
  trueConv: number; // incremental conversions this week
  dashConv: number; // last-click dashboard conversions this week
}

export interface SimResult {
  weeks: WeekResult[];
  byChannel: Partial<Record<ChannelKey, {
    spend: number; impressions: number; reachPct: number; frequency: number;
    trueConv: number; dashConv: number; wasted: number;
  }>>;
  reachPct: number;
  effReachPct: number; // reached 3+ times
  frequency: number;
  liftPts: number;
  /** Average awareness lift over the flight, weighted by weekly demand. */
  avgLiftPts: number;
  trueConv: number;
  dashConv: number;
  spend: number;
  impressions: number;
  searchCapped: boolean;
}

const MAX_LIFT = 35;
const AW_DECAY = 0.8;
const SYNERGY = 12; // every 12 points of awareness lift adds 100% to response
const SAT = 2.5; // useful weekly exposures per person before returns flatten
const SEARCH_BASE_RATE = 0.012; // weekly searches per person in the audience, before any advertising

/** Weekly search impressions available, given current awareness lift. */
export const searchCapacity = (brief: Brief, liftPts: number, week: number) =>
  brief.universe * SEARCH_BASE_RATE * brief.demand[week] * (1 + liftPts / 10);

export function simulate(brief: Brief, plan: Plan, mods: Modifiers = emptyMods(), cal?: Calibration): SimResult {
  const c = cal ?? calibrate(brief);
  const U = brief.universe;
  const keys = planKeys(plan);
  const cumImps: Partial<Record<ChannelKey, number>> = {};
  const byChannel: SimResult['byChannel'] = {};
  for (const k of keys) {
    cumImps[k] = 0;
    byChannel[k] = { spend: 0, impressions: 0, reachPct: 0, frequency: 0, trueConv: 0, dashConv: 0, wasted: 0 };
  }
  let A = 0;
  let lift = 0;
  let searchCapped = false;
  const weeks: WeekResult[] = [];

  for (let w = 0; w < WEEKS; w++) {
    let spendW = 0, impsW = 0, awPoints = 0;
    const rawConv: Partial<Record<ChannelKey, number>> = {};
    for (const k of keys) {
      const ch = CHANNEL_BY_KEY[k];
      const s = plan[k]![w] ?? 0;
      if (s <= 0) { rawConv[k] = 0; continue; }
      const cpm = ch.cpm * (mods.cpm[k]?.[w] ?? 1);
      let imps = (s / cpm) * 1000 * (mods.delivery[k]?.[w] ?? 1);
      if (s < ch.minWeekly) imps *= 0.5;
      if (k === 'search') {
        const cap = searchCapacity(brief, lift, w);
        if (imps > cap) {
          byChannel[k]!.wasted += s * (1 - cap / imps);
          imps = cap;
          searchCapped = true;
        }
      }
      const pool = U * ch.fit[brief.audience];
      // Diminishing returns twice over: within the week (beyond ~SAT exposures per
      // person extra impressions do little) and across the flight (wear-out).
      const wear = Math.exp(-(cumImps[k] ?? 0) / pool / ch.wear);
      const eff = pool * SAT * (1 - Math.exp(-imps / (pool * SAT))) * wear;
      const power = mods.power[k]?.[w] ?? 1;
      awPoints += (eff * ch.aw * power * mods.awAll[w]) / U;
      rawConv[k] = (eff / 1000) * ch.cv * power;
      cumImps[k]! += imps;
      byChannel[k]!.spend += s;
      byChannel[k]!.impressions += imps;
      spendW += s;
      impsW += imps;
    }
    A = A * AW_DECAY + awPoints;
    lift = MAX_LIFT * (1 - Math.exp(-A / c.kappa));
    const synergy = (1 + lift / SYNERGY) * brief.demand[w];

    // True incremental conversions vs. what a last-click dashboard reports.
    let trueW = 0, dashW = 0;
    const trueBy: Partial<Record<ChannelKey, number>> = {};
    for (const k of keys) {
      const raw = (rawConv[k] ?? 0) * synergy * c.convScale;
      trueBy[k] = raw * CHANNEL_BY_KEY[k].incrementality;
      trueW += trueBy[k]!;
    }
    for (const k of keys) {
      const ch = CHANNEL_BY_KEY[k];
      const raw = (rawConv[k] ?? 0) * synergy * c.convScale;
      const others = trueW - trueBy[k]!;
      const d = raw * ch.ownCredit + others * ch.stealCredit;
      byChannel[k]!.trueConv += trueBy[k]!;
      byChannel[k]!.dashConv += d;
      dashW += d;
    }

    const r = combinedReach(brief, keys, cumImps);
    const cumImpsTotal = Object.values(cumImps).reduce((s, x) => s + (x ?? 0), 0);
    weeks.push({
      spend: spendW,
      impressions: impsW,
      reachPct: (r.reach / U) * 100,
      frequency: r.reach ? cumImpsTotal / r.reach : 0,
      liftPts: lift,
      trueConv: trueW,
      dashConv: dashW,
    });
  }

  for (const k of keys) {
    const ch = CHANNEL_BY_KEY[k];
    const pool = U * ch.fit[brief.audience];
    const reach = pool * (1 - Math.exp(-(cumImps[k] ?? 0) / pool));
    byChannel[k]!.reachPct = (reach / U) * 100;
    byChannel[k]!.frequency = reach ? (cumImps[k] ?? 0) / reach : 0;
  }

  const last = weeks[WEEKS - 1];
  return {
    weeks,
    byChannel,
    reachPct: last.reachPct,
    effReachPct: (combinedReach(brief, keys, cumImps).eff3 / U) * 100,
    frequency: last.frequency,
    liftPts: last.liftPts,
    avgLiftPts: sum(weeks.map((x, i) => x.liftPts * brief.demand[i])) / sum(brief.demand),
    trueConv: sum(weeks.map((x) => x.trueConv)),
    dashConv: sum(weeks.map((x) => x.dashConv)),
    spend: sum(weeks.map((x) => x.spend)),
    impressions: sum(weeks.map((x) => x.impressions)),
    searchCapped,
  };
}

/**
 * Combined reach across channels, assuming random duplication between them.
 * Within a channel, exposures are Poisson over the people it can reach.
 */
function combinedReach(brief: Brief, keys: ChannelKey[], cumImps: Partial<Record<ChannelKey, number>>) {
  const U = brief.universe;
  let notReached = 1;
  let lambdaTotal = 0; // average exposures per person in the universe
  for (const k of keys) {
    const pool = U * CHANNEL_BY_KEY[k].fit[brief.audience];
    const lam = (cumImps[k] ?? 0) / pool;
    const r = (pool / U) * (1 - Math.exp(-lam));
    notReached *= 1 - r;
    lambdaTotal += (cumImps[k] ?? 0) / U;
  }
  const reach = U * (1 - notReached);
  // 3+ reach: approximate total exposures among the reached as Poisson.
  const reachedShare = 1 - notReached;
  let eff3 = 0;
  if (reachedShare > 0) {
    const lam = lambdaTotal / reachedShare;
    const p3 = 1 - Math.exp(-lam) * (1 + lam + (lam * lam) / 2);
    eff3 = reach * Math.min(1, p3 / (1 - Math.exp(-lam)));
  }
  return { reach, eff3 };
}

const calCache = new Map<string, Calibration>();

/** Scale conversions and awareness so an average, even plan lands near the brief's reference numbers. */
export function calibrate(brief: Brief): Calibration {
  const hit = calCache.get(brief.id);
  if (hit) return hit;
  const ref = referencePlan(brief);
  // Awareness: the reference plan averages 10 points of lift. Bisect kappa (log scale).
  let lo = Math.log(1e-6), hi = Math.log(1e6);
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const r = simulate(brief, ref, emptyMods(), { convScale: 1, kappa: Math.exp(mid) });
    if (r.avgLiftPts > 10) lo = mid; else hi = mid;
  }
  const kappa = Math.exp((lo + hi) / 2);
  // Conversions: the reference plan hits the brief's reference cost per conversion.
  const withLift = simulate(brief, ref, emptyMods(), { convScale: 1, kappa });
  const convScale = brief.budget / brief.refCpa / Math.max(1e-9, withLift.trueConv);
  const cal = { convScale, kappa };
  calCache.set(brief.id, cal);
  return cal;
}

/** An unremarkable plan: the four best-fitting channels, even split, always on. */
function referencePlan(brief: Brief): Plan {
  const top = [...CHANNELS]
    .filter((c) => c.key !== 'search')
    .sort((a, b) => b.fit[brief.audience] - a.fit[brief.audience])
    .slice(0, 3)
    .map((c) => c.key);
  const weights: Partial<Record<ChannelKey, number>> = { search: 1 };
  const flights: Partial<Record<ChannelKey, boolean[]>> = { search: PATTERNS[0].weeks };
  for (const k of top) { weights[k] = 1; flights[k] = PATTERNS[0].weeks; }
  return buildPlan(brief.budget, weights, flights);
}

// ---------------------------------------------------------------- events

export interface EventChoice {
  label: string;
  detail: string;
  /** Mutates the plan (weeks >= the event week) and modifiers. Returns a client mood delta. */
  apply: (plan: Plan, mods: Modifiers) => number;
}

export interface GameEvent {
  id: string;
  week: number; // 0-based week the event hits before it runs
  title: string;
  body: string;
  emoji: string;
  choices: EventChoice[];
}

const remaining = (plan: Plan, k: ChannelKey, from: number) => sum((plan[k] ?? []).slice(from));

function moveRemaining(plan: Plan, from: ChannelKey, to: ChannelKey, fromWeek: number, frac: number) {
  const src = plan[from];
  if (!src) return;
  if (!plan[to]) plan[to] = Array(WEEKS).fill(0);
  const dst = plan[to]!;
  const activeWeeks: number[] = [];
  for (let w = fromWeek; w < WEEKS; w++) if (src[w] > 0 || dst[w] > 0) activeWeeks.push(w);
  if (!activeWeeks.length) for (let w = fromWeek; w < WEEKS; w++) activeWeeks.push(w);
  let moved = 0;
  for (let w = fromWeek; w < WEEKS; w++) { const m = src[w] * frac; src[w] -= m; moved += m; }
  for (const w of activeWeeks) dst[w] += moved / activeWeeks.length;
}

/** Move `frac` of a channel's remaining budget evenly onto several others. */
function spreadRemaining(plan: Plan, from: ChannelKey, to: ChannelKey[], fromWeek: number, frac: number) {
  const src = plan[from];
  if (!src || !to.length) return;
  let moved = 0;
  for (let w = fromWeek; w < WEEKS; w++) { const m = src[w] * frac; src[w] -= m; moved += m; }
  for (const k of to) {
    const row = plan[k]!;
    const active = [];
    for (let w = fromWeek; w < WEEKS; w++) if (row[w] > 0) active.push(w);
    const weeks = active.length ? active : Array.from({ length: WEEKS - fromWeek }, (_, i) => fromWeek + i);
    for (const w of weeks) row[w] += moved / to.length / weeks.length;
  }
}

/** Zero this week's spend for a channel and add it to its later active weeks. */
function rollForward(plan: Plan, k: ChannelKey, week: number) {
  const row = plan[k];
  if (!row) return;
  const later = [];
  for (let w = week + 1; w < WEEKS; w++) if (row[w] > 0) later.push(w);
  if (!later.length) for (let w = week + 1; w < WEEKS; w++) later.push(w);
  if (!later.length) return;
  const x = row[week];
  row[week] = 0;
  for (const w of later) row[w] += x / later.length;
}

function setMod(rec: Partial<Record<ChannelKey, number[]>>, k: ChannelKey, from: number, to: number, v: number) {
  if (!rec[k]) rec[k] = Array(WEEKS).fill(1);
  for (let w = from; w <= Math.min(to, WEEKS - 1); w++) rec[k]![w] *= v;
}

function cheapestOther(plan: Plan, not: ChannelKey): ChannelKey | undefined {
  return planKeys(plan).filter((k) => k !== not).sort((a, b) => CHANNEL_BY_KEY[a].cpm - CHANNEL_BY_KEY[b].cpm)[0];
}

/**
 * Pick three events for this run. Events that target a channel are aimed at
 * the player's plan, so they always matter; the same picks (and their
 * "ride it out" choice) are replayed against the comparison plans.
 */
export function drawEvents(brief: Brief, plan: Plan, seed: number): GameEvent[] {
  const rnd = mulberry32(seed);
  const keys = planKeys(plan);
  const biggest = [...keys].sort((a, b) => sum(plan[b]!) - sum(plan[a]!));
  const pool: ((week: number) => GameEvent | null)[] = [];

  // CPM spike on the biggest non-search channel.
  pool.push((week) => {
    const k = biggest.find((x) => x !== 'search');
    if (!k) return null;
    const ch = CHANNEL_BY_KEY[k];
    const alt = cheapestOther(plan, k);
    const choices: EventChoice[] = [
      { label: 'Ride it out', detail: 'Pay the higher CPMs. Fewer impressions for the same money.', apply: (_p, m) => { setMod(m.cpm, k, week, WEEKS, 1.4); return 0; } },
    ];
    if (alt) choices.push({
      label: `Move half to ${CHANNEL_BY_KEY[alt].name}`,
      detail: `Shift 50% of ${ch.name}'s remaining budget to your cheapest channel.`,
      apply: (p, m) => { setMod(m.cpm, k, week, WEEKS, 1.4); moveRemaining(p, k, alt, week, 0.5); return 0; },
    });
    choices.push({
      label: 'Renegotiate',
      detail: 'Threaten to walk. The rep meets you halfway, but your buyer loses a week.',
      apply: (p, m) => { setMod(m.cpm, k, week, WEEKS, 1.15); rollForward(p, k, week); return 0; },
    });
    return { id: 'cpm', week, emoji: '📈', title: `${ch.name} CPMs jump 40%`, body: `A wave of political money just hit ${ch.name.toLowerCase()} inventory. Prices are up 40% for the rest of your flight.`, choices };
  });

  // Budget cut.
  pool.push((week) => ({
    id: 'cut', week, emoji: '✂️', title: 'Client cuts 20% of what\'s left',
    body: 'Finance missed its quarter. Twenty percent of your remaining budget is gone, effective now. How do you take the cut?',
    choices: [
      { label: 'Cut evenly', detail: 'Every channel loses 20% of what it has left.', apply: (p) => { for (const k of planKeys(p)) for (let w = week; w < WEEKS; w++) p[k]![w] *= 0.8; return 0; } },
      { label: 'Cut the worst ROAS', detail: 'Take it all from the channel with the weakest dashboard numbers. (The dashboard is last-click.)', apply: (p) => {
        const ks = planKeys(p);
        const need = ks.reduce((s, k) => s + remaining(p, k, week), 0) * 0.2;
        // Last-click ranks brand channels worst.
        const victim = [...ks].sort((a, b) => (CHANNEL_BY_KEY[a].ownCredit * CHANNEL_BY_KEY[a].cv) - (CHANNEL_BY_KEY[b].ownCredit * CHANNEL_BY_KEY[b].cv))[0];
        let left = need;
        for (const k of [victim, ...ks.filter((x) => x !== victim)]) {
          const r = remaining(p, k, week);
          if (r <= 0 || left <= 0) continue;
          const f = Math.min(1, left / r);
          for (let w = week; w < WEEKS; w++) p[k]![w] *= 1 - f;
          left -= r * f;
        }
        return 0;
      } },
      { label: 'Go dark early', detail: 'Keep the plan intact and stop when the money runs out.', apply: (p) => {
        const ks = planKeys(p);
        let need = ks.reduce((s, k) => s + remaining(p, k, week), 0) * 0.2;
        for (let w = WEEKS - 1; w >= week && need > 0; w--) {
          const t = ks.reduce((s, k) => s + p[k]![w], 0);
          const f = Math.min(1, need / (t || 1));
          for (const k of ks) p[k]![w] *= 1 - f;
          need -= t * f;
        }
        return 0;
      } },
    ],
  }));

  // Competitor goes dark.
  pool.push((week) => ({
    id: 'dark', week, emoji: '🌑', title: 'Your biggest competitor went dark',
    body: 'They paused all media to "rethink their brand." For the rest of the flight, every exposure you buy works harder.',
    choices: [
      { label: 'Ride it out', detail: 'Enjoy the extra share of voice with the plan you have.', apply: (_p, m) => { for (let w = week; w < WEEKS; w++) m.awAll[w] *= 1.35; return 0; } },
      { label: 'Pull spend forward', detail: 'Move 30% of the final three weeks\' budget into the next two weeks.', apply: (p, m) => {
        for (let w = week; w < WEEKS; w++) m.awAll[w] *= 1.35;
        for (const k of planKeys(p)) {
          let moved = 0;
          for (let w = Math.max(week + 2, WEEKS - 3); w < WEEKS; w++) { const x = p[k]![w] * 0.3; p[k]![w] -= x; moved += x; }
          const targets = [week, week + 1].filter((w) => w < WEEKS);
          for (const w of targets) p[k]![w] += moved / targets.length;
        }
        return 0;
      } },
    ],
  }));

  // Creative fatigue on the highest-frequency channel.
  pool.push((week) => {
    const k = biggest.filter((x) => x !== 'search' && x !== 'ooh').sort((a, b) => sum(plan[b]!) / (CHANNEL_BY_KEY[b].cpm * CHANNEL_BY_KEY[b].fit[brief.audience]) - sum(plan[a]!) / (CHANNEL_BY_KEY[a].cpm * CHANNEL_BY_KEY[a].fit[brief.audience]))[0];
    if (!k) return null;
    const ch = CHANNEL_BY_KEY[k];
    const cost = brief.budget * 0.04;
    return {
      id: 'fatigue', week, emoji: '😩', title: `Your ${ch.name.toLowerCase()} creative is wearing out`,
      body: `Comments are filling up with "I've seen this ad 40 times." ${ch.name} is now 35% less effective.`,
      choices: [
        { label: 'Ride it out', detail: 'Keep running the tired creative.', apply: (_p, m) => { setMod(m.power, k, week, WEEKS, 0.65); return 0; } },
        { label: `Refresh creative ($${Math.round(cost / 1000)}K)`, detail: 'Pay for a new cut out of the remaining media budget. Fixes it from next week.', apply: (p, m) => {
          setMod(m.power, k, week, week, 0.65);
          const ks = planKeys(p);
          const tot = ks.reduce((s, x) => s + remaining(p, x, week), 0) || 1;
          const f = Math.max(0, 1 - cost / tot);
          for (const x of ks) for (let w = week; w < WEEKS; w++) p[x]![w] *= f;
          return 1;
        } },
        { label: 'Lower frequency', detail: `Move 40% of ${ch.name}'s remaining budget to your other channels.`, apply: (p, m) => {
          setMod(m.power, k, week, WEEKS, 0.8);
          const others = planKeys(p).filter((x) => x !== k);
          if (!others.length) { setMod(m.power, k, week, WEEKS, 0.65 / 0.8); return 0; }
          spreadRemaining(p, k, others, week, 0.4);
          return 0;
        } },
      ],
    };
  });

  // Viral moment (needs social).
  if (keys.includes('social')) pool.push((week) => ({
    id: 'viral', week, emoji: '🔥', title: 'A creator stitched your ad',
    body: 'It\'s taking off. For the next two weeks, paid social works twice as hard.',
    choices: [
      { label: 'Ride it out', detail: 'Enjoy the bump with the budget you have.', apply: (_p, m) => { setMod(m.power, 'social', week, week + 1, 2); return 0; } },
      { label: 'Pour fuel on it', detail: 'Move 15% of every other channel\'s remaining budget into social for these two weeks.', apply: (p, m) => {
        setMod(m.power, 'social', week, week + 1, 2);
        let moved = 0;
        for (const k of planKeys(p)) {
          if (k === 'social') continue;
          for (let w = week; w < WEEKS; w++) { const x = p[k]![w] * 0.15; p[k]![w] -= x; moved += x; }
        }
        const s = p.social!;
        s[week] += moved / 2;
        if (week + 1 < WEEKS) s[week + 1] += moved / 2; else s[week] += moved / 2;
        return 0;
      } },
    ],
  }));

  // Platform outage (needs social).
  if (keys.includes('social')) pool.push((week) => ({
    id: 'outage', week, emoji: '🛑', title: 'Social platform outage',
    body: 'The ads platform is down for the week. Nothing will deliver. Your rep promises "it\'s being looked into."',
    choices: [
      { label: 'Wait it out', detail: 'This week\'s social budget is lost. No refunds.', apply: (_p, m) => { setMod(m.delivery, 'social', week, week, 0); return 0; } },
      { label: 'Roll it forward', detail: 'Pause social this week and add the money to its remaining weeks.', apply: (p) => { rollForward(p, 'social', week); return 0; } },
    ],
  }));

  // The CMO's nephew.
  pool.push((week) => ({
    id: 'nephew', week, emoji: '🤳', title: 'The CMO\'s nephew has an idea',
    body: 'He pitched a "TikTok activation" at Sunday dinner. The CMO "loves it" and wants 10% of the remaining budget on it.',
    choices: [
      { label: 'Do it', detail: '10% of remaining budget moves to paid social. The client is delighted.', apply: (p) => {
        if (!p.social) p.social = Array(WEEKS).fill(0);
        for (const k of planKeys(p)) {
          if (k === 'social') continue;
          let moved = 0;
          for (let w = week; w < WEEKS; w++) { const x = p[k]![w] * 0.1; p[k]![w] -= x; moved += x; }
          for (let w = week; w < WEEKS; w++) p.social![w] += moved / (WEEKS - week);
        }
        return 1;
      } },
      { label: 'Push back politely', detail: 'Keep the plan. The CMO goes quiet in the next status meeting.', apply: () => -1 },
    ],
  }));

  // Pick three distinct events at distinct weeks between 2 and 7 (1-based 3..7).
  const order = pool.map((f, i) => ({ f, i, r: rnd() })).sort((a, b) => a.r - b.r);
  const weeksPicked = [1, 2, 3, 4, 5, 6].map((w) => ({ w, r: rnd() })).sort((a, b) => a.r - b.r).slice(0, 3).map((x) => x.w).sort((a, b) => a - b);
  const events: GameEvent[] = [];
  for (const { f } of order) {
    if (events.length === 3) break;
    const e = f(weeksPicked[events.length]);
    if (e) events.push(e);
  }
  return events;
}

/** Replays events against a plan, choosing the first option ("ride it out"). */
export function runWithDefaultChoices(brief: Brief, plan: Plan, events: GameEvent[], cal: Calibration) {
  const p = clonePlan(plan);
  const m = emptyMods();
  for (const e of events) e.choices[0].apply(p, m);
  return simulate(brief, p, m, cal);
}

// ---------------------------------------------------------------- scoring

export function kpiValue(brief: Brief, r: SimResult) {
  return brief.objective === 'awareness' ? r.avgLiftPts : r.trueConv;
}

/** A random but plausible plan, for the comparison field. */
export function randomPlan(brief: Brief, rnd: () => number): Plan {
  // Planners pick channels that fit the audience: sample in proportion to fit².
  const n = 3 + Math.floor(rnd() * 3);
  const keys = [...CHANNELS]
    .map((c) => ({ c, r: Math.pow(rnd(), 1 / (c.fit[brief.audience] ** 2)) }))
    .sort((a, b) => b.r - a.r)
    .slice(0, n)
    .map((x) => x.c.key);
  const weights: Partial<Record<ChannelKey, number>> = {};
  const flights: Partial<Record<ChannelKey, boolean[]>> = {};
  for (const k of keys) {
    weights[k] = 0.2 + rnd();
    flights[k] = PATTERNS[Math.floor(rnd() * PATTERNS.length)].weeks;
  }
  return buildPlan(brief.budget, weights, flights);
}

/** Field of comparison plans, replayed with the same events (riding each one out). Deterministic per brief. */
export function comparisonField(brief: Brief, events: GameEvent[] = [], count = 1200) {
  const cal = calibrate(brief);
  const rnd = mulberry32(hashString(`field:${brief.id}`));
  const out: { plan: Plan; kpi: number }[] = [];
  for (let i = 0; i < count; i++) {
    const plan = randomPlan(brief, rnd);
    out.push({ plan, kpi: kpiValue(brief, runWithDefaultChoices(brief, plan, events, cal)) });
  }
  out.sort((a, b) => a.kpi - b.kpi);
  return out;
}

/** Polish the best random plan with a little hill-climbing so "best we found" is a real target. */
export function bestPlan(brief: Brief, field: { plan: Plan; kpi: number }[], events: GameEvent[] = []) {
  const cal = calibrate(brief);
  const rnd = mulberry32(hashString(`best:${brief.id}`));
  let best = field[field.length - 1];
  const keys = CHANNELS.map((c) => c.key);
  // Represent as weights + flights for mutation.
  const toParts = (p: Plan) => {
    const weights: Partial<Record<ChannelKey, number>> = {};
    const flights: Partial<Record<ChannelKey, boolean[]>> = {};
    for (const k of planKeys(p)) { weights[k] = sum(p[k]!); flights[k] = p[k]!.map((x) => x > 0); }
    return { weights, flights };
  };
  let parts = toParts(best.plan);
  for (let i = 0; i < 600; i++) {
    const w = { ...parts.weights };
    const f: Partial<Record<ChannelKey, boolean[]>> = {};
    for (const k of Object.keys(parts.flights) as ChannelKey[]) f[k] = [...parts.flights[k]!];
    const k = keys[Math.floor(rnd() * keys.length)];
    const move = rnd();
    if (move < 0.5) {
      w[k] = Math.max(0, (w[k] ?? 0) + (rnd() - 0.4) * brief.budget * 0.15);
      if (!f[k]) f[k] = [...PATTERNS[0].weeks];
    } else if (f[k]) {
      const wk = Math.floor(rnd() * WEEKS);
      f[k]![wk] = !f[k]![wk];
    } else continue;
    const plan = buildPlan(brief.budget, w, f);
    if (!planKeys(plan).length) continue;
    const kpi = kpiValue(brief, runWithDefaultChoices(brief, plan, events, cal));
    if (kpi > best.kpi) { best = { plan, kpi }; parts = { weights: w, flights: f }; }
  }
  return best;
}

export function percentile(field: { kpi: number }[], kpi: number) {
  let lo = 0, hi = field.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (field[mid].kpi < kpi) lo = mid + 1; else hi = mid; }
  return lo / field.length;
}

export function grade(score: number) {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 85) return 'A-';
  if (score >= 80) return 'B+';
  if (score >= 75) return 'B';
  if (score >= 70) return 'B-';
  if (score >= 65) return 'C+';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

/**
 * Score out of 100: 80 points for the KPI (half for where you rank among
 * 1,200 plausible plans hit by the same events, half for how close you got
 * to the best plan we found), 20 for keeping the client happy.
 */
export function scoreRun(brief: Brief, finalPlan: Plan, result: SimResult, field: { kpi: number }[], bestKpi: number, mood: number) {
  const pct = percentile(field, kpiValue(brief, result));
  const askMet = brief.ask.check(finalPlan);
  const clientPts = Math.max(0, Math.min(20, (askMet ? 14 : 0) + 3 + mood * 3));
  // Half for beating the field, half for closing the gap to the best plan we found.
  const kpi = kpiValue(brief, result);
  const vsBest = Math.max(0, Math.min(1, kpi / bestKpi));
  const kpiPts = Math.round((pct * 0.5 + vsBest * 0.5) * 80);
  const score = Math.max(0, Math.min(100, kpiPts + Math.round(clientPts)));
  return { pct, vsBest, askMet, clientPts: Math.round(clientPts), kpiPts, score, grade: grade(score) };
}
