const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validate, productCreateRules, productUpdateRules, paginationRules } = require('../middleware/validator');

// 所有商品管理接口需要登录
router.use(authMiddleware);

// 获取商品分类列表
router.get('/categories', productController.getCategories);

// 获取商品列表
router.get('/', paginationRules, validate, productController.getProducts);

// 获取单个商品
router.get('/:id', productController.getProduct);

// 以下接口需要管理员权限
// 创建商品
router.post('/', adminMiddleware, productCreateRules, validate, productController.createProduct);

// 更新商品
router.put('/:id', adminMiddleware, productUpdateRules, validate, productController.updateProduct);

// 删除商品
router.delete('/:id', adminMiddleware, productController.deleteProduct);

// 切换商品状态
router.patch('/:id/status', adminMiddleware, productController.toggleStatus);

module.exports = router;
