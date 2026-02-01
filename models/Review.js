const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please provide a review title'],
            trim: true,
            maxlength: [100, 'Review title cannot exceed 100 characters']
        },
        comment: {
            type: String,
            required: [true, 'Please provide a review comment'],
            maxlength: [1000, 'Comment cannot exceed 1000 characters']
        },
        rating: {
            type: Number,
            required: [true, 'Please provide a rating'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5']
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: [true, 'Review must belong to a product']
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Review must belong to a user']
        },
        isVerifiedPurchase: {
            type: Boolean,
            default: false
        },
        helpfulVotes: {
            type: Number,
            default: 0
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

ReviewSchema.index({ product: 1, rating: -1 });
ReviewSchema.index({ user: 1 });

ReviewSchema.post('save', async function () {
    const Product = mongoose.model('Product');
    await Product.calculateAverageRating(this.product);
});

ReviewSchema.post('findOneAndDelete', async function (doc) {
    if (doc) {
        const Product = mongoose.model('Product');
        await Product.calculateAverageRating(doc.product);
    }
});

ReviewSchema.pre(/^find/, function (next) {
    this.populate({
        path: 'user',
        select: 'name email'
    });
    next();
});

module.exports = mongoose.model('Review', ReviewSchema);
