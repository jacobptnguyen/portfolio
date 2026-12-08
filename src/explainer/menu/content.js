// All copy for /salon-menu/how-it-works lives here so the wording stays in one voice.

export const DEMO_URL = 'https://salon-menu-jade.vercel.app/'
export const GITHUB_URL = 'https://github.com/jacobptnguyen/salon-menu'

export const hook = {
  title: 'Salon Menu',
  cue: 'Scroll to explore',
  problemHeading: "Customers couldn't see every polish collection",
  problem: "The binders and racks were always in someone else's hands.",
  solution: 'Every collection on one phone screen, opened from a QR code at the stations.',
  stat: '450+ unique visitors.',
  taken: 'In use',
}

// Twenty of the 32 real collection photos, resized copies of the ones the menu serves.
const RACK_IDS = [
  'dnd-1',
  'atn',
  'canni-b',
  'double-rhythm-pastel-candy',
  'dnd-5',
  'chance-by-cre8tion-hello-autumn',
  'double-rhythm-navy-blue',
  'dnd-mermaid-collection',
  'dm-gold-cat-eye',
  'double-rhythm-bright-pink',
  'dnd-2',
  'double-rhythm-avocado-green',
  'dnd-3',
  'dm-gemstone-cat-eye',
  'double-rhythm-chocolate-cafe',
  'dnd-4',
  'chance-by-cre8tion-bare-collection',
  'double-rhythm-lavender-by-purple',
  'dnd-9',
  'dnd-platinum-collection',
]
export const racks = RACK_IDS.map((id) => `/images/menu/${id}.jpg`)

// The same collections as the menu lists them, for the copy of its screen on this page.
// swatch is the collection's average color, which the menu shows if a photo fails.
const NAMES = {
  'dnd-1': ['DND', '1', '#928482'],
  atn: [null, 'ATN', '#8D8A8A'],
  'canni-b': [null, 'Canni', '#9D9280'],
  'double-rhythm-pastel-candy': ['Double Rhythm', 'Pastel Candy', '#938582'],
  'dnd-5': ['DND', '5', '#8C7978'],
  'chance-by-cre8tion-hello-autumn': ['Chance by CRE8TION', 'Hello Autumn', '#917C6C'],
  'double-rhythm-navy-blue': ['Double Rhythm', 'Navy Blue', '#828379'],
  'dnd-mermaid-collection': ['DND', 'Mermaid Collection', '#8B7C7D'],
  'dm-gold-cat-eye': ['DM', 'Gold Cat Eye', '#A59F99'],
  'double-rhythm-bright-pink': ['Double Rhythm', 'Bright Pink', '#988684'],
  'dnd-2': ['DND', '2', '#90817A'],
  'double-rhythm-avocado-green': ['Double Rhythm', 'Avocado Green', '#8C8E77'],
  'dnd-3': ['DND', '3', '#7D6562'],
  'dm-gemstone-cat-eye': ['DM', 'Gemstone Cat Eye', '#979794'],
  'double-rhythm-chocolate-cafe': ['Double Rhythm', 'Chocolaté Café', '#91887A'],
  'dnd-4': ['DND', '4', '#978B85'],
  'chance-by-cre8tion-bare-collection': ['CHANCE by cre8tion', 'BARE COLLECTION', '#978A7F'],
  'double-rhythm-lavender-by-purple': ['Double Rhythm', 'Lavender By Purple', '#8D8687'],
  'dnd-9': ['DND', '9', '#A29B90'],
  'dnd-platinum-collection': ['DND', 'Platinum Collection', '#6C6362'],
}
export const collections = RACK_IDS.map((id) => {
  const [brand, name, swatch] = NAMES[id]
  return { id, brand, name, swatch, image: `/images/menu/${id}.jpg` }
})

// Scenes 2 and 3. The real station, then into the QR code, then the phone it opens.
export const station = {
  src: '/images/salon-menu-station.jpg',
  caption: 'My mom at her station',
  alt: 'My mom at her nail station. A wall rack of polish is behind her and the printed QR code stands beside her.',
  heading: 'A QR code at every station',
  body: 'Customers scan it with their own phone. There is no app to install, no account, and nothing to type.',
  // A second spot the same sign stands, shown beside the station photo.
  chairs: {
    src: '/images/salon-menu-qr-code.jpg',
    caption: 'A pedicure chair',
    alt: 'The same printed QR code on the tray of a pedicure chair.',
  },
}

export const demo = {
  heading: 'Every collection, one scroll',
  body: 'Scroll until you see it. Tap a photo to zoom, pinch to look closer, and turn it with the rotate button. The phone here works the same way.',
  cta: 'Open the real menu',
}

// Scene 4. The detour. Screenshots are the first version, built from its own commit.
export const detour = {
  heading: 'The first version had four screens',
  intro:
    'I built the menu I would want. Pick a nail shape, then a color family, then one color, then see it up close. Every bottle had its own photo.',
  before: { label: 'First version', note: 'Live for 13 days' },
  steps: [
    { src: '/images/menu/old-1.jpg', label: 'Shape', alt: 'First version, step 1. A grid of eight nail shapes under "Choose a Shape".' },
    { src: '/images/menu/old-2.jpg', label: 'Category', alt: 'Step 2. A grid of color families such as Nudes, Pinks and Reds, with a back button.' },
    { src: '/images/menu/old-3.jpg', label: 'Color', alt: 'Step 3. Single bottle colors grouped by collection, numbered 183, 189 and so on.' },
    { src: '/images/menu/old-4.jpg', label: 'Zoom', alt: 'Step 4. One color shown large next to the chosen nail shape.' },
  ],
  after: { label: 'Now', note: 'One list', src: '/images/salon-menu-gallery.jpg', alt: 'The menu today. One scrolling list with a photo of each collection.' },
  story: [
    "The people using it aren't tech savvy, and customers found it confusing. Four screens meant four chances to get lost, and a back button they had to understand.",
    'So I cut it to one screen. One photo per collection, in one list you scroll, with nothing to choose and nothing to go back from.',
  ],
  // The trade, side by side. Each item leads with what changed, then says what that means.
  trade: {
    cost: {
      title: 'What it cost',
      items: [
        { lead: 'No color filter', text: "You can't search or narrow the list by color anymore." },
        { lead: 'More scrolling', text: 'Every new collection makes the one list longer.' },
      ],
    },
    bought: {
      title: 'What it bought',
      items: [
        { lead: '4 → 1', text: 'screens, with no back button to learn or to code.' },
        { lead: '180 → 32', text: 'photos. One per collection, so new stock is one photo instead of a dozen.' },
      ],
    },
  },
}

