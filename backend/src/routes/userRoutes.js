const express = require('express');
const { body, param } = require('express-validator');
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats
} = require('../controllers/userController');
const { authenticateToken, requireAdmin, requireUserOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// 创建用户验证规则
const createUserValidation = [
  body('username')
    .notEmpty()
    .withMessage('用户名不能为空')
    .isLength({ min: 2, max: 50 })
    .withMessage('用户名长度必须在2-50个字符之间')
    .matches(/^[\u4e00-\u9fa5a-zA-Z0-9_\s]+$/)
    .withMessage('用户名只能包含中文、字母、数字、下划线和空格，不能包含特殊符号'),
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

// 更新用户验证规则
const updateUserValidation = [
  body('username')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('用户名长度必须在2-50个字符之间')
    .matches(/^[\u4e00-\u9fa5a-zA-Z0-9_\s]+$/)
    .withMessage('用户名只能包含中文、字母、数字、下划线和空格，不能包含特殊符号'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('请输入有效的邮箱地址，格式如：user@example.com')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('角色必须是：admin(管理员)或user(普通用户)'),
  body('password')
    .optional()
    .isLength({ min: 6, max: 50 })
    .withMessage('密码长度必须在6-50个字符之间')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('密码必须包含至少一个小写字母、一个大写字母和一个数字，如：MyPass123')
];

// ID参数验证
const idValidation = [
  param('id').isInt({ min: 1 }).withMessage('ID必须是正整数')
];

// 路由
router.post('/', authenticateToken, requireAdmin, createUserValidation, createUser);
router.get('/', authenticateToken, requireAdmin, getAllUsers);
router.get('/stats', authenticateToken, requireAdmin, getUserStats);
router.get('/:id', authenticateToken, requireUserOrAdmin, idValidation, getUserById);
router.put('/:id', authenticateToken, requireUserOrAdmin, idValidation, updateUserValidation, updateUser);
router.delete('/:id', authenticateToken, requireAdmin, idValidation, deleteUser);

module.exports = router;
