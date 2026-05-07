const Response = require('../utils/response');
const logger = require('../utils/logger');

/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error:', err);

  // Sequelize 验证错误
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map(e => e.message).join(', ');
    return Response.error(res, messages, 400);
  }

  // Sequelize 唯一约束错误
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path;
    const fieldName = {
      username: '用户名',
      email: '邮箱',
      phone: '手机号',
      name: '名称'
    }[field] || field;
    return Response.error(res, `${fieldName}已存在`, 400);
  }

  // Sequelize 外键约束错误
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return Response.error(res, '该记录有关联数据，无法删除', 400);
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return Response.unauthorized(res, '无效的登录凭证');
  }

  if (err.name === 'TokenExpiredError') {
    return Response.unauthorized(res, '登录已过期，请重新登录');
  }

  // 默认服务器错误
  return Response.error(res, '服务器内部错误', 500);
};

/**
 * 404 处理中间件
 */
const notFoundHandler = (req, res) => {
  return Response.notFound(res, `接口 ${req.method} ${req.path} 不存在`);
};

module.exports = {
  errorHandler,
  notFoundHandler
};
