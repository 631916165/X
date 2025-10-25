//+------------------------------------------------------------------+
//|                                                   FollowerEA_Updated.mq5 |
//|                                          跟单EA - 接收交易信号    |
//+------------------------------------------------------------------+
#property copyright "Copyright 2025"
#property version   "2.10"
#property strict

#include <Trade\Trade.mqh>

input string ServerURL = "http://47.104.142.214:3000/api/mt5"; // 新的API地址
input string EncryptKey = "YourSecretKey123"; // 加密密钥（必须与喊单EA一致）
input string SignalID = "SIGNAL001"; // 信号源ID
input double VolumeMultiplier = 1.0; // 手数倍数
input int CheckInterval = 2000; // 检查间隔（毫秒）
input int MagicNumber = 888888; // 魔术号
input bool FollowSLTP = true; // 跟随止损止盈修改
input color PanelColor = clrDarkGreen; // 面板颜色
input color TextColor = clrWhite; // 文字颜色

CTrade trade;

struct FollowPosition {
   ulong signal_ticket;
   ulong local_ticket;
   string symbol;
   int type;
   double volume;
   double sl;
   double tp;
};

struct FollowOrder {
   ulong signal_ticket;
   ulong local_ticket;
   string symbol;
   int type;
   double volume;
   double price;
   double sl;
   double tp;
};

FollowPosition followedPositions[];
FollowOrder followedOrders[];
datetime lastCheckTime = 0;
int totalFollowed = 0;
bool lastReceiveSuccess = false;
datetime lastSuccessTime = 0;
string lastError = "";

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit() {
   Print("跟单EA启动 - 跟随信号: ", SignalID);
   Print("手数倍数: ", VolumeMultiplier);
   
   trade.SetExpertMagicNumber(MagicNumber);
   trade.SetDeviationInPoints(50);
   trade.SetTypeFilling(ORDER_FILLING_FOK);
   
   CreateDashboard();
   EventSetTimer(2);
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason) {
   EventKillTimer();
   DeleteDashboard();
   Print("跟单EA停止");
}

//+------------------------------------------------------------------+
//| Timer function                                                    |
//+------------------------------------------------------------------+
void OnTimer() {
   if(TimeCurrent() - lastCheckTime < CheckInterval / 1000)
      return;
   
   CheckAndFollowSignals();
   UpdateDashboard();
   lastCheckTime = TimeCurrent();
}

//+------------------------------------------------------------------+
//| 检查并跟随信号                                                    |
//+------------------------------------------------------------------+
void CheckAndFollowSignals() {
   string signalData = GetSignalFromServer();
   
   if(signalData == "ERROR") {
      lastReceiveSuccess = false;
      return;
   }
   
   lastReceiveSuccess = true;
   lastSuccessTime = TimeCurrent();
   
   // 解密
   string decrypted = DecryptData(signalData);
   
   // 解析
   ProcessSignalData(decrypted);
}

//+------------------------------------------------------------------+
//| 从服务器获取信号                                                  |
//+------------------------------------------------------------------+
string GetSignalFromServer() {
   char post[], result[];
   string headers;
   
   // 新的API格式：GET请求获取信号
   string url = ServerURL + "?signal_id=" + SignalID;
   
   int res = WebRequest("GET", url, NULL, 5000, post, result, headers);
   
   if(res == 200) {
      return CharArrayToString(result);
   } else if(res == -1) {
      static bool errorShown = false;
      if(!errorShown) {
         lastError = "URL未允许";
         Print("错误: URL未被允许，请在MT5设置中添加: ", ServerURL);
         errorShown = true;
      }
      return "ERROR";
   }
   
   lastError = "网络错误:" + IntegerToString(res);
   return "ERROR";
}

