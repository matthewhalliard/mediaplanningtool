// Simulation model for "Media Plan: The Game".
//
// Everything here is deliberately simple and illustrative: the numbers are
// round, plausible benchmarks, not anyone's rate card. The point is to make
// the real trade-offs of media planning visible: reach vs. frequency,
// diminishing returns, search capturing (not creating) demand, flighting
// against the moments that matter, and last-click attribution over-crediting
// the bottom of the funnel.

import { COMPETITION, CREATIVES, FORMAT_LABEL } from './mediaPlanCreative';
import type { Concept, Format } from './mediaPlanCreative';
export { COMPETITION, CREATIVES, FORMAT_LABEL };
export type { Concept, Format };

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
  /** Funnel roles the channel is naturally good at. */
  goodRoles: Role[];
  /** Weekly carryover of its effect (adstock retention). TV ~0.7, search ~0.1. */
  retention: number;
  /** Word-of-mouth / social chatter generated per effective impression. */
  buzz: number;
  /** Directory listings that do this for real. */
  tools: { name: string; href: string }[];
}

export const CHANNELS: Channel[] = [
  {
    key: 'tv', wear: 10, name: 'Linear TV', emoji: '📺', blurb: 'Huge reach, big minimums, hard to track.',
    cpm: 30, minWeekly: 60_000, aw: 1.5, cv: 0.12, incrementality: 1, ownCredit: 0.05, stealCredit: 0,
    retention: 0.7,
    goodRoles: ['awareness'], buzz: 0.5,
    fit: { genz: 0.25, parents: 0.6, b2b: 0.45, over55: 0.9, adults: 0.7 },
    tools: [{ name: 'Nielsen', href: '/nielsen-media-impact' }, { name: 'SQAD', href: '/sqad' }],
  },
  {
    key: 'ctv', wear: 9, name: 'Connected TV', emoji: '🛋️', blurb: 'TV-grade attention with digital targeting.',
    cpm: 35, minWeekly: 20_000, aw: 1.35, cv: 0.2, incrementality: 1, ownCredit: 0.1, stealCredit: 0,
    retention: 0.6,
    goodRoles: ['awareness', 'consideration'], buzz: 0.3,
    fit: { genz: 0.65, parents: 0.75, b2b: 0.6, over55: 0.55, adults: 0.7 },
    tools: [{ name: 'Madhive', href: '/madhive' }, { name: 'The Trade Desk', href: '/the-trade-desk' }],
  },
  {
    key: 'olv', wear: 7, name: 'Online video', emoji: '▶️', blurb: 'Pre-roll at scale. Cheaper than TV, skippable.',
    cpm: 14, minWeekly: 5_000, aw: 0.7, cv: 0.18, incrementality: 1, ownCredit: 0.15, stealCredit: 0,
    retention: 0.5,
    goodRoles: ['awareness', 'consideration'], buzz: 0.4,
    fit: { genz: 0.85, parents: 0.75, b2b: 0.6, over55: 0.6, adults: 0.75 },
    tools: [{ name: 'Google DV360', href: '/google-dv360' }, { name: 'StackAdapt', href: '/stackadapt' }],
  },
  {
    key: 'social', wear: 4, name: 'Paid social', emoji: '📱', blurb: 'Cheap reach, strong response, fatigues fast.',
    cpm: 9, minWeekly: 2_000, aw: 0.25, cv: 0.3, incrementality: 0.7, ownCredit: 0.85, stealCredit: 0.1,
    retention: 0.3,
    goodRoles: ['consideration', 'conversion'], buzz: 0.9,
    fit: { genz: 0.9, parents: 0.8, b2b: 0.5, over55: 0.6, adults: 0.8 },
    tools: [{ name: 'Meta Business Manager', href: '/meta-business-manager' }, { name: 'TikTok Ads Manager', href: '/tiktok-ads-manager' }],
  },
  {
    key: 'search', wear: 20, name: 'Paid search', emoji: '🔍', blurb: 'Captures demand. Cannot create it.',
    cpm: 45, minWeekly: 1_000, aw: 0.15, cv: 6, incrementality: 0.35, ownCredit: 1, stealCredit: 0.35,
    retention: 0.1,
    goodRoles: ['conversion'], buzz: 0,
    fit: { genz: 0.5, parents: 0.5, b2b: 0.5, over55: 0.5, adults: 0.5 },
    tools: [{ name: 'Adobe Advertising', href: '/adobe-advertising-cloud' }, { name: 'Pixis', href: '/pixis' }],
  },
  {
    key: 'audio', wear: 8, name: 'Podcast & audio', emoji: '🎧', blurb: 'Trusted voices, loyal listeners, modest scale.',
    cpm: 22, minWeekly: 8_000, aw: 0.95, cv: 0.2, incrementality: 1, ownCredit: 0.05, stealCredit: 0,
    retention: 0.4,
    goodRoles: ['awareness', 'consideration'], buzz: 0.5,
    fit: { genz: 0.55, parents: 0.5, b2b: 0.6, over55: 0.35, adults: 0.5 },
    tools: [{ name: 'Nexxen', href: '/nexxen' }],
  },
  {
    key: 'ooh', wear: 10, name: 'Out-of-home', emoji: '🪧', blurb: 'Billboards and screens. Fame, not clicks.',
    cpm: 6, minWeekly: 15_000, aw: 0.3, cv: 0.06, incrementality: 1, ownCredit: 0, stealCredit: 0,
    retention: 0.3,
    goodRoles: ['awareness'], buzz: 0.7,
    fit: { genz: 0.6, parents: 0.55, b2b: 0.55, over55: 0.5, adults: 0.6 },
    tools: [{ name: 'Vistar Media', href: '/vistar-media' }, { name: 'Hivestack', href: '/hivestack' }, { name: 'Geopath', href: '/geopath' }],
  },
  {
    key: 'retail', wear: 6, name: 'Retail media', emoji: '🛒', blurb: 'Ads at the shelf. Great ROAS, partly organic.',
    cpm: 15, minWeekly: 5_000, aw: 0.3, cv: 0.7, incrementality: 0.45, ownCredit: 0.95, stealCredit: 0.1,
    retention: 0.1,
    goodRoles: ['conversion'], buzz: 0.05,
    fit: { genz: 0.4, parents: 0.75, b2b: 0.12, over55: 0.6, adults: 0.55 },
    tools: [{ name: 'Amazon DSP', href: '/amazon-dsp' }, { name: 'Criteo', href: '/criteo' }, { name: 'CommerceIQ', href: '/commerceiq' }],
  },
  {
    key: 'linkedin', wear: 5, name: 'LinkedIn', emoji: '💼', blurb: 'Job-title targeting at a job-title price.',
    cpm: 38, minWeekly: 3_000, aw: 0.7, cv: 0.9, incrementality: 0.8, ownCredit: 0.7, stealCredit: 0.05,
    retention: 0.4,
    goodRoles: ['consideration', 'conversion'], buzz: 0.35,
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

// ---------------------------------------------------------------- strategy & tactics
//
// Every choice below is a set of multipliers on the channel's base numbers.
// The hints shown to players describe these multipliers honestly.

export type Role = 'awareness' | 'consideration' | 'conversion';
export interface RoleDef { key: Role; name: string; blurb: string; cpm: number; aw: number; cv: number; buzz: number }
export const ROLES: RoleDef[] = [
  { key: 'awareness', name: 'Awareness', blurb: 'Buy for reach. Cheaper impressions, builds the brand, weak on direct response.', cpm: 0.9, aw: 1.2, cv: 0.7, buzz: 1 },
  { key: 'consideration', name: 'Consideration', blurb: 'Buy for engagement. Balanced, and the best at getting people talking.', cpm: 1, aw: 1, cv: 1, buzz: 1.3 },
  { key: 'conversion', name: 'Conversion', blurb: 'Buy for action. Pricier, tighter targeting, strong response, little brand effect.', cpm: 1.25, aw: 0.6, cv: 1.5, buzz: 0.7 },
];
export const ROLE_BY_KEY = Object.fromEntries(ROLES.map((r) => [r.key, r])) as Record<Role, RoleDef>;

export interface Property {
  id: string; name: string; blurb: string;
  cpm: number; aw: number; cv: number; buzz: number;
  /** Multiplies the share of the audience the property can reach. */
  fit?: Partial<Record<AudienceKey, number>>;
  /** Multiplies how incremental its conversions are. */
  incr?: number;
}
const P = (id: string, name: string, blurb: string, m: Partial<Omit<Property, 'id' | 'name' | 'blurb'>> = {}): Property =>
  ({ id, name, blurb, cpm: 1, aw: 1, cv: 1, buzz: 1, ...m });

export const PROPERTIES: Record<ChannelKey, Property[]> = {
  tv: [
    P('networks', 'Broadcast networks', 'Big shows, big audiences, premium prices.', { cpm: 1.25, aw: 1.2 }),
    P('cable', 'Cable & syndication', 'Cheaper spots, lighter attention.', { cpm: 0.75, aw: 0.85 }),
    P('sports', 'Live sports', 'Expensive, watched live, talked about.', { cpm: 1.5, aw: 1.3, buzz: 1.8, fit: { genz: 1.3, b2b: 1.2, over55: 0.85 } }),
  ],
  ctv: [
    P('premium', 'Premium streamers', 'Top apps, full screen, no skipping.', { cpm: 1.15, aw: 1.15 }),
    P('fast', 'Free ad-supported channels', 'Cheap and broad. Skews older.', { cpm: 0.7, aw: 0.85, fit: { over55: 1.2, genz: 0.85 } }),
    P('shoppable', 'Shoppable CTV', 'Scan-to-buy ads. Drives action.', { cpm: 1.1, aw: 0.9, cv: 1.5 }),
  ],
  olv: [
    P('youtube', 'YouTube', 'Huge scale, skippable.', { fit: { genz: 1.1 } }),
    P('open', 'Open exchange', 'The cheapest video, on lower-quality sites.', { cpm: 0.7, aw: 0.75, cv: 0.8 }),
    P('creators', 'Creator integrations', 'Creators make the ad. Pricey, trusted, shareable.', { cpm: 1.4, aw: 1.1, cv: 1.1, buzz: 2, fit: { genz: 1.15, over55: 0.7 } }),
  ],
  social: [
    P('meta', 'Facebook & Instagram', 'Reaches nearly everyone. Strong for parents and over-55s.', { fit: { parents: 1.1, over55: 1.15, genz: 0.85 } }),
    P('tiktok', 'TikTok', 'Young, fast, and built for buzz.', { cpm: 0.9, buzz: 1.8, fit: { genz: 1.15, over55: 0.5, parents: 0.9, b2b: 0.6 } }),
    P('creators', 'Paid creator posts', 'Influencers post for you. Expensive, very shareable.', { cpm: 1.5, aw: 1.1, cv: 1.1, buzz: 2.2, fit: { b2b: 0.6 } }),
  ],
  search: [
    P('brand', 'Brand terms', 'Cheap clicks from people already looking for you. Mostly not incremental.', { cpm: 0.6, cv: 1.2, aw: 0.5, incr: 0.5 }),
    P('generic', 'Category terms', 'People shopping the category. Costlier, far more incremental.', { cpm: 1.4, cv: 0.9, incr: 1.6 }),
    P('conquest', 'Competitor terms', 'Steal shoppers from rivals. Expensive, very incremental.', { cpm: 1.6, cv: 0.8, incr: 1.9, buzz: 0.5 }),
  ],
  audio: [
    P('hostread', 'Host-read podcasts', 'The host vouches for you. Trusted and memorable.', { cpm: 1.3, aw: 1.2, cv: 1.3, buzz: 1.5 }),
    P('streaming', 'Streaming audio', 'Music and radio streams. Cheaper, background listening.', { cpm: 0.8, aw: 0.9 }),
  ],
  ooh: [
    P('billboards', 'Roadside billboards', 'Classic scale. Great for drivers.', { fit: { over55: 1.1, genz: 0.85 } }),
    P('transit', 'Transit & digital screens', 'Stations, malls, elevators. Urban and younger.', { cpm: 1.2, aw: 1.05, fit: { genz: 1.2, b2b: 1.15, over55: 0.7 } }),
    P('stunt', 'Spectacular / stunt', 'One huge placement people photograph. Very expensive.', { cpm: 2.5, aw: 1.3, buzz: 3 }),
  ],
  retail: [
    P('onsite', 'Onsite search ads', "Top of the retailer's search results.", { cv: 1.2, incr: 0.9 }),
    P('offsite', 'Offsite retail audiences', 'Retailer shopper data, used across the web.', { cpm: 0.8, aw: 1.4, cv: 0.8, incr: 1.4 }),
  ],
  linkedin: [
    P('sponsored', 'Sponsored content', 'Ads in the feed, targeted by job title.'),
    P('leadgen', 'Lead gen forms', 'One-tap forms. More leads, less brand.', { cpm: 1.2, cv: 1.5, aw: 0.7 }),
    P('thought', 'Thought leadership', "Promote your execs' posts. Builds credibility and chatter.", { cpm: 0.9, aw: 1.3, cv: 0.8, buzz: 1.5 }),
  ],
};

export type DaypartKey = 'prime' | 'balanced' | 'fringe';
export interface Daypart { key: DaypartKey; name: string; blurb: string; cpm: number; aw: number; cv: number; bestFor: AudienceKey[] }
export const DAYPARTS: Daypart[] = [
  { key: 'prime', name: 'Prime / drive time', blurb: 'Evenings and commutes. Pricey, high attention. Best for working adults and parents.', cpm: 1.35, aw: 1.2, cv: 1.1, bestFor: ['parents', 'adults', 'b2b'] },
  { key: 'balanced', name: 'Balanced rotation', blurb: 'Spread across the day. Average price, average attention.', cpm: 1, aw: 1, cv: 1, bestFor: [] },
  { key: 'fringe', name: 'Daytime & late night', blurb: 'Cheap slots. Daytime suits retirees; late night suits Gen Z.', cpm: 0.65, aw: 0.8, cv: 0.85, bestFor: ['over55', 'genz'] },
];
export const DAYPART_BY_KEY = Object.fromEntries(DAYPARTS.map((d) => [d.key, d])) as Record<DaypartKey, Daypart>;
/** Channels bought by time of day. */
export const DAYPART_CHANNELS: ChannelKey[] = ['tv', 'ctv', 'audio'];

export type MessageKey = 'story' | 'product' | 'offer' | 'proof' | 'launch';
export interface Message { key: MessageKey; name: string; blurb: string; aw: number; cv: number; buzz: number; bestRole: Role; bestChannels: ChannelKey[] }
export const MESSAGES: Message[] = [
  { key: 'story', name: 'Brand story', blurb: 'Emotional and memorable. Builds the brand; sells slowly.', aw: 1.25, cv: 0.8, buzz: 1.1, bestRole: 'awareness', bestChannels: ['tv', 'ctv', 'olv'] },
  { key: 'product', name: 'Product benefits', blurb: "What it does and why it's better. A solid all-rounder.", aw: 1.05, cv: 1.1, buzz: 0.9, bestRole: 'consideration', bestChannels: ['olv', 'audio', 'linkedin'] },
  { key: 'offer', name: 'Offer / promo', blurb: 'A reason to buy now. Strong response, weak brand.', aw: 0.7, cv: 1.4, buzz: 0.8, bestRole: 'conversion', bestChannels: ['search', 'retail', 'social'] },
  { key: 'proof', name: 'Reviews & UGC', blurb: 'Real customers vouch for you. Shareable and convincing.', aw: 0.95, cv: 1.15, buzz: 1.5, bestRole: 'consideration', bestChannels: ['social', 'audio', 'olv'] },
  { key: 'launch', name: 'Launch news', blurb: 'Big news, big splash. Strong early, fades after week 3.', aw: 1.3, cv: 1, buzz: 1.4, bestRole: 'awareness', bestChannels: ['tv', 'ooh', 'social'] },
];
export const MESSAGE_BY_KEY = Object.fromEntries(MESSAGES.map((m) => [m.key, m])) as Record<MessageKey, Message>;

export interface Tactic { role: Role; property: string; daypart: DaypartKey; creative: string }
export type Tactics = Partial<Record<ChannelKey, Tactic>>;

/** The ad format each channel runs. */
export const CHANNEL_FORMAT: Record<ChannelKey, Format> = {
  tv: 'video', ctv: 'video', olv: 'video', social: 'social', search: 'text', audio: 'audio', ooh: 'static', retail: 'text', linkedin: 'social',
};

/** The fallback creative: always available, never great. */
export const HOUSE_AD: Concept = {
  id: 'house', name: 'House ad', emoji: '📄', message: 'product',
  logline: 'A straightforward ad the in-house team made. Nobody hates it. Nobody remembers it.',
  executions: { video: 'A product shot and a logo.', audio: 'A plain 30-second read.', static: 'Logo, product, tagline.', social: 'A product photo with a caption.', text: 'A standard search ad.' },
  resonance: {}, wear: 1, buzz: 0.6,
};
const HOUSE_RESONANCE = 0.85;

export function getConcept(brief: Brief, id: string): Concept {
  return (CREATIVES[brief.id] ?? []).find((c) => c.id === id) ?? HOUSE_AD;
}
/** Creatives that have an execution for this channel's format, plus the house ad. */
export function conceptsFor(brief: Brief, k: ChannelKey): Concept[] {
  const f = CHANNEL_FORMAT[k];
  return [...(CREATIVES[brief.id] ?? []).filter((c) => c.executions[f]), HOUSE_AD];
}
export const resonanceOf = (c: Concept, audienceId: string) => c.resonance[audienceId] ?? HOUSE_RESONANCE;

const ROLE_DEFAULT_MESSAGE: Record<Role, MessageKey> = { awareness: 'story', consideration: 'product', conversion: 'offer' };
export function defaultTactic(brief: Brief, k: ChannelKey, role?: Role): Tactic {
  const r = role ?? CHANNEL_BY_KEY[k].goodRoles[0];
  const options = conceptsFor(brief, k);
  const creative = (options.find((c) => c.message === ROLE_DEFAULT_MESSAGE[r]) ?? options[0]).id;
  return { role: r, property: PROPERTIES[k][0].id, daypart: 'balanced', creative };
}

/** Multipliers a channel's tactic applies this week. */
export function tacticEffect(brief: Brief, k: ChannelKey, t: Tactic, aud: AudienceOption, week: number, distinctCreatives: number) {
  const ch = CHANNEL_BY_KEY[k];
  const role = ROLE_BY_KEY[t.role];
  const prop = PROPERTIES[k].find((p) => p.id === t.property) ?? PROPERTIES[k][0];
  const dp = DAYPART_CHANNELS.includes(k) ? DAYPART_BY_KEY[t.daypart] : null;
  let concept = getConcept(brief, t.creative);
  if (!concept.executions[CHANNEL_FORMAT[k]]) concept = HOUSE_AD;
  const msg = MESSAGE_BY_KEY[concept.message];
  const res = resonanceOf(concept, aud.id);
  const roleFit = ch.goodRoles.includes(t.role) ? 1 : 0.8;
  const msgRole = msg.bestRole === t.role ? 1.1 : 1;
  const msgChan = msg.bestChannels.includes(k) ? 1.15 : 1;
  const dpFit = dp && dp.bestFor.includes(aud.key) ? 1.25 : 1;
  const launch = concept.message === 'launch' ? (week < 3 ? 1.25 : 0.8) : 1;
  // One or two big ideas across the plan reinforce each other; four or more fragment it.
  const integration = distinctCreatives <= 2 ? 1.1 : distinctCreatives >= 4 ? 0.9 : 1;
  return {
    concept,
    resonance: res,
    cpm: role.cpm * prop.cpm * (dp?.cpm ?? 1),
    fit: prop.fit?.[aud.key] ?? 1,
    aw: role.aw * prop.aw * (dp?.aw ?? 1) * dpFit * roleFit * msg.aw * msgRole * msgChan * launch * integration * res,
    cv: role.cv * prop.cv * (dp?.cv ?? 1) * dpFit * roleFit * msg.cv * msgRole * msgChan * res,
    buzz: role.buzz * prop.buzz * msg.buzz * msgChan * launch * res * concept.buzz,
    incr: prop.incr ?? 1,
  };
}

export interface AudienceOption {
  id: string;
  label: string;
  /** Which media-habit profile they share. */
  key: AudienceKey;
  universe: number;
  /** How likely they are to buy, relative to the client's core buyers. */
  propensity: number;
  /** How much of the client's core market they cover: awareness built among them counts toward the KPI at this rate. */
  relevance: number;
  /** Share of the client's buyers who are in this audience (from the purchase panel). */
  buyers: number;
  /** Targeting premium on CPMs. */
  cpm: number;
  /** Share of targeted impressions that reach the segment, when known better than the default. */
  accuracy?: number;
  note: string;
}

/** The audience choice plus the tactics in force each week. */
export interface Setup {
  audience: AudienceOption;
  tactics: Tactics[];
}

/** Share of targeted impressions that actually reach the segment (Neumann, Tucker & Whitfield: ~60-90%). */
export function targetingAccuracy(brief: Brief, aud: AudienceOption) {
  if (aud.id === brief.audiences[0].id) return 1;
  if (aud.accuracy) return aud.accuracy;
  return aud.cpm >= 1.3 ? 0.75 : 0.88;
}
/**
 * Extra buying from a high-propensity segment is mostly buying that would have
 * happened anyway: only ~45% of the propensity premium is winnable, and it
 * erodes as heavy buyers regress toward normal (Ehrenberg-Bass).
 */
export function effectivePropensity(aud: AudienceOption, week: number) {
  if (aud.propensity <= 1) return aud.propensity;
  const premium = (aud.propensity - 1) * 0.45;
  return 1 + premium * (1 - 0.3 * (week / (WEEKS - 1)));
}

export function referenceSetup(brief: Brief, keys: ChannelKey[]): Setup {
  const t: Tactics = {};
  for (const k of keys) t[k] = defaultTactic(brief, k);
  return { audience: brief.audiences[0], tactics: Array.from({ length: WEEKS }, () => ({ ...t })) };
}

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
  /** Audience options. The first is the client's stated audience and the reference for scoring. */
  audiences: AudienceOption[];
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
    audiences: [
      { id: "core", label: "Adults 18–27", key: "genz", universe: 18_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Big, young and hard to impress." },
      { id: "latte", label: "Oat-latte regulars 18–34", key: "genz", universe: 6_000_000, propensity: 1.7, relevance: 0.33, buyers: 0.56, cpm: 1.88, note: "Already order oat milk at cafés. Smaller, primed to try." },
      { id: "broad", label: "All adults 18–54", key: "adults", universe: 60_000_000, propensity: 0.45, relevance: 0.95, buyers: 0.97, cpm: 0.85, note: "Cheap and huge, but most will never buy oat milk." },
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
    audiences: [
      { id: "core", label: "Adults 25–54", key: "adults", universe: 30_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Everyone sleeps." },
      { id: "movers", label: "Recent movers", key: "adults", universe: 5_000_000, propensity: 2.2, relevance: 0.17, buyers: 0.37, cpm: 2.1, note: "People who just moved. They buy mattresses at 3x the normal rate." },
      { id: "over55", label: "Adults 55+", key: "over55", universe: 22_000_000, propensity: 0.6, relevance: 0.25, buyers: 0.15, cpm: 0.9, note: "Big TV audience, but they replace mattresses rarely." },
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
    audiences: [
      { id: "core", label: "Finance decision-makers", key: "b2b", universe: 4_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Controllers, VPs of finance and their teams." },
      { id: "cfos", label: "CFOs at 50–500 person firms", key: "b2b", universe: 600_000, propensity: 4.2, relevance: 0.15, buyers: 0.75, cpm: 1.8, accuracy: 0.9, note: "The people who sign. Tiny audience, expensive to target." },
      { id: "broad", label: "All business professionals", key: "b2b", universe: 25_000_000, propensity: 0.25, relevance: 0.95, buyers: 0.97, cpm: 0.8, note: "Cheap reach, but few will ever buy accounting software." },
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
    audiences: [
      { id: "core", label: "Adults 60+", key: "over55", universe: 22_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Most are already covered somewhere." },
      { id: "turning65", label: "Turning 65 this year", key: "over55", universe: 4_000_000, propensity: 2.2, relevance: 0.18, buyers: 0.4, cpm: 2.1, note: "Leaving employer coverage. The people actually shopping for a plan." },
      { id: "kids", label: "Adult children of seniors", key: "adults", universe: 30_000_000, propensity: 0.35, relevance: 0.1, buyers: 0.04, cpm: 0.9, note: "They influence the choice, but they don't buy the plan." },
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
    audiences: [
      { id: "core", label: "Adults 18–27", key: "genz", universe: 18_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Young, online, hype-driven." },
      { id: "sneakerheads", label: "Runners & sneakerheads", key: "genz", universe: 3_500_000, propensity: 4.8, relevance: 0.19, buyers: 0.8, cpm: 2.1, accuracy: 0.85, note: "They track every drop. Small, loud and ready to buy." },
      { id: "broad", label: "All adults 18–44", key: "adults", universe: 60_000_000, propensity: 0.4, relevance: 0.95, buyers: 0.97, cpm: 0.85, note: "Massive reach, little interest in limited drops." },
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
    audiences: [
      { id: "core", label: "Adults 18–54 in-market", key: "adults", universe: 3_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Everyone who lives near a store." },
      { id: "commuters", label: "Commuters near stores", key: "adults", universe: 900_000, propensity: 2.0, relevance: 0.3, buyers: 0.6, cpm: 1.88, note: "Pass a store every weekday. The likeliest app users." },
      { id: "students", label: "College students", key: "genz", universe: 600_000, propensity: 1.3, relevance: 0.2, buyers: 0.26, cpm: 1.1, note: "Caffeine-dependent and app-happy, but a small slice of the city." },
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
    audiences: [
      { id: "core", label: "Adults 30–64", key: "adults", universe: 40_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. Broad, mainstream car buyers." },
      { id: "intenders", label: "EV intenders", key: "adults", universe: 6_000_000, propensity: 2.4, relevance: 0.15, buyers: 0.36, cpm: 2.1, note: "Already researching electric cars. Small and expensive to target." },
      { id: "families", label: "Affluent families", key: "parents", universe: 9_000_000, propensity: 1.5, relevance: 0.2, buyers: 0.3, cpm: 1.15, note: "Need an SUV, can afford a new one." },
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
    audiences: [
      { id: "core", label: "Parents of kids under 12", key: "parents", universe: 25_000_000, propensity: 1, relevance: 1, buyers: 1, cpm: 1, note: "The client's brief. They fill the lunchboxes." },
      { id: "grocer", label: "Parents who shop the grocer", key: "parents", universe: 9_000_000, propensity: 1.8, relevance: 0.36, buyers: 0.65, cpm: 1.77, note: "Already in the stores carrying Crunchwell. Easy to convert." },
      { id: "healthy", label: "Health-conscious snackers", key: "adults", universe: 20_000_000, propensity: 1.1, relevance: 0.3, buyers: 0.33, cpm: 1.05, note: "Like better-for-you snacks, but not all shop for kids." },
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
  buzzScale: number;
}

export interface WeekResult {
  spend: number;
  impressions: number;
  reachPct: number; // cumulative combined reach, % of the targeted audience
  frequency: number; // avg cumulative frequency among reached
  liftPts: number; // aided awareness lift in the targeted audience, points
  trueConv: number; // incremental conversions this week
  dashConv: number; // last-click dashboard conversions this week
  mentions: number; // social mentions and word of mouth this week
  diag: WeekDiag;
}

/** What happened to one channel in one week: the raw material for the weekly report. */
export interface ChannelWeek {
  k: ChannelKey;
  spend: number;
  imps: number;
  belowMin: boolean;
  /** Share of effectiveness left after the audience has seen this channel a lot (1 = fresh). */
  channelWear: number;
  /** Share of effectiveness left after people have seen this creative a lot (1 = fresh). */
  creativeWear: number;
  resonance: number;
  creative: string;
  /** Share of search budget that bought nothing because searches ran out. */
  cappedPct: number;
  trueConv: number;
  dashConv: number;
  mentions: number;
}
export interface WeekDiag { competition: number; demand: number; channels: ChannelWeek[]; weeklyReach: number; presence: number }

export interface ChannelResult {
  spend: number; impressions: number; reachPct: number; frequency: number;
  trueConv: number; dashConv: number; wasted: number; mentions: number;
  /** Incremental sales after the flight ends (pipeline + brand tail). */
  legacyConv: number;
}

export interface SimResult {
  weeks: WeekResult[];
  byChannel: Partial<Record<ChannelKey, ChannelResult>>;
  reachPct: number;
  effReachPct: number; // reached 3+ times
  frequency: number;
  liftPts: number;
  /** Average awareness lift over the flight, weighted by weekly demand. */
  avgLiftPts: number;
  /** avgLiftPts counted among the client's actual buyers. */
  coreLiftPts: number;
  /** Incremental conversions during the 8 weeks. */
  trueConv: number;
  /** Incremental conversions in the months after the flight. */
  legacyConv: number;
  /** In-flight plus legacy: what the sales score uses. */
  totalConv: number;
  dashConv: number;
  mentions: number;
  spend: number;
  impressions: number;
  searchCapped: boolean;
}

const MAX_LIFT = 35;
// Evidence-based response settings (see "Media planning classics for game engine").
const REACH_FLOOR = 0.15; // weekly reach below which returns per dollar fall (design choice from the Ephron critiques)
const RESPONSE_K = 0.9; // per-person weekly response 1 - e^(-0.9n): concave from the first exposure (Jones, Ephron)
const BRAND_RETENTION = 0.96; // slow brand stock, ~17-week half-life
const BRAND_BUILD = 0.25; // share of each week's brand-building that lands in the slow stock
const CHANNEL_STAMINA = 2; // channel fatigue is slow: real wear-out is rare (System1, Analytic Partners)
/** Post-flight sales as a multiple of in-flight sales, by funnel role (Lodish: long-term ≈ short-term again). */
const LEGACY_BY_ROLE: Record<Role, number> = { awareness: 0.8, consideration: 0.5, conversion: 0.15 };
const SYNERGY = 12; // every 12 points of awareness lift adds 100% to response
const SEARCH_BASE_RATE = 0.012; // weekly searches per person in the core audience, before any advertising
const EARNED = 0.4; // how much buzz feeds awareness
const CREATIVE_STAMINA = 20; // exposures per person before a normal creative is ~63% worn out

/** Weekly search impressions available, given current awareness lift. Search demand comes from the core market. */
export const searchCapacity = (brief: Brief, liftPts: number, week: number) =>
  brief.audiences[0].universe * SEARCH_BASE_RATE * brief.demand[week] * (1 + liftPts / 10);

export function simulate(brief: Brief, plan: Plan, mods: Modifiers = emptyMods(), cal?: Calibration, setup?: Setup): SimResult {
  const keys = planKeys(plan);
  const st = setup ?? referenceSetup(brief, keys);
  const aud = st.audience;
  const U = aud.universe;
  const c = cal ?? calibrate(brief);
  const tacticOf = (k: ChannelKey, w: number) => st.tactics[w]?.[k] ?? defaultTactic(brief, k);
  const competition = COMPETITION[brief.id] ?? Array(WEEKS).fill(0.4);
  const accuracy = targetingAccuracy(brief, aud);
  const creativeCum: Record<string, number> = {};
  const cumImps: Partial<Record<ChannelKey, number>> = {};
  const pools: Partial<Record<ChannelKey, number>> = {};
  // Per-channel carryover stocks (Broadbent adstock with channel-specific retention).
  const actStock: Partial<Record<ChannelKey, number>> = {};
  const awStock: Partial<Record<ChannelKey, number>> = {};
  const byChannel: SimResult['byChannel'] = {};
  for (const k of keys) {
    cumImps[k] = 0;
    actStock[k] = 0;
    awStock[k] = 0;
    pools[k] = U * Math.min(0.95, CHANNEL_BY_KEY[k].fit[aud.key]);
    byChannel[k] = { spend: 0, impressions: 0, reachPct: 0, frequency: 0, trueConv: 0, dashConv: 0, wasted: 0, mentions: 0, legacyConv: 0 };
  }
  let brandBase = 0;
  let lift = 0;
  let searchCapped = false;
  const weeks: WeekResult[] = [];
  const lastIncr: Partial<Record<ChannelKey, number>> = {};
  const lastRole: Partial<Record<ChannelKey, Role>> = {};

  for (let w = 0; w < WEEKS; w++) {
    let spendW = 0, impsW = 0, buzzW = 0, awInput = 0;
    const live = keys.filter((k) => (plan[k]![w] ?? 0) > 0);
    const distinct = new Set(live.map((k) => tacticOf(k, w).creative)).size;
    const comp = competition[w];
    // Competitor clutter: your ads fight for attention. Hits brand-building hardest.
    const clutterAw = 1 / (1 + 0.5 * comp);
    const clutterCv = 1 / (1 + 0.15 * comp);
    // Heavy buyers in a high-propensity audience were mostly buying anyway (limited
    // headroom), and some lapse back toward normal during the flight.
    const propensity = effectivePropensity(aud, w);
    const chWeek: ChannelWeek[] = [];
    const creativeAdds: Record<string, number> = {};
    const emitted: Partial<Record<ChannelKey, number>> = {};
    const buzzBy: Partial<Record<ChannelKey, number>> = {};
    // Presence threshold: below ~15% weekly reach of the audience, a campaign is
    // too thin to register against the noise (Ephron's continuity needs budget).
    let notReachedW = 1;
    for (const k of live) {
      const ch = CHANNEL_BY_KEY[k];
      const te0 = tacticEffect(brief, k, tacticOf(k, w), aud, w, distinct);
      const cpm0 = ch.cpm * te0.cpm * aud.cpm * (mods.cpm[k]?.[w] ?? 1);
      let imps0 = (plan[k]![w] / cpm0) * 1000 * (mods.delivery[k]?.[w] ?? 1);
      if (plan[k]![w] < ch.minWeekly) imps0 *= 0.5;
      const pool0 = U * Math.min(0.95, ch.fit[aud.key] * te0.fit);
      notReachedW *= 1 - (pool0 / U) * (1 - Math.exp(-(imps0 * accuracy) / pool0));
    }
    const weeklyReach = 1 - notReachedW;
    const presence = live.length ? Math.min(1, 0.35 + 0.65 * (weeklyReach / REACH_FLOOR)) : 1;
    for (const k of keys) {
      const ch = CHANNEL_BY_KEY[k];
      const s = plan[k]![w] ?? 0;
      let input = 0;
      if (s > 0) {
        const t = tacticOf(k, w);
        const te = tacticEffect(brief, k, t, aud, w, distinct);
        const cpm = ch.cpm * te.cpm * aud.cpm * (mods.cpm[k]?.[w] ?? 1);
        let imps = (s / cpm) * 1000 * (mods.delivery[k]?.[w] ?? 1);
        const belowMin = s < ch.minWeekly;
        if (belowMin) imps *= 0.5;
        let cappedPct = 0;
        if (k === 'search') {
          const cap = searchCapacity(brief, lift, w);
          if (imps > cap) {
            cappedPct = 1 - cap / imps;
            byChannel[k]!.wasted += s * cappedPct;
            imps = cap;
            searchCapped = true;
          }
        }
        const pool = U * Math.min(0.95, ch.fit[aud.key] * te.fit);
        pools[k] = pool;
        // Only the impressions that actually land on the audience count.
        const onTarget = imps * accuracy;
        // Concave response from the first exposure (recency): each person's weekly
        // response saturates after one or two exposures.
        const lambda = onTarget / pool;
        const responsive = pool * (1 - Math.exp(-lambda * RESPONSE_K));
        // Slow fatigue: audiences tire of a channel and an execution only gradually.
        const wear = Math.exp(-(cumImps[k] ?? 0) / pool / (ch.wear * CHANNEL_STAMINA));
        const cid = te.concept.id;
        const creativeWear = Math.exp(-(creativeCum[cid] ?? 0) / (U * CREATIVE_STAMINA / te.concept.wear));
        creativeAdds[cid] = (creativeAdds[cid] ?? 0) + onTarget;
        const eff = responsive * wear * creativeWear * presence;
        const power = mods.power[k]?.[w] ?? 1;
        const aw = (eff * ch.aw * te.aw * power * mods.awAll[w] * clutterAw) / U;
        awStock[k] = (awStock[k] ?? 0) + aw;
        awInput += aw;
        buzzBy[k] = (eff * ch.buzz * te.buzz * power) / U;
        buzzW += buzzBy[k]!;
        input = (eff / 1000) * ch.cv * te.cv * power * propensity * clutterCv;
        lastIncr[k] = Math.min(1, ch.incrementality * te.incr);
        lastRole[k] = t.role;
        chWeek.push({ k, spend: s, imps, belowMin, channelWear: wear, creativeWear, resonance: te.resonance, creative: cid, cappedPct, trueConv: 0, dashConv: 0, mentions: 0 });
        cumImps[k]! += onTarget;
        byChannel[k]!.spend += s;
        byChannel[k]!.impressions += imps;
        spendW += s;
        impsW += imps;
      }
      // Activation carryover: a channel's response plays out over the following
      // weeks at its own retention rate (search: days; TV: weeks).
      const r = ch.retention;
      actStock[k] = (actStock[k] ?? 0) + input;
      emitted[k] = actStock[k]! * (1 - r);
      actStock[k]! *= r;
    }
    for (const [cid, add] of Object.entries(creativeAdds)) creativeCum[cid] = (creativeCum[cid] ?? 0) + add;

    // Awareness: fast channel salience (decays at each channel's retention) on top
    // of a slow brand base that accumulates from all brand-building and buzz.
    brandBase = brandBase * BRAND_RETENTION + (awInput + buzzW * EARNED) * BRAND_BUILD;
    let fast = 0;
    for (const k of keys) { fast += awStock[k] ?? 0; awStock[k] = (awStock[k] ?? 0) * CHANNEL_BY_KEY[k].retention; }
    const A = fast + buzzW * EARNED + brandBase;
    lift = MAX_LIFT * (1 - Math.exp(-A / c.kappa));
    // Awareness makes every channel convert better, up to a point; in-market share follows seasonality.
    const synergy = (1 + Math.min(lift, 20) / SYNERGY) * brief.demand[w];

    // True incremental conversions vs. what a last-click dashboard reports.
    let trueW = 0, dashW = 0;
    const trueBy: Partial<Record<ChannelKey, number>> = {};
    for (const k of keys) {
      trueBy[k] = (emitted[k] ?? 0) * synergy * c.convScale * (lastIncr[k] ?? CHANNEL_BY_KEY[k].incrementality);
      trueW += trueBy[k]!;
    }
    for (const k of keys) {
      const ch = CHANNEL_BY_KEY[k];
      const raw = (emitted[k] ?? 0) * synergy * c.convScale;
      const others = trueW - trueBy[k]!;
      const d = raw * ch.ownCredit + others * ch.stealCredit;
      byChannel[k]!.trueConv += trueBy[k]!;
      byChannel[k]!.dashConv += d;
      byChannel[k]!.mentions += (buzzBy[k] ?? 0) * U * c.buzzScale;
      const cw = chWeek.find((x) => x.k === k);
      if (cw) { cw.trueConv = trueBy[k]!; cw.dashConv = d; cw.mentions = (buzzBy[k] ?? 0) * U * c.buzzScale; }
      dashW += d;
    }

    const rr = combinedReach(U, keys, pools, cumImps);
    const cumImpsTotal = Object.values(cumImps).reduce((s, x) => s + (x ?? 0), 0);
    weeks.push({
      spend: spendW,
      impressions: impsW,
      reachPct: (rr.reach / U) * 100,
      frequency: rr.reach ? cumImpsTotal / rr.reach : 0,
      liftPts: lift,
      trueConv: trueW,
      dashConv: dashW,
      mentions: buzzW * U * c.buzzScale,
      diag: { competition: comp, demand: brief.demand[w], channels: chWeek, weeklyReach, presence },
    });
  }

  // Legacy: sales after the flight. The activation still in the pipeline plays out,
  // and brand-building keeps selling for months (long-term ≈ short-term again for
  // brand channels, much less for performance channels). Only positive effects carry.
  const futureSynergy = 1 + Math.min(lift, 20) / SYNERGY / 2;
  for (const k of keys) {
    const pipeline = (actStock[k] ?? 0) * futureSynergy * c.convScale * (lastIncr[k] ?? CHANNEL_BY_KEY[k].incrementality);
    const brandTail = Math.max(0, byChannel[k]!.trueConv) * LEGACY_BY_ROLE[lastRole[k] ?? CHANNEL_BY_KEY[k].goodRoles[0]];
    byChannel[k]!.legacyConv = pipeline + brandTail;
  }

  for (const k of keys) {
    const pool = pools[k]!;
    const reach = pool * (1 - Math.exp(-(cumImps[k] ?? 0) / pool));
    byChannel[k]!.reachPct = (reach / U) * 100;
    byChannel[k]!.frequency = reach ? (cumImps[k] ?? 0) / reach : 0;
  }

  const last = weeks[WEEKS - 1];
  const avgLiftPts = sum(weeks.map((x, i) => x.liftPts * brief.demand[i])) / sum(brief.demand);
  const trueConv = sum(weeks.map((x) => x.trueConv));
  const legacyConv = keys.reduce((s, k) => s + byChannel[k]!.legacyConv, 0);
  return {
    weeks,
    byChannel,
    reachPct: last.reachPct,
    effReachPct: (combinedReach(U, keys, pools, cumImps).eff3 / U) * 100,
    frequency: last.frequency,
    liftPts: last.liftPts,
    avgLiftPts,
    coreLiftPts: avgLiftPts * aud.relevance,
    trueConv,
    legacyConv,
    totalConv: trueConv + legacyConv,
    dashConv: sum(weeks.map((x) => x.dashConv)),
    mentions: sum(weeks.map((x) => x.mentions)),
    spend: sum(weeks.map((x) => x.spend)),
    impressions: sum(weeks.map((x) => x.impressions)),
    searchCapped,
  };
}

/**
 * Combined reach across channels, assuming random duplication between them.
 * Within a channel, exposures are Poisson over the people it can reach.
 */
function combinedReach(U: number, keys: ChannelKey[], pools: Partial<Record<ChannelKey, number>>, cumImps: Partial<Record<ChannelKey, number>>) {
  let notReached = 1;
  let lambdaTotal = 0; // average exposures per person in the universe
  for (const k of keys) {
    const pool = pools[k]!;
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

/**
 * Scale the model so the reference ("par") plan lands on round numbers:
 * 10 points of average awareness lift, the brief's reference cost per
 * conversion, and a plausible volume of social mentions.
 */
export function calibrate(brief: Brief): Calibration {
  const hit = calCache.get(brief.id);
  if (hit) return hit;
  const ref = referencePlan(brief);
  const setup = referenceSetup(brief, planKeys(ref));
  let lo = Math.log(1e-6), hi = Math.log(1e6);
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const r = simulate(brief, ref, emptyMods(), { convScale: 1, kappa: Math.exp(mid), buzzScale: 1 }, setup);
    if (r.avgLiftPts > 10) lo = mid; else hi = mid;
  }
  const kappa = Math.exp((lo + hi) / 2);
  const base = simulate(brief, ref, emptyMods(), { convScale: 1, kappa, buzzScale: 1 }, setup);
  const convScale = brief.budget / brief.refCpa / Math.max(1e-9, base.totalConv);
  const buzzScale = (20_000 * Math.sqrt(brief.budget / 1e6)) / Math.max(1e-9, base.mentions);
  const cal = { convScale, kappa, buzzScale };
  calCache.set(brief.id, cal);
  return cal;
}

/** An unremarkable plan: the three best-fitting channels plus search, even split, always on. */
export function referencePlan(brief: Brief): Plan {
  const aud = brief.audiences[0].key;
  const top = [...CHANNELS]
    .filter((c) => c.key !== 'search')
    .sort((a, b) => b.fit[aud] - a.fit[aud])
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

/** Replays events against a plan, choosing the first option ("ride it out") each time. */
export function runWithDefaultChoices(brief: Brief, plan: Plan, setup: Setup, events: GameEvent[], cal: Calibration) {
  const p = clonePlan(plan);
  const m = emptyMods();
  for (const e of events) e.choices[0].apply(p, m);
  return simulate(brief, p, m, cal, setup);
}

// ---------------------------------------------------------------- scoring

/** How much each outcome counts toward the score, by objective. */
export const WEIGHTS: Record<Objective, { sales: number; aware: number; buzz: number }> = {
  sales: { sales: 0.7, aware: 0.2, buzz: 0.1 },
  awareness: { sales: 0.2, aware: 0.6, buzz: 0.2 },
};

const parCache = new Map<string, SimResult>();
/** What the reference plan delivers: the bar every outcome is measured against. */
export function parResult(brief: Brief): SimResult {
  const hit = parCache.get(brief.id);
  if (hit) return hit;
  const ref = referencePlan(brief);
  const r = simulate(brief, ref, emptyMods(), calibrate(brief), referenceSetup(brief, planKeys(ref)));
  parCache.set(brief.id, r);
  return r;
}

export function outcomeRatios(brief: Brief, r: SimResult) {
  const par = parResult(brief);
  return {
    sales: r.totalConv / Math.max(1e-9, par.totalConv),
    aware: r.coreLiftPts / Math.max(1e-9, par.coreLiftPts),
    buzz: r.mentions / Math.max(1e-9, par.mentions),
  };
}

/** Weighted outcome index: 1.0 = the par plan. */
export function outcomeIndex(brief: Brief, r: SimResult) {
  const w = WEIGHTS[brief.objective];
  const x = outcomeRatios(brief, r);
  return w.sales * x.sales + w.aware * x.aware + w.buzz * x.buzz;
}

/** A random but plausible plan, for the comparison field. */
export function randomPlan(brief: Brief, rnd: () => number): Plan {
  // Planners pick channels that fit the audience: sample in proportion to fit².
  const aud = brief.audiences[0].key;
  const n = 3 + Math.floor(rnd() * 3);
  const keys = [...CHANNELS]
    .map((c) => ({ c, r: Math.pow(rnd(), 1 / (c.fit[aud] ** 2)) }))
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

/** Random tactics: mostly sensible roles, any property, daypart and message. */
export function randomSetup(brief: Brief, plan: Plan, rnd: () => number): Setup {
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const t: Tactics = {};
  for (const k of planKeys(plan)) {
    const ch = CHANNEL_BY_KEY[k];
    const role = rnd() < 0.75 ? pick(ch.goodRoles) : pick(ROLES).key;
    t[k] = { role, property: pick(PROPERTIES[k]).id, daypart: pick(DAYPARTS).key, creative: pick(conceptsFor(brief, k)).id };
  }
  return { audience: pick(brief.audiences), tactics: Array.from({ length: WEEKS }, () => ({ ...t })) };
}

/** Field of comparison planners, hit by the same events (riding each one out). Deterministic per brief. */
export function comparisonField(brief: Brief, events: GameEvent[] = [], count = 800) {
  const cal = calibrate(brief);
  const rnd = mulberry32(hashString(`field:${brief.id}`));
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const plan = randomPlan(brief, rnd);
    out.push(outcomeIndex(brief, runWithDefaultChoices(brief, plan, randomSetup(brief, plan, rnd), events, cal)));
  }
  return out.sort((a, b) => a - b);
}

export function percentile(field: number[], v: number) {
  let lo = 0, hi = field.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (field[mid] < v) lo = mid + 1; else hi = mid; }
  return lo / field.length;
}

/** Letter grade from the outcome index (1.0 = par). */
export function grade(index: number) {
  const bands: [number, string][] = [[2.2, 'S'], [1.9, 'A+'], [1.65, 'A'], [1.45, 'A-'], [1.3, 'B+'], [1.15, 'B'], [0.99, 'B-'], [0.9, 'C+'], [0.8, 'C'], [0.65, 'D']];
  for (const [min, g] of bands) if (index >= min) return g;
  return 'F';
}

/**
 * Points: 10,000 for matching par, uncapped. Every extra sale, point of
 * awareness and mention adds to it. Meeting the client's ask adds 10%;
 * keeping them happy (or not) in flight moves it 3% per call.
 */
export function scoreRun(brief: Brief, finalPlan: Plan, result: SimResult, mood: number, field?: number[]) {
  const ratios = outcomeRatios(brief, result);
  const index = outcomeIndex(brief, result);
  const askMet = brief.ask.check(finalPlan);
  const bonus = (askMet ? 0.1 : 0) + mood * 0.03;
  const total = index * (1 + bonus);
  return {
    ratios,
    index,
    askMet,
    bonus,
    points: Math.max(0, Math.round(total * 10_000)),
    grade: grade(total),
    pct: field ? percentile(field, index) : undefined,
  };
}

// ---------------------------------------------------------------- post-campaign analysis

export interface Driver {
  /** Positive = this helped you (or would have); sign relative to what you did. */
  delta: number;
  kind: 'helped' | 'missed';
  label: string;
  detail: string;
}

/**
 * What drove the score: re-run the final plan with one thing changed at a
 * time and measure the difference in points.
 */
export function analyzeRun(brief: Brief, plan: Plan, setup: Setup, mods: Modifiers, mood: number): Driver[] {
  const cal = calibrate(brief);
  const mult = 1 + (brief.ask.check(plan) ? 0.1 : 0) + mood * 0.03;
  const pts = (p: Plan, st: Setup) => Math.round(outcomeIndex(brief, simulate(brief, p, mods, cal, st)) * 10_000 * mult);
  const base = pts(plan, setup);
  const keys = planKeys(plan);
  const name = (k: ChannelKey) => CHANNEL_BY_KEY[k].name;
  const out: Driver[] = [];
  const minGain = Math.max(250, base * 0.03);

  // Audience: would another one have done better?
  for (const a of brief.audiences) {
    if (a.id === setup.audience.id) continue;
    const d = pts(plan, { ...setup, audience: a }) - base;
    if (d > minGain) out.push({ delta: d, kind: 'missed', label: `Target ${a.label.toLowerCase()}`, detail: `Same plan aimed at ${a.label.toLowerCase()} instead of ${setup.audience.label.toLowerCase()}.` });
    else if (d < -minGain * 2) out.push({ delta: -d, kind: 'helped', label: `Picking ${setup.audience.label.toLowerCase()}`, detail: `${a.label} would have scored ${Math.abs(d).toLocaleString('en-US')} fewer points.` });
  }

  // Creative: best alternative idea per channel.
  for (const k of keys) {
    const current = setup.tactics[WEEKS - 1]?.[k]?.creative;
    let best: { id: string; d: number } | null = null;
    for (const c of conceptsFor(brief, k)) {
      if (c.id === current) continue;
      const tactics = setup.tactics.map((t) => ({ ...t, [k]: { ...(t[k] ?? defaultTactic(brief, k)), creative: c.id } }));
      const d = pts(plan, { ...setup, tactics }) - base;
      if (!best || d > best.d) best = { id: c.id, d };
    }
    if (best && best.d > minGain) {
      const from = getConcept(brief, current ?? 'house').name;
      out.push({ delta: best.d, kind: 'missed', label: `"${getConcept(brief, best.id).name}" on ${name(k)}`, detail: `Instead of "${from}". It lands better with this audience or suits ${name(k)} better.` });
    }
  }

  // Underfunded weeks: concentrate the same money into fewer, fully funded weeks.
  for (const k of keys) {
    const row = plan[k]!;
    const min = CHANNEL_BY_KEY[k].minWeekly;
    if (!row.some((s) => s > 0 && s < min)) continue;
    const total = sum(row);
    const n = Math.max(1, Math.min(WEEKS, Math.floor(total / min)));
    const weeks = [...Array(WEEKS).keys()].sort((a, b) => (row[b] > 0 ? 1 : 0) - (row[a] > 0 ? 1 : 0) || brief.demand[b] - brief.demand[a]).slice(0, n);
    const p = clonePlan(plan);
    p[k] = row.map((_, w) => (weeks.includes(w) ? total / n : 0));
    const d = pts(p, setup) - base;
    if (d > minGain) out.push({ delta: d, kind: 'missed', label: `Fund ${name(k)} properly`, detail: `It ran below its ${'$' + Math.round(min / 1000)}K/week minimum. The same money in ${n} full week${n === 1 ? '' : 's'} buys twice the impressions.` });
  }

  // Each channel's contribution: move its money to the others and see what you'd lose.
  if (keys.length > 1) {
    for (const k of keys) {
      const p = clonePlan(plan);
      const others = keys.filter((x) => x !== k);
      const otherTotal = others.reduce((s2, x) => s2 + sum(p[x]!), 0) || 1;
      const freed = sum(p[k]!);
      for (const x of others) p[x] = p[x]!.map((v) => v * (1 + freed / otherTotal));
      delete p[k];
      const d = pts(p, setup) - base;
      if (d < -minGain) out.push({ delta: -d, kind: 'helped', label: `${name(k)} pulled its weight`, detail: `Without it (money spread across the rest) you'd have scored ${Math.abs(d).toLocaleString('en-US')} fewer points.` });
      else if (d > minGain) out.push({ delta: d, kind: 'missed', label: `Drop ${name(k)}`, detail: `Its money did more spread across your other channels.` });
    }
  }

  // Keep the strongest entry for each label.
  const seen = new Set<string>();
  return out.sort((a, b) => b.delta - a.delta).filter((d) => (seen.has(d.label) ? false : (seen.add(d.label), true)));
}

// ---------------------------------------------------------------- decision scorecard

export type Grade = 'best' | 'good' | 'missed' | 'costly';
export interface Verdict {
  area: 'audience' | 'role' | 'property' | 'daypart' | 'creative' | 'flighting' | 'event' | 'review';
  channel?: ChannelKey;
  yours: string;
  better?: string;
  /** Points the better option would have added (0 if yours was best). */
  delta: number;
  grade: Grade;
  why: string;
}

export function gradeFor(delta: number, base: number): Grade {
  const r = delta / Math.max(1, base);
  return r <= 0.015 ? 'best' : r <= 0.06 ? 'good' : r <= 0.15 ? 'missed' : 'costly';
}

/** How the audience options compare on the evidence shown to the player. */
export function audienceEvidence(brief: Brief, a: AudienceOption) {
  const core = brief.audiences[0];
  const popShare = a.universe / core.universe;
  return { popShare, buyerShare: a.buyers, coverage: a.relevance };
}

/** Points for a plan and setup, with the run's events and client bonus applied. */
export function pointsFor(brief: Brief, plan: Plan, setup: Setup, mods: Modifiers, mood: number) {
  const mult = 1 + (brief.ask.check(plan) ? 0.1 : 0) + mood * 0.03;
  return Math.round(outcomeIndex(brief, simulate(brief, plan, mods, calibrate(brief), setup)) * 10_000 * mult);
}

/** Grade the audience pick against the alternatives, using a standard plan so it can be judged before the plan exists. */
export function audienceVerdicts(brief: Brief) {
  const ref = referencePlan(brief);
  const st = referenceSetup(brief, planKeys(ref));
  const scores = brief.audiences.map((a) => ({ a, pts: pointsFor(brief, ref, { ...st, audience: a }, emptyMods(), 0) }));
  const best = Math.max(...scores.map((x) => x.pts));
  return scores.map(({ a, pts }) => ({ id: a.id, pts, delta: best - pts, grade: gradeFor(best - pts, best) }));
}

/** Why one audience beats another, in the terms of the evidence the player saw. */
export function audienceWhy(brief: Brief, better: AudienceOption, yours: AudienceOption) {
  const e = audienceEvidence(brief, better);
  const y = audienceEvidence(brief, yours);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const core = brief.audiences[0];
  if (brief.objective === 'awareness') {
    return `Awareness only counts among ${core.label.toLowerCase()}. ${better.label} covers ${pct(e.coverage)} of them; ${yours.label} covers ${pct(y.coverage)}.`;
  }
  if (better.id === core.id) {
    const premium = yours.cpm > 1 ? `costs ${pct(yours.cpm - 1)} more to target, ` : '';
    return `Growth comes from the many light buyers across the category. ${yours.label} ${premium}lands only about ${pct(targetingAccuracy(brief, yours))} of its targeted impressions, and the heavy buyers it concentrates were mostly buying anyway.`;
  }
  return `Here ${better.label.toLowerCase()} is essentially the category: ${pct(e.buyerShare)} of the buyers in ${pct(e.popShare)} as many people, reachable with ${pct(targetingAccuracy(brief, better))} accuracy. That pays for the targeting premium.`;
}

/** The "right call" explanation for the best audience. */
export function audienceRightCall(brief: Brief, aud: AudienceOption) {
  const e = audienceEvidence(brief, aud);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  if (brief.objective === 'awareness') return `Right call. It covers ${pct(e.coverage)} of the market you're judged on, at a price that buys real reach.`;
  if (aud.id === brief.audiences[0].id) return 'Right call. For a brand like this, growth comes from reaching all category buyers, light buyers included. The narrower segments cost more, miss some of their targets, and their heavy buyers were buying anyway.';
  return `Right call. Here the segment is the category: ${pct(e.buyerShare)} of the buyers in ${pct(e.popShare)} as many people, and targeting is accurate enough (${pct(targetingAccuracy(brief, aud))}) to pay for its premium.`;
}

/**
 * Grade every planning decision by re-running the final plan with that one
 * decision changed and keeping everything else (events included) the same.
 */
export function decisionScorecard(brief: Brief, plan: Plan, setup: Setup, mods: Modifiers, mood: number): Verdict[] {
  const base = pointsFor(brief, plan, setup, mods, mood);
  const out: Verdict[] = [];
  const keys = planKeys(plan);
  const aud = setup.audience;

  // Audience: judged on a standard plan, the same verdict the player got at lock-in.
  {
    const verdicts = audienceVerdicts(brief);
    const mine = verdicts.find((v) => v.id === aud.id) ?? verdicts[0];
    const bestV = verdicts.reduce((x, y) => (y.pts > x.pts ? y : x));
    const bestA = brief.audiences.find((a) => a.id === bestV.id)!;
    out.push({
      area: 'audience', yours: aud.label, delta: mine.delta, grade: mine.grade,
      better: mine.grade === 'best' ? undefined : bestA.label,
      why: mine.grade === 'best' ? audienceRightCall(brief, aud) : audienceWhy(brief, bestA, aud),
    });
  }

  // Per-channel tactics: try each alternative across the whole flight.
  const withTactic = (k: ChannelKey, patch: Partial<Tactic>): Setup => ({
    ...setup,
    tactics: setup.tactics.map((t) => ({ ...t, [k]: { ...(t[k] ?? defaultTactic(brief, k)), ...patch } })),
  });
  for (const k of keys) {
    const ch = CHANNEL_BY_KEY[k];
    const cur = setup.tactics[WEEKS - 1]?.[k] ?? defaultTactic(brief, k);
    const tryAll = <T extends string>(area: Verdict['area'], options: { id: T; name: string }[], current: T, patch: (id: T) => Partial<Tactic>, why: (id: T, isBest: boolean) => string) => {
      let best = { id: current, pts: base };
      for (const o of options) {
        if (o.id === current) continue;
        const pts = pointsFor(brief, plan, withTactic(k, patch(o.id)), mods, mood);
        if (pts > best.pts) best = { id: o.id, pts };
      }
      const delta = best.pts - base;
      const g = gradeFor(delta, base);
      out.push({
        area, channel: k, delta, grade: g,
        yours: options.find((o) => o.id === current)?.name ?? current,
        better: g === 'best' ? undefined : options.find((o) => o.id === best.id)?.name,
        why: why(g === 'best' ? current : best.id, g === 'best'),
      });
    };
    tryAll('role', ROLES.map((r) => ({ id: r.key, name: r.name })), cur.role, (id) => ({ role: id }), (id, isBest) =>
      isBest ? `${ch.name} is doing the job it's built for.` : `${ch.name} is built for ${ch.goodRoles.map((r) => ROLE_BY_KEY[r].name.toLowerCase()).join(' and ')}. ${ROLE_BY_KEY[id].name}: ${ROLE_BY_KEY[id].blurb}`);
    tryAll('property', PROPERTIES[k].map((p) => ({ id: p.id, name: p.name })), cur.property, (id) => ({ property: id }), (id, isBest) => {
      const p = PROPERTIES[k].find((x) => x.id === id)!;
      return isBest ? `${p.name}: ${p.blurb}` : `${p.blurb}${p.fit?.[aud.key] && p.fit[aud.key]! > 1 ? ` It reaches ${aud.label.toLowerCase()} better.` : ''}`;
    });
    if (DAYPART_CHANNELS.includes(k)) {
      tryAll('daypart', DAYPARTS.map((d) => ({ id: d.key, name: d.name })), cur.daypart, (id) => ({ daypart: id }), (id) => {
        const d = DAYPART_BY_KEY[id];
        return d.bestFor.includes(aud.key) ? `${d.name} is when ${aud.label.toLowerCase()} are watching or listening.` : d.blurb;
      });
    }
    tryAll('creative', conceptsFor(brief, k).map((c) => ({ id: c.id, name: `"${c.name}"` })), cur.creative, (id) => ({ creative: id }), (id, isBest) => {
      const c = getConcept(brief, id);
      const res = resonanceOf(c, aud.id);
      const land = res >= 1.2 ? 'lands strongly' : res >= 1.0 ? 'lands well' : 'lands weakly';
      const suits = MESSAGE_BY_KEY[c.message].bestChannels.includes(k) ? `, and a ${MESSAGE_BY_KEY[c.message].name} idea suits ${ch.name}` : '';
      return isBest ? `"${c.name}" ${land} with ${aud.label.toLowerCase()}${suits}.` : `"${c.name}" ${land} with ${aud.label.toLowerCase()}${suits}.`;
    });
  }

  // Flighting: same money per channel, laid out differently.
  {
    const hot = brief.demand.map((d, w) => (d >= 1.3 ? w : -1)).filter((w) => w >= 0);
    const layouts: { name: string; why: string; plan: Plan }[] = [];
    const reshape = (weightsFor: (k: ChannelKey) => number[]) => {
      const p: Plan = {};
      for (const k of keys) {
        const total = sum(plan[k]!);
        const wts = weightsFor(k);
        const tw = sum(wts) || 1;
        p[k] = wts.map((x) => (total * x) / tw);
      }
      return p;
    };
    layouts.push({ name: 'Always-on', why: 'Steady pressure every week keeps awareness from decaying.', plan: reshape(() => Array(WEEKS).fill(1)) });
    layouts.push({
      name: 'Built around demand',
      why: hot.length ? `Weighting spend toward week${hot.length > 1 ? 's' : ''} ${hot.map((w) => w + 1).join(', ')}, when demand peaks, makes each exposure convert better.` : 'Following the demand curve puts money where it converts best.',
      plan: reshape(() => brief.demand.map((d) => d ** 2)),
    });
    layouts.push({
      name: 'Brand early, convert late',
      why: 'Build awareness first so the conversion channels have warm demand to capture at the peak.',
      plan: reshape((k) => {
        const role = setup.tactics[0]?.[k]?.role ?? defaultTactic(brief, k).role;
        return brief.demand.map((d, w) => (role === 'awareness' ? Math.max(0.2, 1.6 - w * 0.2) : role === 'conversion' ? d ** 2 * (0.4 + w * 0.15) : d));
      }),
    });
    let best = { name: 'Your flighting', why: '', pts: base };
    for (const l of layouts) {
      const pts = pointsFor(brief, l.plan, setup, mods, mood);
      if (pts > best.pts) best = { name: l.name, why: l.why, pts };
    }
    const delta = best.pts - base;
    const g = gradeFor(delta, base);
    const weak = keys.filter((k) => plan[k]!.some((s) => s > 0 && s < CHANNEL_BY_KEY[k].minWeekly)).map((k) => CHANNEL_BY_KEY[k].name);
    out.push({
      area: 'flighting', yours: 'Your flowchart', delta, grade: g,
      better: g === 'best' ? undefined : best.name,
      why: g === 'best'
        ? 'Your timing beat always-on, demand-led and brand-then-convert layouts of the same money.'
        : `${best.why}${weak.length ? ` Also: ${weak.join(', ')} ran below the weekly minimum in some weeks.` : ''}`,
    });
  }
  return out;
}
