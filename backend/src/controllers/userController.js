const { Op } = require('sequelize');
const { User } = require('../models');
const Response = require('../utils/response');
const logger = require('../utils/logger');

/**
 * 获取用户列表
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, keyword, role, status } = req.query;
    const offset = (page - 1) * pageSize;

    const where = {};

    // 关键词搜索（用户名、昵称、邮箱）
    if (keyword) {
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { nickname: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } }
      ];
    }

    // 角色筛选
    if (role) {
      where.role = role;
    }

    // 状态筛选
    if (status) {
      where.status = status;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      offset,
      limit: parseInt(pageSize),
      order: [['created_at', 'DESC']],
      attributes: { exclude: ['password'] }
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
 * 获取单个用户
 */
exports.getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    return Response.success(res, user);
  } catch (error) {
    next(error);
  }
};

/**
 * 创建用户
 */
exports.createUser = async (req, res, next) => {
  try {
    const { username, password, nickname, email, phone, role, status } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return Response.error(res, '用户名已存在', 400);
    }

    const user = await User.create({
      username,
      password,
      nickname: nickname || username,
      email: email || null,
      phone: phone || null,
      role: role || 'user',
      status: status || 'active'
    });

    logger.info(`管理员创建了新用户: ${username}`);

    return Response.success(res, user.toJSON(), '用户创建成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 更新用户
 */
exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nickname, email, phone, role, status, password } = req.body;
    const currentUserId = req.user.id;

    const user = await User.findByPk(id);
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    // 管理员不能修改自己的角色
    if (parseInt(id) === currentUserId && role && role !== user.role) {
      return Response.error(res, '不能修改自己的角色', 400);
    }

    // 管理员不能禁用自己
    if (parseInt(id) === currentUserId && status === 'disabled') {
      return Response.error(res, '不能禁用自己的账号', 400);
    }

    // 更新字段
    if (nickname !== undefined) user.nickname = nickname;
    if (email !== undefined) user.email = email || null;
    if (phone !== undefined) user.phone = phone || null;
    if (role !== undefined) user.role = role;
    if (status !== undefined) user.status = status;
    if (password) user.password = password;

    await user.save();

    logger.info(`管理员更新了用户 ${user.username} 的信息`);

    return Response.success(res, user.toJSON(), '用户更新成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 删除用户
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    // 不能删除自己
    if (parseInt(id) === currentUserId) {
      return Response.error(res, '不能删除自己的账号', 400);
    }

    const user = await User.findByPk(id);
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    await user.destroy();

    logger.info(`管理员删除了用户: ${user.username}`);

    return Response.success(res, null, '用户删除成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 切换用户状态
 */
exports.toggleStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user.id;

    // 不能修改自己的状态
    if (parseInt(id) === currentUserId) {
      return Response.error(res, '不能修改自己的状态', 400);
    }

    const user = await User.findByPk(id);
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    user.status = user.status === 'active' ? 'disabled' : 'active';
    await user.save();

    const statusText = user.status === 'active' ? '启用' : '禁用';
    logger.info(`管理员${statusText}了用户: ${user.username}`);

    return Response.success(res, user.toJSON(), `用户已${statusText}`);
  } catch (error) {
    next(error);
  }
};
