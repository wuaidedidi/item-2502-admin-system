const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');
const { validate, loginRules, userCreateRules, changePasswordRules } = require('../middleware/validator');

// 登录
router.post('/login', loginRules, validate, authController.login);

// 注册
router.post('/register', userCreateRules, validate, authController.register);

// 获取当前用户信息（需要登录）
router.get('/me', authMiddleware, authController.getCurrentUser);

// 更新个人信息（需要登录）
router.put('/profile', authMiddleware, authController.updateProfile);

// 修改密码（需要登录）
router.put('/password', authMiddleware, changePasswordRules, validate, authController.changePassword);

module.exports = router;
