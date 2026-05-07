# 后台管理系统

基于 Vue3、Ant Design Vue、Node.js、Express、Sequelize 和 MySQL 的后台管理系统，包含用户管理、商品管理、登录注册、个人中心和基础权限控制。

## 技术栈

| 层级 | 技术选型 |
|------|----------|
| Frontend | Vue3, Vite, Ant Design Vue, Pinia, Vue Router |
| Backend | Node.js, Express, Sequelize ORM |
| Database | MySQL |

## 本地启动

### 1. 准备数据库

创建 MySQL 数据库并导入初始化脚本：

```bash
mysql -uroot -p < backend/init.sql
```

后端默认读取这些环境变量，也可以按本地环境调整：

```bash
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=admin_system
DB_USER=root
DB_PASSWORD=root
JWT_SECRET=admin_system_secret_key_2024
PORT=8000
```

### 2. 启动后端

```bash
cd backend
npm install
npm start
```

后端启动后访问 `http://localhost:8000/health` 检查服务状态。

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

开发环境访问 `http://localhost:3000`。前端开发服务器会把 `/api` 请求代理到 `http://localhost:8000`。

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | 123456 |
| 普通用户 | user | 123456 |

## 核心功能

### 用户管理
- 用户列表分页、搜索和状态筛选
- 新增、编辑、删除用户
- 启用和禁用用户
- 管理员自我保护

### 商品管理
- 商品列表分页、搜索和分类筛选
- 新增、编辑、删除商品
- 商品上下架

### 系统功能
- JWT 登录认证
- 用户注册
- 个人中心资料维护
- 管理员和普通用户权限控制
- 路由守卫

## 项目结构

```text
repo/
├── README.md
├── backend/
│   ├── init.sql
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/
└── frontend/
    ├── index.html
    ├── nginx.conf
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/
        ├── router/
        ├── stores/
        ├── styles/
        └── views/
```

## 常见问题

数据库连接失败时，先确认 MySQL 已启动，`backend/init.sql` 已导入，并检查 `DB_HOST`、`DB_PORT`、`DB_USER` 和 `DB_PASSWORD` 是否与本地环境一致。

登录默认账号失败时，先看后端日志中的默认密码修复流程是否执行成功。项目启动时会检测初始哈希并重新生成 bcryptjs 兼容的密码。
