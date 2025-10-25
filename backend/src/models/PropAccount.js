const { pool } = require('../config/database');

class PropAccount {
  constructor(data) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.prop_firm_id = data.prop_firm_id;
    this.account_name = data.account_name;
    this.account_type = data.account_type;
    this.account_size = data.account_size;
    this.current_balance = data.current_balance;
    this.profit_target = data.profit_target;
    this.max_drawdown = data.max_drawdown;
    this.current_drawdown = data.current_drawdown;
    this.status = data.status;
    this.start_date = data.start_date;
    this.end_date = data.end_date;
    this.notes = data.notes;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // 创建prop account
  static async create(accountData) {
    const {
      user_id, prop_firm_id, account_name, account_type, account_size,
      current_balance = 0, profit_target, max_drawdown, current_drawdown = 0,
      status = 'active', start_date, end_date, notes
    } = accountData;

    const [result] = await pool.execute(`
      INSERT INTO prop_accounts (
        user_id, prop_firm_id, account_name, account_type, account_size,
        current_balance, profit_target, max_drawdown, current_drawdown,
        status, start_date, end_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user_id, prop_firm_id, account_name, account_type, account_size,
      current_balance, profit_target, max_drawdown, current_drawdown,
      status, start_date, end_date, notes
    ]);

    return result.insertId;
  }

  // 根据ID查找prop account
  static async findById(id) {
    const [rows] = await pool.execute(`
      SELECT pa.*, u.username, pf.name as firm_name 
      FROM prop_accounts pa
      LEFT JOIN users u ON pa.user_id = u.id
      LEFT JOIN prop_firms pf ON pa.prop_firm_id = pf.id
      WHERE pa.id = ?
    `, [id]);
    return rows[0] || null;
  }

  // 根据用户ID获取所有账户
  static async findByUserId(userId, limit = 50, offset = 0) {
    // 确保参数是数字类型
    const validLimit = Number(limit) || 50;
    const validOffset = Number(offset) || 0;
    
    const [rows] = await pool.execute(`
      SELECT pa.*, pf.name as firm_name, pf.website as firm_website
      FROM prop_accounts pa
      LEFT JOIN prop_firms pf ON pa.prop_firm_id = pf.id
      WHERE pa.user_id = ?
      ORDER BY pa.created_at DESC
      LIMIT ${validLimit} OFFSET ${validOffset}
    `, [userId]);
    return rows;
  }

  // 获取所有prop accounts（管理员）
  static async findAll(limit = 50, offset = 0, status = null) {
    // 确保参数是数字类型
    const validLimit = Number(limit) || 50;
    const validOffset = Number(offset) || 0;
    
    let query = `
      SELECT pa.*, u.username, pf.name as firm_name, pf.website as firm_website
      FROM prop_accounts pa
      LEFT JOIN users u ON pa.user_id = u.id
      LEFT JOIN prop_firms pf ON pa.prop_firm_id = pf.id
    `;
    let params = [];
    
    if (status) {
      query += ' WHERE pa.status = ?';
      params.push(status);
    }
    
    query += ` ORDER BY pa.created_at DESC LIMIT ${validLimit} OFFSET ${validOffset}`;

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  // 更新prop account
  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    const allowedFields = [
      'account_name', 'account_type', 'account_size', 'current_balance',
      'profit_target', 'max_drawdown', 'current_drawdown', 'status',
      'start_date', 'end_date', 'notes'
    ];
    
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    }
    
    if (fields.length === 0) {
      throw new Error('没有要更新的字段');
    }
    
    values.push(id);
    
    const [result] = await pool.execute(
      `UPDATE prop_accounts SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  // 删除prop account
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM prop_accounts WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // 获取账户统计信息
  static async getStats(userId = null) {
    let query = `
      SELECT 
        COUNT(*) as total_accounts,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_accounts,
        SUM(CASE WHEN status = 'paused' THEN 1 ELSE 0 END) as paused_accounts,
        SUM(CASE WHEN status = 'terminated' THEN 1 ELSE 0 END) as terminated_accounts,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_accounts,
        SUM(account_size) as total_account_size,
        SUM(current_balance) as total_current_balance
      FROM prop_accounts
    `;
    let params = [];
    
    if (userId) {
      query += ' WHERE user_id = ?';
      params.push(userId);
    }
    
    const [rows] = await pool.execute(query, params);
    return rows[0];
  }

  // 获取用户账户概览
  static async getUserAccountOverview(userId) {
    const [rows] = await pool.execute(`
      SELECT 
        pa.status,
        COUNT(*) as count,
        SUM(pa.account_size) as total_size,
        SUM(pa.current_balance) as total_balance
      FROM prop_accounts pa
      WHERE pa.user_id = ?
      GROUP BY pa.status
    `, [userId]);
    
    return rows;
  }

  // 获取最近创建的账户
  static async getRecentAccounts(limit = 10) {
    // 确保 limit 是有效的正整数
    const validLimit = Math.max(1, parseInt(limit) || 10);
    
    console.log('getRecentAccounts - limit:', limit, 'validLimit:', validLimit, 'type:', typeof validLimit);
    
    // 使用字符串插值避免参数化查询的问题
    const [rows] = await pool.execute(`
      SELECT pa.*, u.username, pf.name as firm_name
      FROM prop_accounts pa
      LEFT JOIN users u ON pa.user_id = u.id
      LEFT JOIN prop_firms pf ON pa.prop_firm_id = pf.id
      ORDER BY pa.created_at DESC
      LIMIT ${validLimit}
    `);
    
    return rows;
  }
}

module.exports = PropAccount;