//+------------------------------------------------------------------+
//| 解密函数                                                          |
//+------------------------------------------------------------------+
string DecryptData(string encryptedData) {
   if(encryptedData == "" || encryptedData == "999") return "";
   
   string result = "";
   string values[];
   int count = StringSplit(encryptedData, ';', values);
   int keyLen = StringLen(EncryptKey);
   
   for(int i = 0; i < count - 1; i++) {
      ushort encrypted = (ushort)StringToInteger(values[i]);
      ushort keyCode = StringGetCharacter(EncryptKey, i % keyLen);
      ushort decrypted = encrypted ^ keyCode;
      result += ShortToString(decrypted);
   }
   
   return result;
}

//+------------------------------------------------------------------+
//| 处理信号数据                                                      |
//+------------------------------------------------------------------+
void ProcessSignalData(string data) {
   if(data == "") {
      CloseAllFollowPositions();
      CancelAllFollowOrders();
      return;
   }
   
   // 分割: POSITIONS#持仓数据##ORDERS#挂单数据
   string positionsData = "";
   string ordersData = "";
   
   // 找到POSITIONS标记
   int posStart = StringFind(data, "POSITIONS#");
   int ordersStart = StringFind(data, "##ORDERS#");
   
   if(posStart >= 0) {
      int dataStart = posStart + 10; // "POSITIONS#"长度
      if(ordersStart > posStart) {
         positionsData = StringSubstr(data, dataStart, ordersStart - dataStart);
      } else {
         positionsData = StringSubstr(data, dataStart);
      }
   }
   
   if(ordersStart >= 0) {
      int dataStart = ordersStart + 9; // "##ORDERS#"长度
      ordersData = StringSubstr(data, dataStart);
   }
   
   Print("解析数据 - 持仓段: ", StringLen(positionsData), " 字符, 挂单段: ", StringLen(ordersData), " 字符");
   
   // 处理持仓
   ProcessPositions(positionsData);
   
   // 处理挂单
   ProcessOrders(ordersData);
}

//+------------------------------------------------------------------+
//| 处理持仓信号                                                      |
//+------------------------------------------------------------------+
void ProcessPositions(string positionsData) {
   if(positionsData == "" || positionsData == " ") {
      CloseAllFollowPositions();
      return;
   }
   
   string positions[];
   int posCount = StringSplit(positionsData, '~', positions);
   
   Print("收到 ", posCount, " 个持仓信号");
   
   ulong signalTickets[];
   ArrayResize(signalTickets, posCount);
   
   for(int i = 0; i < posCount; i++) {
      if(StringLen(positions[i]) < 3) continue;
      if(StringSubstr(positions[i], 0, 2) != "P:") continue;
      
      string posData[];
      int dataCount = StringSplit(StringSubstr(positions[i], 2), ',', posData);
      
      if(dataCount >= 7) {
         ulong signal_ticket = (ulong)StringToInteger(posData[0]);
         string symbol = posData[1];
         int type = (int)StringToInteger(posData[2]);
         double volume = StringToDouble(posData[3]);
         double open_price = StringToDouble(posData[4]);
         double sl = StringToDouble(posData[5]);
         double tp = StringToDouble(posData[6]);
         
         signalTickets[i] = signal_ticket;
         
         Print("持仓 ", i+1, ": 信号#", signal_ticket, " ", symbol, " 类型:", type, " 手数:", volume);
         
         // 检查是否已跟随
         int idx = FindPositionIndex(signal_ticket);
         if(idx < 0) {
            // 新开仓
            OpenFollowPosition(signal_ticket, symbol, type, volume, sl, tp);
         } else {
            // 更新止损止盈
            if(FollowSLTP) {
               UpdatePositionSLTP(idx, sl, tp);
            }
         }
      } else {
         Print("持仓数据不完整: ", positions[i]);
      }
   }
   
   // 关闭不存在的持仓
   CloseOutdatedPositions(signalTickets);
}

