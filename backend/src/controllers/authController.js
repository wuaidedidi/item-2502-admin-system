const { User } = require('../models');
const { generateToken } = require('../middleware/auth');
const Response = require('../utils/response');
const logger = require('../utils/logger');

/**
 * 用户登录
 */
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });
    
    if (!user) {
      return Response.error(res, '用户名或密码错误', 400);
    }

    if (user.status === 'disabled') {
      return Response.error(res, '账号已被禁用，请联系管理员', 403);
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return Response.error(res, '用户名或密码错误', 400);
    }

    const token = generateToken(user);

    logger.info(`用户 ${username} 登录成功`);

    return Response.success(res, {
      token,
      user: user.toJSON()
    }, '登录成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 用户注册
 */
exports.register = async (req, res, next) => {
  try {
    const { username, password, nickname, email, phone } = req.body;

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
      role: 'user',
      status: 'active'
    });

    const token = generateToken(user);

    logger.info(`新用户 ${username} 注册成功`);

    return Response.success(res, {
      token,
      user: user.toJSON()
    }, '注册成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 获取当前用户信息
 */
exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    return Response.success(res, user.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * 更新当前用户信息
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { nickname, email, phone, avatar } = req.body;
    
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    // 更新用户信息
    if (nickname !== undefined) user.nickname = nickname;
    if (email !== undefined) user.email = email || null;
    if (phone !== undefined) user.phone = phone || null;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    logger.info(`用户 ${user.username} 更新了个人信息`);

    return Response.success(res, user.toJSON(), '个人信息更新成功');
  } catch (error) {
    next(error);
  }
};

/**
 * 修改密码
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return Response.notFound(res, '用户不存在');
    }

    const isValidPassword = await user.validatePassword(oldPassword);
    if (!isValidPassword) {
      return Response.error(res, '原密码错误', 400);
    }

    user.password = newPassword;
    await user.save();

    logger.info(`用户 ${user.username} 修改了密码`);

    return Response.success(res, null, '密码修改成功');
  } catch (error) {
    next(error);
  }
};
