import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ReturnList from './components/ReturnList';
import AnomalyAlerts from './components/AnomalyAlerts';
import AnomalyResolution from './components/AnomalyResolution';
import OrderDetail from './components/OrderDetail';
import Settings from './components/Settings';
import ShopManagement from './components/ShopManagement';
import SubscriptionManagement from './components/SubscriptionManagement';
import ScanQuery, { ScanResultItem } from './components/ScanQuery';
import Profile from './components/Profile';
import Login from './components/Login';
import { MOCK_ORDERS, MOCK_SHOPS } from './constants';
import { Bell, ArrowLeft, X, Mail, AlertTriangle, CheckCircle } from 'lucide-react';
import { ReturnOrder, Shop, ReturnStatus, AnomalyType, Platform } from './types';

// Helper to generate mock orders for a new shop to populate dashboard
const generateNewShopOrders = (platform: Platform, count: number): ReturnOrder[] => {
    // This is a simplified version of the generator in constants.ts
    return Array.from({ length: count }).map((_, i) => ({
        id: `NEW-${Date.now()}-${i}`,
        trackingNumber: `SF${Date.now()}${i}`,
        platform: platform,
        orderId: `${platform === Platform.TAOBAO ? 'TB' : 'ORD'}-${Date.now()}-${i}`,
        customerName: '模拟客户',
        productName: '新店铺示例商品',
        productImage: `https://picsum.photos/100/100?random=${i + 999}`,
        returnReason: '七天无理由',
        returnAmount: Math.floor(Math.random() * 200) + 20,
        requestDate: new Date().toISOString().split('T')[0],
        status: i % 5 === 0 ? ReturnStatus.UNPROCESSED : ReturnStatus.IN_TRANSIT,
        anomalyType: i % 5 === 0 ? AnomalyType.LOGISTICS_STALLED : AnomalyType.NONE,
        lastLogisticsUpdate: '等待揽收'
    }));
};

