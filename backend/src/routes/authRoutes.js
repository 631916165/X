const express = require('express');
const { body } = require('express-validator');
const { login, register, getCurrentUser, changePassword } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

// 登录验证规则
const loginValidation = [
  body('username')
    .notEmpty()
    .withMessage('用户名不能为空')
    .isLength({ min: 3, max: 50 })
    .withMessage('用户名长度必须在3-50个字符之间'),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空')
    .isLength({ min: 6, max: 50 })
    .withMessage('密码长度必须在6-50个字符之间')
];

// 注册验证规则
const registerValidation = [
  body('username')
    .notEmpty()
    .withMessage('用户名不能为空')
    .isLength({ min: 3, max: 50 })
    .withMessage('用户名长度必须在3-50个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线，不能包含空格和特殊符号'),
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址，格式如：user@example.com')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 50 })
    .withMessage('密码长度必须在6-50个字符之间')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('密码必须包含至少一个小写字母、一个大写字母和一个数字，如：MyPass123'),
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('角色必须是：admin(管理员)或user(普通用户)')
];

// 修改密码验证规则
const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('当前密码不能为空'),
  body('newPassword')
    .isLength({ min: 6, max: 50 })
    .withMessage('新密码长度必须在6-50个字符之间')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('新密码必须包含至少一个小写字母、一个大写字母和一个数字，如：MyPass123')
];

// 路由
router.post('/login', loginValidation, login);
router.post('/register', registerValidation, register);
router.get('/me', authenticateToken, getCurrentUser);
router.post('/change-password', authenticateToken, changePasswordValidation, changePassword);

module.exports = router;
