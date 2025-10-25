const { validationResult } = require('express-validator');
const PropFirm = require('../models/PropFirm');

// 获取所有prop firms
const getAllPropFirms = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const validLimit = parseInt(limit) || 20;
    const validPage = parseInt(page) || 1;
    const offset = (validPage - 1) * validLimit;

    const firms = await PropFirm.findAll(validLimit, offset, status);
    const stats = await PropFirm.getStats();

    res.json({
      success: true,
      data: {
        firms,
        pagination: {
          page: validPage,
          limit: validLimit,
          total: stats.total_firms
        },
        stats
      }
    });
  } catch (error) {
    console.error('获取prop firm列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 根据ID获取prop firm
const getPropFirmById = async (req, res) => {
  try {
    const { id } = req.params;
    const firm = await PropFirm.findById(id);

    if (!firm) {
      return res.status(404).json({
        success: false,
        message: 'Prop Firm不存在'
      });
    }

    res.json({
      success: true,
      data: { firm }
    });
  } catch (error) {
    console.error('获取prop firm错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 创建prop firm
const createPropFirm = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const firmData = req.body;
    const firmId = await PropFirm.create(firmData);
    const firm = await PropFirm.findById(firmId);

    res.status(201).json({
      success: true,
      message: 'Prop Firm创建成功',
      data: { firm }
    });
  } catch (error) {
    console.error('创建prop firm错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 更新prop firm
const updatePropFirm = async (req, res) => {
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

    // 检查prop firm是否存在
    const existingFirm = await PropFirm.findById(id);
    if (!existingFirm) {
      return res.status(404).json({
        success: false,
        message: 'Prop Firm不存在'
      });
    }

    const updated = await PropFirm.update(id, updateData);
    
    if (updated) {
      const updatedFirm = await PropFirm.findById(id);
      res.json({
        success: true,
        message: 'Prop Firm更新成功',
        data: { firm: updatedFirm }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Prop Firm更新失败'
      });
    }
  } catch (error) {
    console.error('更新prop firm错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 删除prop firm
const deletePropFirm = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查prop firm是否存在
    const firm = await PropFirm.findById(id);
    if (!firm) {
      return res.status(404).json({
        success: false,
        message: 'Prop Firm不存在'
      });
    }

    const deleted = await PropFirm.delete(id);
    
    if (deleted) {
      res.json({
        success: true,
        message: 'Prop Firm删除成功'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Prop Firm删除失败'
      });
    }
  } catch (error) {
    console.error('删除prop firm错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 搜索prop firms
const searchPropFirms = async (req, res) => {
  try {
    const { keyword, page = 1, limit = 20 } = req.query;
    const validLimit = parseInt(limit) || 20;
    const validPage = parseInt(page) || 1;
    const offset = (validPage - 1) * validLimit;

    if (!keyword || keyword.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '搜索关键词不能为空'
      });
    }

    const firms = await PropFirm.search(keyword.trim(), validLimit, offset);

    res.json({
      success: true,
      data: {
        firms,
        pagination: {
          page: validPage,
          limit: validLimit,
          keyword: keyword.trim()
        }
      }
    });
  } catch (error) {
    console.error('搜索prop firm错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取prop firm统计信息
const getPropFirmStats = async (req, res) => {
  try {
    const stats = await PropFirm.getStats();
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('获取prop firm统计错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 初始化示例数据
const initSampleData = async (req, res) => {
  try {
    await PropFirm.insertSampleData();
    
    res.json({
      success: true,
      message: '示例数据初始化成功'
    });
  } catch (error) {
    console.error('初始化示例数据错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

module.exports = {
  getAllPropFirms,
  getPropFirmById,
  createPropFirm,
  updatePropFirm,
  deletePropFirm,
  searchPropFirms,
  getPropFirmStats,
  initSampleData
};
