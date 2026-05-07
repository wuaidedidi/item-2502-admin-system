const sequelize = require('../config/database');
const User = require('./User');
const Product = require('./Product');

// 定义关联关系
User.hasMany(Product, {
  foreignKey: 'created_by',
  as: 'products'
});

Product.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

module.exports = {
  sequelize,
  User,
  Product
};