//+------------------------------------------------------------------+
//| 处理挂单信号                                                      |
//+------------------------------------------------------------------+
void ProcessOrders(string ordersData) {
   if(ordersData == "" || ordersData == " ") {
      CancelAllFollowOrders();
      return;
   }
   
   string orders[];
   int orderCount = StringSplit(ordersData, '~', orders);
   
   Print("收到 ", orderCount, " 个挂单信号");
   
   ulong signalTickets[];
   ArrayResize(signalTickets, orderCount);
   
   for(int i = 0; i < orderCount; i++) {
      if(StringLen(orders[i]) < 3) continue;
      if(StringSubstr(orders[i], 0, 2) != "O:") continue;
      
      string orderData[];
      int dataCount = StringSplit(StringSubstr(orders[i], 2), ',', orderData);
      
      if(dataCount >= 7) {
         ulong signal_ticket = (ulong)StringToInteger(orderData[0]);
         string symbol = orderData[1];
         int type = (int)StringToInteger(orderData[2]);
         double volume = StringToDouble(orderData[3]);
         double price = StringToDouble(orderData[4]);
         double sl = StringToDouble(orderData[5]);
         double tp = StringToDouble(orderData[6]);
         
         signalTickets[i] = signal_ticket;
         
         Print("挂单 ", i+1, ": 信号#", signal_ticket, " ", symbol, " 类型:", type, " 价格:", price);
         
         // 检查是否已跟随
         int idx = FindOrderIndex(signal_ticket);
         if(idx < 0) {
            // 新挂单
            PlaceFollowOrder(signal_ticket, symbol, type, volume, price, sl, tp);
         } else {
            // 更新挂单止损止盈
            if(FollowSLTP) {
               UpdateOrderSLTP(idx, sl, tp);
            }
         }
      } else {
         Print("挂单数据不完整: ", orders[i]);
      }
   }
   
   // 取消不存在的挂单
   CancelOutdatedOrders(signalTickets);
}

//+------------------------------------------------------------------+
//| 开仓跟单                                                          |
//+------------------------------------------------------------------+
void OpenFollowPosition(ulong signal_ticket, string symbol, int type, 
                        double volume, double sl, double tp) {
   volume = NormalizeVolume(symbol, volume * VolumeMultiplier);
   
   if(volume <= 0) {
      Print("❌ 手数无效: ", volume);
      return;
   }
   
   bool result = false;
   if(type == POSITION_TYPE_BUY || type == ORDER_TYPE_BUY) {
      result = trade.Buy(volume, symbol, 0, sl, tp, "F:" + IntegerToString(signal_ticket));
   } else if(type == POSITION_TYPE_SELL || type == ORDER_TYPE_SELL) {
      result = trade.Sell(volume, symbol, 0, sl, tp, "F:" + IntegerToString(signal_ticket));
   }
   
   if(result) {
      int size = ArraySize(followedPositions);
      ArrayResize(followedPositions, size + 1);
      followedPositions[size].signal_ticket = signal_ticket;
      followedPositions[size].local_ticket = trade.ResultOrder();
      followedPositions[size].symbol = symbol;
      followedPositions[size].type = type;
      followedPositions[size].volume = volume;
      followedPositions[size].sl = sl;
      followedPositions[size].tp = tp;
      
      totalFollowed++;
      Print("✓ 跟单开仓成功: ", symbol, " 类型:", type, " 手数:", volume, " 信号#", signal_ticket, " 本地#", trade.ResultOrder());
   } else {
      Print("❌ 跟单开仓失败: ", symbol, " 错误:", trade.ResultRetcodeDescription());
   }
}

