const express = require('express');
const router = express.Router({ mergeParams: true });
const { reviewController } = require('../controllers');
const { authenticate, authorize } = require('../middleware');

router.get('/my-reviews', authenticate, reviewController.getMyReviews);

router.get('/', reviewController.getAllReviews);

router.get('/stats', reviewController.getReviewStats);

router.get('/:id', reviewController.getReview);

router.post('/', authenticate, reviewController.createReview);

router.put('/:id', authenticate, reviewController.updateReview);

router.delete('/:id', authenticate, reviewController.deleteReview);
router.put('/:id/helpful', authenticate, reviewController.voteHelpful);

module.exports = router;
