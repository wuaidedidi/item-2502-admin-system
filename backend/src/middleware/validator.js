const { validationResult, body, query, param } = require('express-validator');
const Response = require('../utils/response');

/**
 * 验证结果处理中间件
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array().map(e => e.msg).join(', ');
    return Response.error(res, message, 400);
  }
  next();
};

/**
 * 用户注册/创建验证规则
 */
const userCreateRules = [
  body('username')
    .trim()
    .notEmpty().withMessage('用户名不能为空')
    .isLength({ min: 2, max: 50 }).withMessage('用户名长度为2-50个字符'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
    .isLength({ min: 6, max: 50 }).withMessage('密码长度为6-50个字符'),
  body('nickname')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('昵称最多50个字符'),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail().withMessage('邮箱格式不正确'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^1[3-9]\d{9}$/).withMessage('手机号格式不正确'),
  body('role')
    .optional()
    .isIn(['admin', 'user']).withMessage('角色类型无效'),
  body('status')
    .optional()
    .isIn(['active', 'disabled']).withMessage('状态类型无效')
];

/**
 * 用户更新验证规则
 */
const userUpdateRules = [
  param('id').isInt().withMessage('用户ID无效'),
  body('nickname')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('昵称最多50个字符'),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail().withMessage('邮箱格式不正确'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^1[3-9]\d{9}$/).withMessage('手机号格式不正确'),
  body('role')
    .optional()
    .isIn(['admin', 'user']).withMessage('角色类型无效'),
  body('status')
    .optional()
    .isIn(['active', 'disabled']).withMessage('状态类型无效')
];

/**
 * 登录验证规则
 */
const loginRules = [
  body('username')
    .trim()
    .notEmpty().withMessage('用户名不能为空'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
];

/**
 * 商品创建验证规则
 */
const productCreateRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('商品名称不能为空')
    .isLength({ max: 100 }).withMessage('商品名称最多100个字符'),
  body('price')
    .notEmpty().withMessage('价格不能为空')
    .isFloat({ min: 0 }).withMessage('价格必须大于等于0'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('库存必须大于等于0'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('分类最多50个字符'),
  body('status')
    .optional()
    .isIn(['on_sale', 'off_sale']).withMessage('状态类型无效')
];

/**
 * 商品更新验证规则
 */
const productUpdateRules = [
  param('id').isInt().withMessage('商品ID无效'),
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('商品名称不能为空')
    .isLength({ max: 100 }).withMessage('商品名称最多100个字符'),
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('价格必须大于等于0'),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('库存必须大于等于0'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('分类最多50个字符'),
  body('status')
    .optional()
    .isIn(['on_sale', 'off_sale']).withMessage('状态类型无效')
];

/**
 * 分页参数验证规则
 */
const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('页码必须大于0'),
  query('pageSize')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('每页数量为1-100')
];

/**
 * 修改密码验证规则
 */
const changePasswordRules = [
  body('oldPassword')
    .notEmpty().withMessage('原密码不能为空'),
  body('newPassword')
    .notEmpty().withMessage('新密码不能为空')
    .isLength({ min: 6, max: 50 }).withMessage('新密码长度为6-50个字符')
];

module.exports = {
  validate,
  userCreateRules,
  userUpdateRules,
  loginRules,
  productCreateRules,
  productUpdateRules,
  paginationRules,
  changePasswordRules
};
