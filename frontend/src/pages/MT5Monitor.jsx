import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, 
  Signal, 
  Clock, 
  TrendingUp, 
  RefreshCw, 
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';

const MT5Monitor = () => {
  const [signals, setSignals] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showRawData, setShowRawData] = useState(false);
  const intervalRef = useRef(null);

  // 获取活跃信号
  const fetchActiveSignals = async () => {
    try {
      const response = await fetch('/api/mt5/active', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSignals(data.data || []);
      }
    } catch (error) {
      console.error('获取信号数据失败:', error);
    }
  };

  // 获取统计信息
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/mt5/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || {});
      }
    } catch (error) {
      console.error('获取统计信息失败:', error);
    }
  };

  // 清理过期数据
  const cleanupExpiredData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/mt5/cleanup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log(data.message);
        // 刷新数据
        await fetchActiveSignals();
        await fetchStats();
      }
    } catch (error) {
      console.error('清理数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 手动刷新
  const handleRefresh = async () => {
    setLoading(true);
    await Promise.all([fetchActiveSignals(), fetchStats()]);
    setLoading(false);
  };

  // 格式化时间
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // 获取信号状态
  const getSignalStatus = (updatedAt) => {
    const now = new Date();
    const updated = new Date(updatedAt);
    const diffSeconds = Math.floor((now - updated) / 1000);
    
    if (diffSeconds < 60) {
      return { status: 'active', color: 'bg-green-500', text: '活跃' };
    } else if (diffSeconds < 300) {
      return { status: 'warning', color: 'bg-yellow-500', text: '即将过期' };
    } else {
      return { status: 'expired', color: 'bg-red-500', text: '已过期' };
    }
  };

  // 自动刷新
  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        fetchActiveSignals();
        fetchStats();
      }, 5000); // 每5秒刷新一次
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoRefresh]);

  // 初始加载
  useEffect(() => {
    fetchActiveSignals();
    fetchStats();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Signal className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold">MT5跟单监控</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
            {autoRefresh ? '自动刷新' : '手动刷新'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={cleanupExpiredData}
            disabled={loading}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            清理过期
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">活跃信号</p>
                <p className="text-2xl font-bold">{stats.active_signals || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">总信号数</p>
                <p className="text-2xl font-bold">{stats.total_signals || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">最近信号</p>
                <p className="text-2xl font-bold">{stats.recent_signals || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 信号列表 */}
      <Tabs defaultValue="signals" className="space-y-4">
        <TabsList>
          <TabsTrigger value="signals">活跃信号</TabsTrigger>
          <TabsTrigger value="raw">原始数据</TabsTrigger>
        </TabsList>
        
        <TabsContent value="signals">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Signal className="h-5 w-5" />
                <span>活跃信号列表</span>
                <Badge variant="secondary">{signals.length} 个信号</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {signals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  暂无活跃信号
                </div>
              ) : (
                <div className="space-y-4">
                  {signals.map((signal, index) => {
                    const status = getSignalStatus(signal.updated_at);
                    return (
                      <div key={signal.signal_id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Badge className={status.color}>
                              {status.text}
                            </Badge>
                            <span className="font-mono text-sm">{signal.signal_id}</span>
                          </div>
                          <div className="text-sm text-gray-500">
                            更新时间: {formatTime(signal.updated_at)}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">创建时间:</span>
                            <span className="ml-2">{formatTime(signal.created_at)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">时间戳:</span>
                            <span className="ml-2 font-mono">{signal.timestamp}</span>
                          </div>
                        </div>
                        
                        {showRawData && (
                          <div className="mt-3 p-3 bg-gray-100 rounded">
                            <p className="text-sm text-gray-600 mb-1">原始数据:</p>
                            <pre className="text-xs font-mono break-all">
                              {signal.data}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="raw">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>原始数据</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRawData(!showRawData)}
                >
                  {showRawData ? '隐藏' : '显示'}原始数据
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {signals.map((signal, index) => (
                  <div key={signal.signal_id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-bold">{signal.signal_id}</span>
                      <span className="text-sm text-gray-500">
                        {formatTime(signal.updated_at)}
                      </span>
                    </div>
                    <pre className="text-xs font-mono bg-gray-100 p-3 rounded break-all">
                      {signal.data}
                    </pre>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MT5Monitor;
