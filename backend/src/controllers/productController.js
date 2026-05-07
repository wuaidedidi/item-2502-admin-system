const { Op } = require('sequelize');
const { Product, User } = require('../models');
const Response = require('../utils/response');
const logger = require('../utils/logger');

/**
 * 获取商品列表
 */
exports.getProducts = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, keyword, category, status } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};

    // 关键词搜索（名称、描述）
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } }
      ];
    }

    // 分类筛选
    if (category) {
      where.category = category;
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      offset,
      limit: parseInt(pageSize),
      order: [['created_at', 'DESC']],
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'nickname']
      }]
    });

    return Response.paginate(res, {
      list: rows,
      total: count,
      page,
      pageSize
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 获取单个商品
 */
exports.getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findByPk(id, {
      include: [{
        model: User,
        as: 'creator',
        attributes: ['id', 'username', 'nickname']
      }]
    });

    if (!product) {
      return Response.notFound(res, '商品不存在');
    }

    return Response.success(res, product);
  } catch (error) {
    next(error);
  }
};

/**
 * 创建商品
 */
exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, category, image, status } = req.body;

    const product = await Product.create({
      name,
      description: description || '',
      price,
      stock: stock || 0,
      category: category || '未分类',
      image: image || '',
      status: status || 'on_sale',
      created_by: req.user.id
    });

    logger.info(`用户 ${req.user.username} 创建了商品: ${name}`);

    return Response.success(res, product, '商品创建成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 更新商品
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category, image, status } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return Response.notFound(res, '商品不存在');
    }

    // 更新字段
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (status !== undefined) product.status = status;

    await product.save();

    logger.info(`用户 ${req.user.username} 更新了商品: ${product.name}`);

    return Response.success(res, product, '商品更新成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 删除商品
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return Response.notFound(res, '商品不存在');
    }

    const productName = product.name;
    await product.destroy();

    logger.info(`用户 ${req.user.username} 删除了商品: ${productName}`);

    return Response.success(res, null, '商品删除成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 切换商品状态（上架/下架）
 */
exports.toggleStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return Response.notFound(res, '商品不存在');
    }

    product.status = product.status === 'on_sale' ? 'off_sale' : 'on_sale';
    await product.save();

    const statusText = product.status === 'on_sale' ? '上架' : '下架';
    logger.info(`用户 ${req.user.username} ${statusText}了商品: ${product.name}`);

    return Response.success(res, product, `商品已${statusText}`);
  } catch (error) {
    next(error);
  }
};

/**
 * 获取商品分类列表
 */
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.findAll({
      attributes: ['category'],
      group: ['category'],
      raw: true
    });

    const categoryList = categories.map(c => c.category).filter(Boolean);

    return Response.success(res, categoryList);
  } catch (error) {
    next(error);
  }
};
