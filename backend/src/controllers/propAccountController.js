const { validationResult } = require('express-validator');
const PropAccount = require('../models/PropAccount');

// 获取所有prop accounts
const getAllPropAccounts = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const validLimit = parseInt(limit) || 20;
    const validPage = parseInt(page) || 1;
    const offset = (validPage - 1) * validLimit;

    const accounts = await PropAccount.findAll(validLimit, offset, status);
    const stats = await PropAccount.getStats();

    res.json({
      success: true,
      data: {
        accounts,
        pagination: {
          page: validPage,
          limit: validLimit,
          total: stats.total_accounts
        },
        stats
      }
    });
  } catch (error) {
    console.error('获取prop account列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 根据用户ID获取prop accounts
const getPropAccountsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const validLimit = parseInt(limit) || 20;
    const validPage = parseInt(page) || 1;
    const offset = (validPage - 1) * validLimit;

    // 检查权限
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const accounts = await PropAccount.findByUserId(userId, validLimit, offset);
    const stats = await PropAccount.getStats(userId);
    const overview = await PropAccount.getUserAccountOverview(userId);

    res.json({
      success: true,
      data: {
        accounts,
        pagination: {
          page: validPage,
          limit: validLimit,
          total: stats.total_accounts
        },
        stats,
        overview
      }
    });
  } catch (error) {
    console.error('获取用户prop account列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 根据ID获取prop account
const getPropAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await PropAccount.findById(id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Prop Account不存在'
      });
    }

    // 检查权限
    if (req.user.role !== 'admin' && req.user.id !== account.user_id) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    res.json({
      success: true,
      data: { account }
    });
  } catch (error) {
    console.error('获取prop account错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 创建prop account
const createPropAccount = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const accountData = {
      ...req.body,
      user_id: req.user.id // 使用当前登录用户的ID
    };

    const accountId = await PropAccount.create(accountData);
    const account = await PropAccount.findById(accountId);

    res.status(201).json({
      success: true,
      message: 'Prop Account创建成功',
      data: { account }
    });
  } catch (error) {
    console.error('创建prop account错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 更新prop account
const updatePropAccount = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    // 检查prop account是否存在
    const existingAccount = await PropAccount.findById(id);
    if (!existingAccount) {
      return res.status(404).json({
        success: false,
        message: 'Prop Account不存在'
      });
    }

    // 检查权限
    if (req.user.role !== 'admin' && req.user.id !== existingAccount.user_id) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const updated = await PropAccount.update(id, updateData);
    
    if (updated) {
      const updatedAccount = await PropAccount.findById(id);
      res.json({
        success: true,
        message: 'Prop Account更新成功',
        data: { account: updatedAccount }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Prop Account更新失败'
      });
    }
  } catch (error) {
    console.error('更新prop account错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 删除prop account
const deletePropAccount = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查prop account是否存在
    const account = await PropAccount.findById(id);
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Prop Account不存在'
      });
    }

    // 检查权限
    if (req.user.role !== 'admin' && req.user.id !== account.user_id) {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const deleted = await PropAccount.delete(id);
    
    if (deleted) {
      res.json({
        success: true,
        message: 'Prop Account删除成功'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Prop Account删除失败'
      });
    }
  } catch (error) {
    console.error('删除prop account错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取prop account统计信息
const getPropAccountStats = async (req, res) => {
  try {
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const stats = await PropAccount.getStats(userId);
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('获取prop account统计错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取最近创建的accounts
const getRecentPropAccounts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    // 确保 limit 是有效的数字
    const validLimit = parseInt(limit) || 10;
    
    console.log('getRecentPropAccounts - req.query:', req.query, 'limit:', limit, 'validLimit:', validLimit);
    
    const accounts = await PropAccount.getRecentAccounts(validLimit);
    
    res.json({
      success: true,
      data: { accounts }
    });
  } catch (error) {
    console.error('获取最近prop account错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

module.exports = {
  getAllPropAccounts,
  getPropAccountsByUserId,
  getPropAccountById,
  createPropAccount,
  updatePropAccount,
  deletePropAccount,
  getPropAccountStats,
  getRecentPropAccounts
};
