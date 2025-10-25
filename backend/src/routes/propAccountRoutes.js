const express = require('express');
const { body, param } = require('express-validator');
const {
  getAllPropAccounts,
  getPropAccountsByUserId,
  getPropAccountById,
  createPropAccount,
  updatePropAccount,
  deletePropAccount,
  getPropAccountStats,
  getRecentPropAccounts
} = require('../controllers/propAccountController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// 创建/更新prop account验证规则
const propAccountValidation = [
  body('prop_firm_id')
    .isInt({ min: 1 })
    .withMessage('Prop Firm ID必须是大于0的正整数，请选择有效的Prop Firm'),
  body('account_name')
    .notEmpty()
    .withMessage('账户名称不能为空')
    .isLength({ min: 1, max: 100 })
    .withMessage('账户名称长度必须在1-100个字符之间'),
  body('account_type')
    .isIn(['assessment', 'funded', 'swing', 'standard'])
    .withMessage('账户类型必须是：assessment(评估)、funded(资金)、swing(摇摆)或standard(标准)'),
  body('account_size')
    .isFloat({ min: 0 })
    .withMessage('账户规模必须是非负数，请输入有效的金额'),
  body('current_balance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('当前余额必须是非负数，请输入有效的金额'),
  body('profit_target')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('利润目标必须是0-100之间的数字，表示百分比'),
  body('max_drawdown')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('最大回撤必须是0-100之间的数字，表示百分比'),
  body('current_drawdown')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('当前回撤必须是0-100之间的数字，表示百分比'),
  body('status')
    .optional()
    .isIn(['active', 'paused', 'terminated', 'completed'])
    .withMessage('状态必须是：active(活跃)、paused(暂停)、terminated(终止)或completed(完成)'),
  body('start_date')
    .optional()
    .isISO8601()
    .withMessage('开始日期必须是有效的日期格式(YYYY-MM-DD)'),
  body('end_date')
    .optional()
    .isISO8601()
    .withMessage('结束日期必须是有效的日期格式(YYYY-MM-DD)'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('备注长度不能超过1000个字符，请简化描述内容')
];

// ID参数验证
const idValidation = [
  param('id').isInt({ min: 1 }).withMessage('ID必须是正整数')
];

const userIdValidation = [
  param('userId').isInt({ min: 1 }).withMessage('用户ID必须是正整数')
];

// 路由
router.get('/', authenticateToken, requireAdmin, getAllPropAccounts);
router.get('/stats', authenticateToken, getPropAccountStats);
router.get('/recent', authenticateToken, getRecentPropAccounts);
router.get('/user/:userId', authenticateToken, userIdValidation, getPropAccountsByUserId);
router.get('/:id', authenticateToken, idValidation, getPropAccountById);
router.post('/', authenticateToken, propAccountValidation, createPropAccount);
router.put('/:id', authenticateToken, idValidation, propAccountValidation, updatePropAccount);
router.delete('/:id', authenticateToken, idValidation, deletePropAccount);

module.exports = router;
