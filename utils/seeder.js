require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product, Review } = require('../models');

const users = [
    {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'user123',
        role: 'user'
    },
    {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'user123',
        role: 'user'
    }
];

const products = [
    {
        name: 'iPhone 15 Pro',
        description: 'Latest Apple smartphone with A17 Pro chip, titanium design, and advanced camera system.',
        price: 999.99,
        category: 'electronics',
        brand: 'Apple',
        stock: 50,
        images: [{ url: 'https://example.com/iphone15.jpg', alt: 'iPhone 15 Pro' }]
    },
    {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Premium Android smartphone with S Pen, AI features, and 200MP camera.',
        price: 1199.99,
        category: 'electronics',
        brand: 'Samsung',
        stock: 35,
        images: [{ url: 'https://example.com/s24ultra.jpg', alt: 'Samsung S24 Ultra' }]
    },
    {
        name: 'Nike Air Max 270',
        description: 'Comfortable running shoes with Air Max cushioning and breathable mesh upper.',
        price: 150.00,
        category: 'clothing',
        brand: 'Nike',
        stock: 100,
        images: [{ url: 'https://example.com/airmax270.jpg', alt: 'Nike Air Max 270' }]
    },
    {
        name: 'The Great Gatsby',
        description: 'Classic novel by F. Scott Fitzgerald set in the Jazz Age on Long Island.',
        price: 12.99,
        category: 'books',
        brand: 'Scribner',
        stock: 200,
        images: [{ url: 'https://example.com/gatsby.jpg', alt: 'The Great Gatsby Book Cover' }]
    },
    {
        name: 'Dyson V15 Detect',
        description: 'Cordless vacuum cleaner with laser dust detection and LCD screen.',
        price: 749.99,
        category: 'home',
        brand: 'Dyson',
        stock: 25,
        images: [{ url: 'https://example.com/dysonv15.jpg', alt: 'Dyson V15 Detect' }]
    }
];

const reviews = [
    {
        title: 'Best phone I ever owned!',
        comment: 'The camera quality is amazing and the battery lasts all day. Highly recommended!',
        rating: 5,
        isVerifiedPurchase: true
    },
    {
        title: 'Great but expensive',
        comment: 'Premium quality device but the price is quite steep. Performance is excellent though.',
        rating: 4,
        isVerifiedPurchase: true
    },
    {
        title: 'Good value for money',
        comment: 'Solid build quality and comfortable fit. Would buy again.',
        rating: 4,
        isVerifiedPurchase: false
    },
    {
        title: 'A timeless classic',
        comment: 'Fitzgerald\'s masterpiece never gets old. Beautiful prose and compelling characters.',
        rating: 5,
        isVerifiedPurchase: true
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Product.deleteMany({});
        await Review.deleteMany({});

        console.log('Creating users...');
        const createdUsers = await User.create(users);
        const adminUser = createdUsers.find(u => u.role === 'admin');
        const regularUsers = createdUsers.filter(u => u.role === 'user');

        console.log('Creating products...');
        const productsWithCreator = products.map(p => ({
            ...p,
            createdBy: adminUser._id
        }));
        const createdProducts = await Product.create(productsWithCreator);

        console.log('⭐ Creating reviews...');
        const reviewsToCreate = reviews.map((review, index) => ({
            ...review,
            product: createdProducts[index % createdProducts.length]._id,
            user: regularUsers[index % regularUsers.length]._id
        }));
        await Review.create(reviewsToCreate);

        console.log('Updating product ratings...');
        for (const product of createdProducts) {
            await Product.calculateAverageRating(product._id);
        }

        console.log('='.repeat(60));
        console.log('Database seeded successfully!');
        console.log('='.repeat(60));
        console.log('\nTest Accounts:');
        console.log('   Admin: admin@example.com / admin123');
        console.log('   User:  john@example.com / user123');
        console.log('   User:  jane@example.com / user123');
        console.log('='.repeat(60));

        process.exit(0);
    } catch (error) {
        console.error(`Error seeding database: ${error.message}`);
        process.exit(1);
    }
};

const clearDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        console.log('Clearing all data...');
        await User.deleteMany({});
        await Product.deleteMany({});
        await Review.deleteMany({});

        console.log('Database cleared successfully!');
        process.exit(0);
    } catch (error) {
        console.error(`❌ Error clearing database: ${error.message}`);
        process.exit(1);
    }
};
const command = process.argv[2];

if (command === '-d' || command === '--delete') {
    clearDatabase();
} else {
    seedDatabase();
}
