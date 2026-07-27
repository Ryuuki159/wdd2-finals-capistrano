const RAWG_BASE = 'https://api.rawg.io/api';

let featuredCache = null;
let cacheTime = 0;
const CACHE_TTL = 60 * 60 * 1000;

export async function getFeaturedGames() {
  if (featuredCache && Date.now() - cacheTime < CACHE_TTL) {
    return featuredCache;
  }

  const key = process.env.RAWG_API_KEY;
  if (!key) {
    return getFallbackGames().slice(0, 10);
  }

  const currentYear = new Date().getFullYear();
  const cutoff = currentYear - 5;
  const url = `${RAWG_BASE}/games?key=${key}&dates=2000-01-01,${cutoff}-12-31&ordering=-rating&page_size=10&metacritic=70,100`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`RAWG API ${res.status}`);
    const data = await res.json();

    const games = data.results.map((g) => ({
      id: g.id,
      title: g.name,
      year: new Date(g.released).getFullYear(),
      desc: g.description_raw
        ? g.description_raw.slice(0, 180).trim() + '…'
        : g.genres?.map((x) => x.name).join(', ') || 'No description available',
      rating: g.rating,
      image: g.background_image,
      slug: g.slug,
    }));

    featuredCache = games;
    cacheTime = Date.now();
    return games;
  } catch (err) {
    console.error('RAWG fetch failed:', err.message);
    return getFallbackGames().slice(0, 10);
  }
}

function fetchFromRAWG(path, pageSize = 10) {
  const key = process.env.RAWG_API_KEY;
  if (!key) return null;
  return fetch(`${RAWG_BASE}${path}&key=${key}&page_size=${pageSize}`)
    .then((r) => r.ok ? r.json() : null)
    .catch(() => null);
}

function mapRAWGResults(results) {
  return (results || []).map((g) => ({
    id: g.id,
    title: g.name,
    year: g.released ? new Date(g.released).getFullYear() : null,
    desc: g.description_raw
      ? g.description_raw.slice(0, 180).trim() + '…'
      : g.genres?.map((x) => x.name).join(', ') || '',
    rating: g.rating,
    image: g.background_image,
    slug: g.slug,
  }));
}

export async function getNewReleases() {
  const today = new Date();
  const year = today.getFullYear();
  const data = await fetchFromRAWG(`/games?dates=${year}-01-01,${year}-12-31&ordering=-released`);
  if (data) return mapRAWGResults(data.results);
  return getFallbackGames()
    .filter((g) => g.year === year)
    .sort((a, b) => (b.year || 0) - (a.year || 0))
    .slice(0, 10);
}

export async function getUpcomingReleases() {
  const today = new Date();
  const nextYear = today.getFullYear() + 1;
  const future = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const data = await fetchFromRAWG(`/games?dates=${future},${nextYear}-12-31&ordering=-released`);
  if (data) return mapRAWGResults(data.results);
  return [];
}

export async function searchGames({ year_start, year_end, min_rating, sort = 'rating_desc', page = 1 }) {
  const key = process.env.RAWG_API_KEY;
  const pageSize = 20;

  if (!key) {
    let results = getFallbackGames();
    if (year_start) results = results.filter((g) => g.year >= Number(year_start));
    if (year_end) results = results.filter((g) => g.year <= Number(year_end));
    if (min_rating) results = results.filter((g) => g.rating >= Number(min_rating));
    if (sort === 'alpha_asc') results.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'alpha_desc') results.sort((a, b) => b.title.localeCompare(a.title));
    else if (sort === 'date_asc') results.sort((a, b) => (a.year || 0) - (b.year || 0));
    else if (sort === 'date_desc') results.sort((a, b) => (b.year || 0) - (a.year || 0));
    else if (sort === 'rating_asc') results.sort((a, b) => a.rating - b.rating);
    else results.sort((a, b) => b.rating - a.rating);
    const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
    const p = Math.min(page, totalPages);
    const start = (p - 1) * pageSize;
    return { games: results.slice(start, start + pageSize), page: p, totalPages, total: results.length };
  }

  const params = new URLSearchParams({ key, page_size: pageSize, page: String(page) });

  if (year_start || year_end) {
    const from = year_start || '2000';
    const to = year_end || new Date().getFullYear();
    params.set('dates', `${from}-01-01,${to}-12-31`);
  }

  if (min_rating) {
    params.set('metacritic', `${Math.round(Number(min_rating) * 10)},100`);
  }

  const ORDERING = {
    rating_desc: '-rating', rating_asc: 'rating',
    date_desc: '-released', date_asc: 'released',
    alpha_asc: 'name', alpha_desc: '-name',
  };
  params.set('ordering', ORDERING[sort] || '-rating');

  try {
    const res = await fetch(`${RAWG_BASE}/games?${params}`);
    if (!res.ok) throw new Error(`RAWG API ${res.status}`);
    const data = await res.json();

    const games = data.results.map((g) => ({
      id: g.id,
      title: g.name,
      year: g.released ? new Date(g.released).getFullYear() : null,
      desc: g.description_raw
        ? g.description_raw.slice(0, 200).trim() + '…'
        : g.genres?.map((x) => x.name).join(', ') || '',
      rating: g.rating,
      image: g.background_image,
      slug: g.slug,
    }));

    return {
      games,
      page: data.page || 1,
      totalPages: Math.ceil((data.count || 0) / pageSize),
      total: data.count || 0,
    };
  } catch (err) {
    console.error('RAWG search failed:', err.message);
    return { games: [], page: 1, totalPages: 0, total: 0 };
  }
}

