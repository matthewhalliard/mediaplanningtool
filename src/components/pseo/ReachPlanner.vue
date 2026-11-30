<template>
  <section class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6" aria-labelledby="planner-title">
    <h2 id="planner-title" class="text-xl font-semibold text-gray-900 dark:text-gray-50 mb-2">{{ title }}</h2>
    <p v-if="intro" class="text-sm text-gray-600 dark:text-gray-400 mb-6">{{ intro }}</p>

    <!-- Audience and effective frequency -->
    <div class="grid gap-6 md:grid-cols-2 mb-6">
      <div class="space-y-2">
        <label for="rp-universe" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Target audience size</label>
        <input
          id="rp-universe"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          :value="fieldText('universe', universe)"
          @focus="startEdit('universe', universe, $event)"
          @input="universe = readNumber($event, 1); touch()"
          @blur="endEdit()"
          class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-gray-100 tabular-nums focus:border-primary-500 focus:ring-primary-500"
        />
        <p class="text-xs text-gray-500 dark:text-gray-400">Unique people in the audience you're planning against.</p>
      </div>
      <div class="space-y-2">
        <label for="rp-threshold" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Effective frequency</label>
        <select
          id="rp-threshold"
          v-model.number="threshold"
          @change="touch()"
          class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-900 dark:text-gray-100 focus:border-primary-500 focus:ring-primary-500"
        >
          <option v-for="n in 10" :key="n" :value="n">{{ n }}+ exposures</option>
        </select>
        <p class="text-xs text-gray-500 dark:text-gray-400">Exposures someone needs before the ad counts. 3+ is the common awareness threshold.</p>
      </div>
    </div>

    <!-- Channels -->
    <div class="overflow-x-auto -mx-2 px-2">
      <table class="w-full text-left text-sm min-w-[620px]">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
            <th scope="col" class="py-2 pr-3 font-medium">Channel</th>
            <th scope="col" class="py-2 pr-3 font-medium">Budget</th>
            <th scope="col" class="py-2 pr-3 font-medium">CPM</th>
            <th scope="col" class="py-2 pr-3 font-medium">
              <span title="The share of your audience this channel can reach at all, e.g. CTV only reaches streaming households.">Can reach (%)</span>
            </th>
            <th scope="col" class="py-2 pr-3 font-medium text-right">Reach</th>
            <th scope="col" class="py-2 pr-1 font-medium text-right">Frequency</th>
            <th scope="col" class="py-2"><span class="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(ch, i) in channels" :key="ch.key" class="border-b border-gray-100 dark:border-gray-700">
            <td class="py-2 pr-3">
              <input
                type="text"
                v-model="ch.name"
                @input="touch()"
                :aria-label="`Channel ${i + 1} name`"
                class="w-full min-w-[110px] rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-2 text-gray-900 dark:text-gray-100 focus:border-primary-500 focus:ring-primary-500"
              />
            </td>
            <td class="py-2 pr-3">
              <div class="relative">
                <span class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  :aria-label="`${ch.name || 'Channel'} budget`"
                  :value="fieldText(`b${ch.key}`, ch.budget)"
                  @focus="startEdit(`b${ch.key}`, ch.budget, $event)"
                  @input="ch.budget = readNumber($event, 0); touch()"
                  @blur="endEdit()"
                  class="w-full min-w-[100px] rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 pl-5 pr-2 py-2 text-gray-900 dark:text-gray-100 tabular-nums focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </td>
            <td class="py-2 pr-3">
              <div class="relative">
                <span class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  :aria-label="`${ch.name || 'Channel'} CPM`"
                  :value="fieldText(`c${ch.key}`, ch.cpm, 2)"
                  @focus="startEdit(`c${ch.key}`, ch.cpm, $event)"
                  @input="ch.cpm = readNumber($event, 0); touch()"
                  @blur="endEdit()"
                  class="w-full min-w-[70px] rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 pl-5 pr-2 py-2 text-gray-900 dark:text-gray-100 tabular-nums focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </td>
            <td class="py-2 pr-3">
              <input
                type="text"
                inputmode="decimal"
                autocomplete="off"
                :aria-label="`${ch.name || 'Channel'} share of audience it can reach`"
                :value="fieldText(`r${ch.key}`, ch.ceiling)"
                @focus="startEdit(`r${ch.key}`, ch.ceiling, $event)"
                @input="ch.ceiling = Math.min(100, readNumber($event, 0)); touch()"
                @blur="endEdit()"
                class="w-full min-w-[60px] rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-2 text-gray-900 dark:text-gray-100 tabular-nums focus:border-primary-500 focus:ring-primary-500"
              />
            </td>
            <td class="py-2 pr-3 text-right tabular-nums text-gray-900 dark:text-gray-100">{{ pct(plan.channels[i].reach) }}</td>
            <td class="py-2 pr-1 text-right tabular-nums text-gray-900 dark:text-gray-100">{{ plan.channels[i].frequency ? plan.channels[i].frequency.toFixed(1) : '–' }}</td>
            <td class="py-2 pl-2 text-right">
              <button
                v-if="channels.length > 1"
                type="button"
                @click="removeChannel(i)"
                :aria-label="`Remove ${ch.name || 'channel'}`"
                class="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-1"
              >✕</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="channels.length < MAX_CHANNELS"
      type="button"
      @click="addChannel"
      class="mt-3 text-sm font-medium text-primary-700 dark:text-primary-300 hover:underline"
    >+ Add a channel</button>

    <!-- Results -->
    <div class="mt-8 grid gap-4 grid-cols-2 md:grid-cols-4" aria-live="polite">
      <div class="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <p class="text-xs font-medium text-gray-600 dark:text-gray-400">Combined reach (1+)</p>
        <p class="text-2xl font-semibold text-primary-600 dark:text-primary-400 tabular-nums">{{ pct(plan.reach) }}</p>
        <p class="text-xs text-gray-500 dark:text-gray-400 tabular-nums">{{ people(plan.reach) }} people</p>
      </div>
      <div class="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <p class="text-xs font-medium text-gray-600 dark:text-gray-400">Effective reach ({{ threshold }}+)</p>
        <p class="text-2xl font-semibold text-primary-600 dark:text-primary-400 tabular-nums">{{ pct(plan.atLeast[threshold]) }}</p>
        <p class="text-xs text-gray-500 dark:text-gray-400 tabular-nums">{{ people(plan.atLeast[threshold]) }} people</p>
      </div>
      <div class="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <p class="text-xs font-medium text-gray-600 dark:text-gray-400">Average frequency</p>
        <p class="text-2xl font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{{ plan.frequency ? plan.frequency.toFixed(1) : '–' }}</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">per person reached</p>
      </div>
      <div class="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <p class="text-xs font-medium text-gray-600 dark:text-gray-400">{{ pointsLabel || 'GRPs' }}</p>
        <p class="text-2xl font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{{ Math.round(plan.grps).toLocaleString('en-US') }}</p>
        <p class="text-xs text-gray-500 dark:text-gray-400 tabular-nums">{{ short(plan.impressions) }} impressions · ${{ short(plan.budget) }}</p>
      </div>
    </div>

    <p v-if="plan.channels.length > 1" class="mt-3 text-sm text-gray-600 dark:text-gray-400">
      Added up channel by channel, reach would be {{ pct(plan.summedReach) }}. Some people see more than one channel, so the
      real combined reach is {{ pct(plan.reach) }}, {{ ((plan.summedReach - plan.reach) * 100).toFixed(1) }} points lower.
    </p>

    <!-- Frequency distribution -->
    <figure ref="chartEl" class="mt-8 m-0">
      <figcaption class="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">How many times people see the ad</figcaption>
      <svg :viewBox="`0 0 ${CW} ${CH}`" :height="CH" class="w-full" role="img" :aria-label="distributionLabel">
        <g v-for="(bar, i) in bars" :key="bar.label">
          <rect
            :x="barX(i)"
            :y="barY(bar.share)"
            :width="barW"
            :height="Math.max(0, CH - 28 - barY(bar.share))"
            rx="3"
            :class="bar.effective ? 'fill-primary-600 dark:fill-primary-400' : 'fill-gray-300 dark:fill-gray-600'"
          />
          <text :x="barX(i) + barW / 2" :y="barY(bar.share) - 4" text-anchor="middle" font-size="11" class="fill-gray-700 dark:fill-gray-300 tabular-nums">{{ bar.share >= 0.0005 ? pctShort(bar.share) : '' }}</text>
          <text :x="barX(i) + barW / 2" :y="CH - 10" text-anchor="middle" font-size="11" class="fill-gray-500 dark:fill-gray-400">{{ bar.label }}</text>
        </g>
      </svg>
      <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
        Share of the whole audience by number of exposures. Bars at {{ threshold }}+ are effective reach;
        {{ pct(plan.distribution[0] ?? 0) }} of the audience sees nothing.
      </p>
    </figure>

    <!-- Reach at each level -->
    <div class="mt-6 overflow-x-auto">
      <table class="w-full min-w-[480px] text-sm text-center tabular-nums">
        <caption class="text-left text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reach at each frequency level</caption>
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400">
            <th v-for="n in 10" :key="n" scope="col" class="py-1 px-1 font-medium">{{ n }}+</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td v-for="n in 10" :key="n" class="py-1 px-1" :class="n === threshold ? 'font-semibold text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-gray-100'">{{ pctShort(plan.atLeast[n]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        @click="copyLink"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
      >{{ linkCopied ? 'Link copied!' : 'Copy a link to this plan' }}</button>
      <button
        type="button"
        @click="reset"
        class="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:underline"
      >Reset</button>
    </div>
    <p class="mt-4 text-xs text-gray-500 dark:text-gray-400">
      Assumes each channel's impressions land at random within the people it can reach, and that channels overlap at random
      (the Sainsbury method). Measured reach curves from your platforms will be more precise.
    </p>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';

/**
 * Multi-channel reach planner.
 *
 * Model, per channel i with budget B, CPM C and reach ceiling c (share of the
 * audience U the channel can reach at all):
 *   impressions  I = B / C × 1000
 *   λ = I / (c·U)  average exposures among the people the channel can reach
 *   exposures ~ Poisson(λ) for those people, 0 for everyone else
 *   so reach_i = c · (1 − e^(−λ))
 * Channels are independent, so the combined exposure distribution is the
 * convolution of the per-channel distributions. Combined 1+ reach then equals
 * 1 − Π(1 − reach_i), the Sainsbury formula. "n+" reach is the tail of the
 * combined distribution.
 */

interface ChannelInput { name: string; budget: number; cpm: number; ceiling: number }

const props = defineProps<{
  title: string;
  intro?: string;
  universe: number;
  channels: ChannelInput[];
  /** What to call total rating points: "GRPs" (default) or "TRPs" against a target audience. */
  pointsLabel?: string;
}>();

const MAX_CHANNELS = 6;
const K = 30; // exposure buckets 0..K, where K means "K or more"

let nextKey = 0;
const universe = ref(props.universe);
const threshold = ref(3);
const channels = reactive(props.channels.map((c) => ({ ...c, key: nextKey++ })));
const linkCopied = ref(false);

// Inputs show thousands separators except while being edited.
const editing = ref<{ id: string; text: string } | null>(null);
function fieldText(id: string, n: number, decimals = 0): string {
  if (editing.value?.id === id) return editing.value.text;
  return Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: decimals }) : '';
}
function startEdit(id: string, n: number, e: FocusEvent) {
  editing.value = { id, text: String(n) };
  const el = e.target as HTMLInputElement;
  requestAnimationFrame(() => el.select());
}
function endEdit() { editing.value = null; }
function readNumber(e: Event, min: number): number {
  const text = (e.target as HTMLInputElement).value;
  if (editing.value) editing.value.text = text;
  const n = Number(text.replace(/[,$%\s]/g, ''));
  return Number.isFinite(n) ? Math.max(min, n) : min;
}

function poisson(lambda: number): number[] {
  const p = new Array(K + 1).fill(0);
  if (!(lambda > 0)) { p[0] = 1; return p; }
  let term = Math.exp(-lambda);
  let sum = 0;
  for (let k = 0; k < K; k++) {
    p[k] = term;
    sum += term;
    term = (term * lambda) / (k + 1);
  }
  p[K] = Math.max(0, 1 - sum); // everything at K or more
  return p;
}

function convolve(a: number[], b: number[]): number[] {
  const out = new Array(K + 1).fill(0);
  for (let i = 0; i <= K; i++) {
    if (!a[i]) continue;
    for (let j = 0; j <= K; j++) {
      if (!b[j]) continue;
      out[Math.min(K, i + j)] += a[i] * b[j];
    }
  }
  return out;
}

const plan = computed(() => {
  const U = Math.max(1, universe.value || 1);
  let distribution = new Array(K + 1).fill(0);
  distribution[0] = 1;
  let impressions = 0;
  let budget = 0;
  let summedReach = 0;
  const perChannel = channels.map((ch) => {
    const imps = ch.cpm > 0 ? (ch.budget / ch.cpm) * 1000 : 0;
    const c = Math.min(1, Math.max(0, ch.ceiling / 100));
    const lambda = c > 0 ? imps / (c * U) : 0;
    const pois = poisson(lambda);
    const dist = pois.map((p, k) => c * p + (k === 0 ? 1 - c : 0));
    distribution = convolve(distribution, dist);
    const reach = c * (1 - Math.exp(-lambda));
    impressions += imps;
    budget += ch.budget;
    summedReach += reach;
    return { reach, frequency: reach > 0 ? imps / (reach * U) : 0 };
  });
  const atLeast: number[] = new Array(K + 1).fill(0);
  let tail = 0;
  for (let k = K; k >= 0; k--) { tail += distribution[k]; atLeast[k] = Math.min(1, tail); }
  const reach = atLeast[1];
  return {
    channels: perChannel,
    distribution,
    atLeast,
    reach,
    summedReach: Math.min(summedReach, 9.99),
    impressions,
    budget,
    grps: (impressions / U) * 100,
    frequency: reach > 0 ? impressions / (reach * U) : 0,
  };
});

// Distribution bars: 1..9 and 10+ (0 is described in the caption instead).
const bars = computed(() => {
  const d = plan.value.distribution;
  const out = [];
  for (let k = 1; k <= 9; k++) out.push({ label: String(k), share: d[k], effective: k >= threshold.value });
  out.push({ label: '10+', share: plan.value.atLeast[10], effective: 10 >= threshold.value });
  return out;
});
// Drawn at its on-screen width so the labels stay readable on phones.
const chartEl = ref<HTMLElement | null>(null);
const CW = ref(600);
const CH = 180;
let ro: ResizeObserver | null = null;
onMounted(() => {
  if (!chartEl.value || typeof ResizeObserver === 'undefined') return;
  ro = new ResizeObserver(([e]) => { if (e) CW.value = Math.max(280, Math.round(e.contentRect.width)); });
  ro.observe(chartEl.value);
});
onBeforeUnmount(() => ro?.disconnect());
const barW = computed(() => (CW.value - 20) / 10 - 6);
const barMax = computed(() => Math.max(0.01, ...bars.value.map((b) => b.share)));
function barX(i: number) { return 10 + i * ((CW.value - 20) / 10) + 3; }
function barY(share: number) { return 18 + (1 - share / barMax.value) * (CH - 28 - 18); }
const distributionLabel = computed(
  () => 'Share of audience by exposures: ' + bars.value.map((b) => `${b.label}: ${pctShort(b.share)}`).join(', ')
);

function pct(x: number): string {
  return `${(100 * (x || 0)).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}
function pctShort(x: number): string {
  const v = 100 * (x || 0);
  return `${v < 10 ? v.toFixed(1) : Math.round(v)}%`;
}
function people(share: number): string {
  return Math.round((share || 0) * Math.max(1, universe.value || 1)).toLocaleString('en-US');
}
function short(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return String(Math.round(n));
}

function addChannel() {
  channels.push({ name: `Channel ${channels.length + 1}`, budget: 10000, cpm: 10, ceiling: 100, key: nextKey++ });
  touch();
}
function removeChannel(i: number) { channels.splice(i, 1); touch(); }
function reset() {
  universe.value = props.universe;
  threshold.value = 3;
  channels.splice(0, channels.length, ...props.channels.map((c) => ({ ...c, key: nextKey++ })));
  history.replaceState(null, '', window.location.pathname);
}

// Share a plan through the URL: ?u=…&f=…&ch=name~budget~cpm~ceiling|…
function planUrl(): string {
  const q = new URLSearchParams();
  q.set('u', String(universe.value));
  q.set('f', String(threshold.value));
  q.set('ch', channels.map((c) => [c.name.replace(/[~|]/g, ' '), c.budget, c.cpm, c.ceiling].join('~')).join('|'));
  return `${window.location.origin}${window.location.pathname}?${q.toString()}#planner-title`;
}
async function copyLink() {
  const url = planUrl();
  try {
    await navigator.clipboard.writeText(url);
    history.replaceState(null, '', url);
    linkCopied.value = true;
    setTimeout(() => { linkCopied.value = false; }, 2000);
  } catch {
    history.replaceState(null, '', url);
  }
}
onMounted(() => {
  // Read the URL only in the browser, so server and client render the same defaults.
  const q = new URLSearchParams(window.location.search);
  const u = Number(q.get('u'));
  if (u > 0) universe.value = u;
  const f = Number(q.get('f'));
  if (f >= 1 && f <= 10) threshold.value = Math.round(f);
  const ch = q.get('ch');
  if (ch) {
    const parsed = ch.split('|').slice(0, MAX_CHANNELS).map((row) => {
      const [name, b, c, r] = row.split('~');
      return { name: name || 'Channel', budget: Math.max(0, Number(b) || 0), cpm: Math.max(0, Number(c) || 0), ceiling: Math.min(100, Math.max(0, Number(r) || 100)), key: nextKey++ };
    });
    if (parsed.length) channels.splice(0, channels.length, ...parsed);
  }
});

// Same in-market signal as CalculatorTool: the first real use fires once.
let used = false;
function touch() {
  if (used || typeof window === 'undefined') return;
  used = true;
  const w = window as any;
  const params = { calculator: 'reach-planner', site: 'mediaplanningtool' };
  try { w.fbq?.('trackCustom', 'UseCalculator', params); } catch {}
  try { w.posthog?.capture?.('calculator_used', params); } catch {}
}
</script>
