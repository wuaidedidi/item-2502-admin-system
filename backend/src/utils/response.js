/**
 * 统一响应格式
 */
class Response {
  /**
   * 成功响应
   */
  static success(res, data = null, message = '操作成功') {
    return res.json({
      code: 200,
      message,
      data
    });
  }

  /**
   * 分页数据响应
   */
  static paginate(res, { list, total, page, pageSize }) {
    return res.json({
      code: 200,
      message: '获取成功',
      data: {
        list,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(total / pageSize)
      }
    });
  }

  /**
   * 错误响应
   */
  static error(res, message = '操作失败', code = 400) {
    return res.status(code >= 100 && code < 600 ? code : 400).json({
      code,
      message,
      data: null
    });
  }

  /**
   * 未授权响应
   */
  static unauthorized(res, message = '请先登录') {
    return res.status(401).json({
      code: 401,
      message,
      data: null
    });
  }

  /**
   * 禁止访问响应
   */
  static forbidden(res, message = '权限不足') {
    return res.status(403).json({
      code: 403,
      message,
      data: null
    });
  }

  /**
   * 资源未找到响应
   */
  static notFound(res, message = '资源不存在') {
    return res.status(404).json({
      code: 404,
      message,
      data: null
    });
  }
}

module.exports = Response;
