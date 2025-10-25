const { pool } = require('../config/database');

class PropFirm {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.website = data.website;
    this.description = data.description;
    this.leverage_forex = data.leverage_forex;
    this.leverage_gold = data.leverage_gold;
    this.drawdown_type = data.drawdown_type;
    this.daily_drawdown = data.daily_drawdown;
    this.overall_drawdown = data.overall_drawdown;
    this.profit_target = data.profit_target;
    this.profit_target_bonus = data.profit_target_bonus;
    this.overnight_allowed = data.overnight_allowed;
    this.weekend_allowed = data.weekend_allowed;
    this.news_rules = data.news_rules;
    this.risk_recommendations = data.risk_recommendations;
    this.refund_policy = data.refund_policy;
    this.withdrawal_cycle = data.withdrawal_cycle;
    this.withdrawal_method = data.withdrawal_method;
    this.withdrawal_recommendations = data.withdrawal_recommendations;
    this.status = data.status;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // 创建prop firm
  static async create(firmData) {
    const {
      name, website, description, leverage_forex = 30, leverage_gold = 10,
      drawdown_type = 'static', daily_drawdown = 5.00, overall_drawdown = 10.00,
      profit_target = 10.00, profit_target_bonus = 5.00, overnight_allowed = true,
      weekend_allowed = false, news_rules, risk_recommendations, refund_policy,
      withdrawal_cycle, withdrawal_method, withdrawal_recommendations, status = 'active'
    } = firmData;

    const [result] = await pool.execute(`
      INSERT INTO prop_firms (
        name, website, description, leverage_forex, leverage_gold,
        drawdown_type, daily_drawdown, overall_drawdown, profit_target,
        profit_target_bonus, overnight_allowed, weekend_allowed, news_rules,
        risk_recommendations, refund_policy, withdrawal_cycle, withdrawal_method,
        withdrawal_recommendations, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, website, description, leverage_forex, leverage_gold,
      drawdown_type, daily_drawdown, overall_drawdown, profit_target,
      profit_target_bonus, overnight_allowed, weekend_allowed, news_rules,
      risk_recommendations, refund_policy, withdrawal_cycle, withdrawal_method,
      withdrawal_recommendations, status
    ]);

    return result.insertId;
  }

  // 根据ID查找prop firm
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM prop_firms WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // 获取所有prop firms
  static async findAll(limit = 50, offset = 0, status = null) {
    let query = 'SELECT * FROM prop_firms';
    let params = [];
    
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    
    const validLimit = Number(limit) || 50;
    const validOffset = Number(offset) || 0;
    
    query += ` ORDER BY created_at DESC LIMIT ${validLimit} OFFSET ${validOffset}`;

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  // 搜索prop firms
  static async search(keyword, limit = 50, offset = 0) {
    const validLimit = Number(limit) || 50;
    const validOffset = Number(offset) || 0;
    
    const [rows] = await pool.execute(`
      SELECT * FROM prop_firms 
      WHERE (name LIKE ? OR description LIKE ? OR website LIKE ?)
      AND status = 'active'
      ORDER BY created_at DESC 
      LIMIT ${validLimit} OFFSET ${validOffset}
    `, [`%${keyword}%`, `%${keyword}%`, `%${keyword}%`]);
    
    return rows;
  }

  // 更新prop firm
  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    const allowedFields = [
      'name', 'website', 'description', 'leverage_forex', 'leverage_gold',
      'drawdown_type', 'daily_drawdown', 'overall_drawdown', 'profit_target',
      'profit_target_bonus', 'overnight_allowed', 'weekend_allowed', 'news_rules',
      'risk_recommendations', 'refund_policy', 'withdrawal_cycle', 'withdrawal_method',
      'withdrawal_recommendations', 'status'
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
      `UPDATE prop_firms SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  // 删除prop firm
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM prop_firms WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // 获取prop firm统计信息
  static async getStats() {
    const [rows] = await pool.execute(`
      SELECT 
        COUNT(*) as total_firms,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_firms,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_firms,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as today_new_firms
      FROM prop_firms
    `);
    return rows[0];
  }

  // 批量插入示例数据
  static async insertSampleData() {
    // 先检查是否已有数据
    const [existingFirms] = await pool.execute('SELECT COUNT(*) as count FROM prop_firms');
    if (existingFirms[0].count > 0) {
      console.log('Prop Firm数据已存在，跳过初始化');
      return;
    }

    const sampleFirms = [
      {
        name: 'FTMO (Swing)',
        website: 'https://ftmo.com',
        description: 'FTMO摇摆账户，允许隔夜和隔周持仓，无新闻限制',
        leverage_forex: 30,
        leverage_gold: 10,
        drawdown_type: 'static',
        daily_drawdown: 5.00,
        overall_drawdown: 10.00,
        profit_target: 10.00,
        profit_target_bonus: 5.00,
        overnight_allowed: true,
        weekend_allowed: true,
        news_rules: '无任何新闻规则',
        risk_recommendations: '被认定梭哈可能被限制1%规则',
        refund_policy: '第一次出金退',
        withdrawal_cycle: '每14天',
        withdrawal_method: '加密电汇',
        withdrawal_recommendations: '只有FTMO能承担大额出金的压力'
      },
      {
        name: 'FTMO (标准)',
        website: 'https://ftmo.com',
        description: 'FTMO标准账户，禁止新闻前后2分钟开仓平仓',
        leverage_forex: 30,
        leverage_gold: 10,
        drawdown_type: 'static',
        daily_drawdown: 5.00,
        overall_drawdown: 10.00,
        profit_target: 10.00,
        profit_target_bonus: 5.00,
        overnight_allowed: true,
        weekend_allowed: false,
        news_rules: '禁止新闻前后2分钟开仓平仓',
        risk_recommendations: '被认定梭哈可能被限制1%规则',
        refund_policy: '第一次出金退',
        withdrawal_cycle: '每14天',
        withdrawal_method: '加密电汇',
        withdrawal_recommendations: '只有FTMO能承担大额出金的压力'
      },
      {
        name: 'TTP (一步Prime)',
        website: 'https://the5ers.com',
        description: 'TTP一步Prime账户，静态回撤规则',
        leverage_forex: 30,
        leverage_gold: 10,
        drawdown_type: 'static',
        daily_drawdown: 4.00,
        overall_drawdown: 7.00,
        profit_target: 10.00,
        profit_target_bonus: 0.00,
        overnight_allowed: true,
        weekend_allowed: false,
        news_rules: '100k和200k账户禁止红色新闻前后2分钟开仓与平仓',
        risk_recommendations: '保证金超过30%和单笔交易风险超过2%会被警告',
        refund_policy: '无退款政策',
        withdrawal_cycle: '每月',
        withdrawal_method: '电汇',
        withdrawal_recommendations: '需要交易至少2个产品'
      }
    ];

    console.log('开始插入Prop Firm示例数据...');
    for (const firm of sampleFirms) {
      try {
        await PropFirm.create(firm);
        console.log(`✅ 插入Prop Firm: ${firm.name}`);
      } catch (error) {
        console.log(`⚠️ 跳过重复数据: ${firm.name}`);
      }
    }
    console.log('Prop Firm示例数据插入完成');
  }
}

module.exports = PropFirm;