//+------------------------------------------------------------------+
//| 挂单跟单                                                          |
//+------------------------------------------------------------------+
void PlaceFollowOrder(ulong signal_ticket, string symbol, int type, 
                     double volume, double price, double sl, double tp) {
   volume = NormalizeVolume(symbol, volume * VolumeMultiplier);
   
   bool result = false;
   if(type == ORDER_TYPE_BUY_LIMIT) {
      result = trade.BuyLimit(volume, price, symbol, sl, tp, 0, 0, "F:" + IntegerToString(signal_ticket));
   } else if(type == ORDER_TYPE_SELL_LIMIT) {
      result = trade.SellLimit(volume, price, symbol, sl, tp, 0, 0, "F:" + IntegerToString(signal_ticket));
   } else if(type == ORDER_TYPE_BUY_STOP) {
      result = trade.BuyStop(volume, price, symbol, sl, tp, 0, 0, "F:" + IntegerToString(signal_ticket));
   } else if(type == ORDER_TYPE_SELL_STOP) {
      result = trade.SellStop(volume, price, symbol, sl, tp, 0, 0, "F:" + IntegerToString(signal_ticket));
   }
   
   if(result) {
      int size = ArraySize(followedOrders);
      ArrayResize(followedOrders, size + 1);
      followedOrders[size].signal_ticket = signal_ticket;
      followedOrders[size].local_ticket = trade.ResultOrder();
      followedOrders[size].symbol = symbol;
      followedOrders[size].type = type;
      followedOrders[size].volume = volume;
      followedOrders[size].price = price;
      followedOrders[size].sl = sl;
      followedOrders[size].tp = tp;
      
      Print("✓ 跟单挂单: ", symbol, " 信号#", signal_ticket);
   }
}

//+------------------------------------------------------------------+
//| 更新持仓止损止盈                                                  |
//+------------------------------------------------------------------+
void UpdatePositionSLTP(int idx, double new_sl, double new_tp) {
   if(idx < 0 || idx >= ArraySize(followedPositions)) return;
   
   if(followedPositions[idx].sl != new_sl || followedPositions[idx].tp != new_tp) {
      if(PositionSelectByTicket(followedPositions[idx].local_ticket)) {
         if(trade.PositionModify(followedPositions[idx].local_ticket, new_sl, new_tp)) {
            followedPositions[idx].sl = new_sl;
            followedPositions[idx].tp = new_tp;
            Print("✓ 更新SL/TP: #", followedPositions[idx].local_ticket);
         }
      }
   }
}

//+------------------------------------------------------------------+
//| 更新挂单止损止盈                                                  |
//+------------------------------------------------------------------+
void UpdateOrderSLTP(int idx, double new_sl, double new_tp) {
   if(idx < 0 || idx >= ArraySize(followedOrders)) return;
   
   if(followedOrders[idx].sl != new_sl || followedOrders[idx].tp != new_tp) {
      if(OrderSelect(followedOrders[idx].local_ticket)) {
         if(trade.OrderModify(followedOrders[idx].local_ticket, 
            followedOrders[idx].price, new_sl, new_tp, 0, 0)) {
            followedOrders[idx].sl = new_sl;
            followedOrders[idx].tp = new_tp;
            Print("✓ 更新挂单SL/TP: #", followedOrders[idx].local_ticket);
         }
      }
   }
}

//+------------------------------------------------------------------+
//| 查找持仓索引                                                      |
//+------------------------------------------------------------------+
int FindPositionIndex(ulong signal_ticket) {
   for(int i = 0; i < ArraySize(followedPositions); i++) {
      if(followedPositions[i].signal_ticket == signal_ticket)
         return i;
   }
   return -1;
}

//+------------------------------------------------------------------+
//| 查找挂单索引                                                      |
//+------------------------------------------------------------------+
int FindOrderIndex(ulong signal_ticket) {
   for(int i = 0; i < ArraySize(followedOrders); i++) {
      if(followedOrders[i].signal_ticket == signal_ticket)
         return i;
   }
   return -1;
}

//+------------------------------------------------------------------+
//| 关闭过时持仓                                                      |
//+------------------------------------------------------------------+
void CloseOutdatedPositions(ulong &currentSignals[]) {
   for(int i = ArraySize(followedPositions) - 1; i >= 0; i--) {
      bool exists = false;
      for(int j = 0; j < ArraySize(currentSignals); j++) {
         if(followedPositions[i].signal_ticket == currentSignals[j]) {
            exists = true;
            break;
         }
      }
      
      if(!exists) {
         if(PositionSelectByTicket(followedPositions[i].local_ticket)) {
            trade.PositionClose(followedPositions[i].local_ticket);
            Print("✓ 跟单平仓: #", followedPositions[i].local_ticket);
         }
         ArrayRemove(followedPositions, i, 1);
      }
   }
}

