//+------------------------------------------------------------------+
//|                                                    SignalEA.mq5 |
//|                                          喊单EA - 发送交易信号    |
//|                                   适配MT5跟单中转系统 v2.0       |
//+------------------------------------------------------------------+
#property copyright "Copyright 2025"
#property version   "2.10"
#property strict

input string ServerURL = "http://47.104.142.214:3000/api/mt5"; // 新的API地址
input string EncryptKey = "YourSecretKey123"; // 加密密钥（必须与跟单EA一致）
input string SignalID = "SIGNAL001"; // 信号源ID（唯一标识）
input int SendInterval = 1000; // 发送间隔（毫秒）
input color PanelColor = clrDarkBlue; // 面板颜色
input color TextColor = clrWhite; // 文字颜色

datetime lastSendTime = 0;
int totalSent = 0;
bool lastSendSuccess = false;
datetime lastSuccessTime = 0;

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit() {
   Print("喊单EA启动 - Signal ID: ", SignalID);
   Print("服务器地址: ", ServerURL);
   Print("请确保在 工具->选项->专家顾问 中添加URL到允许列表");
   
   CreateDashboard();
   EventSetTimer(1);
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason) {
   EventKillTimer();
   DeleteDashboard();
   Print("喊单EA停止");
}

//+------------------------------------------------------------------+
//| Timer function                                                    |
//+------------------------------------------------------------------+
void OnTimer() {
   if(TimeCurrent() - lastSendTime < SendInterval / 1000)
      return;
   
   SendAllData();
   UpdateDashboard();
   lastSendTime = TimeCurrent();
}

//+------------------------------------------------------------------+
//| 发送所有数据                                                      |
//+------------------------------------------------------------------+
void SendAllData() {
   string data = "";
   
   // 1. 持仓数据
   string positions = GetPositionsData();
   
   // 2. 挂单数据
   string orders = GetPendingOrdersData();
   
   // 组合数据: POSITIONS#持仓数据##ORDERS#挂单数据
   data = "POSITIONS#" + positions + "##ORDERS#" + orders;
   
   // 加密
   string encrypted = EncryptData(data);
   
   // 发送
   lastSendSuccess = SendToServer(encrypted);
   if(lastSendSuccess) {
      totalSent++;
      lastSuccessTime = TimeCurrent();
   }
}

//+------------------------------------------------------------------+
//| 获取持仓数据                                                      |
//+------------------------------------------------------------------+
string GetPositionsData() {
   string positions = "";
   int total = PositionsTotal();
   
   for(int i = 0; i < total; i++) {
      ulong ticket = PositionGetTicket(i);
      if(ticket > 0) {
         if(positions != "") positions += "~";
         
         positions += "P:" + // P表示Position
                     IntegerToString(ticket) + "," +
                     PositionGetString(POSITION_SYMBOL) + "," +
                     IntegerToString(PositionGetInteger(POSITION_TYPE)) + "," +
                     DoubleToString(PositionGetDouble(POSITION_VOLUME), 2) + "," +
                     DoubleToString(PositionGetDouble(POSITION_PRICE_OPEN), 5) + "," +
                     DoubleToString(PositionGetDouble(POSITION_SL), 5) + "," +
                     DoubleToString(PositionGetDouble(POSITION_TP), 5) + "," +
                     IntegerToString(PositionGetInteger(POSITION_MAGIC)) + "," +
                     PositionGetString(POSITION_COMMENT);
      }
   }
   
   return positions;
}

//+------------------------------------------------------------------+
//| 获取挂单数据                                                      |
//+------------------------------------------------------------------+
string GetPendingOrdersData() {
   string orders = "";
   int total = OrdersTotal();
   
   for(int i = 0; i < total; i++) {
      ulong ticket = OrderGetTicket(i);
      if(ticket > 0) {
         if(orders != "") orders += "~";
         
         orders += "O:" + // O表示Order
                  IntegerToString(ticket) + "," +
                  OrderGetString(ORDER_SYMBOL) + "," +
                  IntegerToString(OrderGetInteger(ORDER_TYPE)) + "," +
                  DoubleToString(OrderGetDouble(ORDER_VOLUME_CURRENT), 2) + "," +
                  DoubleToString(OrderGetDouble(ORDER_PRICE_OPEN), 5) + "," +
                  DoubleToString(OrderGetDouble(ORDER_SL), 5) + "," +
                  DoubleToString(OrderGetDouble(ORDER_TP), 5) + "," +
                  IntegerToString(OrderGetInteger(ORDER_MAGIC)) + "," +
                  OrderGetString(ORDER_COMMENT);
      }
   }
   
   return orders;
}

