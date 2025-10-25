const { validationResult } = require('express-validator');
const User = require('../models/User');

// 创建用户（管理员）
const createUser = async (req, res) => {
  try {
    // 验证输入
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { username, email, password, role = 'user' } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }

    // 检查邮箱是否已存在
    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: '邮箱已存在'
      });
    }

    // 创建用户
    const userId = await User.create({
      username,
      email,
      password,
      role
    });

    // 获取用户信息
    const user = await User.findById(userId);

    res.status(201).json({
      success: true,
      message: '用户创建成功',
      data: { user }
    });
  } catch (error) {
    console.error('创建用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取所有用户（管理员）
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const validLimit = parseInt(limit) || 20;
    const validPage = parseInt(page) || 1;
    const offset = (validPage - 1) * validLimit;

    const users = await User.findAll(validLimit, offset);
    const stats = await User.getStats();

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: validPage,
          limit: validLimit,
          total: stats.total_users
        },
        stats
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 根据ID获取用户
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('获取用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 更新用户信息
const updateUser = async (req, res) => {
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

    // 检查用户是否存在
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 如果更新用户名，检查是否重复
    if (updateData.username && updateData.username !== existingUser.username) {
      const userWithSameUsername = await User.findByUsername(updateData.username);
      if (userWithSameUsername) {
        return res.status(400).json({
          success: false,
          message: '用户名已存在'
        });
      }
    }

    // 如果更新邮箱，检查是否重复
    if (updateData.email && updateData.email !== existingUser.email) {
      const userWithSameEmail = await User.findByEmail(updateData.email);
      if (userWithSameEmail) {
        return res.status(400).json({
          success: false,
          message: '邮箱已存在'
        });
      }
    }

    const updated = await User.update(id, updateData);
    
    if (updated) {
      const updatedUser = await User.findById(id);
      res.json({
        success: true,
        message: '用户信息更新成功',
        data: { user: updatedUser }
      });
    } else {
      res.status(400).json({
        success: false,
        message: '用户信息更新失败'
      });
    }
  } catch (error) {
    console.error('更新用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 删除用户
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // 检查用户是否存在
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 不能删除自己
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: '不能删除自己的账户'
      });
    }

    const deleted = await User.delete(id);
    
    if (deleted) {
      res.json({
        success: true,
        message: '用户删除成功'
      });
    } else {
      res.status(400).json({
        success: false,
        message: '用户删除失败'
      });
    }
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取用户统计信息
const getUserStats = async (req, res) => {
  try {
    const stats = await User.getStats();
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('获取用户统计错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats
};