export async function getGameDetails(slug) {
  const key = process.env.RAWG_API_KEY;

  if (!key) {
    const game = getFallbackGames().find((g) => g.slug === slug);
    if (!game) return null;
    return {
      ...game,
      desc_full: game.desc,
      released: game.released || null,
      platforms: [],
      genres: [],
      developers: [],
      publishers: [],
      website: null,
      esrb: null,
    };
  }

  try {
    const res = await fetch(`${RAWG_BASE}/games/${slug}?key=${key}`);
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`RAWG API ${res.status}`);
    }
    const g = await res.json();

    return {
      id: g.id,
      title: g.name,
      slug: g.slug,
      released: g.released || null,
      year: g.released ? new Date(g.released).getFullYear() : null,
      desc: g.description_raw
        ? g.description_raw.trim()
        : g.description?.replace(/<[^>]*>/g, '').trim() || '',
      desc_short: g.description_raw
        ? g.description_raw.slice(0, 200).trim() + '…'
        : '',
      rating: g.rating,
      metacritic: g.metacritic,
      image: g.background_image,
      image_additional: g.background_image_additional,
      platforms: g.platforms?.map((p) => p.platform?.name).filter(Boolean) || [],
      genres: g.genres?.map((x) => x.name) || [],
      developers: g.developers?.map((x) => x.name) || [],
      publishers: g.publishers?.map((x) => x.name) || [],
      website: g.website,
      esrb: g.esrb_rating?.name || null,
      playtime: g.playtime,
    };
  } catch (err) {
    console.error('RAWG detail fetch failed:', err.message);
    return null;
  }
}