//+------------------------------------------------------------------+
//| 简单加密函数（XOR加密）                                           |
//+------------------------------------------------------------------+
string EncryptData(string data) {
   string result = "";
   int keyLen = StringLen(EncryptKey);
   
   for(int i = 0; i < StringLen(data); i++) {
      ushort charCode = StringGetCharacter(data, i);
      ushort keyCode = StringGetCharacter(EncryptKey, i % keyLen);
      ushort encrypted = charCode ^ keyCode;
      result += IntegerToString(encrypted) + ";";
   }
   
   return result;
}

//+------------------------------------------------------------------+
//| 发送数据到服务器                                                  |
//+------------------------------------------------------------------+
bool SendToServer(string encryptedData) {
   char post[], result[];
   string headers;
   
   // 构建JSON格式的请求数据
   string jsonData = "{";
   jsonData += "\"signal_id\":\"" + SignalID + "\",";
   jsonData += "\"data\":\"" + encryptedData + "\",";
   jsonData += "\"timestamp\":" + IntegerToString(TimeCurrent()) + ",";
   jsonData += "\"account_info\":{";
   jsonData += "\"account\":" + IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)) + ",";
   jsonData += "\"server\":\"" + AccountInfoString(ACCOUNT_SERVER) + "\",";
   jsonData += "\"company\":\"" + AccountInfoString(ACCOUNT_COMPANY) + "\"";
   jsonData += "}";
   jsonData += "}";
   
   StringToCharArray(jsonData, post, 0, StringLen(jsonData));
   
   // 设置正确的Content-Type
   string contentType = "Content-Type: application/json\r\n";
   contentType += "Accept: application/json\r\n";
   
   int res = WebRequest(
      "POST",
      ServerURL,
      contentType,
      5000,
      post,
      result,
      headers
   );
   
   if(res == 200) {
      // 解析响应
      string response = CharArrayToString(result);
      Print("服务器响应: ", response);
      return true;
   } else if(res == -1) {
      static bool errorShown = false;
      if(!errorShown) {
         Print("========================================");
         Print("错误: URL未被允许!");
         Print("解决方法:");
         Print("1. 工具 -> 选项 -> 专家顾问");
         Print("2. 勾选 '允许WebRequest访问下列网址'");
         Print("3. 添加: ", ServerURL);
         Print("========================================");
         errorShown = true;
      }
      return false;
   } else {
      Print("HTTP错误: ", res);
      return false;
   }
   
   return false;
}

