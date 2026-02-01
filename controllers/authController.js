const User = require('../models/User');
const { asyncHandler, ApiError } = require('../middleware');


const register = asyncHandler(async (req, res, next) => {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new ApiError('User with this email already exists', 400));
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role === 'admin' ? 'admin' : 'user'
    });

    const token = user.generateAuthToken();

    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            },
            token
        }
    });
});

const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new ApiError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return next(new ApiError('Invalid email or password', 401));
    }

    if (!user.isActive) {
        return next(new ApiError('Your account has been deactivated. Please contact support.', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        return next(new ApiError('Invalid email or password', 401));
    }

    const token = user.generateAuthToken();

    res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        }
    });
});

const getMe = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);

    res.status(200).json({
        success: true,
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        }
    });
});

const updateMe = asyncHandler(async (req, res, next) => {
    const allowedFields = ['name', 'email'];
    const updates = {};

    Object.keys(req.body).forEach((key) => {
        if (allowedFields.includes(key)) {
            updates[key] = req.body[key];
        }
    });

    if (updates.email) {
        const existingUser = await User.findOne({
            email: updates.email,
            _id: { $ne: req.user.id }
        });
        if (existingUser) {
            return next(new ApiError('Email is already in use', 400));
        }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }
    });
});

const changePassword = asyncHandler(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return next(new ApiError('Please provide current and new password', 400));
    }

    const user = await User.findById(req.user.id).select('+password');

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
        return next(new ApiError('Current password is incorrect', 401));
    }

    user.password = newPassword;
    await user.save();

    const token = user.generateAuthToken();

    res.status(200).json({
        success: true,
        message: 'Password changed successfully',
        data: { token }
    });
});

const getAllUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find().select('-password');

    res.status(200).json({
        success: true,
        count: users.length,
        data: { users }
    });
});

const deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    if (user._id.toString() === req.user.id) {
        return next(new ApiError('You cannot delete your own account', 400));
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
        success: true,
        message: 'User deleted successfully',
        data: {}
    });
});

module.exports = {
    register,
    login,
    getMe,
    updateMe,
    changePassword,
    getAllUsers,
    deleteUser
};
