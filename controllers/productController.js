const Product = require('../models/Product');
const Review = require('../models/Review');
const { asyncHandler, ApiError } = require('../middleware');


const getAllProducts = asyncHandler(async (req, res, next) => {
    const queryObj = { ...req.query };

    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach((field) => delete queryObj[field]);

    queryObj.isActive = true;

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    let query = Product.find(JSON.parse(queryStr));

    if (req.query.search) {
        query = Product.find({
            ...JSON.parse(queryStr),
            $text: { $search: req.query.search }
        });
    }

    if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('-createdAt');
    }

    if (req.query.fields) {
        const fields = req.query.fields.split(',').join(' ');
        query = query.select(fields);
    } else {
        query = query.select('-__v');
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    const products = await query.populate('createdBy', 'name email');
    const total = await Product.countDocuments(JSON.parse(queryStr));

    res.status(200).json({
        success: true,
        count: products.length,
        total,
        page,
        pages: Math.ceil(total / limit),
        data: { products }
    });
});

const getProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.findById(req.params.id)
        .populate('createdBy', 'name email')
        .populate('reviews');

    if (!product) {
        return next(new ApiError('Product not found', 404));
    }

    res.status(200).json({
        success: true,
        data: { product }
    });
});

const createProduct = asyncHandler(async (req, res, next) => {
    req.body.createdBy = req.user.id;

    const product = await Product.create(req.body);

    res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: { product }
    });
});


const updateProduct = asyncHandler(async (req, res, next) => {
    let product = await Product.findById(req.params.id);

    if (!product) {
        return next(new ApiError('Product not found', 404));
    }

    delete req.body.createdBy;
    delete req.body.averageRating;
    delete req.body.numberOfReviews;

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: { product }
    });
});

const deleteProduct = asyncHandler(async (req, res, next) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
        return next(new ApiError('Product not found', 404));
    }

    await Review.deleteMany({ product: req.params.id });

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
        success: true,
        message: 'Product and associated reviews deleted successfully',
        data: {}
    });
});

const getProductsByCategory = asyncHandler(async (req, res, next) => {
    const { category } = req.params;

    const products = await Product.find({
        category,
        isActive: true
    }).populate('createdBy', 'name email');

    res.status(200).json({
        success: true,
        count: products.length,
        data: { products }
    });
});


const getTopRatedProducts = asyncHandler(async (req, res, next) => {
    const limit = parseInt(req.query.limit, 10) || 5;

    const products = await Product.find({ isActive: true })
        .sort({ averageRating: -1, numberOfReviews: -1 })
        .limit(limit)
        .populate('createdBy', 'name email');

    res.status(200).json({
        success: true,
        count: products.length,
        data: { products }
    });
});


const getProductStats = asyncHandler(async (req, res, next) => {
    const stats = await Product.aggregate([
        { $match: { isActive: true } },
        {
            $group: {
                _id: '$category',
                count: { $sum: 1 },
                avgPrice: { $avg: '$price' },
                minPrice: { $min: '$price' },
                maxPrice: { $max: '$price' },
                avgRating: { $avg: '$averageRating' },
                totalStock: { $sum: '$stock' }
            }
        },
        { $sort: { count: -1 } }
    ]);

    const totalProducts = await Product.countDocuments({ isActive: true });

    res.status(200).json({
        success: true,
        data: {
            totalProducts,
            categoryStats: stats
        }
    });
});

module.exports = {
    getAllProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
    getTopRatedProducts,
    getProductStats
};