//+------------------------------------------------------------------+
//| 创建面板                                                          |
//+------------------------------------------------------------------+
void CreateDashboard() {
   int x = 20, y = 30;
   int width = 280, height = 160;
   
   // 背景
   ObjectCreate(0, "SignalPanel_BG", OBJ_RECTANGLE_LABEL, 0, 0, 0);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_XDISTANCE, x);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_YDISTANCE, y);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_XSIZE, width);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_YSIZE, height);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_BGCOLOR, PanelColor);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_BORDER_TYPE, BORDER_FLAT);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_CORNER, CORNER_LEFT_UPPER);
   ObjectSetInteger(0, "SignalPanel_BG", OBJPROP_BACK, true);
   
   // 标题
   ObjectCreate(0, "SignalPanel_Title", OBJ_LABEL, 0, 0, 0);
   ObjectSetInteger(0, "SignalPanel_Title", OBJPROP_XDISTANCE, x + 10);
   ObjectSetInteger(0, "SignalPanel_Title", OBJPROP_YDISTANCE, y + 10);
   ObjectSetInteger(0, "SignalPanel_Title", OBJPROP_COLOR, clrYellow);
   ObjectSetInteger(0, "SignalPanel_Title", OBJPROP_FONTSIZE, 10);
   ObjectSetString(0, "SignalPanel_Title", OBJPROP_FONT, "Arial Bold");
   ObjectSetString(0, "SignalPanel_Title", OBJPROP_TEXT, "📡 喊单EA v2.1 [" + SignalID + "]");
   
   // 信息标签
   string labels[] = {"状态:", "持仓:", "挂单:", "发送次数:", "最后成功:", "服务器:"};
   for(int i = 0; i < 6; i++) {
      ObjectCreate(0, "SignalPanel_Label" + IntegerToString(i), OBJ_LABEL, 0, 0, 0);
      ObjectSetInteger(0, "SignalPanel_Label" + IntegerToString(i), OBJPROP_XDISTANCE, x + 10);
      ObjectSetInteger(0, "SignalPanel_Label" + IntegerToString(i), OBJPROP_YDISTANCE, y + 35 + i * 20);
      ObjectSetInteger(0, "SignalPanel_Label" + IntegerToString(i), OBJPROP_COLOR, TextColor);
      ObjectSetInteger(0, "SignalPanel_Label" + IntegerToString(i), OBJPROP_FONTSIZE, 9);
      ObjectSetString(0, "SignalPanel_Label" + IntegerToString(i), OBJPROP_TEXT, labels[i]);
   }
   
   // 值标签
   for(int i = 0; i < 6; i++) {
      ObjectCreate(0, "SignalPanel_Value" + IntegerToString(i), OBJ_LABEL, 0, 0, 0);
      ObjectSetInteger(0, "SignalPanel_Value" + IntegerToString(i), OBJPROP_XDISTANCE, x + 100);
      ObjectSetInteger(0, "SignalPanel_Value" + IntegerToString(i), OBJPROP_YDISTANCE, y + 35 + i * 20);
      ObjectSetInteger(0, "SignalPanel_Value" + IntegerToString(i), OBJPROP_COLOR, clrLime);
      ObjectSetInteger(0, "SignalPanel_Value" + IntegerToString(i), OBJPROP_FONTSIZE, 9);
   }
}

//+------------------------------------------------------------------+
//| 更新面板                                                          |
//+------------------------------------------------------------------+
void UpdateDashboard() {
   // 状态
   string status = lastSendSuccess ? "✓ 正常" : "✗ 失败";
   color statusColor = lastSendSuccess ? clrLime : clrRed;
   ObjectSetString(0, "SignalPanel_Value0", OBJPROP_TEXT, status);
   ObjectSetInteger(0, "SignalPanel_Value0", OBJPROP_COLOR, statusColor);
   
   // 持仓数量
   ObjectSetString(0, "SignalPanel_Value1", OBJPROP_TEXT, IntegerToString(PositionsTotal()));
   
   // 挂单数量
   ObjectSetString(0, "SignalPanel_Value2", OBJPROP_TEXT, IntegerToString(OrdersTotal()));
   
   // 发送次数
   ObjectSetString(0, "SignalPanel_Value3", OBJPROP_TEXT, IntegerToString(totalSent));
   
   // 最后成功时间
   string timeStr = lastSuccessTime > 0 ? TimeToString(lastSuccessTime, TIME_MINUTES) : "未发送";
   ObjectSetString(0, "SignalPanel_Value4", OBJPROP_TEXT, timeStr);
   
   // 服务器状态
   string serverStatus = "MT5中转系统";
   ObjectSetString(0, "SignalPanel_Value5", OBJPROP_TEXT, serverStatus);
   
   ChartRedraw();
}

//+------------------------------------------------------------------+
//| 删除面板                                                          |
//+------------------------------------------------------------------+
void DeleteDashboard() {
   ObjectDelete(0, "SignalPanel_BG");
   ObjectDelete(0, "SignalPanel_Title");
   for(int i = 0; i < 6; i++) {
      ObjectDelete(0, "SignalPanel_Label" + IntegerToString(i));
      ObjectDelete(0, "SignalPanel_Value" + IntegerToString(i));
   }
}

//+------------------------------------------------------------------+
//| Tick function                                                     |
//+------------------------------------------------------------------+
void OnTick() {
   // Tick事件处理
}
//+------------------------------------------------------------------+
