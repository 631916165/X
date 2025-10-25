const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// 生成JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    { expiresIn: '24h' }
  );
};

// 用户登录
const login = async (req, res) => {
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

    const { username, password } = req.body;

    // 查找用户
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 生成token
    const token = generateToken(user.id);

    // 返回用户信息（不包含密码）
    const userInfo = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: userInfo,
        token
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 用户注册
const register = async (req, res) => {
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

    // 生成token
    const token = generateToken(userId);

    // 获取用户信息
    const user = await User.findById(userId);

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        user,
        token
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 修改密码
const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // 获取用户完整信息（包含密码）
    const user = await User.findByUsername(req.user.username);
    
    // 验证当前密码
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: '当前密码错误'
      });
    }

    // 更新密码
    const updated = await User.update(userId, { password: newPassword });
    
    if (updated) {
      res.json({
        success: true,
        message: '密码修改成功'
      });
    } else {
      res.status(400).json({
        success: false,
        message: '密码修改失败'
      });
    }
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

// 初始化默认用户
const initDefaultUsers = async () => {
  try {
    // 检查是否已有用户 - 使用更简单的方法
    const { pool } = require('../config/database');
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM users');
    const userCount = rows[0].count;
    
    if (userCount > 0) {
      console.log('✅ 用户数据已存在，跳过初始化');
      return;
    }

    console.log('开始创建默认用户...');

    // 创建默认管理员用户
    const adminId = await User.create({
      username: 'admin',
      email: 'admin@propfirm.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('管理员用户创建成功，ID:', adminId);

    // 创建默认普通用户
    const userId = await User.create({
      username: 'user',
      email: 'user@propfirm.com',
      password: 'user123',
      role: 'user'
    });
    console.log('普通用户创建成功，ID:', userId);

    console.log('✅ 默认用户创建成功');
    console.log('   管理员: admin / admin123');
    console.log('   普通用户: user / user123');
  } catch (error) {
    console.error('❌ 默认用户创建失败:', error.message);
    console.error('错误详情:', error);
  }
};

module.exports = {
  login,
  register,
  getCurrentUser,
  changePassword,
  initDefaultUsers
};
