const express = require('express');
const router = express.Router();
const { productController } = require('../controllers');
const { authenticate, authorize } = require('../middleware');

const reviewRouter = require('./reviewRoutes');

router.use('/:productId/reviews', reviewRouter);

router.get('/top-rated', productController.getTopRatedProducts);

router.get('/stats', authenticate, authorize('admin'), productController.getProductStats);

router.get('/category/:category', productController.getProductsByCategory);

router.get('/', productController.getAllProducts);

router.get('/:id', productController.getProduct);

router.post('/', authenticate, authorize('admin'), productController.createProduct);

router.put('/:id', authenticate, authorize('admin'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);

module.exports = router;
