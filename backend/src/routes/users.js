const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validate, userCreateRules, userUpdateRules, paginationRules } = require('../middleware/validator');

// 所有用户管理接口需要登录和管理员权限
router.use(authMiddleware, adminMiddleware);

// 获取用户列表
router.get('/', paginationRules, validate, userController.getUsers);

// 获取单个用户
router.get('/:id', userController.getUser);

// 创建用户
router.post('/', userCreateRules, validate, userController.createUser);

// 更新用户
router.put('/:id', userUpdateRules, validate, userController.updateUser);

// 删除用户
router.delete('/:id', userController.deleteUser);

// 切换用户状态
router.patch('/:id/status', userController.toggleStatus);

module.exports = router;
