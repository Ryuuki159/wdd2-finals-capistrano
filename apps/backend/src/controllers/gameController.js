import { getFeaturedGames, searchGames, getGameDetails, getNewReleases, getUpcomingReleases } from '../services/gameService.js';

export async function featured(req, res, next) {
  try {
    const games = await getFeaturedGames();
    res.json({ data: { games } });
  } catch (err) {
    next(err);
  }
}

export async function newReleases(req, res, next) {
  try {
    const games = await getNewReleases();
    res.json({ data: { games } });
  } catch (err) {
    next(err);
  }
}

export async function upcomingReleases(req, res, next) {
  try {
    const games = await getUpcomingReleases();
    res.json({ data: { games } });
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const result = await searchGames({
      year_start: req.query.year_start,
      year_end: req.query.year_end,
      min_rating: req.query.min_rating,
      sort: req.query.sort,
      page: req.query.page || 1,
    });
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const game = await getGameDetails(req.params.slug);
    if (!game) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Game not found' },
      });
    }
    res.json({ data: { game } });
  } catch (err) {
    next(err);
  }
}