const FALLBACK_GAMES = [
  { id: 3328, title: 'The Witcher 3: Wild Hunt', year: 2015, slug: 'the-witcher-3-wild-hunt', rating: 4.64,
    desc: 'Raised the bar for narrative-driven open-world RPGs with meaningful choices and unforgettable characters.',
    image: 'https://media.rawg.io/media/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg' },
  { id: 339958, title: 'Persona 5 Royal', year: 2020, slug: 'persona-5-royal', rating: 4.75,
    desc: 'A masterfully crafted JRPG that blends dungeon crawling with social simulation and style.',
    image: 'https://media.rawg.io/media/games/a9c/a9c789951de65da545d51f664b4f2ce0.jpg' },
  { id: 4167, title: 'Mass Effect Trilogy', year: 2012, slug: 'mass-effect-trilogy', rating: 4.73,
    desc: 'An epic sci-fi saga where your choices carry across three games, shaping the fate of the galaxy.',
    image: 'https://media.rawg.io/media/games/036/036b0631f855ec96a4a2065511635116.jpg' },
  { id: 3636, title: 'The Last Of Us Remastered', year: 2014, slug: 'the-last-of-us-remastered', rating: 4.69,
    desc: 'A poignant post-apocalyptic journey that set a new standard for storytelling in video games.',
    image: 'https://media.rawg.io/media/games/364/3642d850efb217c58feab80b8affaa89.jpg' },
  { id: 545015, title: 'Disco Elysium: Final Cut', year: 2021, slug: 'disco-elysium-final-cut', rating: 4.66,
    desc: 'A groundbreaking detective RPG where your inner thoughts are as important as the clues you find.',
    image: 'https://media.rawg.io/media/games/0af/0afe9e8ace196123d8c7cf22172cec63.jpg' },
  { id: 536886, title: 'The Binding of Isaac: Repentance', year: 2021, slug: 'the-binding-of-isaac-repentance', rating: 4.72,
    desc: 'The definitive version of the twisted roguelike with hundreds of items, enemies, and secrets.',
    image: 'https://media.rawg.io/media/screenshots/f76/f76b46caccc642a46fa7e9ef7406b38b.jpg' },
  { id: 605544, title: 'Bloodborne: The Old Hunters', year: 2015, slug: 'bloodborne-the-old-hunters', rating: 4.71,
    desc: 'A haunting expansion to the gothic action RPG that pushes the challenge and lore to new depths.',
    image: 'https://media.rawg.io/media/screenshots/dd6/dd6fb2d87f1ce30f1cbe13a99564e8cd.jpg' },
  { id: 842388, title: 'Uncharted 2: Among Thieves', year: 2009, slug: 'uncharted-2-among-thieves', rating: 4.67,
    desc: 'The action-adventure classic that defined cinematic set-pieces in third-person shooting.',
    image: 'https://media.rawg.io/media/screenshots/34d/34deb0409a83510ea5bec702aecb46d2.jpg' },
  { id: 58823, title: 'Splatoon 2: Octo Expansion', year: 2018, slug: 'splatoon-2-octo-expansion', rating: 4.62,
    desc: 'A challenging single-player campaign that reimagines the ink-shooting mechanics with inventive levels.',
    image: 'https://media.rawg.io/media/games/8a7/8a7e9776a4f72be09eff57c821391b96.jpg' },
  { id: 53594, title: 'Super Robot Taisen: Original Generation', year: 2002, slug: 'super-robot-taisen-original-generation', rating: 4.83,
    desc: 'A tactical RPG that combines mecha combat with deep strategy and an original storyline.',
    image: 'https://media.rawg.io/media/games/d34/d34853b4f14debc1734a74584bc63d20.jpg' },
  { id: 300686, title: 'MegaMan Zero 3', year: 2004, slug: 'megaman-zero-3', rating: 4.62,
    desc: 'The pinnacle of the Zero series with tight platforming, boss fights, and a cyberpunk aesthetic.',
    image: 'https://media.rawg.io/media/games/792/79223e08282669a77c0451d10f23277f.jpg' },
  { id: 300684, title: 'MegaMan Zero', year: 2002, slug: 'megaman-zero', rating: 4.6,
    desc: 'A beloved action-platformer that revitalized the Mega Man franchise with a darker tone.',
    image: 'https://media.rawg.io/media/games/99f/99fb76c162e938b972ab7a4e4ec623cc.jpg' },
  { id: 35221, title: 'Gothic 2: Night of the Raven', year: 2003, slug: 'gothic-2-night-of-the-raven', rating: 4.61,
    desc: 'An immersive RPG known for its living world, faction system, and rewarding exploration.',
    image: 'https://media.rawg.io/media/games/2d4/2d4b33c3e4df970766ea97e7fb5b69b9.jpg' },
  { id: 58972, title: 'Jump Ultimate Stars', year: 2006, slug: 'jump-ultimate-stars', rating: 4.71,
    desc: 'A crossover fighting game featuring an enormous roster of manga characters and chaotic battles.',
    image: 'https://media.rawg.io/media/games/c56/c5605e3571e3c74f43c024046953183d.jpg' },
  { id: 281857, title: 'Sengoku Basara 2', year: 2006, slug: 'sengoku-basara-2', rating: 4.67,
    desc: 'An over-the-top action game set in feudal Japan with flashy combos and massive boss fights.',
    image: 'https://media.rawg.io/media/games/c87/c8727231efafbd86c6129be00a469632.jpg' },
  { id: 40828, title: 'Starsector', year: 2013, slug: 'starsector', rating: 4.64,
    desc: 'A sandbox space combat and trading simulation with deep fleet management and exploration.',
    image: 'https://media.rawg.io/media/screenshots/d40/d4071c66ee11adb5a33630b5499c0322.jpg' },
  { id: 52311, title: "Mario & Luigi: Bowser's Inside Story", year: 2018, slug: 'mario-luigi-bowsers-inside-story', rating: 4.62,
    desc: 'A delightful RPG where you explore Bowser\'s body while solving puzzles and battling foes.',
    image: 'https://media.rawg.io/media/screenshots/df3/df355872a5ee2d9bb15c390a7db7a7d4.jpg' },
  { id: 67281, title: 'Arcaea', year: 2017, slug: 'arcaea', rating: 4.71,
    desc: 'A rhythm game with a unique 3D lane system and an evocative soundtrack across multiple genres.',
    image: 'https://media.rawg.io/media/screenshots/6a1/6a1e386672f38430aa298f399585041f.jpg' },
  { id: 98, title: 'Bike Baron', year: 2011, slug: 'bike-baron', rating: 4.67,
    desc: 'A physics-based motorbike game with challenging tracks and a robust level editor.',
    image: 'https://media.rawg.io/media/screenshots/4b6/4b6871ceeaa20d5a46828ef38c96d979.jpg' },
  { id: 22730, title: 'Disciples II Gold', year: 2005, slug: 'disciples-2-gold', rating: 4.64,
    desc: 'A turn-based strategy classic with dark fantasy aesthetics and deep tactical combat.',
    image: 'https://media.rawg.io/media/screenshots/e48/e486ac73b02ddcdcc4e70d097bbad226.jpg' },
  { id: 31564, title: 'Ballistics', year: 2001, slug: 'ballistics', rating: 4.67,
    desc: 'An extreme racing game known for its blistering speed and futuristic hoverbike design.',
    image: 'https://media.rawg.io/media/games/e51/e51bed8ffc09f30987b5e8798d2ede03.jpg' },
  { id: 241048, title: 'Godzilla Save the Earth', year: 2004, slug: 'godzilla-save-the-earth', rating: 4.71,
    desc: 'A monster brawler that lets you control iconic kaiju in destructive city arena battles.',
    image: 'https://media.rawg.io/media/screenshots/6d2/6d2042ba244768157d8ac8cbc74e1ab8.jpg' },
  { id: 32433, title: 'Starlancer', year: 2000, slug: 'starlancer', rating: 4.67,
    desc: 'A space combat simulator with a gripping story and massive fleet battles across the solar system.',
    image: 'https://media.rawg.io/media/screenshots/463/4632b7e19146131ff1986170b045439d.jpg' },
  { id: 32353, title: 'Grand Prix 3', year: 2000, slug: 'grand-prix-3', rating: 4.67,
    desc: 'A classic Formula 1 racing simulation praised for its realistic driving physics and depth.',
    image: 'https://media.rawg.io/media/screenshots/f4a/f4ace6c99c3814b9172057c3b6e7ead5.jpg' },
  { id: 463689, title: 'Siren Head Simulator', year: 2020, slug: 'siren-head-simulator', rating: 4.67,
    desc: 'A horror experience based on the viral internet cryptid, blending stealth and atmosphere.',
    image: 'https://media.rawg.io/media/screenshots/6e5/6e55a0e09dc5f635d4f680b8da2849d8.jpg' },
  { id: 29672, title: 'Majesty: The Northern Expansion', year: 2001, slug: 'majesty-the-northern-expansion', rating: 4.62,
    desc: 'An indirect-control fantasy strategy where heroes act on their own with their own goals.',
    image: 'https://media.rawg.io/media/screenshots/af1/af14cc6679d6ac9f1ad33f38792cb347.jpg' },
  { id: 165779, title: 'Flattened', year: 2018, slug: 'flattened', rating: 4.71,
    desc: 'A minimalist arcade game where you dodge obstacles and survive as long as possible.',
    image: 'https://media.rawg.io/media/screenshots/905/9051ebea2616ae82586f655a4f529545.jpg' },
  { id: 576349, title: 'I Expect You To Die 2', year: 2021, slug: 'i-expect-you-to-die-2', rating: 4.67,
    desc: 'A VR escape room game that challenges you to survive deadly scenarios with wit and ingenuity.',
    image: 'https://media.rawg.io/media/screenshots/080/080d1196ddc94e4aa013cd3c04e79f48.jpg' },
  { id: 664425, title: 'Outlast Mobile Demo', year: 2021, slug: 'outlast-mobile-demo', rating: 4.67,
    desc: 'A mobile adaptation of the iconic first-person horror game known for its intense atmosphere.',
    image: 'https://media.rawg.io/media/screenshots/535/535ca77564b39512fecc11a9a5281483.jpg' },
  { id: 27612, title: 'Harvest Moon: Friends of Mineral Town', year: 2015, slug: 'harvest-moon-friends-of-mineral-town', rating: 4.71,
    desc: 'A charming farming and life simulation remake cherished for its relaxing gameplay loop.',
    image: 'https://media.rawg.io/media/screenshots/313/313176f391c9a0fd47b0afb2dc97b644.jpg' },
  { id: 35148, title: 'Championship Manager 03/04', year: 2003, slug: 'championship-manager-0304', rating: 4.67,
    desc: 'Widely regarded as the best football management sim ever made with unparalleled depth.',
    image: 'https://media.rawg.io/media/screenshots/1e3/1e37c0eecf89271c8e2d6dc26106b55b.jpg' },
  { id: 49840, title: 'Dominions 5', year: 2017, slug: 'dominions-5', rating: 4.67,
    desc: 'A deep 4X strategy game with hundreds of units, spells, and nations in a mythical setting.',
    image: 'https://media.rawg.io/media/screenshots/4d2/4d20ac46f4b7e6192e5c6083e4aa5633.jpg' },
  { id: 5821, title: 'Attack the Light', year: 2015, slug: 'attack-the-light', rating: 4.67,
    desc: 'A Steven Universe RPG with gem-powered combat and a story written by the show\'s creators.',
    image: 'https://media.rawg.io/media/screenshots/3f1/3f1ea984103bae6ab909404bd50fc689.jpeg' },
  { id: 41975, title: 'Victoria 2: Heart of Darkness', year: 2013, slug: 'victoria-2-heart-of-darkness', rating: 4.71,
    desc: 'A grand strategy game focusing on colonialism, politics, and industrialization in the 19th century.',
    image: 'https://media.rawg.io/media/screenshots/7db/7dbca3813c42134d5499cbc1831d9168.jpg' },
  { id: 43252, title: 'The Witcher 3: Blood and Wine', year: 2016, slug: 'the-witcher-3-blood-and-wine', rating: 4.81,
    desc: 'A stunning expansion that delivers a complete RPG experience in a sun-drenched fairy-tale land.',
    image: 'https://media.rawg.io/media/games/b51/b51c3649322ac0de9dfbe83435eda449.jpg' },
  { id: 966768, title: 'That Level Again 2', year: 2015, slug: 'that-level-again-2', rating: 4.62,
    desc: 'A tricky puzzle game that subverts expectations and messes with your perception of platformers.',
    image: 'https://media.rawg.io/media/screenshots/adb/adb6a4d6656120938f8a671f658926fb.jpg' },
  { id: 1, title: 'The Legend of Zelda: Breath of the Wild', year: 2017, slug: 'the-legend-of-zelda-breath-of-the-wild', rating: 4.8,
    desc: 'Redefined open-world exploration and player freedom in ways that influenced an entire generation.',
    image: 'https://media.rawg.io/media/games/cc1/cc196a5ad763955d6532cdba236f730c.jpg' },
  { id: 2, title: 'Dark Souls', year: 2011, slug: 'dark-souls', rating: 4.7,
    desc: 'Established the challenging-but-fair action RPG formula that spawned a genre.',
    image: 'https://media.rawg.io/media/games/582/582b5518a52f5086d15dde128264b94d.jpg' },
  { id: 3, title: 'Minecraft', year: 2011, slug: 'minecraft', rating: 4.9,
    desc: 'Transformed gaming with limitless creativity, becoming the best-selling game of all time.',
    image: 'https://media.rawg.io/media/games/b4e/b4e4c73d5aa4ec66bbf75375c4847a2b.jpg' },
  { id: 4, title: 'Portal 2', year: 2011, slug: 'portal-2', rating: 4.8,
    desc: 'Masterclass in puzzle design, writing, and co-op gameplay that set the gold standard.',
    image: 'https://media.rawg.io/media/games/2ba/2bac0e87cf45e5b508f227d281c9252a.jpg' },
  { id: 6, title: 'Super Mario Odyssey', year: 2017, slug: 'super-mario-odyssey', rating: 4.8,
    desc: 'Reinvigorated the 3D platformer with inventive mechanics and boundless creativity.',
    image: 'https://media.rawg.io/media/games/267/267bd0dbc496f52692487d07d014c061.jpg' },
  { id: 7, title: 'Grand Theft Auto V', year: 2013, slug: 'grand-theft-auto-v', rating: 4.9,
    desc: 'An open-world crime epic that redefined interactive storytelling and became a cultural phenomenon.',
    image: 'https://media.rawg.io/media/games/20a/20aa03a10cda45239fe22d035c0ebe64.jpg' },
];

function getFallbackGames() {
  return FALLBACK_GAMES.map((g) => ({ ...g, released: g.released || `${g.year}-06-15` }));
}
