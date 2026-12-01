<template>
  <div ref="root" class="arcade scroll-mt-24">
    <!-- step bar for the planning stages -->
    <nav v-if="stepIndex >= 0" class="steps" aria-label="Planning steps">
      <button
        v-for="(s, i) in STEPS" :key="s.key" type="button"
        class="px step-btn" :class="{ on: i === stepIndex, done: i < stepIndex }"
        :disabled="i > maxStep" :aria-current="i === stepIndex ? 'step' : undefined"
        @click="stage = s.key"
      ><span class="step-n">{{ i + 1 }}</span><span class="hidden sm:inline">{{ s.label }}</span></button>
    </nav>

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
        <li><span class="px step">1</span> Plan it like a pro</li>
        <li><span class="px step">2</span> Watch it run</li>
        <li><span class="px step">3</span> Optimize in flight</li>
      </ol>

      <div class="flex flex-wrap justify-center gap-3">
        <button type="button" class="btn btn-gold blink-hover" @click="go('briefing')">▶ Press start</button>
        <button v-if="mode === 'daily'" type="button" class="btn" @click="newPractice()">Practice brief</button>
        <template v-else>
          <button type="button" class="btn" @click="newPractice()">Shuffle brief</button>
          <button type="button" class="btn" @click="backToDaily()">Today's brief</button>
        </template>
      </div>
      <p v-if="mode === 'daily' && todaysResult" class="px text-[12px] text-[var(--muted)] mt-5">
        Today's high score: {{ todaysResult.points.toLocaleString('en-US') }} · {{ todaysResult.grade }}
      </p>
    </section>

    <!-- ============================================================ 1. BRIEFING -->
    <section v-else-if="stage === 'briefing'" class="screen">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 class="px screen-title">Review the brief</h2>
        <button type="button" class="btn btn-gold" @click="go('audience')">Pick the audience ▶</button>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
            <div class="stat"><dt>Their audience</dt><dd>{{ brief.audiences[0].label }}</dd></div>
            <div class="stat"><dt>Flight</dt><dd>8 weeks</dd></div>
          </dl>
          <p class="mb-2"><span class="px text-[12px] text-[var(--gold)]">How you score ▸</span> {{ scoringLine }}</p>
          <p class="mb-3"><span class="px text-[12px] text-[var(--gold)]">Timing ▸</span> {{ brief.moment }}</p>
          <div class="speech">
            <p class="px text-[12px] text-[var(--pink)] mb-1">{{ brief.stakeholder }} says</p>
            <p>{{ brief.ask.quote }}</p>
            <p class="text-sm text-[var(--muted)] mt-1">Rule: {{ brief.ask.rule }} (+10% score)</p>
          </div>
        </article>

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
          <p class="px text-[11px] text-[var(--pink)] mt-4 mb-1.5">Competitor activity</p>
          <div class="grid grid-cols-8 gap-1.5 items-end h-10" aria-hidden="true">
            <span v-for="(c, w) in competition" :key="w" class="comp-bar" :style="{ height: `${Math.max(8, c * 100)}%` }"></span>
          </div>
          <p class="text-sm text-[var(--muted)] mt-2">When rivals are loud, your brand ads work less hard. Fight for the peak, or own the quiet weeks.</p>
          <p class="sr-only">Competitor activity by week: {{ competition.map((c, i) => `week ${i + 1} ${Math.round(c * 100)}%`).join(', ') }}.</p>
          <p class="sr-only">Demand by week: {{ brief.demand.map((d, i) => `week ${i + 1} ${d.toFixed(1)}x`).join(', ') }}.</p>
        </article>

        <article class="panel">
          <h3 class="px panel-title">🗂️ Last year's plan</h3>
          <dl class="space-y-3">
            <div><dt class="px text-[11px] text-[var(--muted)]">What they ran</dt><dd>{{ brief.lastYear.plan }}</dd></div>
            <div><dt class="px text-[11px] text-[var(--muted)]">What the dashboard said</dt><dd>{{ brief.lastYear.dashboard }}</dd></div>
            <div><dt class="px text-[11px] text-[var(--pink)]">What really happened</dt><dd>{{ brief.lastYear.reality }}</dd></div>
          </dl>
        </article>

        <article class="panel lg:col-span-2">
          <h3 class="px panel-title">📝 Planner's notes</h3>
          <ul class="space-y-2">
            <li v-for="(n, i) in brief.notes" :key="i" class="flex gap-2"><span class="text-[var(--gold)]" aria-hidden="true">▸</span><span>{{ n }}</span></li>
            <li class="flex gap-2"><span class="text-[var(--gold)]" aria-hidden="true">▸</span><span>Only about {{ usd(searchCapDollars) }}/week of searches exist before your brand work grows them.</span></li>
          </ul>
        </article>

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
                  <th class="py-2 pr-2 font-normal" title="Social chatter it creates">Buzz</th>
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
                  <td class="py-2 pr-2"><Pips :n="buzzPips(ch.buzz)" :label="`Buzz ${buzzPips(ch.buzz)} of 5`" /></td>
                  <td class="py-2"><Pips :n="ratings[ch.key].stamina" :label="`Stamina ${ratings[ch.key].stamina} of 5`" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-sm text-[var(--muted)] mt-3">Below a channel's weekly minimum you get worse inventory: half the impressions for the money.</p>
        </article>
      </div>

      <div class="flex flex-wrap gap-3 mt-6">
        <button type="button" class="btn btn-gold" @click="go('audience')">Pick the audience ▶</button>
      </div>
    </section>

    <!-- ============================================================ 2. AUDIENCE -->
    <section v-else-if="stage === 'audience'" class="screen">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h2 class="px screen-title">Select the audience</h2>
        <button v-if="audienceLocked" type="button" class="btn btn-gold" @click="go('strategy')">Set the strategy ▶</button>
      </div>
      <div class="mission mb-5">
        <p class="px text-[11px] text-[var(--gold)] mb-1">{{ brief.objective === 'awareness' ? 'Awareness brief' : 'Sales brief' }}</p>
        <p v-if="brief.objective === 'sales'">You're scored on <strong>incremental sales</strong>: sales that wouldn't have happened without your ads. A concentrated segment looks efficient, but targeting costs more, misses some of its target, and heavy buyers often buy anyway. Does this brand grow by reaching more of the category, or is the segment the category?</p>
        <p v-else>You're scored on <strong>awareness among {{ brief.audiences[0].label.toLowerCase() }}</strong>. Awareness built outside that market doesn't count. Find the segment that covers the market you're judged on.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3" role="radiogroup" aria-label="Audience">
        <button
          v-for="a in brief.audiences" :key="a.id" type="button" role="radio" :aria-checked="audienceId === a.id"
          class="aud-card" :class="{ on: audienceId === a.id, locked: audienceLocked && audienceId !== a.id }" :disabled="audienceLocked" @click="audienceId = a.id"
        >
          <span class="px text-[11px]" :class="a.id === brief.audiences[0].id ? 'text-[var(--cyan)]' : 'text-[var(--muted)]'">{{ a.id === brief.audiences[0].id ? 'From the brief' : 'Research pick' }}</span>
          <span class="block text-lg font-semibold mt-1">{{ a.label }}</span>
          <span class="block text-sm text-[var(--muted)] mt-1 mb-3">{{ a.note }}</span>

          <span class="block px text-[10px] text-[var(--muted)] mb-1">Exhibit A · purchase panel</span>
          <span class="evidence"><span class="ev-label">Share of the client's buyers</span><span class="ev-track"><span class="ev-bar buy" :style="{ width: `${evidenceOf(a).buyerShare * 100}%` }"></span></span><span class="ev-val">{{ Math.round(evidenceOf(a).buyerShare * 100) }}%</span></span>
          <span class="evidence"><span class="ev-label">Size vs. the brief's audience</span><span class="ev-track"><span class="ev-bar pop" :style="{ width: `${Math.min(1, evidenceOf(a).popShare / 2.5) * 100}%` }"></span></span><span class="ev-val">{{ Math.round(evidenceOf(a).popShare * 100) }}%</span></span>
          <span class="evidence"><span class="ev-label">Covers the client's market</span><span class="ev-track"><span class="ev-bar cov" :style="{ width: `${evidenceOf(a).coverage * 100}%` }"></span></span><span class="ev-val">{{ Math.round(evidenceOf(a).coverage * 100) }}%</span></span>
          <span class="evidence"><span class="ev-label">Targeting accuracy</span><span class="ev-track"><span class="ev-bar acc" :style="{ width: `${targetingAccuracy(brief, a) * 100}%` }"></span></span><span class="ev-val">{{ Math.round(targetingAccuracy(brief, a) * 100) }}%</span></span>

          <span class="block px text-[10px] text-[var(--muted)] mt-3 mb-1">Exhibit B · media buying</span>
          <span class="grid grid-cols-2 gap-1.5 text-left">
            <span class="stat"><span class="dt">People</span><span class="dd">{{ compact(a.universe) }}</span></span>
            <span class="stat"><span class="dt">Targeting cost</span><span class="dd">{{ a.cpm === 1 ? 'Standard' : a.cpm > 1 ? `+${Math.round((a.cpm - 1) * 100)}% CPMs` : `${Math.round((a.cpm - 1) * 100)}% CPMs` }}</span></span>
          </span>
          <span class="block text-[11px] text-[var(--muted)] mt-2">Best reached on {{ topChannelsFor(a) }}.</span>
        </button>
      </div>

      <div v-if="!audienceLocked" class="flex flex-wrap items-center gap-3 mt-5">
        <button type="button" class="btn btn-gold" :disabled="!audienceId" @click="lockAudience()">{{ audienceId ? `Lock in: ${audience.label}` : 'Pick a segment' }}</button>
        <span class="text-sm text-[var(--muted)]">Once you lock it in, your strategy director will tell you what they think. No take-backs.</span>
      </div>
      <div v-else-if="audienceVerdict" class="verdict mt-5" :class="`g-${audienceVerdict.grade}`">
        <p class="px text-[12px] mb-1">{{ GRADE_LABEL[audienceVerdict.grade] }}<span v-if="audienceVerdict.points" class="ml-2">{{ audienceVerdict.points }}</span></p>
        <p>{{ audienceVerdict.why }}</p>
        <button type="button" class="btn btn-gold mt-3" @click="go('strategy')">Set the strategy ▶</button>
      </div>
    </section>

    <!-- ============================================================ 3. STRATEGY -->
    <section v-else-if="stage === 'strategy'" class="screen">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h2 class="px screen-title">Decide the strategy</h2>
        <button type="button" class="btn btn-gold" :disabled="!rows.length" @click="go('tactics')">Set the tactics ▶</button>
      </div>
      <p class="text-[var(--muted)] mb-5">Drag channels into the funnel to give each one a job (or tap a channel to drop it into its best role). Up to six. Tags show what each channel is naturally good at.</p>

      <p class="px text-[11px] text-[var(--muted)] mb-2">Channels</p>
      <div class="shelf shelf-wide mb-5">
        <button
          v-for="ch in CHANNELS" :key="ch.key" type="button" class="cart"
          :class="{ used: rows.includes(ch.key) }" :style="{ '--c': color(ch.key) }"
          :disabled="rows.includes(ch.key) || rows.length >= 6"
          :aria-label="`Add ${ch.name} as ${ROLE_BY_KEY[ch.goodRoles[0]].name}`"
          @pointerdown="startCartDrag($event, ch.key)"
          @keydown.enter.prevent="addChannel(ch.key)"
          @keydown.space.prevent="addChannel(ch.key)"
        >
          <span class="cart-label"><span aria-hidden="true">{{ ch.emoji }}</span> {{ ch.name }}</span>
          <span class="cart-meta">Reach {{ Math.round(ch.fit[audience.key] * 100) }}% · ${{ ch.cpm }}</span>
          <span class="flex gap-1 mt-1"><span v-for="r in ch.goodRoles" :key="r" class="role-tag px" :class="`r-${r}`">{{ ROLE_SHORT[r] }}</span></span>
        </button>
      </div>

      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div
          v-for="r in ROLES" :key="r.key" class="lane" :class="[`r-${r.key}`, { hot: ghost && overLane === r.key }]" :data-lane="r.key"
        >
          <p class="px lane-title">{{ r.name }}</p>
          <p class="text-xs text-[var(--muted)] mb-3">{{ r.blurb }}</p>
          <div class="space-y-2 min-h-[64px]">
            <div v-for="k in lanes[r.key]" :key="k" class="lane-chip" :style="{ '--c': color(k) }">
              <span class="truncate"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
              <span v-if="!CHANNEL_BY_KEY[k].goodRoles.includes(r.key)" class="text-[10px] text-[var(--orange)] px whitespace-nowrap" title="Not this channel's strength: 20% less effective">Off-role</span>
              <span class="flex gap-0.5 ml-auto shrink-0">
                <button type="button" class="chip-btn" :disabled="r.key === 'awareness'" :aria-label="`Move ${CHANNEL_BY_KEY[k].name} up the funnel`" @click="moveLane(k, -1)">◀</button>
                <button type="button" class="chip-btn" :disabled="r.key === 'conversion'" :aria-label="`Move ${CHANNEL_BY_KEY[k].name} down the funnel`" @click="moveLane(k, 1)">▶</button>
                <button type="button" class="chip-btn" :aria-label="`Remove ${CHANNEL_BY_KEY[k].name}`" @click="removeChannel(k)">✕</button>
              </span>
            </div>
            <p v-if="!lanes[r.key].length" class="text-xs text-[var(--muted)] italic text-center py-4 border-2 border-dashed border-[var(--line-soft)]">Drop channels here</p>
          </div>
        </div>
      </div>
      <p v-if="funnelHint" class="text-sm text-[var(--orange)] mt-4">⚠ {{ funnelHint }}</p>
    </section>

    <!-- ============================================================ 4. TACTICS -->
    <section v-else-if="stage === 'tactics'" class="screen">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h2 class="px screen-title">Set the tactics</h2>
        <button type="button" class="btn btn-gold" @click="go('budget')">Budgets & flights ▶</button>
      </div>
      <p class="text-[var(--muted)] mb-2">For each channel, choose where it runs, when it runs, and which creative idea it carries.</p>
      <p class="text-sm mb-5" :class="distinctCreatives <= 2 ? 'text-[var(--green)]' : distinctCreatives >= 4 ? 'text-[var(--orange)]' : 'text-[var(--muted)]'">
        {{ distinctCreatives }} creative idea{{ distinctCreatives === 1 ? '' : 's' }} across the plan.
        {{ distinctCreatives <= 2 ? 'Integrated campaign: +10% brand effect.' : distinctCreatives >= 4 ? 'Fragmented: −10% brand effect. Fewer ideas reinforce each other.' : 'Running one or two ideas everywhere would reinforce them.' }}
        <span class="text-[var(--muted)]">But the same idea everywhere also wears out faster.</span>
      </p>

      <div class="space-y-4">
        <article v-for="k in rows" :key="k" class="panel tactic-card" :style="{ '--c': color(k) }">
          <header class="flex flex-wrap items-center gap-2 mb-3">
            <span class="text-lg font-semibold"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
            <span class="role-tag px" :class="`r-${tactics[k]!.role}`">{{ ROLE_BY_KEY[tactics[k]!.role].name }}</span>
          </header>

          <p class="px text-[11px] text-[var(--muted)] mb-1.5">Property</p>
          <div class="opts mb-3" role="radiogroup" :aria-label="`${CHANNEL_BY_KEY[k].name} property`">
            <button v-for="p in PROPERTIES[k]" :key="p.id" type="button" role="radio" :aria-checked="tactics[k]!.property === p.id" class="opt" :class="{ on: tactics[k]!.property === p.id }" @click="tactics[k]!.property = p.id">
              <span class="font-semibold block text-sm">{{ p.name }}</span>
              <span class="block text-xs text-[var(--muted)]">{{ p.blurb }}</span>
              <span class="flex flex-wrap gap-1 mt-1.5"><span v-for="t in effectTags(p, k)" :key="t.label" class="eff" :class="t.cls">{{ t.label }}</span></span>
            </button>
          </div>

          <template v-if="DAYPART_CHANNELS.includes(k)">
            <p class="px text-[11px] text-[var(--muted)] mb-1.5">Daypart mix</p>
            <div class="opts mb-3" role="radiogroup" :aria-label="`${CHANNEL_BY_KEY[k].name} daypart`">
              <button v-for="d in DAYPARTS" :key="d.key" type="button" role="radio" :aria-checked="tactics[k]!.daypart === d.key" class="opt" :class="{ on: tactics[k]!.daypart === d.key }" @click="tactics[k]!.daypart = d.key">
                <span class="font-semibold block text-sm">{{ d.name }}</span>
                <span class="block text-xs text-[var(--muted)]">{{ d.blurb }}</span>
                <span v-if="d.bestFor.includes(audience.key)" class="eff up mt-1.5 inline-block">Great for this audience</span>
              </button>
            </div>
          </template>

          <p class="px text-[11px] text-[var(--muted)] mb-1.5">Creative · {{ FORMAT_LABEL[CHANNEL_FORMAT[k]] }}</p>
          <div class="creatives" role="radiogroup" :aria-label="`${CHANNEL_BY_KEY[k].name} creative`">
            <button v-for="c in conceptsFor(brief, k)" :key="c.id" type="button" role="radio" :aria-checked="tactics[k]!.creative === c.id" class="concept" :class="{ on: tactics[k]!.creative === c.id }" @click="tactics[k]!.creative = c.id">
              <span class="concept-thumb" aria-hidden="true">{{ c.emoji }}</span>
              <span class="min-w-0">
                <span class="font-semibold block">{{ c.name }}</span>
                <span class="block text-xs text-[var(--muted)] italic">{{ c.logline }}</span>
                <span class="block text-xs mt-1.5"><span class="px text-[10px] text-[var(--cyan)]">On {{ CHANNEL_BY_KEY[k].name }} ▸</span> {{ c.executions[CHANNEL_FORMAT[k]] }}</span>
                <span class="flex flex-wrap gap-1 mt-2 items-center">
                  <span class="eff">{{ MESSAGE_BY_KEY[c.message].name }}</span>
                  <span v-for="t in creativeTags(c, k)" :key="t.label" class="eff" :class="t.cls">{{ t.label }}</span>
                </span>
                <span class="flex items-center gap-1.5 mt-1.5 text-[11px] text-[var(--muted)]" :title="`Focus group with ${audience.label}. Small sample: treat it as a hint.`">
                  Focus group <Pips :n="focusGroup(c)" :label="`Focus group ${focusGroup(c)} of 5`" />
                </span>
              </span>
            </button>
          </div>
        </article>
      </div>

      <div class="flex flex-wrap gap-3 mt-6">
        <button type="button" class="btn btn-gold" @click="go('budget')">Budgets & flights ▶</button>
      </div>
    </section>

    <!-- ============================================================ 5. BUDGET -->
    <section v-else-if="stage === 'budget'" class="screen !p-0">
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
        <button type="button" class="btn btn-gold btn-sm shrink-0 whitespace-nowrap" :disabled="!canLaunch" aria-label="Launch campaign" @click="goLive()"><span class="sm:hidden">Go ▶</span><span class="hidden sm:inline">Launch ▶</span></button>
      </div>

      <div class="p-3 sm:p-5">
        <p class="board-hint">
          <span><strong>{{ tool === 'place' ? 'Tap or click' : 'Erase mode:' }}</strong> {{ tool === 'place' ? `a week to add ${brush} block${brush === 1 ? '' : 's'}` : `tap a week to remove ${brush} block${brush === 1 ? '' : 's'}` }}. Drag to paint across weeks.</span>
          <span class="hidden sm:inline">Right-click a week to remove blocks.</span>
          <span>Use ↺ to clear a row, or <button type="button" class="link-btn" @click="clearBoard()">clear the board</button>.</span>
        </p>
        <div class="board">
          <div class="board-row board-head">
            <div class="row-label px text-[10px] text-[var(--muted)]">Week</div>
            <div class="cells">
              <div v-for="(d, w) in brief.demand" :key="w" class="head-cell" :title="brief.weekLabels[w] ? `${brief.weekLabels[w]} · demand ×${d.toFixed(1)}` : `Demand ×${d.toFixed(1)}`">
                <span class="px text-[10px]" :class="d >= 1.3 ? 'text-[var(--gold)]' : 'text-[var(--muted)]'">{{ d >= 1.3 ? '★' : '' }}W{{ w + 1 }}</span>
                <span class="demand" :class="{ hot: d >= 1.3 }" :style="{ height: `${(d / maxDemand) * 14}px` }"></span>
              </div>
            </div>
          </div>

          <div v-for="k in rows" :key="k" class="board-row" :style="{ '--c': color(k) }">
            <div class="row-label">
              <span class="truncate text-[13px]"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
              <span class="text-[11px] text-[var(--muted)] tabular-nums">{{ usd(rowDollars(k)) }} · {{ Math.round(rowShare(k) * 100) }}%</span>
              <button type="button" class="row-x" :disabled="!rowDollars(k)" :aria-label="`Clear ${CHANNEL_BY_KEY[k].name}`" title="Clear this row" @click="clearRow(k)">↺</button>
            </div>
            <div class="cells">
              <button
                v-for="(n, w) in blocks[k]" :key="w" type="button" class="cell"
                :class="{ filled: n > 0, weak: n > 0 && n * blockValue < CHANNEL_BY_KEY[k].minWeekly }"
                data-cell :data-k="k" :data-w="w"
                :aria-label="`${CHANNEL_BY_KEY[k].name} week ${w + 1}: ${n} blocks. Press to ${tool === 'place' ? 'add' : 'remove'} ${brush}.`"
                @pointerdown="startPaint($event, k, w)"
                @contextmenu.prevent
                @keydown.enter.prevent="applyTool(k, w)"
                @keydown.space.prevent="applyTool(k, w)"
                @keydown.delete.prevent="applyTool(k, w, 'erase')"
                @keydown.backspace.prevent="applyTool(k, w, 'erase')"
              >
                <span class="stack" :style="{ height: `${Math.min(100, (n / cellScale) * 100)}%` }"></span>
                <span v-if="n" class="cell-n tabular-nums">{{ kShort(n * blockValue) }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="grid gap-3 md:grid-cols-[1fr_auto] mt-4 items-start">
          <div class="space-y-2">
            <p v-if="emptyRows.length" class="warn">⚠ {{ emptyRows.join(', ') }} {{ emptyRows.length === 1 ? 'has' : 'have' }} no budget and won't run.</p>
            <p v-if="weakRows.length" class="warn">⚠ {{ weakRows.join(', ') }}: orange weeks are below the channel's minimum. You'll get half the impressions there.</p>
            <p v-if="searchOverCap" class="warn">⚠ Search is above the ~{{ usd(searchCapDollars) }}/week of searches that exist before brand work kicks in.</p>
            <p v-if="bank > 0" class="text-sm text-[var(--muted)]">
              Place all {{ TOTAL_BLOCKS }} blocks to launch.
              <button type="button" class="link-btn" @click="spreadLeftovers()">Spread the {{ bank }} left across your blocks</button>
            </p>
            <p class="text-xs text-[var(--muted)]">Every block you place comes out of the budget bank; erase a block and it goes back.</p>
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
    </section>

    <!-- ============================================================ GO LIVE -->
    <section v-else-if="stage === 'golive'" class="screen py-14">
      <div class="max-w-md mx-auto">
        <p class="px text-[var(--cyan)] text-sm mb-4">Trafficking the campaign…</p>
        <ul class="space-y-2 font-mono">
          <li v-for="(l, i) in GOLIVE_LINES" :key="i" :class="i < goLiveStep ? 'opacity-100' : 'opacity-0'" class="transition-opacity">
            <span class="text-[var(--green)]">✔</span> {{ l }}
          </li>
        </ul>
        <p v-if="countdown > 0" class="px text-center text-7xl text-[var(--gold)] mt-8 countdown" aria-live="polite">{{ countdown }}</p>
      </div>
    </section>

    <!-- ============================================================ RUN -->
    <section v-else-if="stage === 'run'" class="screen">
      <div class="flex items-start justify-between gap-3 mb-4">
        <div class="min-w-0">
          <p class="px text-[11px] text-[var(--green)] truncate">● On air · {{ brief.client }}</p>
          <h3 class="px text-3xl sm:text-4xl mt-1">Week {{ Math.min(run.week + (run.week < WEEKS ? 1 : 0), WEEKS) }}/{{ WEEKS }}</h3>
        </div>
        <div class="text-right shrink-0">
          <p class="px text-[10px] text-[var(--muted)]">Score</p>
          <p class="px text-2xl sm:text-3xl text-[var(--gold)] tabular-nums">{{ livePoints.toLocaleString('en-US') }}</p>
        </div>
      </div>

      <div class="flex items-center gap-2 mb-5">
        <div class="progress flex-1"><span :style="{ width: `${(run.week / WEEKS) * 100}%` }"></span></div>
        <button type="button" class="tool" :class="{ on: auto }" :aria-pressed="auto" title="Play the weeks automatically" @click="auto = !auto">{{ auto ? '⏸ Auto' : '▶ Auto' }}</button>
      </div>

      <!-- This week's report -->
      <article v-if="run.week === 0" class="panel week-card mb-5">
        <p class="px text-[11px] text-[var(--cyan)] mb-1">Campaign is live</p>
        <p class="mb-3">Your plan is trafficked and the first impressions are about to serve. Each week you'll get a report on what happened and why. Take your time with it.</p>
        <button type="button" class="btn btn-gold" @click="nextWeek()">▶ Run week 1</button>
      </article>
      <article v-else class="panel week-card mb-5" aria-live="polite">
        <div class="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h4 class="px text-lg text-[var(--gold)]">Week {{ run.week }} report<span v-if="brief.weekLabels[run.week - 1]" class="text-[var(--muted)] text-sm"> · {{ brief.weekLabels[run.week - 1] }}</span></h4>
          <span class="text-sm tabular-nums text-[var(--muted)]">
            {{ int(runResult?.weeks[run.week - 1]?.trueConv ?? 0) }} incremental {{ brief.unit }} ·
            {{ compact(runResult?.weeks[run.week - 1]?.mentions ?? 0) }} mentions
          </span>
        </div>
        <ul class="space-y-2 mb-4">
          <li v-for="(l, i) in story(run.week - 1)" :key="i" class="story" :class="`t-${l.tone}`"><span aria-hidden="true">{{ l.icon }}</span><span>{{ l.text }}</span></li>
        </ul>
        <div class="overflow-x-auto -mx-1 px-1 mb-4">
          <table class="w-full text-xs min-w-[520px]">
            <thead>
              <tr class="px text-[10px] text-[var(--muted)] text-left">
                <th class="py-1 pr-2 font-normal">Channel</th>
                <th class="py-1 pr-2 font-normal">Spend</th>
                <th class="py-1 pr-2 font-normal">Real {{ brief.unit.split(' ')[0] }}</th>
                <th class="py-1 pr-2 font-normal">Platform says</th>
                <th class="py-1 pr-2 font-normal">Creative</th>
                <th class="py-1 font-normal">Freshness</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in runResult?.weeks[run.week - 1]?.diag.channels ?? []" :key="c.k" class="border-t border-[var(--line-soft)]">
                <td class="py-1.5 pr-2 whitespace-nowrap"><span aria-hidden="true">{{ CHANNEL_BY_KEY[c.k].emoji }}</span> {{ CHANNEL_BY_KEY[c.k].name }}</td>
                <td class="py-1.5 pr-2 tabular-nums" :class="c.belowMin ? 'text-[var(--orange)]' : ''">{{ usd(c.spend) }}</td>
                <td class="py-1.5 pr-2 tabular-nums">{{ int(c.trueConv) }}</td>
                <td class="py-1.5 pr-2 tabular-nums text-[var(--muted)]">{{ int(c.dashConv) }}</td>
                <td class="py-1.5 pr-2">{{ getConcept(brief, c.creative).name }}</td>
                <td class="py-1.5"><span class="fresh"><span :style="{ width: `${Math.min(c.channelWear, c.creativeWear) * 100}%` }" :class="Math.min(c.channelWear, c.creativeWear) < 0.75 ? 'worn' : ''"></span></span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <button v-if="run.week < WEEKS" type="button" class="btn btn-gold" :disabled="!!pendingEvent || review" @click="nextWeek()">▶ Run week {{ run.week + 1 }}</button>
        <button v-else type="button" class="btn btn-gold" @click="nextWeek()">▶ See the wrap report</button>
      </article>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <p class="px text-[11px] text-[var(--muted)] mb-2">Delivery</p>
          <div class="grid grid-cols-2 gap-2">
            <div class="tile"><span>Spend</span><strong>{{ usd(live.spend) }} <small class="text-[var(--muted)] font-normal">/ {{ usd(brief.budget) }}</small></strong></div>
            <div class="tile"><span>Impressions</span><strong>{{ compact(live.impressions) }}</strong></div>
            <div class="tile"><span>Reach</span><strong>{{ live.reachPct.toFixed(0) }}%</strong></div>
            <div class="tile"><span>Frequency</span><strong>{{ live.frequency.toFixed(1) }}</strong></div>
          </div>
          <p class="px text-[11px] text-[var(--muted)] mt-4 mb-2">Platforms report (last-click)</p>
          <div class="tile"><span>{{ capitalize(brief.unit) }}</span><strong>{{ int(live.dashConv) }}</strong></div>
        </div>
        <div>
          <p class="px text-[11px] text-[var(--muted)] mb-2">Real world</p>
          <div class="grid grid-cols-2 gap-2">
            <div class="tile col-span-2"><span>{{ capitalize(brief.unit) }} · client's own data</span><strong>{{ int(live.pos) }}</strong><em class="text-[11px] text-[var(--muted)] not-italic">Includes sales you'd have had anyway</em></div>
            <div class="tile"><span>Brand tracker</span><strong>{{ live.tracker === null ? '—' : `+${live.tracker.toFixed(1)} pts` }}</strong><em class="text-[11px] text-[var(--muted)] not-italic">Survey every 2 weeks</em></div>
            <div class="tile"><span>Buzz</span><strong>{{ compact(live.mentions) }}</strong><em class="text-[11px] text-[var(--muted)] not-italic">Mentions so far</em></div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 items-end h-24 sm:h-32 mt-5 mb-1" aria-hidden="true">
        <div v-for="w in WEEKS" :key="w" class="h-full flex flex-col justify-end">
          <span class="run-bar" :class="{ live: w - 1 < run.week }" :style="{ height: `${w - 1 < run.week ? Math.max(4, (posWeek(w - 1) / posMax) * 100) : 4}%` }"></span>
        </div>
      </div>
      <div class="grid grid-cols-8 gap-1.5 sm:gap-2 mb-1">
        <span v-for="w in WEEKS" :key="w" class="px text-[10px] text-center text-[var(--muted)]">W{{ w }}</span>
      </div>
      <p class="text-xs text-[var(--muted)]">{{ capitalize(brief.unit) }} by week, from the client's own data.</p>

      <details v-if="run.week > 1" class="mt-5 panel">
        <summary class="px text-[12px] text-[var(--cyan)] cursor-pointer">Earlier weeks</summary>
        <div class="space-y-3 mt-3">
          <div v-for="w in run.week - 1" :key="w">
            <p class="px text-[11px] text-[var(--muted)] mb-1">Week {{ w }}</p>
            <ul class="space-y-1 text-sm">
              <li v-for="(l, i) in story(w - 1)" :key="i" class="story" :class="`t-${l.tone}`"><span aria-hidden="true">{{ l.icon }}</span><span>{{ l.text }}</span></li>
              <li v-for="(l, i) in run.log.filter((x) => x.week === w - 1)" :key="`log${i}`" class="story t-info"><span aria-hidden="true">📌</span><span>{{ l.text }}</span></li>
            </ul>
          </div>
        </div>
      </details>

      <!-- Optimization review -->
      <div v-if="review" class="fixed inset-0 z-50 overflow-y-auto bg-black/70 flex items-start sm:items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="rv-title">
        <div class="dialog dialog-wide">
          <p class="px text-[11px] text-[var(--cyan)] mb-1">Optimization review · after week {{ run.week }}</p>
          <h4 id="rv-title" class="text-xl font-semibold mb-1">How's it going?</h4>
          <p class="text-sm text-[var(--muted)] mb-4">Re-weight what's left of the budget, swap creative or properties, or pause a channel. Changes apply from week {{ run.week + 1 }}. Your research team now has in-market reads on every creative idea (shown in the creative menus). A new creative starts fresh. The platform numbers are still last-click.</p>

          <div class="space-y-3">
            <div v-for="k in reviewRows" :key="k" class="review-row" :style="{ '--c': color(k) }">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
                <span class="font-semibold"><span aria-hidden="true">{{ CHANNEL_BY_KEY[k].emoji }}</span> {{ CHANNEL_BY_KEY[k].name }}</span>
                <span class="text-xs text-[var(--muted)] tabular-nums">
                  {{ usd(runSoFar(k).spend) }} spent · platform {{ int(runSoFar(k).dash) }} {{ brief.unit.split(' ')[0] }} ·
                  <span :class="runSoFar(k).fresh < 0.75 ? 'text-[var(--orange)]' : ''">{{ Math.round(runSoFar(k).fresh * 100) }}% fresh{{ runSoFar(k).fresh < 0.75 ? ' ⚠' : '' }}</span> ·
                  {{ compact(runSoFar(k).mentions) }} mentions
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 items-center">
                <label class="flex items-center gap-2 text-xs">
                  <span class="px text-[10px] text-[var(--muted)] w-16 shrink-0">Budget left</span>
                  <input v-model.number="reviewWeights[k]" type="range" min="0" max="100" step="5" class="flex-1 accent-[var(--gold)]" :aria-label="`${CHANNEL_BY_KEY[k].name} share of remaining budget`" />
                  <span class="tabular-nums w-14 text-right">{{ reviewWeights[k] === 0 ? 'Paused' : usd(reviewDollars(k)) }}</span>
                </label>
                <select v-model="reviewTactics[k]!.creative" class="sel" :aria-label="`${CHANNEL_BY_KEY[k].name} creative`">
                  <option v-for="c in conceptsFor(brief, k)" :key="c.id" :value="c.id">{{ c.name }} · {{ inMarket(c) }}</option>
                </select>
                <select v-model="reviewTactics[k]!.property" class="sel" :aria-label="`${CHANNEL_BY_KEY[k].name} property`">
                  <option v-for="p in PROPERTIES[k]" :key="p.id" :value="p.id">{{ p.name }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 mt-5">
            <button type="button" class="btn btn-gold" @click="applyReview()">Apply & continue ▶</button>
            <button type="button" class="btn" @click="skipReview()">No changes</button>
          </div>
        </div>
      </div>

      <!-- Event dialog -->
      <div v-if="pendingEvent && !review" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ev-title">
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
      <p class="text-sm text-[var(--muted)] mt-3">Comparing your plan with 800 other planners'.</p>
    </section>

    <!-- ============================================================ REPORT -->
    <section v-else-if="stage === 'report' && report" class="screen space-y-5">
      <div class="panel text-center">
        <p class="px text-[11px] text-[var(--muted)] mb-3">Wrap report · {{ brief.emoji }} {{ brief.client }}</p>
        <p class="px score">{{ report.score.points.toLocaleString('en-US') }}</p>
        <p class="px text-[var(--muted)] text-sm mt-1 mb-3">points · par is 10,000</p>
        <p class="px grade inline-block">{{ report.score.grade }}</p>
        <p class="mt-3 text-lg">{{ verdict }}</p>
        <p v-if="report.score.pct !== undefined" class="text-sm text-[var(--muted)] mt-1">Better than {{ Math.round(report.score.pct * 100) }}% of planners on this brief.</p>
        <p v-if="newHigh" class="px text-[var(--green)] text-sm mt-2 blink">New high score!</p>
      </div>

      <div class="panel">
        <h3 class="px panel-title">🏆 Where the points came from</h3>
        <div class="space-y-3">
          <div v-for="o in outcomeRows" :key="o.key">
            <div class="flex items-baseline justify-between text-sm mb-1">
              <span class="font-semibold">{{ o.label }} <span class="text-[var(--muted)] font-normal">· {{ o.value }}</span></span>
              <span class="tabular-nums">{{ o.ratio.toFixed(2) }}× par · <span class="text-[var(--gold)]">{{ o.points.toLocaleString('en-US') }} pts</span></span>
            </div>
            <div class="par-track"><span class="par-bar" :style="{ width: `${Math.min(100, (o.ratio / outcomeMax) * 100)}%`, background: o.color }"></span><span class="par-line" :style="{ left: `${(1 / outcomeMax) * 100}%` }"></span></div>
          </div>
          <p class="text-sm text-[var(--muted)]">
            Client: {{ report.score.askMet ? `${brief.stakeholder} got what they asked for (+10%).` : `${brief.stakeholder} wanted: ${brief.ask.rule.toLowerCase()}.` }}
            <template v-if="mood !== 0"> In-flight calls: {{ mood > 0 ? '+' : '' }}{{ mood * 3 }}%.</template>
          </p>
        </div>
      </div>

      <div class="panel">
        <h3 class="px panel-title">🧾 Decision scorecard</h3>
        <p class="text-sm text-[var(--muted)] mb-4">
          We re-ran your campaign with each decision swapped for the alternatives, everything else held the same.
          <span class="whitespace-nowrap">{{ gradeCounts.best }} best call{{ gradeCounts.best === 1 ? '' : 's' }}</span> ·
          <span class="whitespace-nowrap">{{ gradeCounts.good }} good</span> ·
          <span class="whitespace-nowrap">{{ gradeCounts.missed + gradeCounts.costly }} to rethink</span>
        </p>
        <div class="space-y-4">
          <section v-for="sec in scoreSections" :key="sec.title" class="sc-section">
            <p class="px text-[12px] text-[var(--cyan)] mb-2">{{ sec.title }}</p>
            <div v-if="sec.items.some((v) => v.grade === 'best')" class="flex flex-wrap gap-1.5 mb-2">
              <span v-for="v in sec.items.filter((x) => x.grade === 'best')" :key="v.area + v.yours" class="sc-chip" :title="v.why">✔ {{ AREA_LABEL[v.area] }}<span class="text-[var(--muted)]"> · {{ v.yours }}</span></span>
            </div>
            <div v-for="v in sec.items.filter((x) => x.grade !== 'best')" :key="v.area + v.yours" class="sc-row" :class="`g-${v.grade}`">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span><span class="px text-[10px] sc-badge">{{ GRADE_LABEL[v.grade] }}</span> <strong>{{ AREA_LABEL[v.area] }}</strong> <span class="text-[var(--muted)]">· {{ v.yours }}</span></span>
                <span class="tabular-nums text-sm">→ {{ v.better }} <span class="text-[var(--gold)] whitespace-nowrap">+{{ v.delta.toLocaleString('en-US') }} pts</span></span>
              </div>
              <p class="text-xs text-[var(--muted)] mt-1">{{ v.why }}</p>
            </div>
          </section>
        </div>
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
          Platforms claimed {{ int(report.result.dashConv) }} {{ brief.unit }} with last-click attribution.
          The incrementality read (what wouldn't have happened without the ads) says {{ int(report.result.trueConv) }}.
          {{ planKeys(report.finalPlan).some((k) => k === 'search' || k === 'retail') ? 'Search and retail take credit for sales other channels created, while brand channels do the work and get almost none.' : 'Last-click hands the credit to whatever was touched last, and brand channels get almost none of it.' }}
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

      <div class="panel">
        <h3 class="px panel-title">🗺️ Your plan</h3>
        <p class="mb-3"><span class="px text-[11px] text-[var(--muted)]">Audience ▸</span> {{ audience.label }} ({{ compact(audience.universe) }})</p>
        <div class="space-y-2 mb-4">
          <div v-for="row in planSummary" :key="row.key" class="grid grid-cols-[110px_1fr] sm:grid-cols-[150px_1fr] gap-2 text-sm items-start">
            <span class="truncate font-semibold"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
            <span class="text-[var(--muted)]">{{ row.text }}</span>
          </div>
        </div>
        <div class="space-y-1.5">
          <div v-for="row in flowRows(report.finalPlan)" :key="row.key" class="grid grid-cols-[96px_1fr_36px] items-center gap-2 text-xs">
            <span class="truncate"><span aria-hidden="true">{{ CHANNEL_BY_KEY[row.key].emoji }}</span> {{ CHANNEL_BY_KEY[row.key].name }}</span>
            <span class="grid grid-cols-8 gap-0.5">
              <span v-for="(v, w) in row.weeks" :key="w" class="h-5" :style="v ? { background: color(row.key), opacity: 0.3 + 0.7 * (v / flowMax) } : { background: 'var(--cell)' }"></span>
            </span>
            <span class="text-right tabular-nums">{{ Math.round(row.share * 100) }}%</span>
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

    <!-- drag ghost (strategy) -->
    <div v-if="ghost" class="ghost" :style="{ left: `${ghost.x}px`, top: `${ghost.y}px`, '--c': color(ghost.key) }" aria-hidden="true">
      {{ CHANNEL_BY_KEY[ghost.key].emoji }} {{ CHANNEL_BY_KEY[ghost.key].name }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, nextTick, onBeforeUnmount, reactive, ref, shallowRef, watch } from 'vue';
import {
  AUDIENCE_NOTES, BRIEFS, CHANNELS, CHANNEL_BY_KEY, CHANNEL_FORMAT, DAYPARTS, DAYPART_BY_KEY, DAYPART_CHANNELS, FORMAT_LABEL, MESSAGE_BY_KEY,
  PROPERTIES, ROLES, ROLE_BY_KEY, WEEKS, WEIGHTS,
  COMPETITION, blendedCpm, calibrate, channelRatings, clonePlan, comparisonField, conceptsFor, defaultTactic, drawEvents, emptyMods,
  audienceEvidence, audienceRightCall, audienceVerdicts, audienceWhy, targetingAccuracy, decisionScorecard, gradeFor, pointsFor,
  getConcept, hashString, parResult, planKeys, planTotal, resonanceOf, scoreRun, searchCapacity, simulate, sum,
} from './mediaPlanModel';
import type { AudienceOption, ChannelKey, Concept, Grade, Verdict, EventChoice, GameEvent, Modifiers, Plan, Property, Role, Setup, SimResult, Tactic, Tactics } from './mediaPlanModel';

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
const buzzPips = (b: number) => 1 + Math.min(4, Math.floor(b / 0.2));
const ROLE_SHORT: Record<Role, string> = { awareness: 'Aware', consideration: 'Consider', conversion: 'Convert' };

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
const competition = computed(() => COMPETITION[brief.value.id] ?? Array(WEEKS).fill(0.4));
const cal = computed(() => calibrate(brief.value));
const par = computed(() => parResult(brief.value));

interface DailyBest { points: number; grade: string }
function readToday(): DailyBest | null {
  try {
    const v = JSON.parse(localStorage.getItem(`mpg:daily:${dateKey}`) ?? 'null');
    return v && typeof v.points === 'number' ? v : null;
  } catch { return null; }
}
const todaysResult = ref(readToday());

const scoringLine = computed(() => {
  const w = WEIGHTS[brief.value.objective];
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return `Points for every incremental ${brief.value.unit.replace(/s(\s|$)/, '$1')} (${pct(w.sales)}), every point of awareness (${pct(w.aware)}) and every bit of buzz (${pct(w.buzz)}). Matching an average plan scores 10,000. There's no cap.`;
});

// ---------------------------------------------------------------- stages
type Stage = 'title' | 'briefing' | 'audience' | 'strategy' | 'tactics' | 'budget' | 'golive' | 'run' | 'crunch' | 'report';
const STEPS: { key: Stage; label: string }[] = [
  { key: 'briefing', label: 'Brief' },
  { key: 'audience', label: 'Audience' },
  { key: 'strategy', label: 'Strategy' },
  { key: 'tactics', label: 'Tactics' },
  { key: 'budget', label: 'Budget' },
];
const stage = ref<Stage>('title');
const maxStep = ref(0);
const stepIndex = computed(() => STEPS.findIndex((s) => s.key === stage.value));
const root = ref<HTMLElement | null>(null);
watch(stage, (s) => {
  const i = STEPS.findIndex((x) => x.key === s);
  if (i > maxStep.value) maxStep.value = i;
  nextTick(() => {
    const el = root.value;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
function go(s: Stage) {
  if (s === 'briefing' && stage.value === 'title') track('game_started');
  stage.value = s;
}

function resetPlan() {
  audienceId.value = '';
  audienceLocked.value = false;
  audienceVerdict.value = null;
  for (const r of ROLES) lanes[r.key] = [];
  for (const k of Object.keys(tactics) as ChannelKey[]) delete tactics[k];
  for (const k of Object.keys(blocks) as ChannelKey[]) delete blocks[k];
  maxStep.value = 0;
}
function newPractice() {
  stopTimers();
  let i = Math.floor(Math.random() * BRIEFS.length);
  if (i === briefIndex.value) i = (i + 1) % BRIEFS.length;
  mode.value = 'practice';
  briefIndex.value = i;
  seed.value = Math.floor(Math.random() * 2 ** 31);
  resetPlan();
  stage.value = 'title';
}
function backToDaily() {
  stopTimers();
  mode.value = 'daily';
  briefIndex.value = dailyIndex;
  seed.value = hashString(`events:${dateKey}`);
  resetPlan();
  stage.value = 'title';
}

// ---------------------------------------------------------------- 2. audience
const audienceId = ref('');
const audience = computed(() => brief.value.audiences.find((a) => a.id === audienceId.value) ?? brief.value.audiences[0]);
const audienceLocked = ref(false);
const audienceVerdict = ref<{ grade: Grade; why: string; points: string } | null>(null);
const GRADE_LABEL: Record<Grade, string> = { best: '✔ Best call', good: '👍 Good call', missed: '⚠ Missed points', costly: '✖ Costly' };
const evidenceOf = (a: AudienceOption) => audienceEvidence(brief.value, a);
const topChannelsFor = (a: AudienceOption) =>
  [...CHANNELS].sort((x, y) => y.fit[a.key] - x.fit[a.key]).slice(0, 3).map((c) => c.name.toLowerCase()).join(', ');
function lockAudience() {
  if (!audienceId.value) return;
  const verdicts = audienceVerdicts(brief.value);
  const mine = verdicts.find((v) => v.id === audienceId.value)!;
  const bestV = verdicts.reduce((a, b) => (b.pts > a.pts ? b : a));
  const bestA = brief.value.audiences.find((a) => a.id === bestV.id)!;
  let why: string;
  let points: string;
  if (mine.grade === 'best') {
    why = audienceRightCall(brief.value, audience.value);
    const runnerUp = Math.min(...verdicts.filter((v) => v.id !== mine.id).map((v) => v.delta - mine.delta));
    points = runnerUp > 0 ? `≈ +${runnerUp.toLocaleString('en-US')} pts vs. the next best` : '';
  } else {
    why = audienceWhy(brief.value, bestA, audience.value);
    points = `≈ −${mine.delta.toLocaleString('en-US')} pts vs. ${bestA.label.toLowerCase()}`;
  }
  audienceVerdict.value = { grade: mine.grade, why, points };
  audienceLocked.value = true;
  track('game_audience', { audience: audienceId.value, grade: mine.grade });
}

// ---------------------------------------------------------------- 3. strategy
const lanes = reactive<Record<Role, ChannelKey[]>>({ awareness: [], consideration: [], conversion: [] });
const tactics = reactive<Tactics>({});
const rows = computed<ChannelKey[]>(() => [...lanes.awareness, ...lanes.consideration, ...lanes.conversion]);

function addChannel(k: ChannelKey, role?: Role) {
  if (rows.value.includes(k) || rows.value.length >= 6) return;
  const r = role ?? CHANNEL_BY_KEY[k].goodRoles[0];
  lanes[r].push(k);
  tactics[k] = defaultTactic(brief.value, k, r);
  blocks[k] = Array(WEEKS).fill(0);
}
function removeChannel(k: ChannelKey) {
  for (const r of ROLES) lanes[r.key] = lanes[r.key].filter((x) => x !== k);
  delete tactics[k];
  delete blocks[k];
}
function moveLane(k: ChannelKey, dir: -1 | 1) {
  const from = ROLES.findIndex((r) => lanes[r.key].includes(k));
  const to = from + dir;
  if (from < 0 || to < 0 || to >= ROLES.length) return;
  lanes[ROLES[from].key] = lanes[ROLES[from].key].filter((x) => x !== k);
  lanes[ROLES[to].key].push(k);
  const t = tactics[k]!;
  const wasDefault = t.creative === defaultTactic(brief.value, k, t.role).creative;
  t.role = ROLES[to].key;
  if (wasDefault) t.creative = defaultTactic(brief.value, k, t.role).creative;
}
const funnelHint = computed(() => {
  if (!rows.value.length) return '';
  if (brief.value.objective === 'sales' && !lanes.conversion.length) return 'Nothing in Conversion. Who turns all that attention into sales?';
  if (brief.value.objective === 'awareness' && !lanes.awareness.length) return 'Nothing in Awareness on an awareness brief.';
  if (!lanes.awareness.length && !lanes.consideration.length) return 'All conversion, no brand building. Search and retail can only capture demand that already exists.';
  return '';
});

// Cartridge drag into funnel lanes. A press without much movement counts as a tap.
const ghost = ref<{ key: ChannelKey; x: number; y: number } | null>(null);
const overLane = ref<Role | null>(null);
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
  const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-lane]');
  overLane.value = (el?.dataset.lane as Role | undefined) ?? null;
}
function cartUp() {
  if (dragStart) {
    if (!dragStart.moved) addChannel(dragStart.key);
    else if (overLane.value) addChannel(dragStart.key, overLane.value);
  }
  cartCancel();
}
function cartCancel() {
  dragStart = null;
  ghost.value = null;
  overLane.value = null;
  window.removeEventListener('pointermove', cartMove);
}

// ---------------------------------------------------------------- 4. tactics
const distinctCreatives = computed(() => new Set(rows.value.map((k) => tactics[k]?.creative)).size);
function creativeTags(c: Concept, k: ChannelKey) {
  const tags: { label: string; cls: string }[] = [];
  const msg = MESSAGE_BY_KEY[c.message];
  if (msg.bestChannels.includes(k)) tags.push({ label: `Suits ${CHANNEL_BY_KEY[k].name}`, cls: 'up' });
  if (tactics[k] && msg.bestRole === tactics[k]!.role) tags.push({ label: 'Fits the role', cls: 'up' });
  if (c.buzz >= 1.3) tags.push({ label: 'Shareable', cls: 'up' });
  if (c.wear >= 1.3) tags.push({ label: 'Wears out fast', cls: 'down' });
  else if (c.wear <= 0.8) tags.push({ label: 'Long-lasting', cls: 'up' });
  if (c.message === 'launch') tags.push({ label: 'Strongest in weeks 1–3', cls: '' });
  return tags;
}
/** A small, noisy focus group: usually right, sometimes a star off. */
function focusGroup(c: Concept) {
  const res = resonanceOf(c, audience.value.id);
  const noise = [-1, 0, 0, 0, 1][hashString(`${brief.value.id}:${c.id}:${audience.value.id}`) % 5];
  return Math.max(1, Math.min(5, Math.round((res - 0.75) / 0.15) + 1 + noise));
}
/** The in-market read, available from the first optimization review. */
function inMarket(c: Concept) {
  const res = resonanceOf(c, runSetup.value.audience.id);
  return res >= 1.2 ? 'landing strong' : res >= 1.0 ? 'doing OK' : 'not landing';
}
function effectTags(p: Property, k: ChannelKey) {
  const tags: { label: string; cls: string }[] = [];
  const updown = (v: number, hi: number, lo: number, up: string, down: string, upGood = true) => {
    if (v >= hi) tags.push({ label: up, cls: upGood ? 'up' : 'down' });
    else if (v <= lo) tags.push({ label: down, cls: upGood ? 'down' : 'up' });
  };
  updown(p.cpm, 1.15, 0.85, 'Pricier', 'Cheaper', false);
  updown(p.aw, 1.1, 0.9, 'Brand ▲', 'Brand ▼');
  updown(p.cv, 1.1, 0.9, 'Response ▲', 'Response ▼');
  if (p.buzz >= 1.4) tags.push({ label: 'Buzz ▲', cls: 'up' });
  if (p.incr !== undefined) updown(p.incr, 1.1, 0.9, 'Incremental ▲', 'Incremental ▼');
  const f = p.fit?.[audience.value.key];
  if (f !== undefined) updown(f, 1.1, 0.9, 'Reaches them ▲', 'Reaches them ▼');
  void k;
  return tags;
}

// ---------------------------------------------------------------- 5. budget board
const TOTAL_BLOCKS = 40;
const blockValue = computed(() => brief.value.budget / TOTAL_BLOCKS);
const blocks = reactive<Partial<Record<ChannelKey, number[]>>>({});
const tool = ref<'place' | 'erase'>('place');
const brush = ref(1);
const placed = computed(() => rows.value.reduce((s, k) => s + sum(blocks[k] ?? []), 0));
const bank = computed(() => TOTAL_BLOCKS - placed.value);
const cellScale = computed(() => Math.max(6, ...rows.value.flatMap((k) => blocks[k] ?? [])));
const rowDollars = (k: ChannelKey) => sum(blocks[k] ?? []) * blockValue.value;
const rowShare = (k: ChannelKey) => sum(blocks[k] ?? []) / TOTAL_BLOCKS;

type ToolMode = 'place' | 'erase';
function applyTool(k: ChannelKey, w: number, mode: ToolMode = tool.value) {
  const row = blocks[k];
  if (!row) return;
  if (mode === 'place') row[w] += Math.min(brush.value, bank.value);
  else row[w] -= Math.min(brush.value, row[w]);
}
function clearRow(k: ChannelKey) { if (blocks[k]) blocks[k] = Array(WEEKS).fill(0); }
function clearBoard() { for (const k of rows.value) clearRow(k); }
let painted: Set<string> | null = null;
let strokeMode: ToolMode = 'place';
function startPaint(e: PointerEvent, k: ChannelKey, w: number) {
  if (e.button !== 0 && e.button !== 2) return;
  e.preventDefault();
  // Right-click (or the Erase tool) removes blocks.
  strokeMode = e.button === 2 ? 'erase' : tool.value;
  painted = new Set([`${k}:${w}`]);
  applyTool(k, w, strokeMode);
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
  applyTool(k, w, strokeMode);
}
function endPaint() {
  painted = null;
  window.removeEventListener('pointermove', paintMove);
}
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
const setup = computed<Setup>(() => {
  const t: Tactics = {};
  for (const k of rows.value) t[k] = { ...tactics[k]! };
  return { audience: audience.value, tactics: Array.from({ length: WEEKS }, () => ({ ...t })) };
});
const emptyRows = computed(() => rows.value.filter((k) => sum(blocks[k] ?? []) === 0).map((k) => CHANNEL_BY_KEY[k].name));
const weakRows = computed(() => rows.value.filter((k) => (blocks[k] ?? []).some((n) => n > 0 && n * blockValue.value < CHANNEL_BY_KEY[k].minWeekly)).map((k) => CHANNEL_BY_KEY[k].name));
const searchCapDollars = computed(() => (searchCapacity(brief.value, 0, 0) / 1000) * CHANNEL_BY_KEY.search.cpm);
const searchOverCap = computed(() => (plan.value.search ?? []).some((s, w) => s > (searchCapacity(brief.value, 0, w) / 1000) * CHANNEL_BY_KEY.search.cpm * 1.5));
const projection = computed<SimResult | null>(() => (planKeys(plan.value).length ? simulate(brief.value, plan.value, emptyMods(), cal.value, setup.value) : null));
const askMet = computed(() => planKeys(plan.value).length > 0 && brief.value.ask.check(plan.value));
const canLaunch = computed(() => bank.value === 0 && planKeys(plan.value).length > 0);

// ---------------------------------------------------------------- go live
const GOLIVE_LINES = ['Insertion orders signed', 'Creative approved and trafficked', 'Pixels and tracking firing', 'Pacing set for 8 weeks'];
const goLiveStep = ref(0);
const countdown = ref(0);
const timers: ReturnType<typeof setTimeout>[] = [];
function later(fn: () => void, ms: number) { timers.push(setTimeout(fn, ms)); }
function stopTimers() { while (timers.length) clearTimeout(timers.pop()); }
onBeforeUnmount(() => { stopTimers(); endPaint(); cartCancel(); });

function goLive() {
  stage.value = 'golive';
  goLiveStep.value = 0;
  countdown.value = 0;
  GOLIVE_LINES.forEach((_, i) => later(() => (goLiveStep.value = i + 1), 350 * (i + 1)));
  const t0 = 350 * (GOLIVE_LINES.length + 1);
  [3, 2, 1].forEach((n, i) => later(() => (countdown.value = n), t0 + i * 550));
  later(launch, t0 + 3 * 550);
}

// ---------------------------------------------------------------- run
const run = reactive({ week: 0, log: [] as { week: number; text: string }[] });
const runPlan = shallowRef<Plan>({});
const runSetup = shallowRef<Setup>({ audience: BRIEFS[0].audiences[0], tactics: [] });
let runMods: Modifiers = emptyMods();
const mood = ref(0);
let events: GameEvent[] = [];
const resolved = new Set<string>();
const reviewed = new Set<number>();
const pendingEvent = shallowRef<GameEvent | null>(null);
const runVersion = ref(0);
const auto = ref(false);

const runResult = computed(() => {
  void runVersion.value;
  return ['run', 'crunch', 'report'].includes(stage.value)
    ? simulate(brief.value, runPlan.value, runMods, cal.value, runSetup.value)
    : null;
});

const baseline = (w: number) => (par.value.trueConv / WEEKS) * brief.value.demand[w] * 1.5;
const posWeek = (i: number) => baseline(i) + (runResult.value?.weeks[i]?.trueConv ?? 0);
const posMax = computed(() => Math.max(1, ...Array.from({ length: WEEKS }, (_, i) => posWeek(i))));

// ---------------------------------------------------------------- weekly report
interface StoryLine { icon: string; text: string; tone: 'good' | 'bad' | 'info' }
/** Turn one week's diagnostics into a few plain-language lines about what happened and why. */
function story(w: number): StoryLine[] {
  const r = runResult.value;
  if (!r || w < 0 || !r.weeks[w]) return [];
  const d = r.weeks[w].diag;
  const prev = w > 0 ? r.weeks[w - 1].diag : null;
  const aud = runSetup.value.audience.label.toLowerCase();
  const unit = brief.value.unit;
  const lines: StoryLine[] = [];
  const label = brief.value.weekLabels[w];
  if (!d.channels.length) lines.push({ icon: '💤', tone: 'bad', text: "Nothing ran this week. Anyone who was ready to buy this week didn't hear from you, and short-term awareness is fading." });
  else if (d.presence < 0.9) lines.push({ icon: '🫥', tone: 'bad', text: `Spread too thin: only ${Math.round(d.weeklyReach * 100)}% of the audience saw an ad this week. Below about 15%, a campaign barely registers.` });
  else if (d.weeklyReach >= 0.75) lines.push({ icon: '🧱', tone: 'bad', text: `Saturated: ${Math.round(d.weeklyReach * 100)}% of the audience already saw you this week. Extra money now mostly buys repeat exposures to the same people, which add little. Spread it across more weeks or a wider audience.` });
  else if (d.weeklyReach >= 0.35) lines.push({ icon: '📡', tone: 'good', text: `${Math.round(d.weeklyReach * 100)}% of the audience saw an ad this week. Reaching people while they're shopping is what sells.` });
  if (d.demand >= 1.3) lines.push({ icon: '🛒', tone: 'info', text: `Demand peak${label ? ` (${label})` : ''}: shoppers are out in force, ${d.demand.toFixed(1)}× a normal week. Every exposure converts better.` });
  else if (d.demand <= 0.8) lines.push({ icon: '🐢', tone: 'info', text: `A slow week for the category (${d.demand.toFixed(1)}× normal). Brand building still counts; sales will be soft.` });
  if (d.competition >= 0.7) lines.push({ icon: '🥊', tone: 'bad', text: `Competitors are loud this week. Your brand-building works about ${Math.round((1 - 1 / (1 + 0.5 * d.competition)) * 100)}% less hard.` });
  else if (d.competition <= 0.3 && d.channels.length) lines.push({ icon: '🤫', tone: 'good', text: 'Competitors are quiet. Your ads have room to stand out.' });
  for (const c of d.channels) {
    const ch = CHANNEL_BY_KEY[c.k];
    const cn = getConcept(brief.value, c.creative).name;
    if (c.belowMin) lines.push({ icon: '⚠️', tone: 'bad', text: `${ch.name} is underfunded: ${usd(c.spend)} against a ${usd(ch.minWeekly)} weekly minimum, so it bought half the impressions it should have.` });
    if (c.cappedPct > 0.1) lines.push({ icon: '🔍', tone: 'bad', text: `Search ran out of searches: ${Math.round(c.cappedPct * 100)}% of its budget bought nothing. Brand channels grow the number of people searching.` });
    const firstOutingOfCreative = !r.weeks.slice(0, w).some((x) => x.diag.channels.some((y) => y.creative === c.creative));
    if (firstOutingOfCreative) {
      if (c.resonance >= 1.2) lines.push({ icon: '💥', tone: 'good', text: `"${cn}" is landing with ${aud}. People are remembering it.` });
      else if (c.resonance <= 0.9) lines.push({ icon: '😐', tone: 'bad', text: `"${cn}" isn't landing with ${aud}. You can swap it at the next review.` });
    }
    const before = prev?.channels.find((x) => x.k === c.k);
    if (c.creativeWear < 0.75 && (!before || before.creativeWear >= 0.75 || before.creative !== c.creative)) {
      lines.push({ icon: '😴', tone: 'bad', text: `"${cn}" is wearing out: it's ${Math.round(c.creativeWear * 100)}% as effective as when it launched. A fresh idea would reset it.` });
    }
    if (c.channelWear < 0.7 && (!before || before.channelWear >= 0.7)) {
      lines.push({ icon: '🔁', tone: 'bad', text: `${ch.name} keeps reaching the same people. It's ${Math.round(c.channelWear * 100)}% as effective as week one.` });
    }
    if (w >= 1 && (c.k === 'search' || c.k === 'retail') && c.dashConv > 2.2 * Math.max(1, c.trueConv)) {
      const shownBefore = r.weeks.slice(0, w).some((x) => x.diag.channels.some((y) => y.k === c.k && y.dashConv > 2.2 * Math.max(1, y.trueConv)));
      if (!shownBefore) lines.push({ icon: '🤔', tone: 'info', text: `The platform credits ${ch.name} with ${int(c.dashConv)} ${unit} this week. Only about ${int(c.trueConv)} wouldn't have happened anyway.` });
    }
  }
  const top = [...d.channels].sort((a, b) => b.trueConv - a.trueConv)[0];
  if (top && top.trueConv > 0) lines.push({ icon: '🏆', tone: 'good', text: `Biggest real driver: ${CHANNEL_BY_KEY[top.k].name}, with ${int(top.trueConv)} incremental ${unit}.` });
  const totalMentions = sum(d.channels.map((c) => c.mentions));
  const loud = [...d.channels].sort((a, b) => b.mentions - a.mentions)[0];
  if (loud && totalMentions > 0 && loud.mentions / totalMentions > 0.5) lines.push({ icon: '📣', tone: 'good', text: `Most talked about: ${CHANNEL_BY_KEY[loud.k].name} ("${getConcept(brief.value, loud.creative).name}").` });
  return lines.slice(0, 7);
}

const live = computed(() => {
  const r = runResult.value;
  const n = run.week;
  const zero = { spend: 0, impressions: 0, reachPct: 0, frequency: 0, dashConv: 0, pos: 0, tracker: null as number | null, mentions: 0, index: 0 };
  if (!r || n === 0) return zero;
  const ws = r.weeks.slice(0, n);
  const w = WEIGHTS[brief.value.objective];
  const p = par.value;
  const rel = runSetup.value.audience.relevance;
  const awareSoFar = (sum(ws.map((x, i) => x.liftPts * brief.value.demand[i])) / sum(brief.value.demand)) * rel;
  const trackerWeek = n >= 2 ? Math.floor(n / 2) * 2 - 1 : -1;
  return {
    spend: sum(ws.map((x) => x.spend)),
    impressions: sum(ws.map((x) => x.impressions)),
    reachPct: ws[n - 1].reachPct,
    frequency: ws[n - 1].frequency,
    dashConv: sum(ws.map((x) => x.dashConv)),
    pos: sum(ws.map((x, i) => x.trueConv + baseline(i))),
    tracker: trackerWeek >= 0 ? r.weeks[trackerWeek].liftPts * rel : null,
    mentions: sum(ws.map((x) => x.mentions)),
    index: w.sales * (sum(ws.map((x) => x.trueConv)) / p.totalConv) + w.aware * (awareSoFar / p.coreLiftPts) + w.buzz * (sum(ws.map((x) => x.mentions)) / p.mentions),
  };
});
const livePoints = computed(() => Math.round(live.value.index * 10_000));

// Everything needed to replay the flight with one in-flight decision changed.
type Action =
  | { type: 'event'; id: string; choice: number }
  | { type: 'review'; week: number; weights: Partial<Record<ChannelKey, number>>; tactics: Tactics };
let launchPlan: Plan = {};
let launchSetup: Setup = { audience: BRIEFS[0].audiences[0], tactics: [] };
let actions: Action[] = [];
const cloneSetup = (st: Setup): Setup => ({ audience: st.audience, tactics: st.tactics.map((t) => JSON.parse(JSON.stringify(t)) as Tactics) });

function launch() {
  runPlan.value = clonePlan(plan.value);
  runSetup.value = { audience: audience.value, tactics: setup.value.tactics.map((t) => JSON.parse(JSON.stringify(t)) as Tactics) };
  launchPlan = clonePlan(runPlan.value);
  launchSetup = cloneSetup(runSetup.value);
  actions = [];
  runMods = emptyMods();
  mood.value = 0;
  events = drawEvents(brief.value, runPlan.value, seed.value);
  resolved.clear();
  reviewed.clear();
  pendingEvent.value = null;
  review.value = false;
  run.week = 0;
  run.log = [];
  runVersion.value++;
  stage.value = 'run';
  track('game_launched', {
    channels: planKeys(plan.value).join(','),
    audience: audience.value.id,
    tactics: JSON.stringify(Object.fromEntries(rows.value.map((k) => [k, tactics[k]]))),
    blocks: JSON.stringify(Object.fromEntries(rows.value.map((k) => [k, blocks[k]]))),
  });
  afterGate();
}

// The flight is turn-based: the player runs each week. Reviews and events
// interrupt before the week they affect. Auto mode just presses the button.
function gate(): boolean {
  if (run.week >= WEEKS) return false;
  if ([2, 4, 6].includes(run.week) && !reviewed.has(run.week)) { openReview(); return true; }
  const ev = events.find((e) => e.week === run.week && !resolved.has(e.id));
  if (ev) { pendingEvent.value = ev; return true; }
  return false;
}
function afterGate() {
  if (!gate() && auto.value) scheduleAuto();
}
function scheduleAuto() {
  stopTimers();
  later(() => { if (stage.value === 'run' && auto.value && !review.value && !pendingEvent.value) nextWeek(); }, 4000);
}
function nextWeek() {
  if (stage.value !== 'run' || review.value || pendingEvent.value) return;
  if (run.week >= WEEKS) { finish(); return; }
  run.week++;
  afterGate();
}
watch(auto, (on) => {
  if (on && stage.value === 'run' && !review.value && !pendingEvent.value) scheduleAuto();
  else if (!on) stopTimers();
});

function choose(c: EventChoice) {
  const ev = pendingEvent.value;
  if (!ev) return;
  const p = clonePlan(runPlan.value);
  mood.value += c.apply(p, runMods);
  runPlan.value = p;
  actions.push({ type: 'event', id: ev.id, choice: ev.choices.indexOf(c) });
  resolved.add(ev.id);
  run.log.push({ week: ev.week, text: `${ev.emoji} ${ev.title}. You chose: ${c.label}.` });
  pendingEvent.value = null;
  runVersion.value++;
  track('game_event_choice', { event: ev.id, choice: c.label });
  afterGate();
}

// Optimization reviews after weeks 2, 4 and 6.
const review = ref(false);
const reviewWeights = reactive<Partial<Record<ChannelKey, number>>>({});
const reviewTactics = reactive<Tactics>({});
const reviewStats = shallowRef<SimResult | null>(null);
const reviewRows = computed(() => planKeys(runPlan.value).filter((k) => sum(runPlan.value[k]!.slice(run.week)) > 0 || sum(runPlan.value[k]!.slice(0, run.week)) > 0));
const remainingOf = (k: ChannelKey) => sum((runPlan.value[k] ?? []).slice(run.week));
const remainingTotal = computed(() => planKeys(runPlan.value).reduce((s, k) => s + remainingOf(k), 0));

function openReview() {
  const W = run.week;
  const sofar: Plan = {};
  for (const k of planKeys(runPlan.value)) sofar[k] = runPlan.value[k]!.map((v, w) => (w < W ? v : 0));
  reviewStats.value = simulate(brief.value, sofar, runMods, cal.value, runSetup.value);
  const total = remainingTotal.value || 1;
  for (const k of Object.keys(reviewWeights) as ChannelKey[]) delete reviewWeights[k];
  for (const k of Object.keys(reviewTactics) as ChannelKey[]) delete reviewTactics[k];
  for (const k of reviewRows.value) {
    reviewWeights[k] = Math.round((remainingOf(k) / total) * 100 / 5) * 5;
    reviewTactics[k] = { ...(runSetup.value.tactics[W]?.[k] ?? defaultTactic(brief.value, k)) };
  }
  review.value = true;
}
function runSoFar(k: ChannelKey) {
  const c = reviewStats.value?.byChannel[k];
  const lastWeek = reviewStats.value?.weeks[run.week - 1]?.diag.channels.find((x) => x.k === k);
  const fresh = lastWeek ? Math.min(lastWeek.channelWear, lastWeek.creativeWear) : 1;
  return { spend: c?.spend ?? 0, dash: c?.dashConv ?? 0, freq: c?.frequency ?? 0, mentions: c?.mentions ?? 0, fresh };
}
const reviewWeightTotal = computed(() => reviewRows.value.reduce((s, k) => s + (reviewWeights[k] ?? 0), 0));
const reviewDollars = (k: ChannelKey) => (reviewWeightTotal.value ? (remainingTotal.value * (reviewWeights[k] ?? 0)) / reviewWeightTotal.value : 0);

/** Apply a review's budget weights and tactics from week W on. Pure, so the report can replay it. */
function reviewTo(plan0: Plan, setup0: Setup, W: number, weights: Partial<Record<ChannelKey, number>>, newTactics: Tactics) {
  const changes: string[] = [];
  const keys = Object.keys(weights) as ChannelKey[];
  const remaining = keys.reduce((s2, k) => s2 + sum((plan0[k] ?? []).slice(W)), 0);
  const totalW = keys.reduce((s2, k) => s2 + (weights[k] ?? 0), 0);
  const p = clonePlan(plan0);
  if (totalW > 0) {
    let moved = 0;
    for (const k of keys) {
      const target = (remaining * (weights[k] ?? 0)) / totalW;
      const row = p[k] ?? Array(WEEKS).fill(0);
      const cur = sum(row.slice(W));
      moved += Math.abs(target - cur);
      if (cur > 0) for (let w = W; w < WEEKS; w++) row[w] *= target / cur;
      else for (let w = W; w < WEEKS; w++) row[w] = target / (WEEKS - W);
      p[k] = row;
      if (target === 0 && cur > 0) changes.push(`paused ${CHANNEL_BY_KEY[k].name}`);
    }
    if (moved / 2 > remaining * 0.05) changes.push(`moved ${usd(moved / 2)} between channels`);
  }
  const t = setup0.tactics.map((x) => ({ ...x }));
  for (const k of Object.keys(newTactics) as ChannelKey[]) {
    const before = t[W]?.[k] ?? defaultTactic(brief.value, k);
    const after = newTactics[k]!;
    if (after.creative !== before.creative) changes.push(`${CHANNEL_BY_KEY[k].name} creative → "${getConcept(brief.value, after.creative).name}"`);
    if (after.property !== before.property) changes.push(`${CHANNEL_BY_KEY[k].name} → ${PROPERTIES[k].find((x) => x.id === after.property)?.name}`);
    for (let w = W; w < WEEKS; w++) t[w] = { ...t[w], [k]: { ...after } };
  }
  return { plan: p, setup: { ...setup0, tactics: t }, changes };
}

function applyReview() {
  const W = run.week;
  const weights: Partial<Record<ChannelKey, number>> = {};
  const newTactics: Tactics = {};
  for (const k of reviewRows.value) { weights[k] = reviewWeights[k] ?? 0; newTactics[k] = { ...reviewTactics[k]! }; }
  const r = reviewTo(runPlan.value, runSetup.value, W, weights, newTactics);
  const changes = r.changes;
  runPlan.value = r.plan;
  runSetup.value = r.setup;
  if (changes.length) actions.push({ type: 'review', week: W, weights, tactics: newTactics });
  run.log.push({ week: W - 1, text: changes.length ? `🔧 Optimization: ${changes.join('; ')}.` : '🔧 Optimization review: no changes.' });
  track('game_review', { week: W, changes: changes.length, detail: changes.join('; ') });
  closeReview();
}
function skipReview() {
  run.log.push({ week: run.week - 1, text: '🔧 Optimization review: no changes.' });
  closeReview();
}
function closeReview() {
  reviewed.add(run.week);
  review.value = false;
  runVersion.value++;
  afterGate();
}

// ---------------------------------------------------------------- report
interface Report { result: SimResult; finalPlan: Plan; score: ReturnType<typeof scoreRun>; scorecard: Verdict[] }

/** Replay the flight from launch with a given list of in-flight decisions. */
function replay(list: Action[]) {
  let p = clonePlan(launchPlan);
  let st = cloneSetup(launchSetup);
  const m = emptyMods();
  let md = 0;
  for (const a of list) {
    if (a.type === 'event') {
      const ev = events.find((e) => e.id === a.id);
      if (ev) md += ev.choices[a.choice].apply(p, m);
    } else {
      const r = reviewTo(p, st, a.week, a.weights, a.tactics);
      p = r.plan;
      st = r.setup;
    }
  }
  return pointsFor(brief.value, p, st, m, md);
}

/** Grade each event choice, and the optimization changes as a whole, by replaying the flight. */
function inFlightVerdicts(): Verdict[] {
  const out: Verdict[] = [];
  const base = replay(actions);
  actions.forEach((a, i) => {
    if (a.type !== 'event') return;
    const ev = events.find((e) => e.id === a.id);
    if (!ev) return;
    let best = { choice: a.choice, pts: base };
    ev.choices.forEach((_, j) => {
      if (j === a.choice) return;
      const alt = actions.map((x, n) => (n === i ? { ...a, choice: j } : x));
      const pts = replay(alt);
      if (pts > best.pts) best = { choice: j, pts };
    });
    const delta = best.pts - base;
    const g = gradeFor(delta, base);
    out.push({
      area: 'event', yours: `${ev.emoji} ${ev.title}: "${ev.choices[a.choice].label}"`, delta, grade: g,
      better: g === 'best' ? undefined : `"${ev.choices[best.choice].label}"`,
      why: g === 'best' ? `Right call. ${ev.choices[a.choice].detail}` : ev.choices[best.choice].detail,
    });
  });
  const reviews = actions.filter((a) => a.type === 'review');
  if (reviews.length) {
    const without = replay(actions.filter((a) => a.type !== 'review'));
    const gain = base - without;
    out.push({
      area: 'review', yours: `${reviews.length} optimization${reviews.length === 1 ? '' : 's'}`,
      delta: gain >= 0 ? 0 : -gain, grade: gain >= 0 ? 'best' : gradeFor(-gain, without),
      better: gain >= 0 ? undefined : 'Leaving the plan alone',
      why: gain >= 0 ? `Your mid-flight changes added about ${gain.toLocaleString('en-US')} points.` : `Your mid-flight changes cost about ${(-gain).toLocaleString('en-US')} points. The platform numbers you were reacting to are last-click.`,
    });
  }
  return out;
}
const report = shallowRef<Report | null>(null);
const newHigh = ref(false);

function finish() {
  stage.value = 'crunch';
  later(() => {
    const b = brief.value;
    const result = simulate(b, runPlan.value, runMods, cal.value, runSetup.value);
    const field = comparisonField(b, events);
    const score = scoreRun(b, runPlan.value, result, mood.value, field);
    const scorecard = [...decisionScorecard(b, runPlan.value, runSetup.value, runMods, mood.value), ...inFlightVerdicts()];
    report.value = { result, finalPlan: runPlan.value, score, scorecard };
    newHigh.value = false;
    if (mode.value === 'daily') {
      try {
        const prev = readToday();
        if (!prev || score.points > prev.points) {
          localStorage.setItem(`mpg:daily:${dateKey}`, JSON.stringify({ points: score.points, grade: score.grade }));
          newHigh.value = !!prev;
        }
      } catch {}
      todaysResult.value = readToday() ?? { points: score.points, grade: score.grade };
    }
    stage.value = 'report';
    track('game_finished', { points: score.points, grade: score.grade, percentile: Math.round((score.pct ?? 0) * 100) });
  }, 60);
}

const verdict = computed(() => {
  const p = report.value?.score.points ?? 0;
  if (p >= 22_000) return 'Legendary. Frame this flowchart.';
  if (p >= 16_500) return 'High score! Promote this planner.';
  if (p >= 13_000) return 'The client is renewing.';
  if (p >= 10_000) return 'Beat par. A few things to tighten.';
  if (p >= 8_000) return 'The client has "questions."';
  if (p >= 6_500) return 'The account is under review.';
  return 'Game over. The client is going to pitch.';
});

const outcomeRows = computed(() => {
  const r = report.value;
  if (!r) return [];
  const w = WEIGHTS[brief.value.objective];
  const x = r.score.ratios;
  return [
    { key: 'sales', label: `Incremental ${brief.value.unit}`, value: `${int(r.result.trueConv)} in flight + ${int(r.result.legacyConv)} in the months after`, ratio: x.sales, points: Math.round(w.sales * x.sales * 10_000), color: 'var(--green)' },
    { key: 'aware', label: 'Awareness', value: `+${r.result.coreLiftPts.toFixed(1)} pts among ${brief.value.audiences[0].label.toLowerCase()}`, ratio: x.aware, points: Math.round(w.aware * x.aware * 10_000), color: 'var(--cyan)' },
    { key: 'buzz', label: 'Buzz', value: `${compact(r.result.mentions)} mentions`, ratio: x.buzz, points: Math.round(w.buzz * x.buzz * 10_000), color: 'var(--pink)' },
  ];
});
const AREA_LABEL: Record<Verdict['area'], string> = {
  audience: 'Audience', role: 'Role', property: 'Property', daypart: 'Daypart', creative: 'Creative',
  flighting: 'Flighting', event: 'Event call', review: 'Optimizations',
};
const scoreSections = computed(() => {
  const sc = report.value?.scorecard ?? [];
  const secs: { title: string; items: Verdict[] }[] = [];
  const aud = sc.filter((v) => v.area === 'audience');
  if (aud.length) secs.push({ title: '🎯 Audience', items: aud });
  for (const k of flowRows(report.value?.finalPlan ?? {}).map((r) => r.key)) {
    const items = sc.filter((v) => v.channel === k);
    if (items.length) secs.push({ title: `${CHANNEL_BY_KEY[k].emoji} ${CHANNEL_BY_KEY[k].name}`, items });
  }
  const fl = sc.filter((v) => v.area === 'flighting');
  if (fl.length) secs.push({ title: '📅 Flighting', items: fl });
  const inflight = sc.filter((v) => v.area === 'event' || v.area === 'review');
  if (inflight.length) secs.push({ title: '⚡ In-flight calls', items: inflight });
  return secs;
});
const gradeCounts = computed(() => {
  const c = { best: 0, good: 0, missed: 0, costly: 0 };
  for (const v of report.value?.scorecard ?? []) c[v.grade]++;
  return c;
});
const outcomeMax = computed(() => Math.max(2, ...outcomeRows.value.map((o) => o.ratio)) * 1.05);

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
const flowMax = computed(() => Math.max(1, ...flowRows(report.value?.finalPlan ?? {}).flatMap((x) => x.weeks)));
const planSummary = computed(() => {
  const final = runSetup.value.tactics[WEEKS - 1] ?? {};
  return flowRows(report.value?.finalPlan ?? {}).map(({ key }) => {
    const t: Tactic = final[key] ?? defaultTactic(brief.value, key);
    const prop = PROPERTIES[key].find((p) => p.id === t.property)?.name ?? '';
    const dp = DAYPART_CHANNELS.includes(key) ? ` · ${DAYPART_BY_KEY[t.daypart].name}` : '';
    return { key, text: `${ROLE_BY_KEY[t.role].name} · ${prop}${dp} · "${getConcept(brief.value, t.creative).name}"` };
  });
});

const toolLinks = computed(() => {
  const keys = report.value ? planKeys(report.value.finalPlan) : [];
  const seen = new Set<string>();
  const out: { name: string; href: string }[] = [];
  for (const k of keys) for (const t of CHANNEL_BY_KEY[k].tools) if (!seen.has(t.href)) { seen.add(t.href); out.push(t); }
  for (const t of [{ name: 'Halliard', href: '/halliard' }, { name: 'Measured', href: '/measured' }, { name: 'Recast', href: '/recast' }, { name: 'All tools', href: '/' }]) {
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
  return `MEDIA PLAN: THE GAME 🕹️\n${head} · ${brief.value.client} ${brief.value.emoji}\n${r.score.points.toLocaleString('en-US')} pts (${r.score.grade})\n\n${grid}\n\n${PAGE_URL}`;
});
const linkedinUrl = computed(() => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(PAGE_URL)}`);
const xUrl = computed(() => `https://x.com/intent/post?text=${encodeURIComponent(shareText.value)}`);

const copied = ref(false);
async function copyShare() {
  try {
    await navigator.clipboard.writeText(shareText.value);
    copied.value = true;
    later(() => (copied.value = false), 2000);
    track('game_shared', { network: 'copy' });
  } catch {}
}

function retry() {
  stopTimers();
  stage.value = 'budget';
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
.score { font-size: clamp(40px, 13vw, 104px); overflow-wrap: anywhere; line-height: 1; color: var(--gold); text-shadow: 5px 5px 0 var(--pink), 10px 10px 0 var(--line); }
.grade { font-size: 22px; padding: 0.25rem 0.8rem; background: var(--pink); color: var(--line); border: 3px solid var(--line); }
.share { font-family: inherit; font-size: 13px; white-space: pre-wrap; background: #0e0c24; border: 2px solid var(--line); padding: 0.9rem; margin-bottom: 0.9rem; overflow-x: auto; }
.attr { display: grid; grid-template-columns: 40px 1fr 56px; align-items: center; gap: 0.5rem; font-size: 12px; margin-top: 3px; }
.attr > span:first-child { font-size: 10px; color: var(--muted); }
.track { display: block; }
.attr .bar { display: block; height: 12px; background: var(--muted); min-width: 2px; }
.attr .bar.dash { background: #5b5591; }

/* step bar */
.steps { display: flex; gap: 3px; padding: 0.5rem; background: #0e0c24; border-bottom: 3px solid var(--line); overflow-x: auto; }
.step-btn { flex: 1 1 0; display: flex; align-items: center; justify-content: center; gap: 0.4rem; font-size: 11px; padding: 0.45rem 0.4rem; color: var(--muted); background: var(--panel); border: 2px solid var(--line); white-space: nowrap; }
.step-btn.done { color: var(--ink); }
.step-btn.on { background: var(--gold); color: var(--line); }
.step-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.step-n { display: inline-grid; place-items: center; width: 1.2rem; height: 1.2rem; background: rgb(0 0 0 / 0.25); font-size: 10px; }

/* audience */
.aud-card { text-align: left; padding: 1rem; background: var(--panel); border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); min-width: 0; }
.aud-card:hover { background: var(--panel2); }
.aud-card.on { border-color: var(--gold); box-shadow: 4px 4px 0 var(--gold); }
.stat .dt { display: block; font-family: 'Silkscreen', monospace; text-transform: uppercase; font-size: 10px; color: var(--muted); }
.stat .dd { display: block; font-weight: 700; font-variant-numeric: tabular-nums; }

/* strategy */
.shelf-wide { flex-wrap: wrap; overflow: visible; }
@media (max-width: 1023px) { .shelf-wide { flex-wrap: nowrap; overflow-x: auto; } }
@media (min-width: 1024px) { .shelf-wide { flex-direction: row; } .shelf-wide .cart { width: 180px; } }
.role-tag { font-size: 9px; padding: 1px 4px; color: var(--line); background: var(--muted); }
.r-awareness.role-tag, .lane.r-awareness .lane-title { background: var(--pink); }
.r-consideration.role-tag, .lane.r-consideration .lane-title { background: var(--cyan); }
.r-conversion.role-tag, .lane.r-conversion .lane-title { background: var(--green); }
.lane { background: var(--panel); border: 3px solid var(--line); box-shadow: 4px 4px 0 var(--line); padding: 0.75rem; min-width: 0; transition: outline-color 0.1s; outline: 3px dashed transparent; outline-offset: 2px; }
.lane.hot { outline-color: var(--gold); }
.lane-title { display: inline-block; font-size: 13px; color: var(--line); padding: 0.15rem 0.5rem; margin-bottom: 0.5rem; }
.lane-chip { display: flex; align-items: center; gap: 0.4rem; background: var(--panel2); border: 2px solid var(--line); border-left: 6px solid var(--c); padding: 0.35rem 0.4rem; font-size: 13px; font-weight: 600; min-width: 0; }
.chip-btn { width: 1.5rem; height: 1.5rem; display: inline-grid; place-items: center; font-size: 10px; color: var(--muted); border: 2px solid var(--line-soft); }
.chip-btn:hover:not(:disabled) { color: var(--gold); border-color: var(--gold); }
.chip-btn:disabled { opacity: 0.3; }

/* tactics */
.tactic-card { border-left: 8px solid var(--c); }
.opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 0.4rem; }
.opts-5 { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.opt { text-align: left; padding: 0.5rem 0.6rem; background: var(--panel2); border: 2px solid var(--line); min-width: 0; }
.opt:hover { border-color: var(--muted); }
.opt.on { border-color: var(--gold); background: #3a3270; box-shadow: inset 0 0 0 1px var(--gold); }
.eff { font-size: 10px; padding: 1px 5px; border: 1px solid currentColor; }
.eff.up { color: var(--green); }
.eff.down { color: var(--orange); }

/* go live */
.countdown { animation: pop 0.55s steps(4) infinite; }
@keyframes pop { 0% { transform: scale(1.4); opacity: 0.4; } 100% { transform: scale(1); opacity: 1; } }

/* review */
.dialog-wide { max-width: 46rem; }
.review-row { background: var(--panel); border: 2px solid var(--line); border-left: 6px solid var(--c); padding: 0.6rem 0.75rem; }
.sel { background: var(--panel2); color: var(--ink); border: 2px solid var(--line-soft); padding: 0.35rem 0.4rem; font-size: 12px; font-family: inherit; max-width: 100%; }

/* report */
.par-track { position: relative; height: 14px; background: var(--cell); border: 2px solid var(--line); }
.par-bar { position: absolute; left: 0; top: 0; bottom: 0; }
.par-line { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--ink); }

/* creatives */
.creatives { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 0.5rem; }
.concept { display: flex; gap: 0.7rem; text-align: left; padding: 0.65rem; background: var(--panel2); border: 2px solid var(--line); min-width: 0; }
.concept:hover { border-color: var(--muted); }
.concept.on { border-color: var(--gold); background: #3a3270; box-shadow: inset 0 0 0 1px var(--gold); }
.concept-thumb { flex: 0 0 auto; display: grid; place-items: center; width: 3.2rem; height: 3.2rem; font-size: 1.7rem; background: #0e0c24; border: 2px solid var(--line-soft); box-shadow: inset 0 0 0 2px #1c1840; }
.concept.on .concept-thumb { border-color: var(--gold); }

/* week report */
.week-card { border-left: 6px solid var(--gold); }
.story { display: flex; gap: 0.6rem; line-height: 1.45; }
.story.t-bad span:last-child { color: #ffc9a8; }
.story.t-good span:last-child { color: #c9ffd4; }
.fresh { display: block; width: 64px; height: 8px; background: var(--cell); border: 1px solid var(--line); }
.fresh span { display: block; height: 100%; background: var(--green); }
.fresh span.worn { background: var(--orange); }
.driver { display: block; background: var(--panel2); border: 2px solid var(--line); padding: 0.5rem 0.65rem; }
.driver > span { display: flex; }
.driver > span + span { display: block; margin-top: 0.15rem; }
.comp-bar { display: block; width: 100%; background: var(--pink); opacity: 0.75; }
.board-hint { display: flex; flex-wrap: wrap; gap: 0.25rem 0.75rem; font-size: 12px; color: var(--muted); margin-bottom: 0.6rem; }
.board-hint strong { color: var(--gold); font-weight: 600; }
.row-x:disabled { opacity: 0.25; }

/* audience evidence + verdicts */
.mission { background: var(--panel); border: 2px solid var(--line); border-left: 6px solid var(--gold); padding: 0.75rem 0.9rem; }
.aud-card.locked { opacity: 0.45; }
.aud-card:disabled { cursor: default; }
.evidence { display: grid; grid-template-columns: 1fr 70px 40px; align-items: center; gap: 0.4rem; font-size: 11px; margin-top: 4px; }
.ev-label { color: var(--muted); }
.ev-track { display: block; height: 10px; background: var(--cell); border: 1px solid var(--line); }
.ev-bar { display: block; height: 100%; }
.ev-bar.buy { background: var(--green); }
.ev-bar.pop { background: var(--muted); }
.ev-bar.cov { background: var(--cyan); }
.ev-val { text-align: right; font-variant-numeric: tabular-nums; }
.verdict { background: var(--panel); border: 3px solid var(--line); border-left-width: 8px; padding: 0.8rem 1rem; box-shadow: 4px 4px 0 var(--line); }
.verdict.g-best, .sc-row.g-best { border-left-color: var(--green); }
.verdict.g-best > p:first-child { color: var(--green); }
.verdict.g-good, .sc-row.g-good { border-left-color: var(--cyan); }
.verdict.g-good > p:first-child { color: var(--cyan); }
.verdict.g-missed, .sc-row.g-missed { border-left-color: var(--orange); }
.verdict.g-missed > p:first-child { color: var(--orange); }
.verdict.g-costly, .sc-row.g-costly { border-left-color: var(--pink); }
.verdict.g-costly > p:first-child { color: var(--pink); }

/* scorecard */
.sc-section { border-top: 2px solid var(--line-soft); padding-top: 0.75rem; }
.sc-section:first-child { border-top: 0; padding-top: 0; }
.sc-chip { font-size: 12px; padding: 0.2rem 0.5rem; background: var(--panel2); border: 1px solid var(--green); color: var(--green); }
.sc-row { background: var(--panel2); border: 2px solid var(--line); border-left: 6px solid var(--muted); padding: 0.5rem 0.7rem; margin-top: 0.4rem; }
.sc-row.g-good .sc-badge { color: var(--cyan); }
.sc-row.g-missed .sc-badge { color: var(--orange); }
.sc-row.g-costly .sc-badge { color: var(--pink); }
.ev-bar.acc { background: var(--gold); }
</style>