//+------------------------------------------------------------------+
//| 取消过时挂单                                                      |
//+------------------------------------------------------------------+
void CancelOutdatedOrders(ulong &currentSignals[]) {
   for(int i = ArraySize(followedOrders) - 1; i >= 0; i--) {
      bool exists = false;
      for(int j = 0; j < ArraySize(currentSignals); j++) {
         if(followedOrders[i].signal_ticket == currentSignals[j]) {
            exists = true;
            break;
         }
      }
      
      if(!exists) {
         if(OrderSelect(followedOrders[i].local_ticket)) {
            trade.OrderDelete(followedOrders[i].local_ticket);
            Print("✓ 取消挂单: #", followedOrders[i].local_ticket);
         }
         ArrayRemove(followedOrders, i, 1);
      }
   }
}

//+------------------------------------------------------------------+
//| 关闭所有跟单持仓                                                  |
//+------------------------------------------------------------------+
void CloseAllFollowPositions() {
   for(int i = ArraySize(followedPositions) - 1; i >= 0; i--) {
      if(PositionSelectByTicket(followedPositions[i].local_ticket)) {
         trade.PositionClose(followedPositions[i].local_ticket);
      }
   }
   ArrayResize(followedPositions, 0);
}

//+------------------------------------------------------------------+
//| 取消所有跟单挂单                                                  |
//+------------------------------------------------------------------+
void CancelAllFollowOrders() {
   for(int i = ArraySize(followedOrders) - 1; i >= 0; i--) {
      if(OrderSelect(followedOrders[i].local_ticket)) {
         trade.OrderDelete(followedOrders[i].local_ticket);
      }
   }
   ArrayResize(followedOrders, 0);
}

//+------------------------------------------------------------------+
//| 标准化手数                                                        |
//+------------------------------------------------------------------+
double NormalizeVolume(string symbol, double volume) {
   double minVol = SymbolInfoDouble(symbol, SYMBOL_VOLUME_MIN);
   double maxVol = SymbolInfoDouble(symbol, SYMBOL_VOLUME_MAX);
   double stepVol = SymbolInfoDouble(symbol, SYMBOL_VOLUME_STEP);
   
   volume = MathMax(minVol, MathMin(maxVol, MathRound(volume / stepVol) * stepVol));
   return volume;
}

