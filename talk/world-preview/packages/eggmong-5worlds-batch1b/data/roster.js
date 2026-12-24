/* EGGMONG 5 Worlds Batch 1B — roster data (10 games: Future Lab 5 + Around the World 5).
   Built from the real comparison against existing games (docs/BATCH1B_MATRIX.md). */
window.B1B_ROSTER = {
  updated: '2026-12-23',
  counts: { total: 10, future: 5, world: 5, bands: 4, existingDuplicates: 0 },
  worlds: [
    {
      id: 'future', name: 'Future Lab', accent: 'future',
      blurb: 'Coding, AI understanding, invention, city planning and entrepreneurship — rule-based thinking with hands-on tools.',
      games: [
        {
          no: '01', id: 'robot-grid-coder', game: 'Robot Grid Coder',
          blurb: 'Build a program from Forward / Left / Right blocks plus a 🔁 Repeat loop and drive Bolt the robot around rocks and water to the star.',
          mechanic: 'Command-block program + Loop count + animated simulator with obstacles',
          bandSummary: 'BABY 3×4 grid → EXPLORER 6×6 staircase loops',
          dedupe: 'Differs from Math 11 Robot Math Coding (number grid, 4 arrows, no obstacles, no loop) → adds obstacles + whole-program Repeat loop + path simulator',
          fact: 'Loops repeat instructions so programs stay short.'
        },
        {
          no: '02', id: 'ai-sort-detective', game: 'AI Sort Detective',
          blurb: 'Label example cards into two bins, pick the clue the robot should look at, then train a transparent rule-based classifier and see its accuracy on new cards.',
          mechanic: 'Label training data → single-feature decision rule → test accuracy + retrain',
          bandSummary: 'BABY color clue → EXPLORER choose among 3 clues (8 train, 5 test)',
          dedupe: 'No classifier-training game exists. Differs from Batch 1A sort-and-classify (object → rule box sorting, no training/test) → trains a rule from labelled examples, tests on unseen cards and reports accuracy. Explicitly rule-based, NOT generative AI.',
          fact: 'A classifier learns only from the examples it is given.'
        },
        {
          no: '03', id: 'invention-mixer', game: 'Invention Mixer',
          blurb: 'Tap 2–3 parts onto the inventing table and press Invent! to discover the invention and its science principle card.',
          mechanic: 'Part tray → 2–3 slots → deterministic recipe book → principle card',
          bandSummary: 'BABY 2 parts · 8-part tray → EXPLORER 3 parts · 12-part tray',
          dedupe: 'New mechanic (combination crafting + science card). No existing game mixes parts into inventions.',
          fact: 'Inventions combine simple parts into a machine with a job.'
        },
        {
          no: '04', id: 'future-city-builder', game: 'Future City Builder',
          blurb: 'Pick a building tool, place tiles on a city grid and balance ❤️ Happiness with ⚡ Clean Energy (plus tile limits and bonus rules).',
          mechanic: 'Selectable tools + tile grid + two live gauges with target markers',
          bandSummary: 'BABY 3×3 · 3 tools → EXPLORER 5×5 · 10-tile limit · 6 tools + bonus rule',
          dedupe: 'Differs from Math 17 Build My City (place-value +100/+10/+1 block tray) and Math 11 city themes → no gauges/goals there. New sustainability simulation.',
          fact: 'City planning is a balance between people and energy.'
        },
        {
          no: '05', id: 'lemonade-startup-sim', game: 'Lemonade Startup Sim',
          blurb: 'Read the weather, set a price, choose how many cups to make, then open the shop and check revenue, cost, profit and leftovers.',
          mechanic: 'Price & cups steppers → weather-driven demand formula → P&L result panel',
          bandSummary: 'BABY fixed $1 price → EXPLORER $1–$4 · 24 cups',
          dedupe: 'Differs from Math 08 Supermarket Math (price tags + running total) and English 05 Ice Cream Shop (stacking scoops) → full day-of-business simulation with cost/profit.',
          fact: 'Profit = money earned − money spent.'
        }
      ]
    },
    {
      id: 'world', name: 'Around the World', accent: 'world',
      blurb: 'Flags, maps, food, greetings and landmarks — verified country facts with hands-on studio tools.',
      games: [
        {
          no: '06', id: 'flag-country-studio', game: 'Flag & Country Studio',
          blurb: 'Choose a flag layout, paint each stripe or band, add a symbol — the live SVG flag is built piece by piece and unlocks a country card.',
          mechanic: 'Layout + clickable flag parts + color palette + symbol layer (live SVG)',
          bandSummary: 'BABY solid & 2–3 stripes → EXPLORER 5-stripe, crosses, leaf & circle symbols',
          dedupe: 'New content area (flags & capitals). No existing game composes flags.',
          fact: 'Every flag part has a meaning chosen by that country.'
        },
        {
          no: '07', id: 'world-map-explorer', game: 'World Map Explorer',
          blurb: 'Tap continents on an original SVG world map to match landmark, animal and climate clues and collect passport stamps.',
          mechanic: 'Direct continent tapping on inline SVG map + clue chips + fact card',
          bandSummary: 'BABY glowing target → EXPLORER 3 clues, no glow',
          dedupe: 'No map game exists (English 03 Animal World and 18 Dinosaur World are animal/era cards, not geography). Map artwork is original (tools/build_world_map.py).',
          fact: 'Earth has 7 continents.'
        },
        {
          no: '08', id: 'world-food-kitchen', game: 'World Food Kitchen',
          blurb: 'Fill the plate with the right 2–3 ingredients to finish a famous dish from a country, then read its food story.',
          mechanic: 'Ingredient tray → plate slots; wrong ingredients shake but never stick',
          bandSummary: 'BABY 2 ingredients / 5 cards → EXPLORER 3 ingredients / 11 cards',
          dedupe: 'Differs from English 05 Ice Cream Shop (scoop stacking), Math 04 Ice Cream Math Shop (coins) and Math 05 Pizza Fraction (fractions) → country-dish ingredient selection + culture card.',
          fact: 'Every culture combines local ingredients into its own dishes.'
        },
        {
          no: '09', id: 'hello-around-the-world', game: 'Hello Around the World',
          blurb: 'Hear greetings in 8 languages with the device voice, then match each greeting card to its country card.',
          mechanic: 'speechSynthesis greeting cards ↔ country cards; no microphone',
          bandSummary: 'BABY 2 pairs → EXPLORER 4 pairs without romanization',
          dedupe: 'Differs from English Conversation / Phonics Pop / Word Builder (English vocabulary) → multilingual greetings with per-language speech codes. Mic NOT implemented (self-report only).',
          fact: '“Hello” sounds different in every language.'
        },
        {
          no: '10', id: 'landmark-builder', game: 'Landmark Builder',
          blurb: 'Fit silhouette blocks onto outline slots to build 10 famous landmarks, then read the history card (place, year, 2 facts).',
          mechanic: 'Shape-matching block tray ↔ outline slots, stacked bottom-up in SVG',
          bandSummary: 'BABY 3 blocks → EXPLORER 6 blocks',
          dedupe: 'Differs from Shape Factory / Shape & Color Match (shape sorting) → ordered architectural block stacking tied to real landmarks.',
          fact: 'Landmarks are simple shapes stacked together.'
        }
      ]
    }
  ],
  matrix: [
    { no: '01', game: 'Robot Grid Coder', world: 'Future Lab', mechanic: 'Command blocks + Loop', bands: '3×3 → 6×6', dedupe: 'vs Math 11 Robot Math Coding — adds obstacles + loop' },
    { no: '02', game: 'AI Sort Detective', world: 'Future Lab', mechanic: 'Train rule-based classifier', bands: 'color → choose clue', dedupe: 'vs Batch 1A sort-and-classify — trains & tests a rule' },
    { no: '03', game: 'Invention Mixer', world: 'Future Lab', mechanic: '2–3 part recipes', bands: '2 parts → 3 parts / 12 tray', dedupe: 'No similar game — new' },
    { no: '04', game: 'Future City Builder', world: 'Future Lab', mechanic: 'Tile grid + two gauges', bands: '3×3 → 5×5 / 10 tiles', dedupe: 'vs Math 17 Build My City — gauges & goals' },
    { no: '05', game: 'Lemonade Startup Sim', world: 'Future Lab', mechanic: 'Price/cups → demand → P&L', bands: '$1 fixed → $1–$4 / 24 cups', dedupe: 'vs Math 08 Supermarket Math — full business sim' },
    { no: '06', game: 'Flag & Country Studio', world: 'Around the World', mechanic: 'Flag layout + parts + colors', bands: 'solid → 5 stripes + symbols', dedupe: 'No similar game — new' },
    { no: '07', game: 'World Map Explorer', world: 'Around the World', mechanic: 'Tap SVG continents', bands: 'glow → 3 clues', dedupe: 'No map game exists — original SVG map' },
    { no: '08', game: 'World Food Kitchen', world: 'Around the World', mechanic: 'Ingredient tray → plate', bands: '2 ing / 5 cards → 3 ing / 11 cards', dedupe: 'vs English 05 Ice Cream Shop — dish ingredients' },
    { no: '09', game: 'Hello Around the World', world: 'Around the World', mechanic: 'Greeting ↔ country matching', bands: '2 pairs → 4 pairs', dedupe: 'vs English Conversation — multilingual + speechSynthesis' },
    { no: '10', game: 'Landmark Builder', world: 'Around the World', mechanic: 'Ordered block stacking', bands: '3 blocks → 6 blocks', dedupe: 'vs Shape Factory — landmark stacking + facts' }
  ]
};