// Scene 5. The parts of the screen, outlined on the phone one at a time.
// part matches a data-part attribute in MenuScreen.jsx.
export const parts = {
  heading: 'What the screen is made of',
  intro: 'One page and three components. Each card keeps its own zoom and rotation, so turning one photo never touches the others.',
  items: [
    { part: 'app', name: 'App', text: 'The whole page. It holds the list of collections and hands it down.' },
    { part: 'gallery', name: 'Gallery', text: 'The header and one card per collection, in the order the list gives.' },
    { part: 'card', name: 'CollectionCard', text: 'One collection. It keeps its own rotation and whether it is zoomed.' },
    { part: 'caption', name: 'Caption row', text: 'The brand, the name, and the rotate button.' },
    { part: 'zoom', name: 'Zoom box', text: 'The pinch-zoom library. It keeps the zoom level and the pan position, not my code.' },
    { part: 'image', name: 'CollectionImage', text: "The photo, or the collection's average color if the photo fails to load." },
  ],
  state: { rotation: 'rotation', zoomed: 'zoomed', yes: 'yes', no: 'no' },
  rule: 'Data only flows down. Nothing is passed back up to App.',
  points: [
    { title: 'Why the state lives in each card', text: "No other part of the page needs a card's rotation. Keeping it in the card means a rotate redraws one card, not all 32." },
    {
      title: 'What it costs',
      text: 'Nothing can coordinate the cards from one place. "Only one card zoomed at a time" would mean lifting one value, the zoomed card\'s id, up into Gallery.',
    },
  ],
}

// Scene 6. One scan, followed from the phone to Vercel and back.
// kind: 'out' = phone asks Vercel, 'in' = Vercel answers, 'local' = work on the phone only.
// screen: what the phone shows at that step ('blank', 'boxes' or 'photos').
// Sizes and headers were read off the live site.
export const flow = {
  heading: 'From QR scan to first photo',
  intro: 'Follow one scan from the phone to Vercel and back. Arrows cross the network. Everything else happens on the phone.',
  lanes: { phone: "Customer's iPhone", host: 'Vercel' },
  steps: [
    { kind: 'out', text: 'Scan the code and ask for the page', screen: 'blank', why: 'The QR code is just the site\'s address.' },
    { kind: 'in', text: 'index.html, with no cards in it', screen: 'blank', why: 'The site is built once per deploy. Vercel only sends files back, it runs no code for a scan.' },
    { kind: 'out', text: 'Ask for the code bundle', screen: 'blank' },
    { kind: 'in', text: 'One JavaScript file, about 97KB', screen: 'blank', why: 'React, the zoom library, my code and the list of collections, packed into one file.' },
    { kind: 'local', text: 'React draws 32 cards', screen: 'boxes', why: 'Names and empty boxes appear before any photo arrives.' },
    { kind: 'in', text: 'Each photo as its card nears the screen, about 100KB each', screen: 'photos', why: 'Photos load lazily. A customer who stops at the third card never downloads the other 29. All 32 together are 3.4MB.' },
    { kind: 'local', text: 'Pinch and rotate', screen: 'photos', why: 'Runs on the phone with no network at all.' },
  ],
  returnHeading: 'Coming back the next day',
  returnSteps: [
    { kind: 'out', text: 'Ask about every file again', why: 'Vercel tells phones to check each file on every visit, even the ones they already saved.' },
    { kind: 'in', text: '304, still current, for each one', why: 'A 304 carries no file, so a repeat visit costs a few tiny answers instead of 3.5MB.' },
    { kind: 'local', text: 'After a redeploy, index.html names a new bundle', why: 'Each build gives the bundle a new name, so the old saved copy is never used by mistake. A replaced photo keeps its name, and its check comes back as the new file.' },
  ],
}

// Scene 7.
export const stack = {
  heading: 'Why these tools',
  items: [
    { id: 'react', name: 'React + Vite', text: 'One card component with its own state, drawn once per collection, plus ready-made React libraries for pinch and animation. Vite builds it into plain files.' },
    { id: 'zoom', name: 'react-zoom-pan-pinch', text: "The iPhone's own zoom enlarges the whole page, not one photo. This library gives each card its own pinch, up to 4x." },
    { id: 'list', name: 'A list in the code', text: 'About 32 entries that change a few times a month. No database or content manager to run, pay for, or go down, and git keeps every version.' },
    { id: 'vercel', name: 'Vercel', text: 'Free hosting for plain files, with a new deploy on every push.' },
  ],
}

// Closes the first-version story, pointing at the project that took its lesson.
export const next = {
  eyebrow: 'What came next',
  text: 'Less than a month later I started Salon Calendar for the front desk, and kept it simple from the first version.',
  label: 'How Salon Calendar works',
  href: '/salon-calendar/how-it-works',
  image: { src: '/images/salon-front-desk.jpg', position: '55% 35%' },
}
