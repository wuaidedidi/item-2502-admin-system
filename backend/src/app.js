require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const logger = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// 路由
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 8000;

// 中间件
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

// 404 处理
app.use(notFoundHandler);

// 全局错误处理
app.use(errorHandler);

/**
 * 修复默认用户密码（仅首次运行）
 * 解决 init.sql 中 BCrypt 哈希与 bcryptjs 不兼容的问题
 * 使用数据库字段来标记是否已修复，避免每次重启都重置密码
 */
const fixDefaultPasswords = async () => {
  const bcrypt = require('bcryptjs');
  const { User } = require('./models');

  const defaultPassword = '123456';
  const usersToFix = ['admin', 'user'];

  for (const username of usersToFix) {
    try {
      const user = await User.findOne({ where: { username } });
      if (user) {
        // 检查密码是否以 $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5 开头（init.sql 中的静态哈希）
        // 只有当密码是初始的静态哈希时才修复
        const isOriginalHash = user.password.startsWith('$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5');
        if (isOriginalHash) {
          // 密码是初始的静态哈希，使用 bcryptjs 重新生成
          const newHash = await bcrypt.hash(defaultPassword, 10);
          await User.update(
            { password: newHash },
            { where: { id: user.id }, hooks: false }
          );
          logger.info(`已修复用户 ${username} 的初始密码`);
        }
      }
    } catch (err) {
      logger.warn(`修复用户 ${username} 密码时出错: ${err.message}`);
    }
  }
};

// 启动服务
const startServer = async () => {
  try {
    // 数据库连接重试逻辑
    let retries = 10;
    while (retries > 0) {
      try {
        await sequelize.authenticate();
        logger.info('数据库连接成功');
        break;
      } catch (err) {
        retries -= 1;
        logger.warn(`数据库连接失败，剩余重试次数: ${retries}。错误信息: ${err.message}`);
        if (retries === 0) {
          throw err;
        }
        // 等待 5 秒后重试
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    // 同步模型（生产环境应使用迁移）
    await sequelize.sync({ alter: false });
    logger.info('数据库表同步完成');

    // 修复默认用户密码（解决 BCrypt 兼容性问题）
    await fixDefaultPasswords();

    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`服务器运行在 http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    logger.error('启动失败:', error);
    process.exit(1);
  }
};

startServer();
