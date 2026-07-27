import { Router } from 'express';
import { featured, list, detail, newReleases, upcomingReleases } from '../controllers/gameController.js';
import { getReviews, getUserReview, upsertReview } from '../controllers/reviewController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/featured', featured);
router.get('/new-releases', newReleases);
router.get('/upcoming', upcomingReleases);
router.get('/', list);
router.get('/:slug', detail);

router.get('/:slug/reviews', getReviews);
router.get('/:slug/review', authMiddleware, getUserReview);
router.put('/:slug/review', authMiddleware, upsertReview);

export default router;
