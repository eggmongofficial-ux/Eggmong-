/* EGGMONG 5 Worlds Batch 2B — hub roster (no network, no storage) */
window.B2B_ROSTER = {
  batch: '2B',
  storeKey: 'eggmong_5w2b_v1',
  eventName: 'w2b:event',
  counts: { future: 5, world: 5, total: 10, rounds: 200 },
  worlds: [
    {
      id: 'future', label: 'Future Lab',
      games: [
        { id: 'solar-energy-grid', no: '06', game: 'Solar Energy Grid', blurb: 'Place solar panels, wind turbines, batteries and wires on a town grid to power every building.', mechanic: 'Tile placement + grid power-flow simulation (weather changes how much each source makes)', bandSummary: 'BABY 3×3 · KIDS 4×4 · JUNIOR 5×5 + night · EXPLORER 5×5 + rocks' },
        { id: 'debug-the-bug-bot', no: '07', game: 'Debug the Bug Bot', blurb: 'Find the 1–2 wrong command blocks in a robot program and fix them so the robot reaches the star.', mechanic: 'Edit blocks in a ready-made program → step-by-step run → fix the bugs', bandSummary: 'BABY 3×3 · KIDS 4×4 · JUNIOR 2 bugs · EXPLORER 5×5 + 2 rocks' },
        { id: 'green-roof-designer', no: '08', game: 'Green Roof Designer', blurb: 'Design a green rooftop that cools the air, stores rainwater and makes people happy.', mechanic: 'Roof tile placement → 3 live gauges (Cool · Rainwater · Happy) within a tile limit', bandSummary: 'BABY 3×3 · KIDS 4×3 · JUNIOR 4×4 + bonus · EXPLORER 5×4 + bonus' },
        { id: 'spacecraft-packer', no: '09', game: 'Spacecraft Packer', blurb: 'Load a spacecraft with water, oxygen, food and science tools within weight and volume limits.', mechanic: 'Cargo ＋/－ loading → weight & volume bars + mission needs checklist', bandSummary: 'BABY 4 cargo types · KIDS 6 · JUNIOR 8 · EXPLORER 9 + Rover' },
        { id: 'kid-budget-market', no: '10', game: 'Kid Budget Market', blurb: 'Shop with coins: cover every need, limit treats and keep some savings.', mechanic: 'Cart building → budget, needs, wants and savings checks at the counter', bandSummary: 'BABY 6–8 coins · KIDS 10–14 · JUNIOR 14–16 · EXPLORER 16–20' }
      ]
    },
    {
      id: 'world', label: 'Around the World',
      games: [
        { id: 'world-music-instruments', no: '06', game: 'World Music Instruments', blurb: 'Listen to synthesized instruments from six continents, match each to its continent and echo its rhythm.', mechanic: 'Web Audio instrument matching (instrument card → continent pedestal) + 4-pad rhythm echo', bandSummary: 'BABY 3 cards · KIDS 4 · JUNIOR 6 · EXPLORER 6 + 5-beat rhythm' },
        { id: 'dress-for-climate', no: '07', game: 'Dress for Climate', blurb: 'Read the climate clue and dress the traveler with the right hat, top, bottom, shoes and accessory.', mechanic: 'Wardrobe slot + item selection → 5 comfort rules on an SVG traveler + climate scene', bandSummary: 'BABY 5 climates · KIDS · JUNIOR · EXPLORER + bonus rule' },
        { id: 'time-zone-clock', no: '08', game: 'Time Zone Clock', blurb: 'Slide one city’s clock and watch a second city’s clock, sky and day change with the real time-zone difference.', mechanic: 'Hour slider / − ＋ steps → linked dual analog clocks + day/night sky backgrounds', bandSummary: 'BABY small differences · KIDS · JUNIOR · EXPLORER date-line wraps' },
        { id: 'animal-habitat-globe', no: '09', game: 'Animal Habitat Globe', blurb: 'Place animals on the right habitat card around the globe and read the habitat feature cards.', mechanic: 'Animal → habitat card placement (6 habitat cards) + 3 feature tabs', bandSummary: 'BABY 3 animals · KIDS +1 extra · JUNIOR +2 · EXPLORER +3' },
        { id: 'festival-lantern-maker', no: '10', game: 'Festival Lantern Maker', blurb: 'Mirror the model pattern onto the right half of a festival lantern, lamp, piñata, banner or mask, then light it up.', mechanic: 'Colour palette + cell tap on the right half → mirror-symmetry pattern → light-up festival card', bandSummary: 'BABY 2×4 · KIDS 3×4 · JUNIOR 4×6 · EXPLORER 4×6' }
      ]
    }
  ],
  matrix: [
    { no: '06', game: 'Solar Energy Grid', world: 'Future Lab', mechanic: 'Grid tile placement → connected power network simulation with weather-dependent source capacity', bands: 'BABY 3×3 / KIDS 4×4 / JUNIOR 5×5 (night) / EXPLORER 5×5 (rocks)', dedupe: 'vs Future City Builder (Batch 1B): no gauges or happiness — power flows through a grid network from sources to buildings' },
    { no: '07', game: 'Debug the Bug Bot', world: 'Future Lab', mechanic: 'Tap wrong blocks in a fixed program → choose a new command → Run → step animation', bands: 'BABY 3×3, 1 bug / KIDS 4×4, 1 bug / JUNIOR 4×4, 2 bugs / EXPLORER 5×5, 2 bugs + 2 rocks', dedupe: 'vs Robot Grid Coder (Batch 1B): that game builds a program from scratch with a loop; this one debugs an existing broken program' },
    { no: '08', game: 'Green Roof Designer', world: 'Future Lab', mechanic: 'Roof tile placement with 5 tile types → Cool Shade, Rainwater, Happiness gauges + tile limit + bonus', bands: 'BABY 3×3, 5 tiles / KIDS 4×3, 7 tiles / JUNIOR 4×4, 8 tiles / EXPLORER 5×4, 8 tiles', dedupe: 'vs Future City Builder (Batch 1B): different domain (rooftop), 3 metrics incl. rainwater, 5 tile types chosen from a tile budget' },
    { no: '09', game: 'Spacecraft Packer', world: 'Future Lab', mechanic: '＋/－ cargo loading → weight + volume bars, science stars and mission needs', bands: 'BABY 4 item types / KIDS 6 / JUNIOR 8 / EXPLORER 9', dedupe: 'vs Kid Budget Market: two independent resource limits (mass + volume) and a mission checklist, no coins or change' },
    { no: '10', game: 'Kid Budget Market', world: 'Future Lab', mechanic: 'Market shelf → basket → pay counter validation (needs, treat limit, savings)', bands: 'BABY 6–8 coins / KIDS 10–14 / JUNIOR 14–16 / EXPLORER 16–20', dedupe: 'vs Lemonade Startup Sim (Batch 1B) & Eggmong Shop Cashier (1A): budgeting by category with needs vs wants, not selling or making change' },
    { no: '06', game: 'World Music Instruments', world: 'Around the World', mechanic: 'Synthesized instrument sound → instrument card → continent pedestal → 4-pad rhythm echo', bands: 'BABY 3 cards, 3 pads / KIDS 4 cards, 4 pads / JUNIOR 6 cards, 4 pads / EXPLORER 6 cards, 5 pads', dedupe: 'vs Rhythm Challenge / Sound Detective (music 7): instrument–continent cultural matching plus a self-paced echo, no timing score' },
    { no: '07', game: 'Dress for Climate', world: 'Around the World', mechanic: 'Wardrobe slot → item selection on an SVG traveler with 5 rule chips', bands: 'BABY simple / KIDS / JUNIOR / EXPLORER + 1 bonus rule', dedupe: 'vs Weather World (English 20): a weather word game; this is a 5-slot outfit builder judged by warmth / rain / sun attributes' },
    { no: '08', game: 'Time Zone Clock', world: 'Around the World', mechanic: 'Slider or −/＋ steps move two linked analog clocks, digital times, day labels and skies', bands: 'BABY 0–3 h / KIDS 4–14 h / JUNIOR up to 21 h / EXPLORER 10–17 h with date change', dedupe: 'vs Magic Clock (Math 20): telling time on one clock; this one teaches time-zone offsets between cities' },
    { no: '09', game: 'Animal Habitat Globe', world: 'Around the World', mechanic: 'Tap animal → tap habitat card (6 cards) → 3 feature tabs', bands: 'BABY 3 animals / KIDS 3+1 / JUNIOR 3+2 / EXPLORER 3+3', dedupe: 'vs Animal World / Dinosaur Counting (English/Math 20): letter/count games; this is habitat reasoning and feature reading' },
    { no: '10', game: 'Festival Lantern Maker', world: 'Around the World', mechanic: 'Colour palette + right-half cell taps to mirror the left-half model pattern → light-up + festival card', bands: 'BABY 2×4 / KIDS 3×4 / JUNIOR 4×6 / EXPLORER 4×6', dedupe: 'vs Flag & Country Studio (Batch 1B): flag layout + parts; this one is a symmetry pattern puzzle on festival objects' }
  ]
};
