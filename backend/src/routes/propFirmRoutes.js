const express = require('express');
const { body, param } = require('express-validator');
const {
  getAllPropFirms,
  getPropFirmById,
  createPropFirm,
  updatePropFirm,
  deletePropFirm,
  searchPropFirms,
  getPropFirmStats,
  initSampleData
} = require('../controllers/propFirmController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// 创建/更新prop firm验证规则
const propFirmValidation = [
  body('name')
    .notEmpty()
    .withMessage('公司名称不能为空')
    .isLength({ min: 1, max: 100 })
    .withMessage('公司名称长度必须在1-100个字符之间'),
  body('website')
    .optional()
    .isURL()
    .withMessage('请输入有效的网站地址，格式如：https://example.com'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('描述长度不能超过1000个字符，请简化描述内容'),
  body('leverage_forex')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('外汇杠杆必须是1-1000之间的整数，如：1:30'),
  body('leverage_gold')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('黄金杠杆必须是1-1000之间的整数，如：1:10'),
  body('drawdown_type')
    .optional()
    .isIn(['static', 'dynamic', 'pseudo-static'])
    .withMessage('回撤类型必须是：static(静态)、dynamic(动态)或pseudo-static(伪静态)'),
  body('daily_drawdown')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('日内回撤必须是0-100之间的数字，表示百分比，如：5.0'),
  body('overall_drawdown')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('总体回撤必须是0-100之间的数字，表示百分比，如：10.0'),
  body('profit_target')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('利润目标必须是0-100之间的数字，表示百分比，如：10.0'),
  body('profit_target_bonus')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('利润目标奖金必须是0-100之间的数字，表示百分比，如：5.0'),
  body('overnight_allowed')
    .optional()
    .isBoolean()
    .withMessage('隔夜持仓必须是布尔值'),
  body('weekend_allowed')
    .optional()
    .isBoolean()
    .withMessage('隔周持仓必须是布尔值'),
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('状态必须是active或inactive')
];

// ID参数验证
const idValidation = [
  param('id').isInt({ min: 1 }).withMessage('ID必须是正整数')
];

// 路由
router.get('/', getAllPropFirms);
router.get('/stats', authenticateToken, requireAdmin, getPropFirmStats);
router.get('/search', searchPropFirms);
router.get('/:id', idValidation, getPropFirmById);
router.post('/', authenticateToken, requireAdmin, propFirmValidation, createPropFirm);
router.put('/:id', authenticateToken, requireAdmin, idValidation, propFirmValidation, updatePropFirm);
router.delete('/:id', authenticateToken, requireAdmin, idValidation, deletePropFirm);
router.post('/init-sample-data', authenticateToken, requireAdmin, initSampleData);

module.exports = router;
