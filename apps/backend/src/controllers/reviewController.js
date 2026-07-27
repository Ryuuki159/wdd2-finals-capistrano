import Review from '../models/Review.js';
import { getGameDetails } from '../services/gameService.js';

function timeUntilFiveYears(released) {
  const release = new Date(released);
  const eligible = new Date(release);
  eligible.setFullYear(eligible.getFullYear() + 5);
  const now = new Date();

  if (now >= eligible) return null;

  let years = eligible.getFullYear() - now.getFullYear();
  let months = eligible.getMonth() - now.getMonth();
  if (months < 0) { years--; months += 12; }

  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
  if (months > 0 || parts.length === 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
  return parts.join(' and ');
}

export async function getMyReviews(req, res, next) {
  try {
    const reviews = await Review.find({ user: req.userId })
      .sort({ created_at: -1 })
      .limit(50)
      .lean();
    res.json({ data: { reviews } });
  } catch (err) {
    next(err);
  }
}

export async function getReviews(req, res, next) {
  try {
    const { slug } = req.params;
    const reviews = await Review.find({ game_slug: slug })
      .populate('user', 'email display_name')
      .sort({ created_at: -1 })
      .limit(50)
      .lean();

    res.json({ data: { reviews } });
  } catch (err) {
    next(err);
  }
}

export async function getUserReview(req, res, next) {
  try {
    const { slug } = req.params;
    const review = await Review.findOne({ user: req.userId, game_slug: slug }).lean();
    res.json({ data: { review } });
  } catch (err) {
    next(err);
  }
}

export async function upsertReview(req, res, next) {
  try {
    const { slug } = req.params;
    const { game_name, rating, text } = req.body;

    if (!game_name || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'game_name and rating (1-5) are required' },
      });
    }

    const game = await getGameDetails(slug);
    if (game?.released) {
      const remaining = timeUntilFiveYears(game.released);
      if (remaining) {
        return res.status(403).json({
          error: {
            code: 'GAME_TOO_RECENT',
            message: `This game is not yet eligible for retrospectives. It needs ${remaining} to reach 5 years since release.`,
          },
        });
      }
    }

    const review = await Review.findOneAndUpdate(
      { user: req.userId, game_slug: slug },
      {
        user: req.userId,
        game_slug: slug,
        game_name,
        rating,
        text: text?.trim() || '',
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    res.json({ data: { review }, meta: { message: 'Review saved' } });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: { code: 'DUPLICATE_REVIEW', message: 'You have already reviewed this game' },
      });
    }
    next(err);
  }
}
