// All copy for /salon-calendar/how-it-works lives here so the wording stays in
// one voice. Time readings below come from running the app's real parser.

export const DEMO_URL = 'https://saloncalendar.vercel.app/'
export const GITHUB_URL = 'https://github.com/jacobptnguyen/salon_calendar'

export const hook = {
  title: 'Salon Calendar',
  problem:
    'Ten stylists, ten paper books. Nobody could see the whole day, so double bookings and "who has this client?" mix-ups kept customers waiting, and some walked out.',
  solution: 'One calendar in one place, as easy to write on as paper. 300+ real appointments booked.',
}

export const demo = {
  heading: 'One month on one screen',
  body: "My uncle books appointments in Salon Calendar at the salon's front desk almost every day. Each day is a box. Click one and write in it, the same way he would on paper.",
  cta: 'Try it yourself',
}

// The photo scene 2 opens on, and the note that the screen in it shows the demo.
export const photo = {
  src: '/images/salon-front-desk.jpg',
  alt: "A man standing at the salon's front desk, with the calendar open on the computer beside him.",
  caption:
    "The calendar on screen is the public demo with sample bookings, not the shop's real appointments.",
}

// The rebuilt calendar's bookings (November 2026, today = 27), copied from the demo on
// the photo's screen so the rebuilt one can fade in over it unnoticed.
// Today stays empty: the page zooms into it and scene 3 types into it.
export const month = {
  name: 'November 2026',
  firstWeekday: 0, // Nov 1 2026 is a Sunday
  days: 30,
  today: 27,
  entries: {
    1: [['10:45', 'Color']],
    2: [['11:30', 'Blowout'], ['2:00', 'Perm']],
    3: [['10:45', 'Updo'], ['1:00', 'Perm'], ['3:30', 'Trim']],
    5: [['3:30', 'Updo']],
    6: [['9:30', 'Full set'], ['11:30', 'Style']],
    7: [['10:45', 'Style'], ['1:00', 'Cut'], ['3:30', 'Color']],
    9: [['1:00', 'Color']],
    10: [['9:30', 'Perm'], ['2:00', 'Blowout']],
    11: [['10:45', 'Trim'], ['1:00', 'Updo'], ['3:30', 'Perm']],
    13: [['10:45', 'Updo']],
    14: [['11:30', 'Full set'], ['2:00', 'Style']],
    15: [['10:45', 'Color'], ['1:00', 'Style'], ['3:30', 'Cut']],
    17: [['3:30', 'Color']],
    18: [['9:30', 'Blowout'], ['11:30', 'Perm']],
    19: [['10:45', 'Perm'], ['1:00', 'Trim'], ['3:30', 'Updo']],
    21: [['1:00', 'Updo']],
    22: [['10:45', 'Style'], ['1:00', 'Full set']],
    23: [['10:45', 'Cut'], ['1:00', 'Color'], ['3:30', 'Style']],
    25: [['10:45', 'Color']],
    26: [['11:30', 'Blowout'], ['2:00', 'Perm']],
  },
}

export const timeReading = {
  heading: 'Write it the way you write on paper',
  intro:
    'Staff type times the way they already write them. The app reads the time off the front of each line, shows it back the standard way, and keeps the rest exactly as typed.',
  day: 'Fri 27',
  lines: [
    { typed: '230 Full set', time: '2:30 PM', note: 'Full set', forgave: 'no colon' },
    { typed: '2;30 Color', time: '2:30 PM', note: 'Color', forgave: 'semicolon for a colon' },
    { typed: '2:30Full set', time: '2:30 PM', note: 'Full set', forgave: 'no space before the note' },
    { typed: '2 Cut', time: '2:00 PM', note: 'Cut', forgave: 'hour only' },
  ],
  why: [
    { title: 'Why a bare 2 means 2 PM', text: 'Hours 1 to 7 with no AM or PM are read as afternoon, because the shop is never open at 2 AM. A 7 AM booking just needs an a, like "7a Color".' },
    { title: 'Why not a time picker', text: 'A picker is three taps for something staff can write in one go. The parser is checked against 36 written test cases instead.' },
  ],
  replay: 'Replay',
}

// Columns of the save diagram, left to right. The dotted internet line sits between 1 and 2.
export const flowColumns = [
  { id: 'cell', name: 'Day cell', side: 'browser' },
  { id: 'store', name: 'Store', side: 'browser' },
  { id: 'web', name: 'Web layer', side: 'server' },
  { id: 'db', name: 'Database', side: 'server' },
]