//+------------------------------------------------------------------+
//| 创建面板                                                          |
//+------------------------------------------------------------------+
void CreateDashboard() {
   int x = 20, y = 30;
   int width = 280, height = 160;
   
   // 背景
   ObjectCreate(0, "FollowPanel_BG", OBJ_RECTANGLE_LABEL, 0, 0, 0);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_XDISTANCE, x);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_YDISTANCE, y);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_XSIZE, width);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_YSIZE, height);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_BGCOLOR, PanelColor);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_BORDER_TYPE, BORDER_FLAT);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_CORNER, CORNER_LEFT_UPPER);
   ObjectSetInteger(0, "FollowPanel_BG", OBJPROP_BACK, true);
   
   // 标题
   ObjectCreate(0, "FollowPanel_Title", OBJ_LABEL, 0, 0, 0);
   ObjectSetInteger(0, "FollowPanel_Title", OBJPROP_XDISTANCE, x + 10);
   ObjectSetInteger(0, "FollowPanel_Title", OBJPROP_YDISTANCE, y + 10);
   ObjectSetInteger(0, "FollowPanel_Title", OBJPROP_COLOR, clrYellow);
   ObjectSetInteger(0, "FollowPanel_Title", OBJPROP_FONTSIZE, 10);
   ObjectSetString(0, "FollowPanel_Title", OBJPROP_FONT, "Arial Bold");
   ObjectSetString(0, "FollowPanel_Title", OBJPROP_TEXT, "📥 跟单EA [" + SignalID + "]");
   
   // 信息标签
   string labels[] = {"状态:", "跟单持仓:", "跟单挂单:", "总跟单数:", "倍数:", "最后更新:"};
   for(int i = 0; i < 6; i++) {
      ObjectCreate(0, "FollowPanel_Label" + IntegerToString(i), OBJ_LABEL, 0, 0, 0);
      ObjectSetInteger(0, "FollowPanel_Label" + IntegerToString(i), OBJPROP_XDISTANCE, x + 10);
      ObjectSetInteger(0, "FollowPanel_Label" + IntegerToString(i), OBJPROP_YDISTANCE, y + 35 + i * 20);
      ObjectSetInteger(0, "FollowPanel_Label" + IntegerToString(i), OBJPROP_COLOR, TextColor);
      ObjectSetInteger(0, "FollowPanel_Label" + IntegerToString(i), OBJPROP_FONTSIZE, 9);
      ObjectSetString(0, "FollowPanel_Label" + IntegerToString(i), OBJPROP_TEXT, labels[i]);
   }
   
   // 值标签
   for(int i = 0; i < 6; i++) {
      ObjectCreate(0, "FollowPanel_Value" + IntegerToString(i), OBJ_LABEL, 0, 0, 0);
      ObjectSetInteger(0, "FollowPanel_Value" + IntegerToString(i), OBJPROP_XDISTANCE, x + 120);
      ObjectSetInteger(0, "FollowPanel_Value" + IntegerToString(i), OBJPROP_YDISTANCE, y + 35 + i * 20);
      ObjectSetInteger(0, "FollowPanel_Value" + IntegerToString(i), OBJPROP_COLOR, clrLime);
      ObjectSetInteger(0, "FollowPanel_Value" + IntegerToString(i), OBJPROP_FONTSIZE, 9);
   }
}

//+------------------------------------------------------------------+
//| 更新面板                                                          |
//+------------------------------------------------------------------+
void UpdateDashboard() {
   // 状态
   string status = lastReceiveSuccess ? "✓ 正常" : "✗ " + lastError;
   color statusColor = lastReceiveSuccess ? clrLime : clrRed;
   ObjectSetString(0, "FollowPanel_Value0", OBJPROP_TEXT, status);
   ObjectSetInteger(0, "FollowPanel_Value0", OBJPROP_COLOR, statusColor);
   
   // 跟单持仓数量
   ObjectSetString(0, "FollowPanel_Value1", OBJPROP_TEXT, IntegerToString(ArraySize(followedPositions)));
   
   // 跟单挂单数量
   ObjectSetString(0, "FollowPanel_Value2", OBJPROP_TEXT, IntegerToString(ArraySize(followedOrders)));
   
   // 总跟单数
   ObjectSetString(0, "FollowPanel_Value3", OBJPROP_TEXT, IntegerToString(totalFollowed));
   
   // 手数倍数
   ObjectSetString(0, "FollowPanel_Value4", OBJPROP_TEXT, DoubleToString(VolumeMultiplier, 2) + "x");
   
   // 最后更新时间
   string timeStr = lastSuccessTime > 0 ? TimeToString(lastSuccessTime, TIME_MINUTES) : "未连接";
   ObjectSetString(0, "FollowPanel_Value5", OBJPROP_TEXT, timeStr);
   
   ChartRedraw();
}

//+------------------------------------------------------------------+
//| 删除面板                                                          |
//+------------------------------------------------------------------+
void DeleteDashboard() {
   ObjectDelete(0, "FollowPanel_BG");
   ObjectDelete(0, "FollowPanel_Title");
   for(int i = 0; i < 6; i++) {
      ObjectDelete(0, "FollowPanel_Label" + IntegerToString(i));
      ObjectDelete(0, "FollowPanel_Value" + IntegerToString(i));
   }
}

//+------------------------------------------------------------------+
//| Tick function                                                     |
//+------------------------------------------------------------------+
void OnTick() {
   // Tick事件处理
}
//+------------------------------------------------------------------+
