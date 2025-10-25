const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.role = data.role;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // 创建用户
  static async create(userData) {
    const { username, email, password, role = 'user' } = userData;
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, role]
    );
    
    return result.insertId;
  }

  // 根据用户名查找用户
  static async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    return rows[0] || null;
  }

  // 根据邮箱查找用户
  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  }

  // 根据ID查找用户
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, role, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // 获取所有用户
  static async findAll(limit = 50, offset = 0) {
    const validLimit = Number(limit) || 50;
    const validOffset = Number(offset) || 0;
    
    const [rows] = await pool.execute(
      `SELECT id, username, email, role, created_at, updated_at FROM users ORDER BY created_at DESC LIMIT ${validLimit} OFFSET ${validOffset}`
    );
    return rows;
  }

  // 更新用户
  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    if (updateData.username) {
      fields.push('username = ?');
      values.push(updateData.username);
    }
    if (updateData.email) {
      fields.push('email = ?');
      values.push(updateData.email);
    }
    if (updateData.role) {
      fields.push('role = ?');
      values.push(updateData.role);
    }
    if (updateData.password) {
      const hashedPassword = await bcrypt.hash(updateData.password, 10);
      fields.push('password = ?');
      values.push(hashedPassword);
    }
    
    if (fields.length === 0) {
      throw new Error('没有要更新的字段');
    }
    
    values.push(id);
    
    const [result] = await pool.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  // 删除用户
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // 验证密码
  async validatePassword(password) {
    const user = await User.findByUsername(this.username);
    return await bcrypt.compare(password, user.password);
  }

  // 获取用户统计信息
  static async getStats() {
    const [rows] = await pool.execute(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_count,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as user_count,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as today_new_users
      FROM users
    `);
    return rows[0];
  }
}

module.exports = User;
