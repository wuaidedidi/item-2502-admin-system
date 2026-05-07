const jwt = require('jsonwebtoken');
const Response = require('../utils/response');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'admin_system_secret_key_2024';

/**
 * JWT 认证中间件
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.unauthorized(res, '请先登录');
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return Response.unauthorized(res, '登录已过期，请重新登录');
      }
      return Response.unauthorized(res, '无效的登录凭证');
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    return Response.error(res, '认证失败', 500);
  }
};

/**
 * 管理员权限中间件
 */
const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return Response.forbidden(res, '需要管理员权限');
  }
};

/**
 * 生成 JWT Token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  generateToken,
  JWT_SECRET
};
