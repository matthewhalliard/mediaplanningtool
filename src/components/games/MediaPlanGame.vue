<template>
  <div ref="root" class="arcade scroll-mt-24">
    <!-- ============================================================ TITLE -->
    <section v-if="stage === 'title'" class="screen title-screen">
      <p class="px brief-tag">{{ mode === 'daily' ? `Daily brief #${dayNumber}` : 'Practice mode' }}</p>
      <h2 class="px logo">Media<br />Plan</h2>
      <p class="px sublogo">The Game</p>

      <div class="cartridge-preview">
        <span class="text-4xl" aria-hidden="true">{{ brief.emoji }}</span>
        <div>
          <p class="px text-[13px] text-[var(--gold)]">Today's client</p>
          <p class="text-lg font-semibold">{{ brief.client }}</p>
          <p class="text-sm text-[var(--muted)]">{{ usd(brief.budget) }} · {{ brief.objective === 'awareness' ? 'Awareness' : 'Sales' }} · 8 weeks</p>
        </div>
      </div>

      <ol class="how">
        <li><span class="px step">1</span> Read the briefing</li>
        <li><span class="px step">2</span> Build your flowchart</li>
        <li><span class="px step">3</span> Survive the flight</li>
      </ol>

      <div class="flex flex-wrap justify-center gap-3">
        <button type="button" class="btn btn-gold blink-hover" @click="goBriefing()">▶ Press start</button>
        <button v-if="mode === 'daily'" type="button" class="btn" @click="newPractice()">Practice brief</button>
        <template v-else>
          <button type="button" class="btn" @click="newPractice()">Shuffle brief</button>
          <button type="button" class="btn" @click="backToDaily()">Today's brief</button>
        </template>
      </div>
      <p v-if="mode === 'daily' && todaysResult" class="px text-[12px] text-[var(--muted)] mt-5">
        Today's best: {{ todaysResult.score }} pts · {{ todaysResult.grade }}
      </p>
    </section>

    <!-- ============================================================ BRIEFING -->
    <section v-else-if="stage === 'briefing'" class="screen">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 class="px screen-title">Mission briefing</h2>
        <button type="button" class="btn btn-gold" @click="goBuild()">To the builder ▶</button>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <!-- Client file -->
        <article class="panel lg:col-span-2">
          <h3 class="px panel-title">📁 Client file</h3>
          <div class="flex items-start gap-4 mb-4">
            <span class="text-5xl leading-none" aria-hidden="true">{{ brief.emoji }}</span>
            <div>
              <p class="text-xl font-semibold">{{ brief.client }}</p>
              <p class="text-[var(--muted)]">{{ capitalize(brief.product) }}.</p>
            </div>
          </div>
          <dl class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <div class="stat"><dt>Objective</dt><dd>{{ brief.objective === 'awareness' ? 'Awareness' : 'Sales' }}</dd></div>
            <div class="stat"><dt>Budget</dt><dd>{{ usd(brief.budget) }}</dd></div>
            <div class="stat"><dt>Audience</dt><dd>{{ brief.audienceLabel }}</dd></div>
            <div class="stat"><dt>People</dt><dd>{{ compact(brief.universe) }}</dd></div>
          </dl>
          <p class="mb-2"><span class="px text-[12px] text-[var(--gold)]">KPI ▸</span> {{ kpiLabel }}</p>
          <p class="mb-3"><span class="px text-[12px] text-[var(--gold)]">Timing ▸</span> {{ brief.moment }}</p>
          <div class="speech">
            <p class="px text-[12px] text-[var(--pink)] mb-1">{{ brief.stakeholder }} says</p>
            <p>{{ brief.ask.quote }}</p>
            <p class="text-sm text-[var(--muted)] mt-1">Rule: {{ brief.ask.rule }}</p>
          </div>
        </article>

        <!-- Audience intel -->
        <article class="panel">
          <h3 class="px panel-title">👥 Audience intel</h3>
          <p class="mb-4">{{ AUDIENCE_NOTES[brief.audience] }}</p>
          <p class="px text-[11px] text-[var(--muted)] mb-2">Share of {{ brief.audienceLabel.toLowerCase() }} each channel can reach</p>
          <ul class="space-y-1.5">
            <li v-for="ch in channelsByFit" :key="ch.key" class="grid grid-cols-[112px_1fr_36px] items-center gap-2 text-sm">
              <span class="truncate"><span aria-hidden="true">{{ ch.emoji }}</span> {{ ch.name }}</span>
              <span class="meter"><span :style="{ width: `${ch.fit[brief.audience] * 100}%`, background: color(ch.key) }"></span></span>
              <span class="text-right tabular-nums">{{ Math.round(ch.fit[brief.audience] * 100) }}%</span>
            </li>
          </ul>
        </article>

        <!-- Seasonality -->
        <article class="panel">
          <h3 class="px panel-title">📅 Seasonality</h3>
          <p class="mb-4">{{ brief.moment }}</p>
          <div class="grid grid-cols-8 gap-1.5 items-end h-36" aria-hidden="true">
            <div v-for="(d, w) in brief.demand" :key="w" class="h-full flex flex-col justify-end items-center">
              <span class="px text-[10px] text-[var(--gold)] h-7 text-center leading-tight">{{ brief.weekLabels[w] ?? '' }}</span>
              <span class="season-bar" :class="{ hot: d >= 1.3 }" :style="{ height: `${(d / maxDemand) * 100}%` }"></span>
            </div>
          </div>
          <div class="grid grid-cols-8 gap-1.5 mt-1">
            <span v-for="w in WEEKS" :key="w" class="px text-[10px] text-center text-[var(--muted)]">W{{ w }}</span>
          </div>
          <p class="text-sm text-[var(--muted)] mt-3">Bar height is buying demand by week. Gold weeks are the ones that matter.</p>
          <p class="sr-only">Demand by week: {{ brief.demand.map((d, i) => `week ${i + 1} ${d.toFixed(1)}x`).join(', ') }}.</p>
        </article>

        <!-- Last year -->
        <article class="panel">
          <h3 class="px panel-title">🗂️ Last year's plan</h3>
          <dl class="space-y-3">
            <div><dt class="px text-[11px] text-[var(--muted)]">What they ran</dt><dd>{{ brief.lastYear.plan }}</dd></div>
            <div><dt class="px text-[11px] text-[var(--muted)]">What the dashboard said</dt><dd>{{ brief.lastYear.dashboard }}</dd></div>
            <div><dt class="px text-[11px] text-[var(--pink)]">What really happened</dt><dd>{{ brief.lastYear.reality }}</dd></div>
          </dl>
        </article>

        <!-- Planner's notes -->
        <article class="panel">
          <h3 class="px panel-title">📝 Planner's notes</h3>
          <ul class="space-y-2">
            <li v-for="(n, i) in brief.notes" :key="i" class="flex gap-2"><span class="text-[var(--gold)]" aria-hidden="true">▸</span><span>{{ n }}</span></li>
            <li class="flex gap-2"><span class="text-[var(--gold)]" aria-hidden="true">▸</span><span>Only about {{ usd(searchCapDollars) }}/week of searches exist before your brand work grows them.</span></li>
          </ul>
        </article>

        <!-- Rate card -->
        <article class="panel lg:col-span-2">
          <h3 class="px panel-title">💾 Rate card</h3>
          <div class="overflow-x-auto -mx-1 px-1">
            <table class="w-full text-sm min-w-[560px]">
              <thead>
                <tr class="px text-[11px] text-[var(--muted)] text-left">
                  <th class="py-2 pr-2 font-normal">Channel</th>
                  <th class="py-2 pr-2 font-normal">CPM</th>
                  <th class="py-2 pr-2 font-normal">Min / week</th>
                  <th class="py-2 pr-2 font-normal" title="Awareness built per dollar">Brand</th>
                  <th class="py-2 pr-2 font-normal" title="Direct response per dollar">Response</th>
                  <th class="py-2 font-normal" title="How long before the audience tires of it">Stamina</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ch in CHANNELS" :key="ch.key" class="border-t border-[var(--line-soft)]">
                  <td class="py-2 pr-2 whitespace-nowrap"><span aria-hidden="true">{{ ch.emoji }}</span> {{ ch.name }}</td>
                  <td class="py-2 pr-2 tabular-nums">${{ ch.cpm }}</td>
                  <td class="py-2 pr-2 tabular-nums">{{ usd(ch.minWeekly) }}</td>
                  <td class="py-2 pr-2"><Pips :n="ratings[ch.key].brand" :label="`Brand ${ratings[ch.key].brand} of 5`" /></td>
                  <td class="py-2 pr-2"><Pips :n="ratings[ch.key].response" :label="`Response ${ratings[ch.key].response} of 5`" /></td>
                  <td class="py-2"><Pips :n="ratings[ch.key].stamina" :label="`Stamina ${ratings[ch.key].stamina} of 5`" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-sm text-[var(--muted)] mt-3">Below a channel's weekly minimum you get worse inventory: half the impressions for the money.</p>
        </article>
      </div>

      <div class="flex flex-wrap gap-3 mt-6">
        <button type="button" class="btn btn-gold" @click="goBuild()">To the builder ▶</button>
        <button type="button" class="btn" @click="stage = 'title'">◀ Back</button>
      </div>
    </section>

    <!-- ============================================================ BUILD -->
    <section v-else-if="stage === 'build'" class="screen !p-0">
      <!-- HUD -->
      <div class="hud">
        <div class="flex items-center gap-3 shrink-0">
          <div class="bank" :class="{ empty: bank === 0 }" :aria-label="`${bank} budget blocks left`">
            <span class="px text-[10px] text-[var(--muted)] hidden sm:block">Budget left</span>
            <span class="px text-lg leading-none"><span class="coin" aria-hidden="true"></span>×{{ bank }}</span>
          </div>
          <div class="text-xs text-[var(--muted)] hidden sm:block leading-tight">1 block =<br /><strong class="text-[var(--ink)]">{{ usd(blockValue) }}</strong></div>
        </div>
        <div class="flex items-center gap-1 sm:gap-1.5" role="group" aria-label="Tool">
          <button type="button" class="tool" :class="{ on: tool === 'place' }" :aria-pressed="tool === 'place'" aria-label="Place blocks" @click="tool = 'place'"><span aria-hidden="true">✚</span><span class="hidden sm:inline"> Place</span></button>
          <button type="button" class="tool" :class="{ on: tool === 'erase' }" :aria-pressed="tool === 'erase'" aria-label="Erase blocks" @click="tool = 'erase'"><span aria-hidden="true">✖</span><span class="hidden sm:inline"> Erase</span></button>
          <span class="hidden sm:block w-px h-6 bg-[var(--line-soft)] mx-1"></span>
          <button v-for="b in [1, 2, 5]" :key="b" type="button" class="tool tool-sm" :class="{ on: brush === b }" :aria-pressed="brush === b" :aria-label="`Brush size ${b}`" @click="brush = b">×{{ b }}</button>
        </div>
        <button type="button" class="btn btn-gold btn-sm shrink-0 whitespace-nowrap" :disabled="!canLaunch" aria-label="Launch campaign" @click="launch()"><span class="sm:hidden">Go ▶</span><span class="hidden sm:inline">Launch ▶</span></button>
      </div>

      <div class="p-3 sm:p-5">
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
          <!-- Shelf -->
          <div class="min-w-0">
            <p class="px text-[11px] text-[var(--muted)] mb-2">Channels · drag onto the board</p>
            <div class="shelf">
              <button
                v-for="ch in CHANNELS"
                :key="ch.key"
                type="button"
                class="cart"
                :class="{ used: rows.includes(ch.key) }"
                :style="{ '--c': color(ch.key) }"
                :disabled="rows.includes(ch.key) || rows.length >= 6"
                :aria-label="`Add ${ch.name} to the board`"
                @pointerdown="startCartDrag($event, ch.key)"
                @keydown.enter.prevent="addRow(ch.key)"
                @keydown.space.prevent="addRow(ch.key)"
              >
                <span class="cart-label"><span aria-hidden="true">{{ ch.emoji }}</span> {{ ch.name }}</span>
                <span class="cart-meta">${{ ch.cpm }} · reach {{ Math.round(ch.fit[brief.audience] * 100) }}%</span>
              </button>
            </div>
            <button type="button" class="link-btn mt-3" @click="stage = 'briefing'">◀ Re-read the briefing</button>
          </div>

          <!-- Board -->
          <div class="min-w-0">
            <div ref="boardEl" class="board" :class="{ 'drop-ready': ghost && overBoard }">
              <!-- header -->
              <div class="board-row board-head">
                <div class="row-label px text-[10px] text-[var(--muted)]">Week</div>
                <div class="cells">
                  <div v-for="(d, w) in brief.demand" :key="w" class="head-cell" :title="brief.weekLabels[w] ? `${brief.weekLabels[w]} · demand ×${d.toFixed(1)}` : `Demand ×${d.toFixed(1)}`">
                    <span class="px text-[10px]" :class="d >= 1.3 ? 'text-[var(--gold)]' : 'text-[var(--muted)]'">{{ d >= 1.3 ? '★' : '' }}W{{ w + 1 }}</span>
                    <span class="demand" :class="{ hot: d >= 1.3 }" :style="{ height: `${(d / maxDemand) * 14}px` }"></span>
                  </div>
                </div>
              </div>

              <div v-if="!rows.length" class="empty-board">
                <p class="px text-sm mb-1">Drop a channel here</p>
                <p class="text-sm text-[var(--muted)]">Drag a cartridge from the shelf (or tap it). Then paint budget blocks into the weeks.</p>
              </div>

              <div v-for="k in rows" :key="k" class="board-row" :style="{ '--c': color(k) }">
                <div class="row-label">
                  <span class="truncate text-[13px]"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
                  <span class="text-[11px] text-[var(--muted)] tabular-nums">{{ usd(rowDollars(k)) }} · {{ Math.round(rowShare(k) * 100) }}%</span>
                  <button type="button" class="row-x" :aria-label="`Remove ${CHANNEL_BY_KEY[k].name}`" @click="removeRow(k)">✕</button>
                </div>
                <div class="cells">
                  <button
                    v-for="(n, w) in blocks[k]"
                    :key="w"
                    type="button"
                    class="cell"
                    :class="{ filled: n > 0, weak: n > 0 && n * blockValue < CHANNEL_BY_KEY[k].minWeekly }"
                    data-cell
                    :data-k="k"
                    :data-w="w"
                    :aria-label="`${CHANNEL_BY_KEY[k].name} week ${w + 1}: ${n} blocks. Press to ${tool === 'place' ? 'add' : 'remove'} ${brush}.`"
                    @pointerdown="startPaint($event, k, w)"
                    @keydown.enter.prevent="paintOnce(k, w)"
                    @keydown.space.prevent="paintOnce(k, w)"
                  >
                    <span class="stack" :style="{ height: `${Math.min(100, (n / cellScale) * 100)}%` }"></span>
                    <span v-if="n" class="cell-n tabular-nums">{{ kShort(n * blockValue) }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Status -->
            <div class="grid gap-3 md:grid-cols-[1fr_auto] mt-4 items-start">
              <div class="space-y-2">
                <p v-if="weakRows.length" class="warn">⚠ {{ weakRows.join(', ') }}: orange weeks are below the channel's minimum. You'll get half the impressions there.</p>
                <p v-if="searchOverCap" class="warn">⚠ Search is above the ~{{ usd(searchCapDollars) }}/week of searches that exist before brand work kicks in.</p>
                <p v-if="bank > 0 && rows.length" class="text-sm text-[var(--muted)]">
                  Place all {{ TOTAL_BLOCKS }} blocks to launch.
                  <button type="button" class="link-btn" @click="spreadLeftovers()">Spread the {{ bank }} left across your blocks</button>
                </p>
                <p class="text-xs text-[var(--muted)]">Tip: hold and drag across weeks to paint. Switch to Erase to take blocks back.</p>
              </div>
              <div class="readout">
                <div><span>Reach</span><strong>{{ (projection?.reachPct ?? 0).toFixed(0) }}%</strong></div>
                <div><span>Freq</span><strong>{{ (projection?.frequency ?? 0).toFixed(1) }}</strong></div>
                <div><span>3+ reach</span><strong>{{ (projection?.effReachPct ?? 0).toFixed(0) }}%</strong></div>
                <div><span>CPM</span><strong>${{ blendedCpm(plan).toFixed(2) }}</strong></div>
                <div class="col-span-2 ask" :class="{ ok: askMet }"><span aria-hidden="true">{{ askMet ? '✔' : '✖' }}</span> {{ brief.ask.rule }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- drag ghost -->
      <div v-if="ghost" class="ghost" :style="{ left: `${ghost.x}px`, top: `${ghost.y}px`, '--c': color(ghost.key) }" aria-hidden="true">
        {{ CHANNEL_BY_KEY[ghost.key].emoji }} {{ CHANNEL_BY_KEY[ghost.key].name }}
      </div>
    </section>

    <!-- ============================================================ RUN -->
    <section v-else-if="stage === 'run'" class="screen">
      <div class="flex items-start justify-between gap-3 mb-4">
        <div class="min-w-0">
          <p class="px text-[11px] text-[var(--green)] truncate">● On air · {{ brief.client }}</p>
          <h3 class="px text-3xl sm:text-4xl mt-1">Week {{ Math.min(run.week + (run.week < WEEKS ? 1 : 0), WEEKS) }}/{{ WEEKS }}</h3>
        </div>
        <button type="button" class="btn btn-sm shrink-0" :disabled="!!pendingEvent" @click="skipToEnd()">Skip ⏭</button>
      </div>

      <div class="progress mb-6"><span :style="{ width: `${(run.week / WEEKS) * 100}%` }"></span></div>

      <p class="px text-[11px] text-[var(--muted)] mb-2">Platform dashboard · last-click</p>
      <div class="grid grid-cols-3 md:grid-cols-5 gap-2 mb-6">
        <div class="tile"><span>Spend</span><strong>{{ usd(liveTotals.spend) }}</strong></div>
        <div class="tile"><span>Impressions</span><strong>{{ compact(liveTotals.impressions) }}</strong></div>
        <div class="tile"><span>Reach</span><strong>{{ liveTotals.reachPct.toFixed(0) }}%</strong></div>
        <div class="tile"><span>Frequency</span><strong>{{ liveTotals.frequency.toFixed(1) }}</strong></div>
        <div class="tile col-span-2 md:col-span-1"><span>{{ capitalize(brief.unit) }}</span><strong>{{ int(liveTotals.dashConv) }}</strong></div>
      </div>

      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 items-end h-28 sm:h-40 mb-1" aria-hidden="true">
        <div v-for="w in WEEKS" :key="w" class="h-full flex flex-col justify-end">
          <span class="run-bar" :class="{ live: w - 1 < run.week }" :style="{ height: `${w - 1 < run.week ? Math.max(4, ((runResult?.weeks[w - 1]?.dashConv ?? 0) / chartMax) * 100) : 4}%` }"></span>
        </div>
      </div>
      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 mb-2">
        <span v-for="w in WEEKS" :key="w" class="px text-[10px] text-center text-[var(--muted)]">W{{ w }}</span>
      </div>
      <p class="text-xs text-[var(--muted)]">{{ capitalize(brief.unit) }} credited by the dashboard each week.</p>

      <ul v-if="run.log.length" class="mt-5 space-y-1.5 text-sm">
        <li v-for="(l, i) in run.log" :key="i" class="flex gap-2"><span class="px text-[11px] text-[var(--muted)] pt-0.5">W{{ l.week + 1 }}</span><span>{{ l.text }}</span></li>
      </ul>

      <!-- Event dialog -->
      <div v-if="pendingEvent" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ev-title">
        <div class="dialog">
          <p class="px text-[11px] text-[var(--pink)] mb-2">! Week {{ pendingEvent.week + 1 }} · Incoming</p>
          <h4 id="ev-title" class="text-xl font-semibold mb-2"><span aria-hidden="true">{{ pendingEvent.emoji }}</span> {{ pendingEvent.title }}</h4>
          <p class="text-[var(--muted)] mb-4">{{ pendingEvent.body }}</p>
          <div class="space-y-2">
            <button v-for="(c, i) in pendingEvent.choices" :key="i" type="button" class="choice" @click="choose(c)">
              <span class="font-semibold block">{{ c.label }}</span>
              <span class="text-sm text-[var(--muted)]">{{ c.detail }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================ CRUNCH -->
    <section v-else-if="stage === 'crunch'" class="screen text-center py-16">
      <p class="px text-xl blink">Loading wrap report…</p>
      <p class="text-sm text-[var(--muted)] mt-3">Running your plan against 1,200 others.</p>
    </section>

    <!-- ============================================================ REPORT -->
    <section v-else-if="stage === 'report' && report" class="screen space-y-5">
      <div class="panel text-center">
        <p class="px text-[11px] text-[var(--muted)] mb-3">Wrap report · {{ brief.emoji }} {{ brief.client }}</p>
        <p class="px score">{{ report.score.score }}</p>
        <p class="px text-[var(--muted)] text-sm -mt-1 mb-3">/ 100</p>
        <p class="px grade inline-block">{{ report.score.grade }}</p>
        <p class="mt-3 text-lg">{{ verdict }}</p>
        <dl class="grid grid-cols-3 gap-2 mt-5 text-left">
          <div class="stat"><dt>{{ brief.objective === 'awareness' ? 'Avg lift' : 'Incremental' }}</dt><dd>{{ brief.objective === 'awareness' ? `+${report.result.avgLiftPts.toFixed(1)} pts` : int(report.result.trueConv) }}</dd></div>
          <div class="stat"><dt>Beat plans</dt><dd>{{ Math.round(report.score.pct * 100) }}%</dd></div>
          <div class="stat"><dt>Vs. best</dt><dd>{{ Math.round(report.score.vsBest * 100) }}%</dd></div>
        </dl>
        <p class="text-sm text-[var(--muted)] mt-4">
          KPI {{ report.score.kpiPts }}/80 · Client {{ report.score.clientPts }}/20 ·
          {{ report.score.askMet ? `${brief.stakeholder} got what they asked for.` : `${brief.stakeholder} wanted: ${brief.ask.rule.toLowerCase()}.` }}
        </p>
      </div>

      <div class="panel">
        <h3 class="px panel-title">📣 Share your plan</h3>
        <pre class="share">{{ shareText }}</pre>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-gold" @click="copyShare()">{{ copied ? 'Copied ✔' : 'Copy result' }}</button>
          <a class="btn" :href="linkedinUrl" target="_blank" rel="noopener" @click="track('game_shared', { network: 'linkedin' })">LinkedIn</a>
          <a class="btn" :href="xUrl" target="_blank" rel="noopener" @click="track('game_shared', { network: 'x' })">Post on X</a>
        </div>
      </div>

      <div class="panel">
        <h3 class="px panel-title">🕵️ Plot twist: the dashboard lied</h3>
        <p class="mb-5 text-[var(--muted)]">
          The dashboard counted {{ int(report.result.dashConv) }} {{ brief.unit }} with last-click attribution.
          The incrementality read (what wouldn't have happened without the ads) says {{ int(report.result.trueConv) }}.
          Search and retail take credit for sales other channels created.
        </p>
        <div class="space-y-4">
          <div v-for="row in attributionRows" :key="row.key">
            <div class="flex items-center justify-between text-sm mb-1">
              <span class="font-semibold"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
              <span class="text-xs text-[var(--muted)] tabular-nums">{{ usd(row.spend) }}</span>
            </div>
            <div class="attr"><span class="px">Dash</span><span class="track"><span class="bar dash" :style="{ width: `${(row.dash / attributionMax) * 100}%` }"></span></span><span class="tabular-nums text-right">{{ int(row.dash) }}</span></div>
            <div class="attr"><span class="px">Real</span><span class="track"><span class="bar" :style="{ width: `${(row.inc / attributionMax) * 100}%`, background: color(row.key) }"></span></span><span class="tabular-nums text-right">{{ int(row.inc) }}</span></div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div v-for="fc in flowcharts" :key="fc.title" class="panel">
          <h3 class="px panel-title">{{ fc.title }}</h3>
          <p class="text-xs text-[var(--muted)] mb-3">{{ fc.sub }}</p>
          <div class="space-y-1.5">
            <div v-for="row in fc.rows" :key="row.key" class="grid grid-cols-[96px_1fr_36px] items-center gap-2 text-xs">
              <span class="truncate"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
              <span class="grid grid-cols-8 gap-0.5">
                <span v-for="(v, w) in row.weeks" :key="w" class="h-5" :style="v ? { background: color(row.key), opacity: 0.3 + 0.7 * (v / fc.max) } : { background: 'var(--cell)' }"></span>
              </span>
              <span class="text-right tabular-nums">{{ Math.round(row.share * 100) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="run.log.length" class="panel">
        <h3 class="px panel-title">📼 Flight log</h3>
        <ul class="space-y-1.5 text-sm">
          <li v-for="(l, i) in run.log" :key="i" class="flex gap-2"><span class="px text-[11px] text-[var(--muted)] pt-0.5">W{{ l.week + 1 }}</span><span>{{ l.text }}</span></li>
        </ul>
      </div>

      <div class="panel">
        <h3 class="px panel-title">🛠️ Plan it for real</h3>
        <p class="text-sm text-[var(--muted)] mb-3">Tools for the channels you used, plus measurement that shows what's actually incremental.</p>
        <div class="flex flex-wrap gap-2">
          <a v-for="t in toolLinks" :key="t.href" :href="t.href" class="chip" @click="track('game_tool_click', { tool: t.href })">{{ t.name }}</a>
        </div>
      </div>

      <div class="flex flex-wrap gap-3">
        <button type="button" class="btn btn-gold" @click="retry()">↻ Re-plan this brief</button>
        <button type="button" class="btn" @click="newPractice()">Practice brief</button>
        <button v-if="mode === 'practice'" type="button" class="btn" @click="backToDaily()">Today's brief</button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, nextTick, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue';
import {
  AUDIENCE_NOTES, BRIEFS, CHANNELS, CHANNEL_BY_KEY, WEEKS,
  bestPlan, blendedCpm, calibrate, channelRatings, clonePlan, comparisonField, drawEvents, emptyMods,
  hashString, kpiValue, planKeys, planTotal, scoreRun, searchCapacity, simulate, sum,
} from './mediaPlanModel';
import type { ChannelKey, EventChoice, GameEvent, Modifiers, Plan, SimResult } from './mediaPlanModel';

// ---------------------------------------------------------------- small pieces
const Pips = defineComponent({
  props: { n: { type: Number, required: true }, label: { type: String, required: true } },
  setup: (props) => () =>
    h('span', { class: 'pips', role: 'img', 'aria-label': props.label },
      [1, 2, 3, 4, 5].map((i) => h('span', { class: i <= props.n ? 'pip on' : 'pip' }))),
});

const COLORS: Record<ChannelKey, string> = {
  tv: '#ff5c8a', ctv: '#b98cff', olv: '#ff9f43', social: '#3be8ff', search: '#5df27a',
  audio: '#ffd23f', ooh: '#f4a6ff', retail: '#2dd4bf', linkedin: '#6aa8ff',
};
const color = (k: ChannelKey) => COLORS[k];
const ratings = Object.fromEntries(CHANNELS.map((c) => [c.key, channelRatings(c)])) as Record<ChannelKey, ReturnType<typeof channelRatings>>;

// ---------------------------------------------------------------- formatting
const usd = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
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
const maxDemand = computed(() => Math.max(...brief.value.demand));
const channelsByFit = computed(() => [...CHANNELS].sort((a, b) => b.fit[brief.value.audience] - a.fit[brief.value.audience]));

function readToday(): { score: number; grade: string } | null {
  try { const v = localStorage.getItem(`mpg:daily:${dateKey}`); return v ? JSON.parse(v) : null; } catch { return null; }
}
const todaysResult = ref(readToday());

const kpiLabel = computed(() => brief.value.objective === 'awareness'
  ? 'Awareness lift, averaged across the flight and weighted toward the weeks that matter.'
  : `Incremental ${brief.value.unit}: what actually happened, not what the dashboard says.`);

type Stage = 'title' | 'briefing' | 'build' | 'run' | 'crunch' | 'report';
const stage = ref<Stage>('title');
const root = ref<HTMLElement | null>(null);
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
  resetBoard();
  stage.value = 'title';
}
function backToDaily() {
  stopTimer();
  mode.value = 'daily';
  briefIndex.value = dailyIndex;
  seed.value = hashString(`events:${dateKey}`);
  resetBoard();
  stage.value = 'title';
}
function goBriefing() { stage.value = 'briefing'; track('game_started'); }
function goBuild() { stage.value = 'build'; track('game_briefing_done'); }

// ---------------------------------------------------------------- board
const TOTAL_BLOCKS = 40;
const blockValue = computed(() => brief.value.budget / TOTAL_BLOCKS);
const rows = ref<ChannelKey[]>([]);
const blocks = reactive<Partial<Record<ChannelKey, number[]>>>({});
const tool = ref<'place' | 'erase'>('place');
const brush = ref(1);

const placed = computed(() => rows.value.reduce((s, k) => s + sum(blocks[k] ?? []), 0));
const bank = computed(() => TOTAL_BLOCKS - placed.value);
const cellScale = computed(() => Math.max(6, ...rows.value.flatMap((k) => blocks[k] ?? [])));

function resetBoard() {
  rows.value = [];
  for (const k of Object.keys(blocks) as ChannelKey[]) delete blocks[k];
}
function addRow(k: ChannelKey) {
  if (rows.value.includes(k) || rows.value.length >= 6) return;
  rows.value.push(k);
  blocks[k] = Array(WEEKS).fill(0);
}
function removeRow(k: ChannelKey) {
  rows.value = rows.value.filter((x) => x !== k);
  delete blocks[k];
}
const rowDollars = (k: ChannelKey) => sum(blocks[k] ?? []) * blockValue.value;
const rowShare = (k: ChannelKey) => sum(blocks[k] ?? []) / TOTAL_BLOCKS;

function applyTool(k: ChannelKey, w: number) {
  const row = blocks[k];
  if (!row) return;
  if (tool.value === 'place') row[w] += Math.min(brush.value, bank.value);
  else row[w] -= Math.min(brush.value, row[w]);
}
function paintOnce(k: ChannelKey, w: number) { applyTool(k, w); }

// Paint strokes: press on a cell and drag across others. Each cell is hit once per stroke.
let painted: Set<string> | null = null;
function startPaint(e: PointerEvent, k: ChannelKey, w: number) {
  if (e.button > 0) return;
  e.preventDefault();
  painted = new Set([`${k}:${w}`]);
  applyTool(k, w);
  window.addEventListener('pointermove', paintMove);
  window.addEventListener('pointerup', endPaint, { once: true });
  window.addEventListener('pointercancel', endPaint, { once: true });
}
function paintMove(e: PointerEvent) {
  if (!painted) return;
  const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-cell]');
  if (!el) return;
  const k = el.dataset.k as ChannelKey;
  const w = Number(el.dataset.w);
  const id = `${k}:${w}`;
  if (painted.has(id)) return;
  painted.add(id);
  applyTool(k, w);
}
function endPaint() {
  painted = null;
  window.removeEventListener('pointermove', paintMove);
}

// Cartridge drag from the shelf. A press without much movement counts as a tap.
const boardEl = ref<HTMLElement | null>(null);
const ghost = ref<{ key: ChannelKey; x: number; y: number } | null>(null);
const overBoard = ref(false);
let dragStart: { key: ChannelKey; x: number; y: number; moved: boolean } | null = null;
function startCartDrag(e: PointerEvent, k: ChannelKey) {
  if (e.button > 0 || rows.value.includes(k) || rows.value.length >= 6) return;
  dragStart = { key: k, x: e.clientX, y: e.clientY, moved: false };
  window.addEventListener('pointermove', cartMove);
  window.addEventListener('pointerup', cartUp, { once: true });
  window.addEventListener('pointercancel', cartCancel, { once: true });
}
function cartMove(e: PointerEvent) {
  if (!dragStart) return;
  if (!dragStart.moved && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) < 8) return;
  dragStart.moved = true;
  ghost.value = { key: dragStart.key, x: e.clientX, y: e.clientY };
  const r = boardEl.value?.getBoundingClientRect();
  overBoard.value = !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
}
function cartUp() {
  if (dragStart && (!dragStart.moved || overBoard.value)) addRow(dragStart.key);
  cartCancel();
}
function cartCancel() {
  dragStart = null;
  ghost.value = null;
  overBoard.value = false;
  window.removeEventListener('pointermove', cartMove);
}
onBeforeUnmount(() => { endPaint(); cartCancel(); });

function spreadLeftovers() {
  let left = bank.value;
  const cells: [ChannelKey, number][] = [];
  for (const k of rows.value) blocks[k]!.forEach((n, w) => { if (n > 0) cells.push([k, w]); });
  if (!cells.length) for (const k of rows.value) for (let w = 0; w < WEEKS; w++) cells.push([k, w]);
  let i = 0;
  while (left > 0 && cells.length) { const [k, w] = cells[i % cells.length]; blocks[k]![w]++; left--; i++; }
}

const plan = computed<Plan>(() => {
  const p: Plan = {};
  for (const k of rows.value) {
    const row = blocks[k] ?? [];
    if (sum(row) > 0) p[k] = row.map((n) => n * blockValue.value);
  }
  return p;
});
const weakRows = computed(() => rows.value.filter((k) => (blocks[k] ?? []).some((n) => n > 0 && n * blockValue.value < CHANNEL_BY_KEY[k].minWeekly)).map((k) => CHANNEL_BY_KEY[k].name));
const searchCapDollars = computed(() => (searchCapacity(brief.value, 0, 0) / 1000) * CHANNEL_BY_KEY.search.cpm);
const searchOverCap = computed(() => (plan.value.search ?? []).some((s, w) => s > (searchCapacity(brief.value, 0, w) / 1000) * CHANNEL_BY_KEY.search.cpm * 1.5));
const projection = computed<SimResult | null>(() => (planKeys(plan.value).length ? simulate(brief.value, plan.value, emptyMods(), calibrate(brief.value)) : null));
const askMet = computed(() => planKeys(plan.value).length > 0 && brief.value.ask.check(plan.value));
const canLaunch = computed(() => bank.value === 0 && planKeys(plan.value).length > 0);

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
  return ['run', 'crunch', 'report'].includes(stage.value)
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
  if (s >= 90) return 'High score! Promote this planner.';
  if (s >= 80) return 'The client is renewing.';
  if (s >= 70) return 'Solid. A few things to tighten.';
  if (s >= 60) return 'The client has "questions."';
  if (s >= 50) return 'The account is under review.';
  return 'Game over. The client is going to pitch.';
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
    mk('Your flowchart', 'As it ran, after in-flight changes. Brighter = more spend.', r.finalPlan),
    mk('Best plan found', `${bestVal}, same events, no in-flight changes.`, r.best.plan),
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

const SHARE_SQUARES: Record<ChannelKey, string> = {
  tv: '🟥', ctv: '🟪', olv: '🟧', social: '🟦', search: '🟩', audio: '🟨', ooh: '🟫', retail: '🟩', linkedin: '🟦',
};
const PAGE_URL = 'https://www.mediaplanningtool.com/games/media-plan';
const shareText = computed(() => {
  const r = report.value;
  if (!r) return '';
  const grid = flowRows(r.finalPlan).slice(0, 5)
    .map((row) => `${CHANNEL_BY_KEY[row.key].emoji} ${row.weeks.map((v) => (v > 0 ? SHARE_SQUARES[row.key] : '⬛')).join('')}`)
    .join('\n');
  const head = mode.value === 'daily' ? `Daily brief #${dayNumber}` : 'Practice brief';
  return `MEDIA PLAN: THE GAME 🕹️\n${head} · ${brief.value.client} ${brief.value.emoji}\nScore ${r.score.score}/100 (${r.score.grade})\n\n${grid}\n\n${PAGE_URL}`;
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

<style>
@font-face {
  font-family: 'Silkscreen';
  src: url('/fonts/silkscreen-latin-400-normal.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'Silkscreen';
  src: url('/fonts/silkscreen-latin-700-normal.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
</style>

<style scoped>
/* The game is its own arcade cabinet: one dark palette whatever the site theme. */
.arcade {
  --bg: #15122e;
  --panel: #201c42;
  --panel2: #2b2657;
  --cell: #2b2657;
  --ink: #f6f1de;
  --muted: #a9a3d4;
  --line: #07061a;
  --line-soft: #3a3470;
  --gold: #ffcc33;
  --pink: #ff5c8a;
  --green: #5df27a;
  --cyan: #3be8ff;
  --orange: #ff9f43;
  color: var(--ink);
  background:
    radial-gradient(circle at 20% -10%, rgb(99 102 241 / 0.25), transparent 50%),
    var(--bg);
  border: 4px solid var(--line);
  box-shadow: 8px 8px 0 var(--line);
  font-family: 'Geist Mono Variable', ui-monospace, monospace;
  font-size: 15px;
  position: relative;
  touch-action: manipulation;
}
.arcade::after {
  /* faint scanlines */
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(to bottom, rgb(255 255 255 / 0.025) 0 1px, transparent 1px 3px);
}
.px { font-family: 'Silkscreen', 'Geist Mono Variable', monospace; text-transform: uppercase; letter-spacing: 0.02em; }
.screen { padding: 1.25rem; }
@media (min-width: 640px) { .screen { padding: 2rem; } }

/* title */
.title-screen { text-align: center; padding-top: 2.5rem; padding-bottom: 2.5rem; }
.brief-tag { color: var(--cyan); font-size: 13px; margin-bottom: 1rem; }
.logo {
  font-size: clamp(48px, 13vw, 96px); line-height: 0.9; font-weight: 700; color: var(--gold);
  text-shadow: 4px 4px 0 var(--pink), 8px 8px 0 var(--line);
}
.sublogo { font-size: clamp(16px, 4vw, 22px); color: var(--ink); margin: 0.75rem 0 1.75rem; letter-spacing: 0.3em; }
.cartridge-preview {
  display: inline-flex; gap: 1rem; align-items: center; text-align: left; margin: 0 auto 1.75rem;
  background: var(--panel); border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); padding: 0.9rem 1.1rem;
}
.how { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1.5rem; margin-bottom: 2rem; color: var(--muted); font-size: 14px; }
.how li { display: flex; align-items: center; gap: 0.5rem; }
.step { display: inline-grid; place-items: center; width: 1.6rem; height: 1.6rem; background: var(--pink); color: var(--line); font-size: 12px; }

/* type */
.screen-title { font-size: clamp(20px, 5vw, 30px); color: var(--gold); text-shadow: 3px 3px 0 var(--line); }
.panel-title { font-size: 14px; color: var(--cyan); margin-bottom: 0.9rem; }

/* surfaces */
.panel { min-width: 0; background: var(--panel); border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); padding: 1rem 1.1rem; }
.stat { background: var(--panel2); padding: 0.55rem 0.7rem; min-width: 0; }
.stat dt { font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 10px; color: var(--muted); }
.stat dd { font-weight: 700; font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; }
.speech { background: var(--panel2); border-left: 4px solid var(--pink); padding: 0.75rem 0.9rem; }
.meter { display: block; height: 10px; background: var(--cell); }
.meter span { display: block; height: 100%; }
.season-bar { display: block; width: 100%; background: var(--line-soft); min-height: 4px; }
.season-bar.hot { background: var(--gold); }
:deep(.pips) { display: inline-flex; gap: 3px; }
:deep(.pip) { width: 9px; height: 9px; background: var(--line-soft); }
:deep(.pip.on) { background: var(--gold); }

/* buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem;
  font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 14px;
  padding: 0.7rem 1rem; color: var(--ink); background: var(--panel2);
  border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); transition: transform 0.05s, box-shadow 0.05s;
}
.btn:hover:not(:disabled) { background: #39327a; }
.btn:active:not(:disabled) { transform: translate(3px, 3px); box-shadow: 1px 1px 0 var(--line); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-gold { background: var(--gold); color: var(--line); }
.btn-gold:hover:not(:disabled) { background: #ffd95c; }
.btn-sm { padding: 0.5rem 0.75rem; font-size: 12px; box-shadow: 3px 3px 0 var(--line); }
.blink-hover:hover { animation: blink 0.8s steps(2) infinite; }
.blink { animation: blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0.35; } }
.link-btn { color: var(--cyan); text-decoration: underline; text-underline-offset: 3px; font-size: 13px; }
.chip { font-size: 13px; padding: 0.35rem 0.7rem; background: var(--panel2); border: 2px solid var(--line); }
.chip:hover { border-color: var(--gold); color: var(--gold); }

/* builder */
.hud {
  position: sticky; top: 72px; z-index: 20;
  display: flex; align-items: center; justify-content: space-between; gap: 0.4rem;
  padding: 0.5rem 0.5rem; background: #0e0c24; border-bottom: 3px solid var(--line);
}
.hud .btn-sm { padding: 0.45rem 0.55rem; font-size: 11px; }
@media (min-width: 640px) { .hud { gap: 0.6rem; padding: 0.6rem 0.75rem; } .hud .btn-sm { padding: 0.5rem 0.75rem; font-size: 12px; } }
.bank { flex-shrink: 0; padding: 0.15rem 0.4rem; white-space: nowrap; border: 2px solid var(--gold); color: var(--gold); }
.bank.empty { border-color: var(--green); color: var(--green); }
.coin { display: inline-block; width: 12px; height: 12px; margin-right: 4px; background: currentColor; box-shadow: inset -3px -3px 0 rgb(0 0 0 / 0.3); vertical-align: -1px; }
.tool { font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 12px; padding: 0.4rem 0.55rem; border: 2px solid var(--line-soft); color: var(--muted); }
.tool.on { border-color: var(--gold); color: var(--line); background: var(--gold); }
.tool-sm { padding: 0.4rem 0.3rem; }
@media (max-width: 639px) {
  .hud { gap: 0.25rem; padding: 0.45rem 0.4rem; }
  .hud .btn-sm { padding: 0.45rem 0.45rem; }
  .tool { font-size: 11px; padding: 0.35rem 0.4rem; }
  .tool-sm { padding: 0.35rem 0.2rem; }
}

.shelf { display: flex; gap: 0.5rem; overflow-x: auto; padding: 0 4px 8px 0; }
@media (min-width: 1024px) { .shelf { flex-direction: column; overflow: visible; } }
.cart {
  flex: 0 0 auto; width: 150px; text-align: left; padding: 0.5rem 0.6rem 0.5rem 0.75rem;
  background: var(--panel); border: 3px solid var(--line); box-shadow: 3px 3px 0 var(--line);
  border-left: 8px solid var(--c); cursor: grab; touch-action: pan-x; user-select: none;
}
@media (min-width: 1024px) { .cart { width: 100%; } }
.cart:hover:not(:disabled) { background: var(--panel2); }
.cart:disabled { opacity: 0.35; cursor: not-allowed; }
.cart.used { opacity: 0.3; }
.cart-label { display: block; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cart-meta { display: block; font-size: 11px; color: var(--muted); }

.board { background: #100e28; border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); padding: 0.5rem; transition: outline-color 0.1s; outline: 3px dashed transparent; outline-offset: 3px; }
.board.drop-ready { outline-color: var(--gold); }
.board-row { display: grid; grid-template-columns: 1fr; gap: 0.25rem; padding: 0.35rem 0; border-top: 2px solid var(--line-soft); }
.board-head { border-top: 0; padding-top: 0; }
@media (min-width: 640px) { .board-row { grid-template-columns: 150px 1fr; align-items: center; gap: 0.5rem; } }
.row-label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; position: relative; padding-right: 1.5rem; }
@media (min-width: 640px) { .row-label { flex-direction: column; align-items: flex-start; gap: 0; } }
.board-row:not(.board-head) .row-label { border-left: 5px solid var(--c); padding-left: 0.45rem; }
.row-x { position: absolute; right: 0; top: 0; color: var(--muted); padding: 0.2rem; font-size: 12px; }
.row-x:hover { color: var(--pink); }
.cells { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 3px; }
.head-cell { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 2px; height: 34px; }
.demand { display: block; width: 60%; background: var(--line-soft); }
.demand.hot { background: var(--gold); }
.cell {
  position: relative; height: 48px; background: var(--cell); border: 2px solid var(--line);
  touch-action: none; user-select: none; overflow: hidden; cursor: crosshair;
}
.cell:hover { border-color: var(--ink); }
.cell:focus-visible { outline: 2px solid var(--gold); outline-offset: 1px; }
.stack {
  position: absolute; left: 0; right: 0; bottom: 0; background: var(--c);
  background-image: repeating-linear-gradient(to top, transparent 0 6px, rgb(0 0 0 / 0.35) 6px 8px);
  transition: height 0.08s steps(3);
}
.cell.weak { border-color: var(--orange); }
.cell.weak .stack { opacity: 0.55; }
.cell-n { position: absolute; left: 0; right: 0; top: 2px; font-size: 9px; text-align: center; color: var(--ink); text-shadow: 1px 1px 0 var(--line); }
.empty-board { border: 3px dashed var(--line-soft); padding: 1.75rem 1rem; text-align: center; margin-top: 0.4rem; }
.ghost {
  position: fixed; z-index: 60; pointer-events: none; transform: translate(-50%, -120%);
  background: var(--panel); border: 3px solid var(--line); border-left: 8px solid var(--c); box-shadow: 4px 4px 0 var(--line);
  padding: 0.4rem 0.7rem; font-size: 13px; font-weight: 600; white-space: nowrap; color: var(--ink);
}
.warn { font-size: 13px; color: var(--orange); }
.readout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; min-width: 240px; }
.readout > div:not(.ask) { background: var(--panel); border: 2px solid var(--line); padding: 0.35rem 0.5rem; display: flex; justify-content: space-between; gap: 0.5rem; }
.readout span { font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 10px; color: var(--muted); align-self: center; }
.readout strong { font-variant-numeric: tabular-nums; }
.ask { font-size: 12px; padding: 0.4rem 0.5rem; border: 2px solid var(--pink); color: var(--pink); }
.ask.ok { border-color: var(--green); color: var(--green); }

/* run */
.progress { height: 14px; background: var(--cell); border: 2px solid var(--line); }
.progress span { display: block; height: 100%; background: var(--green); transition: width 0.4s steps(6); }
.tile { display: flex; flex-direction: column; gap: 0.1rem; background: var(--panel); border: 2px solid var(--line); padding: 0.5rem 0.6rem; min-width: 0; }
.tile span { font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tile strong { font-size: 1.05rem; font-variant-numeric: tabular-nums; }
@media (min-width: 640px) { .tile strong { font-size: 1.25rem; } }
.run-bar { display: block; width: 100%; background: var(--cell); transition: height 0.4s steps(5); }
.run-bar.live { background: var(--cyan); background-image: repeating-linear-gradient(to top, transparent 0 6px, rgb(0 0 0 / 0.3) 6px 8px); }
.dialog {
  width: 100%; max-width: 32rem; max-height: calc(100dvh - 2rem); overflow-y: auto;
  background: var(--bg); color: var(--ink); border: 4px solid var(--ink); box-shadow: 0 0 0 4px var(--line), 8px 8px 0 4px var(--line);
  padding: 1rem 1.1rem; font-family: 'Geist Mono Variable', ui-monospace, monospace;
}
.choice { display: block; width: 100%; text-align: left; padding: 0.6rem 0.75rem 0.6rem 1.6rem; position: relative; border: 2px solid var(--line-soft); background: var(--panel); }
.choice:hover, .choice:focus-visible { border-color: var(--gold); }
.choice:hover::before, .choice:focus-visible::before { content: '▶'; position: absolute; left: 0.5rem; top: 0.65rem; color: var(--gold); font-size: 11px; }

/* report */
.score { font-size: clamp(64px, 18vw, 112px); line-height: 1; color: var(--gold); text-shadow: 5px 5px 0 var(--pink), 10px 10px 0 var(--line); }
.grade { font-size: 22px; padding: 0.25rem 0.8rem; background: var(--pink); color: var(--line); border: 3px solid var(--line); }
.share { font-family: inherit; font-size: 13px; white-space: pre-wrap; background: #0e0c24; border: 2px solid var(--line); padding: 0.9rem; margin-bottom: 0.9rem; overflow-x: auto; }
.attr { display: grid; grid-template-columns: 40px 1fr 56px; align-items: center; gap: 0.5rem; font-size: 12px; margin-top: 3px; }
.attr > span:first-child { font-size: 10px; color: var(--muted); }
.track { display: block; }
.attr .bar { display: block; height: 12px; background: var(--muted); min-width: 2px; }
.attr .bar.dash { background: #5b5591; }
</style>
