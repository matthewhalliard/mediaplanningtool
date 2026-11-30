<template>
  <div ref="root" class="mpg text-gray-900 dark:text-gray-100 scroll-mt-24">
    <!-- ============================================================ BRIEF -->
    <section v-if="stage === 'brief'" class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
      <div class="px-5 sm:px-8 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
          {{ mode === 'daily' ? `Daily brief #${dayNumber}` : 'Practice brief' }}
        </span>
        <span v-if="mode === 'daily' && todaysResult" class="text-xs text-gray-500 dark:text-gray-400">
          You scored {{ todaysResult.score }} ({{ todaysResult.grade }}) today
        </span>
      </div>
      <div class="px-5 sm:px-8 py-6 sm:py-8">
        <div class="flex items-start gap-4 mb-6">
          <div class="text-5xl leading-none" aria-hidden="true">{{ brief.emoji }}</div>
          <div>
            <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight">{{ brief.client }}</h2>
            <p class="text-gray-600 dark:text-gray-300 mt-1">{{ capitalize(brief.product) }}.</p>
          </div>
        </div>

        <dl class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-4">
            <dt class="text-xs text-gray-500 dark:text-gray-400">Objective</dt>
            <dd class="font-semibold mt-1">{{ brief.objective === 'awareness' ? 'Build awareness' : 'Drive sales' }}</dd>
          </div>
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-4">
            <dt class="text-xs text-gray-500 dark:text-gray-400">Budget</dt>
            <dd class="font-semibold mt-1 tabular-nums">{{ usd(brief.budget) }}</dd>
          </div>
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-4">
            <dt class="text-xs text-gray-500 dark:text-gray-400">Audience</dt>
            <dd class="font-semibold mt-1">{{ brief.audienceLabel }} <span class="font-normal text-gray-500 dark:text-gray-400 tabular-nums">({{ compact(brief.universe) }})</span></dd>
          </div>
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-4">
            <dt class="text-xs text-gray-500 dark:text-gray-400">Flight</dt>
            <dd class="font-semibold mt-1">8 weeks</dd>
          </div>
        </dl>

        <div class="space-y-3 mb-8">
          <p class="flex gap-3"><span aria-hidden="true">🎯</span><span><strong>KPI:</strong> {{ kpiLabel }}.</span></p>
          <p class="flex gap-3"><span aria-hidden="true">📅</span><span><strong>Timing:</strong> {{ brief.moment }}</span></p>
          <p class="flex gap-3"><span aria-hidden="true">🗣️</span><span><strong>{{ brief.stakeholder }}:</strong> {{ brief.ask.quote }}</span></p>
        </div>

        <div class="flex flex-wrap gap-3">
          <button type="button" class="btn-primary" @click="startBuild()">Build the plan</button>
          <button v-if="mode === 'daily'" type="button" class="btn-secondary" @click="newPractice()">Try a practice brief</button>
          <button v-else type="button" class="btn-secondary" @click="newPractice()">Different brief</button>
          <button v-if="mode === 'practice'" type="button" class="btn-ghost" @click="backToDaily()">Back to today's brief</button>
        </div>
      </div>
    </section>

    <!-- ============================================================ BUILD -->
    <section v-else-if="stage === 'build'" class="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
      <div class="space-y-6 min-w-0">
        <!-- Brief recap -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span class="font-semibold">{{ brief.emoji }} {{ brief.client }}</span>
          <span class="text-gray-600 dark:text-gray-300">{{ brief.objective === 'awareness' ? 'Awareness' : 'Sales' }} · {{ brief.audienceLabel }} · {{ usd(brief.budget) }}</span>
          <span class="text-gray-500 dark:text-gray-400">{{ brief.moment }}</span>
        </div>

        <!-- Step 1: channels -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-6">
          <h3 class="font-semibold text-lg">1. Pick your channels</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Up to six. "Reaches" is the share of {{ brief.audienceLabel.toLowerCase() }} the channel can get to at all.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            <button
              v-for="ch in CHANNELS"
              :key="ch.key"
              type="button"
              :aria-pressed="selected.includes(ch.key)"
              :disabled="!selected.includes(ch.key) && selected.length >= 6"
              class="text-left rounded-xl border p-3 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              :class="selected.includes(ch.key)
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 ring-1 ring-primary-500'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'"
              @click="toggleChannel(ch.key)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-medium"><span aria-hidden="true">{{ ch.emoji }}</span> {{ ch.name }}</span>
                <span class="text-xs tabular-nums text-gray-500 dark:text-gray-400">${{ ch.cpm }} CPM</span>
              </div>
              <p class="text-xs text-gray-600 dark:text-gray-400 mt-1">{{ ch.blurb }}</p>
              <div class="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span class="flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <span class="block h-full bg-primary-500" :style="{ width: `${ch.fit[brief.audience] * 100}%` }"></span>
                </span>
                <span class="tabular-nums whitespace-nowrap">Reaches {{ Math.round(ch.fit[brief.audience] * 100) }}%</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Step 2: budget + flighting -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-6">
          <h3 class="font-semibold text-lg">2. Split the budget and flight it</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Drag to weight each channel, then switch weeks on or off. Each channel's money is spread evenly across its live weeks.</p>

          <p v-if="!selected.length" class="text-sm text-gray-500 dark:text-gray-400 italic py-6 text-center">Pick at least one channel above.</p>

          <div v-else>
            <!-- Week header with demand -->
            <div class="grid grid-cols-8 gap-1 mb-1 sm:ml-0">
              <div v-for="(d, w) in brief.demand" :key="w" class="text-center">
                <div class="text-[11px] font-medium text-gray-500 dark:text-gray-400">W{{ w + 1 }}</div>
                <div class="h-6 flex items-end justify-center" :title="`Demand ×${d.toFixed(1)}`">
                  <span class="block w-3 rounded-t-sm" :class="d >= 1.3 ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-600'" :style="{ height: `${Math.min(100, d * 40)}%` }"></span>
                </div>
              </div>
            </div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400 mb-4"><span class="inline-block w-2 h-2 rounded-sm bg-amber-500 align-middle mr-1"></span>Bars show demand by week. Orange weeks are the moments that matter.</p>

            <div class="space-y-4">
              <div v-for="k in selected" :key="k" class="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-2 mb-2">
                  <span class="font-medium min-w-[140px]"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
                  <input
                    type="range" min="0" max="100" step="1"
                    v-model.number="weights[k]"
                    :aria-label="`${CHANNEL_BY_KEY[k].name} budget weight`"
                    class="flex-1 min-w-[120px] accent-[var(--color-primary-600)]"
                  />
                  <span class="tabular-nums text-sm w-[118px] text-right">
                    <strong>{{ usd(channelDollars(k)) }}</strong>
                    <span class="text-gray-500 dark:text-gray-400"> · {{ Math.round(channelShare(k) * 100) }}%</span>
                  </span>
                  <button type="button" class="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-1" :aria-label="`Remove ${CHANNEL_BY_KEY[k].name}`" @click="toggleChannel(k)">✕</button>
                </div>
                <div class="grid grid-cols-8 gap-1">
                  <button
                    v-for="(on, w) in flights[k]"
                    :key="w"
                    type="button"
                    :aria-pressed="on"
                    :aria-label="`${CHANNEL_BY_KEY[k].name} week ${w + 1}`"
                    class="h-9 rounded-md text-[10px] tabular-nums font-medium transition-colors"
                    :class="on
                      ? (weekBelowMin(k, w) ? 'bg-amber-400 text-amber-950' : 'bg-primary-600 text-white')
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'"
                    @click="toggleWeek(k, w)"
                  >{{ on ? kShort(plan[k]?.[w] ?? 0) : '' }}</button>
                </div>
                <div class="flex flex-wrap gap-1.5 mt-2">
                  <button
                    v-for="p in PATTERNS" :key="p.key" type="button"
                    class="text-xs rounded-full border px-2.5 py-1 transition-colors"
                    :class="patternOf(k) === p.key ? 'border-primary-500 text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950/40' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-400'"
                    @click="setPattern(k, p.weeks)"
                  >{{ p.label }}</button>
                </div>
                <p v-if="belowMinCount(k)" class="text-xs text-amber-700 dark:text-amber-400 mt-2">
                  ⚠️ {{ CHANNEL_BY_KEY[k].name }} needs about {{ usd(CHANNEL_BY_KEY[k].minWeekly) }}/week to buy good inventory. Below that you get half the impressions.
                </p>
                <p v-if="k === 'search' && searchOverCap" class="text-xs text-amber-700 dark:text-amber-400 mt-2">
                  ⚠️ Only about {{ usd(searchCapDollars) }}/week of searches exist before your brand work kicks in. Anything past that bids up your own clicks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Projection sidebar -->
      <aside class="lg:sticky lg:top-24 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 space-y-4">
        <h3 class="font-semibold">Plan projection</h3>
        <dl class="grid grid-cols-2 gap-3 text-sm">
          <div><dt class="text-gray-500 dark:text-gray-400 text-xs">Impressions</dt><dd class="font-semibold tabular-nums">{{ compact(projection?.impressions ?? 0) }}</dd></div>
          <div><dt class="text-gray-500 dark:text-gray-400 text-xs">Blended CPM</dt><dd class="font-semibold tabular-nums">${{ blendedCpm(plan).toFixed(2) }}</dd></div>
          <div><dt class="text-gray-500 dark:text-gray-400 text-xs">Reach</dt><dd class="font-semibold tabular-nums">{{ (projection?.reachPct ?? 0).toFixed(0) }}%</dd></div>
          <div><dt class="text-gray-500 dark:text-gray-400 text-xs">Avg frequency</dt><dd class="font-semibold tabular-nums">{{ (projection?.frequency ?? 0).toFixed(1) }}</dd></div>
          <div class="col-span-2"><dt class="text-gray-500 dark:text-gray-400 text-xs">Reached 3+ times</dt><dd class="font-semibold tabular-nums">{{ (projection?.effReachPct ?? 0).toFixed(0) }}% of audience</dd></div>
        </dl>
        <div class="rounded-xl p-3 text-sm" :class="askMet ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300' : 'bg-gray-50 dark:bg-gray-900/50 text-gray-700 dark:text-gray-300'">
          <span aria-hidden="true">{{ askMet ? '✅' : '⬜' }}</span> {{ brief.stakeholder }}: {{ brief.ask.rule }}
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400">Projections show delivery only. How it actually performs, and what goes wrong, you find out when it runs.</p>
        <button type="button" class="btn-primary w-full" :disabled="!canLaunch" @click="launch()">🚀 Launch campaign</button>
        <button type="button" class="btn-ghost w-full" @click="stage = 'brief'">Back to the brief</button>
      </aside>
    </section>

    <!-- ============================================================ RUN -->
    <section v-else-if="stage === 'run'" class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-6 relative">
      <div class="flex items-start justify-between gap-3 mb-4">
        <div class="min-w-0">
          <p class="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 truncate">Campaign live · {{ brief.client }}</p>
          <h3 class="text-2xl font-semibold tabular-nums">Week {{ Math.min(run.week + (run.week < WEEKS ? 1 : 0), WEEKS) }} of {{ WEEKS }}</h3>
        </div>
        <button type="button" class="btn-ghost shrink-0" :disabled="!!pendingEvent" @click="skipToEnd()">Skip ⏭</button>
      </div>

      <div class="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mb-6">
        <div class="h-full bg-primary-600 transition-all duration-500" :style="{ width: `${(run.week / WEEKS) * 100}%` }"></div>
      </div>

      <p class="text-xs text-gray-500 dark:text-gray-400 mb-2">Platform dashboard (last-click attribution)</p>
      <div class="grid grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 mb-6">
        <div class="tile"><span class="tile-label">Spend</span><span class="tile-value">{{ usd(liveTotals.spend) }}</span></div>
        <div class="tile"><span class="tile-label">Impressions</span><span class="tile-value">{{ compact(liveTotals.impressions) }}</span></div>
        <div class="tile"><span class="tile-label">Reach</span><span class="tile-value">{{ liveTotals.reachPct.toFixed(0) }}%</span></div>
        <div class="tile"><span class="tile-label">Frequency</span><span class="tile-value">{{ liveTotals.frequency.toFixed(1) }}</span></div>
        <div class="tile col-span-2 md:col-span-1"><span class="tile-label">{{ capitalize(brief.unit) }}</span><span class="tile-value">{{ int(liveTotals.dashConv) }}</span></div>
      </div>

      <!-- Weekly chart -->
      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 items-end h-28 sm:h-40 mb-2" aria-hidden="true">
        <div v-for="w in WEEKS" :key="w" class="h-full flex flex-col justify-end items-center gap-1">
          <div
            class="w-full rounded-t-md transition-all duration-500"
            :class="w - 1 < run.week ? 'bg-primary-500' : 'bg-gray-100 dark:bg-gray-700'"
            :style="{ height: `${w - 1 < run.week ? Math.max(3, ((runResult?.weeks[w - 1]?.dashConv ?? 0) / chartMax) * 100) : 3}%` }"
          ></div>
        </div>
      </div>
      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 text-center text-[11px] text-gray-500 dark:text-gray-400 mb-2">
        <span v-for="w in WEEKS" :key="w">W{{ w }}</span>
      </div>
      <p class="text-xs text-gray-500 dark:text-gray-400">{{ capitalize(brief.unit) }} the dashboard credits each week.</p>

      <ul v-if="run.log.length" class="mt-6 space-y-2 text-sm">
        <li v-for="(l, i) in run.log" :key="i" class="flex gap-2 text-gray-700 dark:text-gray-300">
          <span class="text-gray-400 tabular-nums">W{{ l.week + 1 }}</span><span>{{ l.text }}</span>
        </li>
      </ul>

      <!-- Event modal -->
      <div v-if="pendingEvent" class="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 backdrop-blur-[2px] flex items-center justify-center p-4" role="dialog" aria-modal="true" :aria-labelledby="'ev-title'">
        <div class="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl p-4 sm:p-6">
          <p class="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">Week {{ pendingEvent.week + 1 }} · Something happened</p>
          <h4 id="ev-title" class="text-xl font-semibold mb-2"><span aria-hidden="true">{{ pendingEvent.emoji }}</span> {{ pendingEvent.title }}</h4>
          <p class="text-gray-600 dark:text-gray-300 mb-4 sm:mb-5">{{ pendingEvent.body }}</p>
          <div class="space-y-2">
            <button
              v-for="(c, i) in pendingEvent.choices" :key="i" type="button"
              class="w-full text-left rounded-xl border border-gray-200 dark:border-gray-600 p-2.5 sm:p-3 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors"
              @click="choose(c)"
            >
              <span class="font-medium block">{{ c.label }}</span>
              <span class="text-sm text-gray-600 dark:text-gray-400">{{ c.detail }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================ CRUNCH -->
    <section v-else-if="stage === 'crunch'" class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-10 text-center">
      <p class="text-3xl mb-3" aria-hidden="true">🧮</p>
      <p class="font-semibold">Running the wrap report…</p>
      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Comparing your plan against 1,200 others.</p>
    </section>

    <!-- ============================================================ REPORT -->
    <section v-else-if="stage === 'report' && report" class="space-y-6">
      <!-- Score -->
      <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 sm:p-8">
        <p class="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-3">Wrap report · {{ brief.emoji }} {{ brief.client }}</p>
        <div class="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div>
            <div class="text-6xl sm:text-7xl font-semibold tracking-tight tabular-nums leading-none">{{ report.score.score }}<span class="text-2xl text-gray-400">/100</span></div>
            <div class="mt-2 text-lg">Grade <strong>{{ report.score.grade }}</strong> · {{ verdict }}</div>
          </div>
          <dl class="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm flex-1 min-w-[260px]">
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">{{ brief.objective === 'awareness' ? 'Avg awareness lift' : `Incremental ${brief.unit}` }}</dt>
              <dd class="text-xl font-semibold tabular-nums">{{ brief.objective === 'awareness' ? `+${report.result.avgLiftPts.toFixed(1)} pts` : int(report.result.trueConv) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Beat comparison plans</dt>
              <dd class="text-xl font-semibold tabular-nums">{{ Math.round(report.score.pct * 100) }}%</dd>
            </div>
            <div>
              <dt class="text-xs text-gray-500 dark:text-gray-400">Vs. best plan found</dt>
              <dd class="text-xl font-semibold tabular-nums">{{ Math.round(report.score.vsBest * 100) }}%</dd>
            </div>
          </dl>
        </div>
        <div class="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3"><strong>KPI points:</strong> {{ report.score.kpiPts }}/80</div>
          <div class="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-3">
            <strong>Client points:</strong> {{ report.score.clientPts }}/20 · {{ report.score.askMet ? `${brief.stakeholder} got what they asked for.` : `${brief.stakeholder} wanted: ${brief.ask.rule.toLowerCase()}.` }}
          </div>
        </div>
      </div>

      <!-- Share -->
      <div class="rounded-2xl border border-primary-200 dark:border-primary-900 bg-primary-50/60 dark:bg-primary-950/30 p-5 sm:p-6">
        <h3 class="font-semibold mb-3">Share your plan</h3>
        <pre class="font-mono text-sm whitespace-pre-wrap bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-4 overflow-x-auto">{{ shareText }}</pre>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-primary" @click="copyShare()">{{ copied ? 'Copied ✓' : 'Copy result' }}</button>
          <a class="btn-secondary" :href="linkedinUrl" target="_blank" rel="noopener" @click="track('game_shared', { network: 'linkedin' })">Post on LinkedIn</a>
          <a class="btn-secondary" :href="xUrl" target="_blank" rel="noopener" @click="track('game_shared', { network: 'x' })">Post on X</a>
        </div>
      </div>

      <!-- Attribution reveal -->
      <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 sm:p-6">
        <h3 class="font-semibold text-lg">The twist: your dashboard was lying</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-5">
          The in-flight dashboard counted {{ int(report.result.dashConv) }} {{ brief.unit }} with last-click attribution.
          An incrementality read (what would not have happened without the ads) says {{ int(report.result.trueConv) }}.
          Search and retail get credit for sales other channels created. TV, audio and out-of-home do the work and get almost none.
        </p>
        <div class="space-y-4">
          <div v-for="row in attributionRows" :key="row.key">
            <div class="flex items-center justify-between text-sm mb-1">
              <span class="font-medium"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
              <span class="text-xs text-gray-500 dark:text-gray-400 tabular-nums">{{ usd(row.spend) }} spent</span>
            </div>
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <span class="w-24 text-[11px] text-gray-500 dark:text-gray-400 shrink-0">Dashboard</span>
                <span class="h-3 rounded-sm bg-gray-300 dark:bg-gray-600" :style="{ width: `${(row.dash / attributionMax) * 100}%` }"></span>
                <span class="text-xs tabular-nums">{{ int(row.dash) }}</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-24 text-[11px] text-gray-500 dark:text-gray-400 shrink-0">Incremental</span>
                <span class="h-3 rounded-sm bg-primary-600" :style="{ width: `${(row.inc / attributionMax) * 100}%` }"></span>
                <span class="text-xs tabular-nums">{{ int(row.inc) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Flowcharts -->
      <div class="grid gap-6 md:grid-cols-2">
        <div v-for="fc in flowcharts" :key="fc.title" class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
          <h3 class="font-semibold">{{ fc.title }}</h3>
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-4">{{ fc.sub }}</p>
          <div class="space-y-2">
            <div v-for="row in fc.rows" :key="row.key" class="grid grid-cols-[92px_1fr_44px] items-center gap-2 text-xs">
              <span class="truncate"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
              <span class="grid grid-cols-8 gap-0.5">
                <span v-for="(v, w) in row.weeks" :key="w" class="h-5 rounded-sm bg-primary-600" :style="{ opacity: v ? 0.25 + 0.75 * (v / fc.max) : 1 }" :class="v ? '' : '!bg-gray-100 dark:!bg-gray-700'"></span>
              </span>
              <span class="text-right tabular-nums text-gray-600 dark:text-gray-300">{{ Math.round(row.share * 100) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- What happened -->
      <div v-if="run.log.length" class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 sm:p-6">
        <h3 class="font-semibold mb-3">What happened in flight</h3>
        <ul class="space-y-2 text-sm">
          <li v-for="(l, i) in run.log" :key="i" class="flex gap-2"><span class="text-gray-400 tabular-nums">W{{ l.week + 1 }}</span><span>{{ l.text }}</span></li>
        </ul>
      </div>

      <!-- Tools -->
      <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 sm:p-6">
        <h3 class="font-semibold mb-1">Plan it for real</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">Tools in the directory for the channels you used, plus measurement that tells you what is actually incremental.</p>
        <div class="flex flex-wrap gap-2">
          <a v-for="t in toolLinks" :key="t.href" :href="t.href" class="text-sm rounded-full border border-gray-200 dark:border-gray-600 px-3 py-1.5 hover:border-primary-500 hover:text-primary-700 dark:hover:text-primary-300 transition-colors" @click="track('game_tool_click', { tool: t.href })">{{ t.name }}</a>
        </div>
      </div>

      <div class="flex flex-wrap gap-3">
        <button type="button" class="btn-primary" @click="retry()">Re-plan this brief</button>
        <button type="button" class="btn-secondary" @click="newPractice()">Play a practice brief</button>
        <button v-if="mode === 'practice'" type="button" class="btn-ghost" @click="backToDaily()">Today's brief</button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue';
import {
  BRIEFS, CHANNELS, CHANNEL_BY_KEY, PATTERNS, WEEKS,
  blendedCpm, bestPlan, buildPlan, calibrate, clonePlan, comparisonField, drawEvents, emptyMods,
  hashString, kpiValue, planKeys, planTotal, scoreRun, searchCapacity, simulate, sum,
} from './mediaPlanModel';
import type { ChannelKey, EventChoice, GameEvent, Modifiers, Plan, SimResult } from './mediaPlanModel';

// ---------------------------------------------------------------- formatting
const usd = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1e6) return `$${(n / 1e6).toFixed(a >= 1e7 ? 0 : 2).replace(/\.?0+$/, '')}M`;
  if (a >= 1e3) return `$${Math.round(n / 1e3)}K`;
  return `$${Math.round(n)}`;
};
const kShort = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : `${Math.round(n)}`);
const compact = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const int = (n: number) => Math.round(n).toLocaleString('en-US');
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function track(event: string, props: Record<string, unknown> = {}) {
  try { (window as any).posthog?.capture?.(event, { game: 'media-plan', brief: brief.value.id, mode: mode.value, ...props }); } catch {}
}

// ---------------------------------------------------------------- brief selection
const EPOCH = Date.UTC(2026, 10, 30); // daily brief #1
const today = new Date();
const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const dayNumber = Math.max(1, Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - EPOCH) / 86_400_000) + 1);
const dailyIndex = hashString(`daily:${dayNumber}`) % BRIEFS.length;

const mode = ref<'daily' | 'practice'>('daily');
const briefIndex = ref(dailyIndex);
const seed = ref(hashString(`events:${dateKey}`));
const brief = computed(() => BRIEFS[briefIndex.value]);

function readToday(): { score: number; grade: string } | null {
  try { const v = localStorage.getItem(`mpg:daily:${dateKey}`); return v ? JSON.parse(v) : null; } catch { return null; }
}
const todaysResult = ref(readToday());

const kpiLabel = computed(() => brief.value.objective === 'awareness'
  ? 'Aided awareness lift, averaged over the flight (weighted toward the weeks that matter)'
  : `Incremental ${brief.value.unit}. Not what the dashboard says, what actually happened`);

type Stage = 'brief' | 'build' | 'run' | 'crunch' | 'report';
const stage = ref<Stage>('brief');
const root = ref<HTMLElement | null>(null);
// Every stage starts at the top of the game, not wherever the last button was.
watch(stage, () => nextTick(() => {
  const el = root.value;
  if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

function newPractice() {
  stopTimer();
  let i = Math.floor(Math.random() * BRIEFS.length);
  if (i === briefIndex.value) i = (i + 1) % BRIEFS.length;
  mode.value = 'practice';
  briefIndex.value = i;
  seed.value = Math.floor(Math.random() * 2 ** 31);
  resetBuild();
  stage.value = 'brief';
}
function backToDaily() {
  stopTimer();
  mode.value = 'daily';
  briefIndex.value = dailyIndex;
  seed.value = hashString(`events:${dateKey}`);
  resetBuild();
  stage.value = 'brief';
}

// ---------------------------------------------------------------- build
const selected = ref<ChannelKey[]>([]);
const weights = reactive<Partial<Record<ChannelKey, number>>>({});
const flights = reactive<Partial<Record<ChannelKey, boolean[]>>>({});

function resetBuild() {
  selected.value = [];
  for (const k of Object.keys(weights) as ChannelKey[]) delete weights[k];
  for (const k of Object.keys(flights) as ChannelKey[]) delete flights[k];
}

function startBuild() {
  stage.value = 'build';
  track('game_started');
}

function toggleChannel(k: ChannelKey) {
  const i = selected.value.indexOf(k);
  if (i >= 0) {
    selected.value.splice(i, 1);
    delete weights[k];
    delete flights[k];
  } else if (selected.value.length < 6) {
    selected.value.push(k);
    weights[k] = 50;
    flights[k] = [...PATTERNS[0].weeks];
  }
}
function toggleWeek(k: ChannelKey, w: number) {
  const f = flights[k];
  if (f) f[w] = !f[w];
}
function setPattern(k: ChannelKey, weeks: boolean[]) { flights[k] = [...weeks]; }
function patternOf(k: ChannelKey) {
  const f = flights[k];
  return PATTERNS.find((p) => p.weeks.every((x, i) => x === f?.[i]))?.key ?? 'custom';
}

const plan = computed<Plan>(() => {
  const w: Partial<Record<ChannelKey, number>> = {};
  const f: Partial<Record<ChannelKey, boolean[]>> = {};
  for (const k of selected.value) { w[k] = weights[k] ?? 0; f[k] = flights[k] ?? []; }
  return buildPlan(brief.value.budget, w, f);
});
const channelDollars = (k: ChannelKey) => sum(plan.value[k] ?? []);
const channelShare = (k: ChannelKey) => channelDollars(k) / (planTotal(plan.value) || 1);
const weekBelowMin = (k: ChannelKey, w: number) => {
  const s = plan.value[k]?.[w] ?? 0;
  return s > 0 && s < CHANNEL_BY_KEY[k].minWeekly;
};
const belowMinCount = (k: ChannelKey) => (plan.value[k] ?? []).filter((s) => s > 0 && s < CHANNEL_BY_KEY[k].minWeekly).length;
const searchCapDollars = computed(() => (searchCapacity(brief.value, 0, 0) / 1000) * CHANNEL_BY_KEY.search.cpm);
const searchOverCap = computed(() => (plan.value.search ?? []).some((s, w) => s > (searchCapacity(brief.value, 0, w) / 1000) * CHANNEL_BY_KEY.search.cpm * 1.5));

const projection = computed<SimResult | null>(() => (planKeys(plan.value).length ? simulate(brief.value, plan.value, emptyMods(), calibrate(brief.value)) : null));
const askMet = computed(() => planKeys(plan.value).length > 0 && brief.value.ask.check(plan.value));
const canLaunch = computed(() => Math.abs(planTotal(plan.value) - brief.value.budget) < 1);

// ---------------------------------------------------------------- run
const run = reactive({ week: 0, log: [] as { week: number; text: string }[] });
const runPlan = shallowRef<Plan>({});
let runMods: Modifiers = emptyMods();
let mood = 0;
let events: GameEvent[] = [];
const resolved = new Set<string>();
const pendingEvent = shallowRef<GameEvent | null>(null);
const runVersion = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;
let skipping = false;

const runResult = computed(() => {
  void runVersion.value;
  return stage.value === 'run' || stage.value === 'report' || stage.value === 'crunch'
    ? simulate(brief.value, runPlan.value, runMods, calibrate(brief.value))
    : null;
});
const liveTotals = computed(() => {
  const r = runResult.value;
  const n = run.week;
  if (!r || n === 0) return { spend: 0, impressions: 0, reachPct: 0, frequency: 0, dashConv: 0 };
  const ws = r.weeks.slice(0, n);
  return {
    spend: sum(ws.map((x) => x.spend)),
    impressions: sum(ws.map((x) => x.impressions)),
    reachPct: ws[n - 1].reachPct,
    frequency: ws[n - 1].frequency,
    dashConv: sum(ws.map((x) => x.dashConv)),
  };
});
const chartMax = computed(() => Math.max(1, ...(runResult.value?.weeks.map((w) => w.dashConv) ?? [1])));

function stopTimer() { if (timer) clearTimeout(timer); timer = undefined; }
onBeforeUnmount(stopTimer);

function launch() {
  runPlan.value = clonePlan(plan.value);
  runMods = emptyMods();
  mood = 0;
  events = drawEvents(brief.value, runPlan.value, seed.value);
  resolved.clear();
  pendingEvent.value = null;
  run.week = 0;
  run.log = [];
  skipping = false;
  runVersion.value++;
  stage.value = 'run';
  track('game_launched', { channels: planKeys(plan.value).join(',') });
  timer = setTimeout(step, 500);
}

function step() {
  timer = undefined;
  if (run.week >= WEEKS) { finish(); return; }
  const ev = events.find((e) => e.week === run.week && !resolved.has(e.id));
  if (ev) { pendingEvent.value = ev; return; }
  run.week++;
  timer = setTimeout(step, skipping ? 60 : 750);
}

function choose(c: EventChoice) {
  const ev = pendingEvent.value;
  if (!ev) return;
  const p = clonePlan(runPlan.value);
  mood += c.apply(p, runMods);
  runPlan.value = p;
  resolved.add(ev.id);
  run.log.push({ week: ev.week, text: `${ev.emoji} ${ev.title}. You chose: ${c.label}.` });
  pendingEvent.value = null;
  runVersion.value++;
  track('game_event_choice', { event: ev.id, choice: c.label });
  timer = setTimeout(step, skipping ? 60 : 400);
}

function skipToEnd() {
  skipping = true;
  stopTimer();
  step();
}

// ---------------------------------------------------------------- report
interface Report {
  result: SimResult;
  finalPlan: Plan;
  best: { plan: Plan; kpi: number };
  score: ReturnType<typeof scoreRun>;
}
const report = shallowRef<Report | null>(null);

function finish() {
  stage.value = 'crunch';
  setTimeout(() => {
    const b = brief.value;
    const cal = calibrate(b);
    const result = simulate(b, runPlan.value, runMods, cal);
    const field = comparisonField(b, events);
    const best = bestPlan(b, field, events);
    const bestKpi = Math.max(best.kpi, kpiValue(b, result));
    const score = scoreRun(b, runPlan.value, result, field, bestKpi, mood);
    report.value = { result, finalPlan: runPlan.value, best, score };
    stage.value = 'report';
    if (mode.value === 'daily') {
      try {
        const prev = readToday();
        if (!prev || score.score > prev.score) localStorage.setItem(`mpg:daily:${dateKey}`, JSON.stringify({ score: score.score, grade: score.grade }));
      } catch {}
      todaysResult.value = readToday() ?? { score: score.score, grade: score.grade };
    }
    track('game_finished', { score: score.score, grade: score.grade, percentile: Math.round(score.pct * 100) });
  }, 50);
}

const verdict = computed(() => {
  const s = report.value?.score.score ?? 0;
  if (s >= 90) return 'Promote this planner.';
  if (s >= 80) return 'The client is renewing.';
  if (s >= 70) return 'Solid. A few things to tighten.';
  if (s >= 60) return 'The client has "questions."';
  if (s >= 50) return 'The account is under review.';
  return 'The client is going to pitch.';
});

const attributionRows = computed(() => {
  const r = report.value?.result;
  if (!r) return [];
  return (Object.keys(r.byChannel) as ChannelKey[])
    .map((k) => ({ key: k, spend: r.byChannel[k]!.spend, dash: r.byChannel[k]!.dashConv, inc: r.byChannel[k]!.trueConv }))
    .filter((x) => x.spend > 0)
    .sort((a, b) => b.spend - a.spend);
});
const attributionMax = computed(() => Math.max(1, ...attributionRows.value.flatMap((r) => [r.dash, r.inc])) * 1.15);

function flowRows(p: Plan) {
  const total = planTotal(p) || 1;
  return planKeys(p)
    .sort((a, b) => sum(p[b]!) - sum(p[a]!))
    .map((k) => ({ key: k, weeks: p[k]!, share: sum(p[k]!) / total }));
}
const flowcharts = computed(() => {
  const r = report.value;
  if (!r) return [];
  const mk = (title: string, sub: string, p: Plan) => {
    const rows = flowRows(p);
    return { title, sub, rows, max: Math.max(1, ...rows.flatMap((x) => x.weeks)) };
  };
  const bestVal = brief.value.objective === 'awareness' ? `+${r.best.kpi.toFixed(1)} pts avg lift` : `${int(r.best.kpi)} incremental ${brief.value.unit}`;
  return [
    mk('Your flowchart', 'As it actually ran, after in-flight changes. Darker is more spend.', r.finalPlan),
    mk('Best plan we found', `${bestVal}, with the same events and no in-flight changes.`, r.best.plan),
  ];
});

const toolLinks = computed(() => {
  const keys = report.value ? planKeys(report.value.finalPlan) : [];
  const seen = new Set<string>();
  const out: { name: string; href: string }[] = [];
  for (const k of keys) for (const t of CHANNEL_BY_KEY[k].tools) if (!seen.has(t.href)) { seen.add(t.href); out.push(t); }
  for (const t of [{ name: 'Measured', href: '/measured' }, { name: 'Recast', href: '/recast' }, { name: 'Google Meridian', href: '/google-meridian' }, { name: 'All tools', href: '/' }]) {
    if (!seen.has(t.href)) { seen.add(t.href); out.push(t); }
  }
  return out;
});

const PAGE_URL = 'https://www.mediaplanningtool.com/games/media-plan';
const shareText = computed(() => {
  const r = report.value;
  if (!r) return '';
  const rows = flowRows(r.finalPlan).slice(0, 5);
  const cell = (v: number) => (v > 0 ? '🟦' : '⬜');
  const grid = rows.map((row) => `${CHANNEL_BY_KEY[row.key].emoji} ${row.weeks.map(cell).join('')}`).join('\n');
  const head = mode.value === 'daily' ? `Daily brief #${dayNumber}` : 'Practice brief';
  return `Media Plan: The Game 🎯\n${head} · ${brief.value.client} ${brief.value.emoji}\nScore ${r.score.score}/100 (${r.score.grade})\n\n${grid}\n\n${PAGE_URL}`;
});
const linkedinUrl = computed(() => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(PAGE_URL)}`);
const xUrl = computed(() => `https://x.com/intent/post?text=${encodeURIComponent(shareText.value)}`);

const copied = ref(false);
async function copyShare() {
  try {
    await navigator.clipboard.writeText(shareText.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
    track('game_shared', { network: 'copy' });
  } catch {}
}

function retry() {
  stopTimer();
  stage.value = 'build';
}
</script>

<style scoped>
.btn-primary {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  border-radius: 0.75rem; padding: 0.7rem 1.15rem; font-weight: 600; font-size: 0.95rem;
  background: var(--color-primary-600); color: white; transition: background 0.15s;
}
.btn-primary:hover:not(:disabled) { background: var(--color-primary-700); }
.btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-secondary {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 0.75rem; padding: 0.7rem 1.15rem; font-weight: 500; font-size: 0.95rem;
  border: 1px solid var(--color-gray-300); background: white; color: var(--color-gray-800); transition: border-color 0.15s;
}
.btn-secondary:hover { border-color: var(--color-gray-500); }
.btn-ghost {
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 0.75rem; padding: 0.55rem 0.9rem; font-weight: 500; font-size: 0.9rem; color: var(--color-gray-600);
}
.btn-ghost:hover:not(:disabled) { background: var(--color-gray-100); }
.btn-ghost:disabled { opacity: 0.4; }
:global(.dark) .btn-secondary { background: var(--color-gray-800); border-color: var(--color-gray-600); color: var(--color-gray-100); }
:global(.dark) .btn-ghost { color: var(--color-gray-300); }
:global(.dark) .btn-ghost:hover:not(:disabled) { background: var(--color-gray-700); }
.tile { display: flex; flex-direction: column; gap: 0.15rem; border-radius: 0.75rem; padding: 0.6rem 0.7rem; min-width: 0; background: var(--color-gray-50); }
:global(.dark) .tile { background: rgb(17 24 39 / 0.5); }
.tile-label { font-size: 0.7rem; color: var(--color-gray-500); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile-value { font-size: 1.05rem; font-weight: 600; font-variant-numeric: tabular-nums; }
@media (min-width: 640px) { .tile-value { font-size: 1.25rem; } .tile-label { font-size: 0.75rem; } }
</style>
