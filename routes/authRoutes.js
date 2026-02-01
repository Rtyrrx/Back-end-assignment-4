const express = require('express');
const router = express.Router();
const { authController } = require('../controllers');
const { authenticate, authorize } = require('../middleware');

router.post('/register', authController.register);

router.post('/login', authController.login);

router.get('/me', authenticate, authController.getMe);


router.put('/me', authenticate, authController.updateMe);

router.put('/change-password', authenticate, authController.changePassword);

router.get('/users', authenticate, authorize('admin'), authController.getAllUsers);

router.delete('/users/:id', authenticate, authorize('admin'), authController.deleteUser);

module.exports = router;