// kind: 'box' = something happens inside one column, 'arrow' = a trip from one column to another.
// internet: the arrow crosses the internet line (drawn in the accent color).
// branch: a gray side path where the save stops early.
export const saveFlow = {
  heading: 'From the day cell to the database',
  intro: 'Follow one line, "2 Cut", from the screen to the database and back. Gray branches are where a save stops early.',
  sides: { browser: 'Browser tab', server: 'Server (Supabase)' },
  steps: [
    { n: 1, kind: 'box', at: 'cell', text: 'Leave the line "2 Cut"', why: 'It saves when you leave the line. There is no Save button, because staff would forget to press it.', branch: 'Line is empty: nothing to save, stop here' },
    { n: 2, kind: 'box', at: 'cell', text: 'Read the time: 2:00 PM · Cut', why: 'The time is read once, here, so the database only ever stores a clean time and a note.', branch: 'Line edited but nothing changed: no write, stop here' },
    { n: 3, kind: 'arrow', from: 'cell', to: 'store', text: '"Save this"', why: 'One store owns each month of bookings, so every day cell reads the same copy.' },
    { n: 4, kind: 'arrow', from: 'store', to: 'web', internet: true, text: 'Web request + login token', why: 'One of only two trips that cross the internet for each save.' },
    { n: 5, kind: 'box', at: 'web', text: 'Check the login, turn the request into SQL', why: 'One shared shop login keeps strangers out without staff managing passwords.' },
    { n: 6, kind: 'arrow', from: 'web', to: 'db', text: 'INSERT the row', why: 'Date and time are stored as plain columns, so a booking never shifts to another day across time zones.' },
    { n: 7, kind: 'box', at: 'db', text: 'Security rule: signed in?', why: 'The rule lives in the database itself, so no request can skip it.' },
    { n: 8, kind: 'arrow', from: 'db', to: 'store', internet: true, text: 'The saved row, or an error', why: 'The row that comes back is the database\'s copy, so the screen shows what was really stored.' },
    { n: 9, kind: 'box', at: 'store', text: 'Saved: file it under November', why: 'Only the one month changes, so nothing else reloads.', branch: 'Error: "Not saved. Please try again." under the line, text kept, leave it again to retry' },
    { n: 10, kind: 'arrow', from: 'store', to: 'cell', text: 'Redraw: "2:00 Cut" shows in the day', why: 'The day cell redraws from the store, the same way it drew on first load.' },
  ],
}

export const twoSites = {
  heading: 'One codebase, two sites',
  source: 'One codebase',
  sites: [
    { name: 'Public demo', switch: 'Demo switch on', lines: ['Sample bookings', 'No login', 'Resets on reload'], link: DEMO_URL },
    { name: "The shop's site", switch: 'Demo switch off', lines: ['Real database', 'Shop login', 'Private link'] },
  ],
  points: [
    { title: 'What', text: "Anyone can try the calendar from a public link, and that link can never read or write the salon's real bookings." },
    { title: 'Why this way', text: "One switch, set when the site is built, decides demo or real. In demo mode the app never connects to the database. Sample bookings live in the browser, set around today's date. The calendar code can't tell the difference, because only the data layer changes." },
    { title: 'What it cost', text: 'The sample data has to behave exactly like the database (same time format, same cleanup when an employee is removed), or the demo stops matching the real app.' },
    { title: 'Instead of', text: "A separate copy of the app, which drifts over time, or a demo account on the real database, which puts the shop's data at risk." },
  ],
}

export const stack = {
  heading: 'Why these tools',
  items: [
    { id: 'react', name: 'React + Vite', text: 'One screen full of live state (the open day, loaded months, employee filter) that has to redraw the moment the data changes.' },
    { id: 'supabase', name: 'Supabase (Postgres)', text: 'A real database with date and time columns and SQL sorting, and no server for one developer to run.' },
    { id: 'auth', name: 'Supabase Auth', text: 'One shared shop login keeps strangers out without making staff manage passwords.' },
    { id: 'vercel', name: 'Vercel', text: 'Free static hosting where each site gets its own settings, which is what makes the two sites above possible.' },
  ],
}

// The last block, pointing back at the project that came first.
export const next = {
  eyebrow: 'The project before this one',
  text: 'Salon Menu came first. Its first version had four screens, customers got lost in them, and I cut it to one. That lesson is why this calendar works like paper.',
  label: 'How Salon Menu works',
  href: '/salon-menu/how-it-works',
  image: { src: '/images/salon-menu-station.jpg', position: '50% 40%' },
}