const App: React.FC = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Orders State (Lifted from constants to State)
  const [orders, setOrders] = useState<ReturnOrder[]>(MOCK_ORDERS);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedOrder, setSelectedOrder] = useState<ReturnOrder | null>(null);
  const [resolvingOrder, setResolvingOrder] = useState<ReturnOrder | null>(null);
  
  // Settings related state
  const [settingsView, setSettingsView] = useState<'main' | 'shop_management' | 'shop_management_add' | 'subscription' | 'profile'>('main');
  const [shops, setShops] = useState<Shop[]>(MOCK_SHOPS);
  
  // Notifications State
  const [showNotifications, setShowNotifications] = useState(false);
  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mock Notifications Data
  const notifications = [
    { id: 1, title: '退货预警', message: '订单 RET-002 物流异常滞留超过3天，请及时处理。', time: '10分钟前', type: 'alert' },
    { id: 2, title: '系统通知', message: '本月账单已生成，共计 29.70 元，请及时查看。', time: '1小时前', type: 'info' },
    { id: 3, title: '功能更新', message: '批量扫码核对功能现已支持连续扫码模式。', time: '昨天', type: 'success' },
    { id: 4, title: '退款成功', message: '订单 RET-006 已自动完成退款流程。', time: '2天前', type: 'success' },
  ];

  const handleLogin = () => {
    setIsAuthenticated(true);
    // Standard login keeps existing mock data
  };

  const handleRegister = (userData: any) => {
      // For a new registration, we clear all data
      setIsAuthenticated(true);
      setShops([]); // No shops bound
      setOrders([]); // No orders
      
      // Redirect to Add Shop
      setActiveTab('settings');
      setSettingsView('shop_management_add');
      showToast(`欢迎, ${userData.nickname}! 请先添加您的店铺。`);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('dashboard'); // Reset tab
    setSettingsView('main'); // Reset settings view
    // Optionally reset data back to defaults if you want "Demo Mode" on logout, 
    // but for now we keep state until refresh.
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSelectedOrder(null); // Reset detail view
    setResolvingOrder(null); // Reset resolution view
    setSettingsView('main'); // Reset settings view
  };

  const deleteShop = (id: string) => {
    setShops(prev => prev.filter(shop => shop.id !== id));
    // In a real app, this would also filter out orders from that shop
  };

  const addShop = (shop: Shop) => {
    setShops(prev => [...prev, shop]);
    // Generate some mock orders for this new shop so the dashboard isn't empty
    const newOrders = generateNewShopOrders(shop.platform, 15);
    setOrders(prev => [...prev, ...newOrders]);
    showToast('店铺添加成功，已同步历史订单');
  };

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle updates from ScanQuery
  const handleScanComplete = (results: ScanResultItem[]) => {
    let matchedCount = 0;
    let unmatchedCount = 0;
    let returnedCount = 0;

    const newOrders = [...orders];
    const newAnomalies: ReturnOrder[] = [];

    results.forEach(item => {
        const existingIndex = newOrders.findIndex(o => 
            o.trackingNumber === item.code || o.orderId === item.code
        );

        if (existingIndex !== -1) {
            // MATCHED in System
            const order = newOrders[existingIndex];
            
            // Check for Manual 'Abnormal' override
            if (item.manualStatus === 'abnormal') {
                 newOrders[existingIndex] = {
                    ...order,
                    status: ReturnStatus.UNPROCESSED, // Force Abnormal
                    anomalyType: AnomalyType.NONE, // Or generic anomaly
                    lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 仓库人工标记异常包裹`,
                    evidenceImage: item.image
                };
                // Don't count as matched success
            }
            // Check if existing status was already Abnormal (and no manual override to clear it)
            else if (order.status === ReturnStatus.UNPROCESSED || order.anomalyType !== AnomalyType.NONE) {
                newOrders[existingIndex] = {
                    ...order,
                    lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 仓库收到异常包裹，请复核`,
                    evidenceImage: item.image // attach photo
                };
            } 
            else {
                // Normal flow -> Received
                newOrders[existingIndex] = {
                    ...order,
                    status: ReturnStatus.RECEIVED,
                    anomalyType: AnomalyType.NONE,
                    lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 仓库扫码入库(已收货)`,
                    evidenceImage: item.image
                };
                matchedCount++;
            }
        } else {
            // UNMATCHED (Not in System)
            
            // Check if manually marked as "Returned to Courier"
            if (item.manualStatus === 'returned') {
                 returnedCount++;
                 const newOrder: ReturnOrder = {
                    id: `RET-UNK-${Date.now()}-${Math.floor(Math.random()*100)}`,
                    trackingNumber: item.code,
                    platform: Platform.TAOBAO, 
                    orderId: '未知订单',
                    customerName: '未知',
                    productName: '未知包裹 (已退回)',
                    productImage: item.image,
                    returnReason: '系统无记录，现场退还快递',
                    returnAmount: 0,
                    requestDate: new Date().toISOString().split('T')[0],
                    // Mark as Appeal Approved (Resolved)
                    status: ReturnStatus.APPEAL_APPROVED,
                    anomalyType: AnomalyType.UNMATCHED,
                    lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 扫码发现未匹配，已现场退还快递`,
                    evidenceImage: item.image
                };
                newAnomalies.push(newOrder);
            } else {
                // Standard Unmatched -> Anomaly
                unmatchedCount++;
                const newOrder: ReturnOrder = {
                    id: `UNM-${Date.now()}-${Math.floor(Math.random()*100)}`,
                    trackingNumber: item.code,
                    platform: Platform.TAOBAO, // Default or Unknown
                    orderId: '未知订单',
                    customerName: '未知客户',
                    productName: '未知包裹(未匹配系统订单)',
                    productImage: item.image, // Use evidence as product image for identification
                    returnReason: '系统无此单号记录',
                    returnAmount: 0,
                    requestDate: new Date().toISOString().split('T')[0],
                    status: ReturnStatus.UNPROCESSED,
                    anomalyType: AnomalyType.UNMATCHED,
                    lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 仓库扫码发现未匹配包裹`,
                    evidenceImage: item.image
                };
                newAnomalies.push(newOrder);
            }
        }
    });

    setOrders([...newOrders, ...newAnomalies]);
    
    let msg = `核对完成: 已收货 ${matchedCount} 单`;
    if (unmatchedCount > 0) msg += `，新增异常 ${unmatchedCount} 单`;
    if (returnedCount > 0) msg += `，现场退回 ${returnedCount} 单`;
    
    showToast(msg);
  };

  const handleResolutionComplete = (action: 'refund' | 'appeal' | 'return_courier', evidence?: any) => {
    if (!resolvingOrder) return;

    setOrders(prev => prev.map(o => {
      if (o.id === resolvingOrder.id) {
         if (action === 'refund') {
            return { 
                ...o, 
                status: ReturnStatus.REFUNDED,
                // Don't fully clear anomaly type so we can track history if needed, 
                // but usually refunded closes the anomaly loop.
                lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 商家已同意退款，异常结束`
            };
         } else if (action === 'return_courier') {
            return {
                ...o,
                // Treated as a form of successful 'Appeal' or resolution where we don't refund.
                // Since 'REJECTED' status is removed, we use 'APPEAL_APPROVED' to signify
                // the merchant's decision to reject/return was final/approved.
                status: ReturnStatus.APPEAL_APPROVED, 
                lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 商家已退还快递 (未知包裹处理完成)`
            };
         } else {
            // Appeal
            return {
                ...o,
                status: ReturnStatus.APPEALING, // New State
                lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} 商家已提交凭证申诉，等待平台介入`
            };
         }
      }
      return o;
    }));

    setResolvingOrder(null);
    let msg = '操作成功';
    if (action === 'refund') msg = '退款操作成功';
    if (action === 'appeal') msg = '申诉凭证已提交';
    if (action === 'return_courier') msg = '已标记为退还快递';
    showToast(msg);
  };

  const renderContent = () => {
    // 1. Resolution View (High priority)
    if (resolvingOrder) {
        return <AnomalyResolution order={resolvingOrder} onBack={() => setResolvingOrder(null)} onComplete={handleResolutionComplete} />;
    }

    // 2. Standard Detail View
    if (selectedOrder) {
      return <OrderDetail order={selectedOrder} onBack={() => setSelectedOrder(null)} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard orders={orders} shops={shops} />;
      case 'returns':
        return <ReturnList orders={orders} onOrderClick={setSelectedOrder} />;
      case 'scan_query':
        return (
          <ScanQuery 
            orders={orders} // Pass dynamic state
            onBack={() => setActiveTab('dashboard')} 
            onScanComplete={handleScanComplete}
          />
        );
      case 'anomalies':
        return <AnomalyAlerts orders={orders} onResolve={setResolvingOrder} />;
      case 'settings':
        if (settingsView.startsWith('shop_management')) {
          return <ShopManagement 
            shops={shops} 
            onDelete={deleteShop} 
            onAdd={addShop}
            onBack={() => setSettingsView('main')} 
            initialIsAdding={settingsView === 'shop_management_add'}
          />;
        }
        if (settingsView === 'subscription') {
          return <SubscriptionManagement 
            shops={shops}
            onBack={() => setSettingsView('main')} 
          />;
        }
        if (settingsView === 'profile') {
          return <Profile onBack={() => setSettingsView('main')} />;
        }
        return <Settings onNavigate={(view) => setSettingsView(view as any)} onLogout={handleLogout} />;
      default:
        return (
          <div className="flex items-center justify-center h-96 text-gray-400">
            <div className="text-center">
              <h3 className="text-lg font-medium">即将上线</h3>
              <p className="text-sm">该模块正在开发中 (二期规划)</p>
            </div>
          </div>
        );
    }
  };

  const getTitle = () => {
    if (resolvingOrder) return '异常处理';
    if (selectedOrder) return '订单详情';
    
    switch(activeTab) {
      case 'dashboard': return '经营概览';
      case 'returns': return '所有退货';
      case 'scan_query': return '批量核对';
      case 'anomalies': return '异常管理';
      case 'settings': return '系统设置';
      default: return '退货宝';
    }
  };

  const showMainHeader = !selectedOrder 
    && !resolvingOrder
    && !(activeTab === 'settings' && settingsView !== 'main')
    && activeTab !== 'scan_query';

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLogin} onRegisterSuccess={handleRegister} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans relative">
      <div className={`${(selectedOrder || resolvingOrder || (activeTab === 'settings' && settingsView !== 'main')) ? 'hidden md:flex' : 'flex'}`}>
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={handleTabChange} 
          isOpen={false}
        />
      </div>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {showMainHeader && (
          <header className="bg-white border-b border-gray-200 h-14 md:h-16 flex items-center justify-between px-4 md:px-6 z-20 shrink-0">
            <h2 className="text-lg md:text-xl font-bold text-gray-800">{getTitle()}</h2>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowNotifications(true)}
                className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Bell size={20} />
                <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              </button>
              <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                <span>环境: 生产版</span>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              </div>
            </div>
          </header>
        )}

        <main className={`flex-1 overflow-y-auto custom-scrollbar relative ${(selectedOrder || resolvingOrder || (activeTab === 'settings' && settingsView !== 'main') || activeTab === 'scan_query') ? 'p-0' : ''}`}>
          <div className={`${(selectedOrder || resolvingOrder || (activeTab === 'settings' && settingsView !== 'main') || activeTab === 'scan_query') ? 'h-full' : 'max-w-7xl mx-auto p-4 md:p-8'}`}>
            {renderContent()}
          </div>
        </main>
      </div>

      {showNotifications && (
        <div className="fixed inset-0 z-[100] flex justify-end items-start sm:p-4">
           <div 
             className="absolute inset-0 bg-black/20 backdrop-blur-[1px] transition-opacity" 
             onClick={() => setShowNotifications(false)}
           ></div>
           
           <div className="relative w-full sm:max-w-xs bg-white h-full sm:h-auto sm:max-h-[600px] sm:rounded-xl shadow-2xl flex flex-col animate-in slide-in-from-right sm:slide-in-from-top-10 duration-200 mt-0 sm:mt-12 mr-0 sm:mr-4 border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/80 backdrop-blur-sm">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                      <Bell size={16} className="text-blue-600" />
                      消息通知
                  </h3>
                  <button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-gray-200 rounded-full text-gray-500 transition-colors">
                      <X size={20} />
                  </button>
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {notifications.map((n) => (
                      <div key={n.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group">
                          <div className="flex justify-between items-start mb-1.5">
                              <div className="flex items-center gap-2">
                                  {n.type === 'alert' && <AlertTriangle size={14} className="text-red-500" />}
                                  {n.type === 'success' && <CheckCircle size={14} className="text-green-500" />}
                                  {n.type === 'info' && <Mail size={14} className="text-blue-500" />}
                                  <span className={`text-xs font-bold ${
                                      n.type === 'alert' ? 'text-red-700' : 
                                      n.type === 'success' ? 'text-green-700' : 'text-gray-800'
                                  }`}>{n.title}</span>
                              </div>
                              <span className="text-[10px] text-gray-400 group-hover:text-gray-500">{n.time}</span>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed pl-6">{n.message}</p>
                      </div>
                  ))}
                  <div className="p-8 text-center">
                       <p className="text-xs text-gray-400">没有更多消息了</p>
                  </div>
              </div>
              
              <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
                  <button className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors">
                      全部设为已读
                  </button>
              </div>
           </div>
        </div>
      )}

      {toastMessage && (
          <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-xl z-[110] animate-fade-in-up flex items-center gap-2">
              <CheckCircle size={18} className="text-green-400" />
              <span className="font-medium text-sm">{toastMessage}</span>
          </div>
      )}
    </div>
  );
};

export default App;