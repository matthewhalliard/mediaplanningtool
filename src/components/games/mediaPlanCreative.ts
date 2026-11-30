// Creative concepts for "Media Plan: The Game".
//
// Each brief has five ideas. A concept runs on any channel whose format it
// has an execution for. Its hidden numbers:
//   resonance: how well it lands with each audience option (by audience id)
//   wear:      how fast people tire of it (1 = normal, higher = faster)
//   buzz:      how shareable it is
// Players see a noisy focus-group score, then the real resonance once the
// campaign has run for a couple of weeks.

import type { MessageKey } from './mediaPlanModel';

export type Format = 'video' | 'audio' | 'static' | 'social' | 'text';
export const FORMAT_LABEL: Record<Format, string> = {
  video: 'Video', audio: 'Audio', static: 'Print & poster', social: 'Social post', text: 'Search & shopping ad',
};

export interface Concept {
  id: string;
  name: string;
  emoji: string;
  message: MessageKey;
  logline: string;
  executions: Partial<Record<Format, string>>;
  resonance: Record<string, number>;
  wear: number;
  buzz: number;
}

const C = (c: Concept) => c;

export const CREATIVES: Record<string, Concept[]> = {
  gloam: [
    C({ id: 'foam', name: 'Foam Art Battle', emoji: '🎨', message: 'launch', logline: 'Baristas go head to head pouring latte art with Gloam.',
      executions: { video: '30s: two baristas, one pitcher, a crowd losing it over a perfect swan.', social: 'Duet challenge: post your best pour with #GloamFoam.', static: 'A giant latte-art billboard that "pours" a little more each week.' },
      resonance: { core: 1.15, latte: 1.35, broad: 0.85 }, wear: 1.3, buzz: 1.5 }),
    C({ id: 'cow', name: 'No Cow Was Consulted', emoji: '🐄', message: 'story', logline: 'A deadpan cow reviews oat milk. It approves.',
      executions: { video: '15s: a cow in reading glasses tastes Gloam and nods slowly.', audio: 'A cow "guest-hosts" a podcast ad. Mostly chewing.', static: 'Billboard, all caps: NO COW WAS CONSULTED.', social: 'Cow reaction memes, one a day.' },
      resonance: { core: 1.25, latte: 1.0, broad: 1.1 }, wear: 1.5, buzz: 1.3 }),
    C({ id: 'barista', name: "Barista's Pick", emoji: '☕', message: 'product', logline: 'Steams like dairy. Tastes like nothing is missing.',
      executions: { video: 'ASMR close-ups of microfoam forming.', social: 'Barista tutorials made with Gloam.', text: 'Search ad: "The oat milk that actually foams."', audio: 'Host-read on a coffee podcast.' },
      resonance: { core: 0.95, latte: 1.4, broad: 0.8 }, wear: 0.8, buzz: 0.9 }),
    C({ id: 'freesip', name: 'First Sip Free', emoji: '🎟️', message: 'offer', logline: 'A free carton for launch week. No strings.',
      executions: { social: 'Tap for a coupon: your first carton is on us.', text: 'Shopping ad: "Try Gloam free this week."', static: 'QR-code posters outside cafés.', audio: 'Promo code GLOAM in a host read.' },
      resonance: { core: 1.0, latte: 1.1, broad: 1.0 }, wear: 1.0, buzz: 0.8 }),
    C({ id: 'overheard', name: 'Overheard at the Café', emoji: '🗣️', message: 'proof', logline: "Real people's honest first-sip reactions.",
      executions: { social: 'Street interviews: "Wait, this is oat?"', video: 'Hidden-camera taste test at a busy café.', audio: 'Listener voice notes read on air.' },
      resonance: { core: 1.1, latte: 1.2, broad: 0.9 }, wear: 1.0, buzz: 1.2 }),
  ],
  hearthside: [
    C({ id: 'dare', name: 'The 100-Night Dare', emoji: '🌙', message: 'offer', logline: "Sleep on it 100 nights. If you don't love it, we pick it up.",
      executions: { video: '30s: a skeptic counts down 100 nights, then refuses to give it back.', social: 'Night-by-night diary posts from real sleepers.', text: 'Search ad: "100-night free trial. Free returns."', audio: 'Host-read: "I dare you to send it back."' },
      resonance: { core: 1.1, movers: 1.2, over55: 1.0 }, wear: 0.9, buzz: 1.0 }),
    C({ id: 'box', name: 'Bed in 3 Minutes', emoji: '📦', message: 'product', logline: 'Box opens, bed inflates, dog claims it.',
      executions: { video: 'Timelapse: box to bed in 3 minutes. The dog wins.', social: 'Unboxing videos from moving-day creators.', static: 'Billboard: "Your next bed fits in an elevator."' },
      resonance: { core: 1.05, movers: 1.4, over55: 0.8 }, wear: 1.0, buzz: 1.1 }),
    C({ id: 'bf40', name: 'Black Friday: 40% Off', emoji: '🏷️', message: 'offer', logline: 'The biggest sale of the year, on the bed you sleep on every night.',
      executions: { social: 'Countdown posts to the sale.', text: 'Search ad: "Hearthside 40% off. Ends Monday."', static: 'Transit posters: "40% off. 100% asleep."', audio: 'Radio-style sale read.' },
      resonance: { core: 1.1, movers: 1.1, over55: 1.1 }, wear: 1.2, buzz: 0.7 }),
    C({ id: 'grumpy', name: 'Grumpy Mornings', emoji: '😠', message: 'story', logline: "Everyone's snapping at each other. It's the mattress.",
      executions: { video: '30s: a montage of people being awful before 9am. "It\'s the mattress."', audio: 'A grumpy narrator reads the weather.', social: 'Relatable "me before coffee" memes.' },
      resonance: { core: 1.2, movers: 1.0, over55: 1.1 }, wear: 1.3, buzz: 1.3 }),
    C({ id: 'chiro', name: 'Chiropractor Approved', emoji: '🩺', message: 'proof', logline: 'The back experts sleep on it too.',
      executions: { video: 'Chiropractors explain spinal alignment, briefly.', audio: 'A physical therapist on a health podcast.', text: 'Search ad: "Recommended by chiropractors."' },
      resonance: { core: 1.0, movers: 0.9, over55: 1.35 }, wear: 0.7, buzz: 0.6 }),
  ],
  ledgerly: [
    C({ id: 'close3', name: 'Close the Books in 3 Days', emoji: '⏱️', message: 'product', logline: 'Month-end close, without the month.',
      executions: { video: 'Split screen: the old 12-day close vs. 3 days with Ledgerly.', social: 'LinkedIn carousel: the 3-day close, step by step.', text: 'Search ad: "Close in 3 days. See how."', audio: 'Host-read on a finance podcast.' },
      resonance: { core: 1.3, cfos: 1.2, broad: 0.8 }, wear: 0.8, buzz: 0.8 }),
    C({ id: 'rip', name: 'RIP Spreadsheet', emoji: '🪦', message: 'story', logline: 'A funeral for Q3_final_FINAL_v7.xlsx.',
      executions: { video: '30s: mourners in black lower a laptop into the ground.', social: 'Obituary posts for famous spreadsheets.', static: 'Airport ad: "Here lies v7_FINAL. Gone too soon."' },
      resonance: { core: 1.25, cfos: 0.9, broad: 1.1 }, wear: 1.4, buzz: 1.6 }),
    C({ id: 'cfos', name: 'CFOs Who Switched', emoji: '👔', message: 'proof', logline: 'Real CFOs on what changed after Ledgerly.',
      executions: { social: 'Short testimonial clips in the feed.', video: '60s documentary-style case study.', audio: 'CFO interview on a business podcast.' },
      resonance: { core: 1.0, cfos: 1.45, broad: 0.7 }, wear: 0.9, buzz: 0.9 }),
    C({ id: 'audit', name: 'Free Close Audit', emoji: '📋', message: 'offer', logline: "We'll find the 5 slowest steps in your close. Free.",
      executions: { social: 'Lead form: book your free close audit.', text: 'Search ad: "Free month-end close audit."', audio: 'Podcast offer code for a free audit.' },
      resonance: { core: 1.1, cfos: 1.1, broad: 0.8 }, wear: 1.0, buzz: 0.6 }),
    C({ id: 'ready', name: 'Audit-Ready Every Day', emoji: '🛡️', message: 'product', logline: 'Every number traced. Every day.',
      executions: { text: 'Search ad: "Always audit-ready accounting."', static: 'Airport billboard near the security line.', audio: 'Sponsorship of a finance news briefing.' },
      resonance: { core: 1.1, cfos: 1.2, broad: 0.8 }, wear: 0.8, buzz: 0.5 }),
  ],
  brightside: [
    C({ id: 'smile', name: 'Keep Your Smile', emoji: '😁', message: 'story', logline: 'Life is long. Keep smiling through all of it.',
      executions: { video: '30s: a 70-year-old laughing at a wedding, teeth and all.', static: 'Print ad: a big grin, one line of copy.', audio: 'A warm narrator on news radio.' },
      resonance: { core: 1.2, turning65: 1.1, kids: 0.9 }, wear: 0.8, buzz: 0.8 }),
    C({ id: 'nowait', name: 'No Waiting Period', emoji: '✅', message: 'product', logline: 'Covered from day one. Even the big stuff.',
      executions: { video: 'A simple explainer with big, clear text.', audio: '30s: "No waiting period. Not even for crowns."', text: 'Search ad: "Dental coverage, no waiting period."', social: 'Facebook explainer carousel.' },
      resonance: { core: 1.1, turning65: 1.35, kids: 0.9 }, wear: 0.8, buzz: 0.6 }),
    C({ id: 'grandkids', name: 'For the Grandkid Photos', emoji: '📸', message: 'story', logline: "You'll want to be smiling in every one.",
      executions: { video: 'Grandparents photobombing every family picture.', social: 'User photos: grandparents and grandkids.' },
      resonance: { core: 1.15, turning65: 1.0, kids: 1.3 }, wear: 1.1, buzz: 1.2 }),
    C({ id: 'enroll', name: 'Enroll by Dec 7: $0 Exam', emoji: '🗓️', message: 'offer', logline: 'A free first exam if you enroll before the deadline.',
      executions: { audio: 'Deadline read: "Enroll by December 7th."', text: 'Search ad: "$0 first exam. Enroll by Dec 7."', static: 'Mailer-style print ad with a tear-off.', social: 'Countdown posts to the deadline.' },
      resonance: { core: 1.1, turning65: 1.2, kids: 0.8 }, wear: 1.2, buzz: 0.5 }),
    C({ id: 'dentists', name: 'Dentists Recommend', emoji: '🦷', message: 'proof', logline: 'The plan dentists tell their own parents about.',
      executions: { video: 'Three dentists, one recommendation.', audio: 'A dentist on a health call-in show.', text: 'Search ad: "The plan dentists recommend."' },
      resonance: { core: 1.05, turning65: 1.1, kids: 1.0 }, wear: 0.7, buzz: 0.6 }),
  ],
  volt: [
    C({ id: 'countdown', name: 'Drop Countdown', emoji: '⏳', message: 'launch', logline: 'A daily countdown with a new clue each day.',
      executions: { social: 'Daily clue posts: zoomed-in details of the shoe.', static: 'Billboard digits that change every day.', video: '6s bumpers: one clue each.' },
      resonance: { core: 1.1, sneakerheads: 1.4, broad: 0.8 }, wear: 1.0, buzz: 1.5 }),
    C({ id: 'mile', name: 'Fastest Mile in Town', emoji: '🏃', message: 'story', logline: 'Local runners chase a city record in the new Volts.',
      executions: { video: '30s: a dawn race through the city, timer on screen.', social: 'Runners post their mile times.', static: 'Billboards with the current record, updated live.' },
      resonance: { core: 1.2, sneakerheads: 1.1, broad: 1.1 }, wear: 1.0, buzz: 1.2 }),
    C({ id: 'leak', name: 'Leaked Prototype', emoji: '🕵️', message: 'launch', logline: '"Accidentally" leaked photos of the prototype.',
      executions: { social: 'Blurry "leaked" photos seeded to sneaker accounts.', audio: 'A sneaker podcast "breaks" the leak.' },
      resonance: { core: 1.15, sneakerheads: 1.5, broad: 0.7 }, wear: 1.6, buzz: 2.0 }),
    C({ id: 'raffle', name: 'Enter the Raffle', emoji: '🎟️', message: 'offer', logline: 'The only fair way to get a pair.',
      executions: { social: 'Enter in one tap.', text: 'Search ad: "Volt drop raffle: enter now."', audio: 'Raffle code in a host read.' },
      resonance: { core: 1.1, sneakerheads: 1.2, broad: 0.9 }, wear: 1.1, buzz: 0.9 }),
    C({ id: 'pro', name: 'Worn by a Pro', emoji: '🏅', message: 'proof', logline: 'A marathon champ trains in them. Daily.',
      executions: { video: 'Training-day film with the athlete.', social: "The athlete's own posts.", static: 'Hero billboard of the athlete mid-stride.' },
      resonance: { core: 1.1, sneakerheads: 1.2, broad: 1.15 }, wear: 0.8, buzz: 1.2 }),
  ],
  pine: [
    C({ id: 'free', name: 'First Coffee Free in the App', emoji: '☕', message: 'offer', logline: 'Download, order, and the first one is on us.',
      executions: { social: 'Tap to download and claim.', static: 'Window posters with a QR code.', text: 'Search ad: "Free coffee with the Pine & Pour app."', audio: 'Local radio-style read.' },
      resonance: { core: 1.15, commuters: 1.2, students: 1.3 }, wear: 1.0, buzz: 0.8 }),
    C({ id: 'skip', name: 'Skip the Line', emoji: '🏃‍♀️', message: 'product', logline: 'Order ahead. Walk past the line. Feel great about it.',
      executions: { static: 'Transit ad: "You could already have your coffee."', social: 'POV video: walking past a long line.', audio: 'Morning-commute podcast read.' },
      resonance: { core: 1.05, commuters: 1.45, students: 1.0 }, wear: 0.8, buzz: 0.9 }),
    C({ id: 'hood', name: 'Your Neighborhood Pour', emoji: '🏘️', message: 'story', logline: 'Forty stores, each one part of its block.',
      executions: { video: 'Portraits of baristas and their regulars.', static: 'Billboards named for each neighborhood.', social: 'Store-by-store neighborhood stories.' },
      resonance: { core: 1.2, commuters: 1.0, students: 0.9 }, wear: 0.9, buzz: 1.0 }),
    C({ id: 'regulars', name: 'Meet the Regulars', emoji: '🧑‍🤝‍🧑', message: 'proof', logline: 'The people who have been coming every morning for years.',
      executions: { social: 'Regulars share their go-to order.', video: 'A short film about one regular.', audio: 'Regulars in their own voices.' },
      resonance: { core: 1.1, commuters: 1.0, students: 1.1 }, wear: 1.0, buzz: 1.1 }),
    C({ id: 'study', name: 'Study Break Rewards', emoji: '📚', message: 'offer', logline: 'Double points during finals.',
      executions: { social: 'Finals-week memes plus a reward code.', static: 'Campus posters.' },
      resonance: { core: 0.9, commuters: 0.8, students: 1.5 }, wear: 1.2, buzz: 1.0 }),
  ],
  northwind: [
    C({ id: 'quiet', name: 'The Quiet Road Trip', emoji: '🌲', message: 'story', logline: 'A family drives into the mountains and hears only birds.',
      executions: { video: '60s: the sound design does all the work.', static: 'Billboard: one SUV, one forest, one line.', audio: '30s of near silence, then the brand name.' },
      resonance: { core: 1.2, intenders: 1.0, families: 1.25 }, wear: 0.8, buzz: 1.0 }),
    C({ id: 'range', name: '400 Miles, One Charge', emoji: '🔋', message: 'product', logline: 'Range anxiety, solved.',
      executions: { video: 'A one-take drive from city to coast on one charge.', text: 'Search ad: "400-mile range electric SUV."', static: 'Billboards counting down the miles to the next one.', audio: 'An explainer on a car podcast.', social: 'Owners post their longest trip.' },
      resonance: { core: 1.05, intenders: 1.4, families: 1.0 }, wear: 0.8, buzz: 0.9 }),
    C({ id: 'reveal', name: 'The Reveal', emoji: '🎬', message: 'launch', logline: 'The car, unveiled live, all at once, everywhere.',
      executions: { video: 'A cinematic reveal spot.', static: 'Covered car silhouettes on billboards, uncovered on day one.', social: 'Livestream of the reveal.' },
      resonance: { core: 1.2, intenders: 1.2, families: 1.0 }, wear: 1.2, buzz: 1.6 }),
    C({ id: 'drive', name: 'Weekend Test Drive', emoji: '🔑', message: 'offer', logline: 'Take it home for the weekend.',
      executions: { social: 'Book a weekend test drive.', text: 'Search ad: "Free weekend test drive."', audio: 'Dealer offer read.' },
      resonance: { core: 1.0, intenders: 1.3, families: 1.1 }, wear: 1.0, buzz: 0.7 }),
    C({ id: 'owners', name: "Owners Don't Go Back", emoji: '💬', message: 'proof', logline: "Ask anyone who's switched.",
      executions: { video: 'Owner interviews in their driveways.', social: 'Owner review clips.', audio: 'Owners call in to a car show.' },
      resonance: { core: 1.0, intenders: 1.25, families: 1.1 }, wear: 0.9, buzz: 1.0 }),
  ],
  crunchwell: [
    C({ id: 'lunchbox', name: 'Lunchbox Hero', emoji: '🦸', message: 'story', logline: 'A kid trades away everything at lunch, except the pretzels.',
      executions: { video: '30s: a cafeteria trading floor. Nobody gets the Crunchwell.', social: 'Kids\' "what\'s in my lunchbox" posts.', static: 'Billboard: a lunchbox guarded like a vault.' },
      resonance: { core: 1.25, grocer: 1.15, healthy: 0.9 }, wear: 1.0, buzz: 1.2 }),
    C({ id: 'twist', name: "Twist, Don't Compromise", emoji: '🥨', message: 'product', logline: 'Whole grain, less salt, still crunchy.',
      executions: { video: 'Side-by-side crunch test.', text: 'Shopping ad: "Better-for-you pretzels kids actually eat."', social: 'Nutrition-label explainer posts.', audio: 'Host-read on a parenting podcast.' },
      resonance: { core: 1.0, grocer: 1.0, healthy: 1.35 }, wear: 0.8, buzz: 0.8 }),
    C({ id: 'teacher', name: "Teacher's Pick", emoji: '🍎', message: 'proof', logline: 'The snack teachers are glad to see.',
      executions: { social: 'Real teachers rate classroom snacks.', audio: 'A teacher on a parenting podcast.', video: 'Classroom snack-time montage.' },
      resonance: { core: 1.2, grocer: 1.1, healthy: 1.0 }, wear: 0.9, buzz: 1.1 }),
    C({ id: 'b2s', name: 'Back-to-School: 2 for $5', emoji: '🏷️', message: 'offer', logline: 'Stock up for the semester.',
      executions: { text: 'Shopping ad: "2 for $5 at your grocer."', social: 'Back-to-school checklist with the deal.', static: 'In-store and parking-lot posters.', audio: 'A grocer radio-style read.' },
      resonance: { core: 1.1, grocer: 1.35, healthy: 0.9 }, wear: 1.2, buzz: 0.6 }),
    C({ id: 'moms', name: 'Parents Taste-Test', emoji: '👩‍👧', message: 'proof', logline: 'Real parents, real kids, blind taste test.',
      executions: { social: 'Taste-test reaction videos.', video: 'A blind test at a school pickup line.' },
      resonance: { core: 1.15, grocer: 1.1, healthy: 1.0 }, wear: 1.1, buzz: 1.2 }),
  ],
};

/** How busy competitors are each week (0 = quiet, 1 = heavy). Clutter makes your awareness work less hard. */
export const COMPETITION: Record<string, number[]> = {
  gloam: [0.6, 0.5, 0.4, 0.4, 0.4, 0.5, 0.5, 0.5],
  hearthside: [0.3, 0.3, 0.4, 0.5, 0.7, 0.9, 1.0, 0.8],
  ledgerly: [0.3, 0.3, 0.3, 0.4, 0.4, 0.5, 0.7, 0.8],
  brightside: [0.2, 0.2, 0.3, 0.5, 0.8, 0.9, 0.9, 0.7],
  volt: [0.4, 0.4, 0.4, 0.5, 0.5, 0.6, 0.9, 0.7],
  pine: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.4, 0.4],
  northwind: [0.7, 0.6, 0.5, 0.5, 0.5, 0.5, 0.6, 0.7],
  crunchwell: [0.3, 0.4, 0.6, 0.8, 0.9, 0.7, 0.4, 0.3],
};
