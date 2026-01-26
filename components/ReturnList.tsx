import React, { useState } from 'react';
import { ReturnOrder, ReturnStatus, Platform, AnomalyType } from '../types';
import { Search, Bot, Link, AlertOctagon, ChevronRight, MapPin, Truck, Filter, ArrowUpDown } from 'lucide-react';
import { suggestMatching } from '../services/geminiService';

interface ReturnListProps {
  orders: ReturnOrder[];
  onOrderClick: (order: ReturnOrder) => void;
}

const ReturnList: React.FC<ReturnListProps> = ({ orders, onOrderClick }) => {
  const [filterStatus, setFilterStatus] = useState<string>('全部');
  const [sortOption, setSortOption] = useState<string>('date_desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [selectedTracking, setSelectedTracking] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Group intermediate anomaly statuses
  // Removed APPEAL_APPROVED from here so it shows as a final green state
  const ANOMALY_GROUP = [
    ReturnStatus.UNPROCESSED,
    ReturnStatus.APPEALING,
    ReturnStatus.APPEAL_RETURNED
  ];

  // Helper to determine display status
  const getDisplayStatus = (status: ReturnStatus) => {
    if (ANOMALY_GROUP.includes(status)) return '异常';
    return status;
  };

  // Filter Logic
  const filteredOrders = orders.filter(order => {
    // 1. Exclude Unknown Package (UNMATCHED) as requested - they don't show in Return Management
    if (order.anomalyType === AnomalyType.UNMATCHED) return false;

    // 2. Exclude Refunded orders (Hidden from Return Management view)
    if (order.status === ReturnStatus.REFUNDED) return false;

    let matchesStatus = true;
    if (filterStatus !== '全部') {
      if (filterStatus === '异常') {
        matchesStatus = ANOMALY_GROUP.includes(order.status);
      } else {
        matchesStatus = order.status === filterStatus;
      }
    }

    const matchesSearch = 
      order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Sort Logic
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    switch (sortOption) {
      case 'date_desc':
        return new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime();
      case 'date_asc':
        return new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime();
      case 'amount_desc':
        return (b.returnAmount || 0) - (a.returnAmount || 0);
      case 'amount_asc':
        return (a.returnAmount || 0) - (b.returnAmount || 0);
      default:
        return 0;
    }
  });

  const getStatusBadgeStyle = (status: ReturnStatus) => {
    // Check for intermediate anomaly statuses first
    if (ANOMALY_GROUP.includes(status)) return "bg-red-500 text-white";

    switch (status) {
      case ReturnStatus.REQUESTED: return "bg-gray-400 text-white";
      // case ReturnStatus.COLLECTED: return "bg-indigo-400 text-white"; // Removed
      case ReturnStatus.IN_TRANSIT: return "bg-blue-500 text-white";
      case ReturnStatus.WAITING_FOR_PICKUP: return "bg-orange-500 text-white";
      case ReturnStatus.RECEIVED: return "bg-green-600 text-white";
      case ReturnStatus.REFUNDED: return "bg-green-500 text-white";
      case ReturnStatus.APPEAL_APPROVED: return "bg-green-600 text-white"; // Treated as Success/Final
      // case ReturnStatus.REJECTED: return "bg-gray-700 text-white"; // Removed
      default: return "bg-gray-400 text-white";
    }
  };

  const getStatusTableBadge = (status: ReturnStatus) => {
     // Check for intermediate anomaly statuses first
    if (ANOMALY_GROUP.includes(status)) return "bg-red-50 text-red-700 border-red-100";

    switch (status) {
      case ReturnStatus.REQUESTED: return "bg-gray-50 text-gray-600 border-gray-100";
      // case ReturnStatus.COLLECTED: return "bg-indigo-50 text-indigo-700 border-indigo-100"; // Removed
      case ReturnStatus.IN_TRANSIT: return "bg-blue-50 text-blue-700 border-blue-100";
      case ReturnStatus.WAITING_FOR_PICKUP: return "bg-orange-50 text-orange-700 border-orange-100";
      case ReturnStatus.RECEIVED: return "bg-green-50 text-green-700 border-green-100";
      case ReturnStatus.REFUNDED: return "bg-green-50 text-green-700 border-green-100";
      case ReturnStatus.APPEAL_APPROVED: return "bg-green-50 text-green-700 border-green-100";
      // case ReturnStatus.REJECTED: return "bg-gray-100 text-gray-700 border-gray-200"; // Removed
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getPlatformStyle = (p: Platform) => {
      switch(p) {
          case Platform.TAOBAO: return { bg: 'bg-orange-500', text: '淘' };
          case Platform.PINDUODUO: return { bg: 'bg-red-500', text: '拼' };
          case Platform.JD: return { bg: 'bg-red-600', text: '京' };
          case Platform.DOUYIN: return { bg: 'bg-black', text: '抖' };
          default: return { bg: 'bg-blue-500', text: '店' };
      }
  };

  const handleSmartMatch = async (e: React.MouseEvent, tracking: string) => {
    e.stopPropagation(); // Prevent card click
    setSelectedTracking(tracking);
    setIsAnalyzing(true);
    setAiSuggestion(null);
    const suggestion = await suggestMatching(tracking);
    setAiSuggestion(suggestion);
    setIsAnalyzing(false);
  };

  // Define filter options for the dropdown
  const filterOptions = [
      { label: '全部状态', value: '全部' },
      { label: '申请退货', value: ReturnStatus.REQUESTED },
      // { label: '快递揽收', value: ReturnStatus.COLLECTED }, // Removed
      { label: '运输中', value: ReturnStatus.IN_TRANSIT },
      { label: '待取货', value: ReturnStatus.WAITING_FOR_PICKUP },
      { label: '已收货', value: ReturnStatus.RECEIVED },
      // { label: '已退款', value: ReturnStatus.REFUNDED }, // Removed
      { label: '申诉通过', value: ReturnStatus.APPEAL_APPROVED },
      // { label: '已拒退', value: ReturnStatus.REJECTED }, // Removed
      { label: '异常', value: '异常' },
  ];

  return (
    <div className="space-y-4 pb-20 md:pb-0">
      {/* Mobile-optimized Header */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-0 z-10">
        <div className="flex flex-col gap-3">
          {/* Search Bar */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索单号 / 订单号 / 商品" 
              className="pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            {/* Status Filter (Dropdown) */}
            <div className="relative flex-1">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {filterOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                    <ChevronRight size={16} className="rotate-90" />
                </div>
            </div>

            {/* Sort Filter (Dropdown) */}
            <div className="relative flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="date_desc">日期最新</option>
                    <option value="date_asc">日期最早</option>
                    <option value="amount_desc">金额最高</option>
                    <option value="amount_asc">金额最低</option>
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                    <ChevronRight size={16} className="rotate-90" />
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Suggestion Panel */}
      {selectedTracking && (
        <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 flex items-start gap-3 animate-fade-in mx-2">
          <Bot className="text-indigo-600 mt-1 flex-shrink-0" size={20} />
          <div className="flex-1">
            <h4 className="font-semibold text-indigo-900 text-sm">智能匹配助手</h4>
            <p className="text-xs text-indigo-800 mt-1 mb-2">
              分析单号: <span className="font-mono bg-indigo-100 px-1 rounded">{selectedTracking}</span>
            </p>
            {isAnalyzing ? (
              <div className="text-indigo-600 text-sm animate-pulse">正在思考分析中...</div>
            ) : (
              <p className="text-sm text-indigo-700 leading-relaxed whitespace-pre-line">
                {aiSuggestion}
              </p>
            )}
            <button 
              onClick={() => setSelectedTracking(null)}
              className="mt-3 py-1 px-3 bg-white border border-indigo-200 rounded text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* Mobile Card List View (New Design) */}
      <div className="md:hidden space-y-3">
        {sortedOrders.length > 0 ? sortedOrders.map((order) => (
          <div 
            key={order.id} 
            onClick={() => onOrderClick(order)}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative active:scale-[0.99] transition-transform"
          >
             {/* Top Section: Product + Status */}
             <div className="flex gap-3 mb-4 relative">
                <img src={order.productImage} alt={order.productName} className="w-16 h-16 rounded-lg object-cover bg-gray-100 shrink-0" />
                <div className="flex-1 min-w-0 pr-16">
                  <h4 className="text-base font-bold text-gray-900 truncate mb-1">{order.productName}</h4>
                  <p className="text-xs text-gray-500 mb-0.5">退货原因: {order.returnReason}</p>
                  <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-bold text-red-600">¥{(order.returnAmount || 0).toFixed(2)}</span>
                      <span className="text-xs text-gray-300">|</span>
                      <span className="text-xs text-gray-400">{order.requestDate}</span>
                  </div>
                </div>
                {/* Status Badge (Absolute Top Right) */}
                <div className={`absolute -top-1 -right-1 px-2 py-1 rounded-full text-[10px] font-bold ${getStatusBadgeStyle(order.status)}`}>
                  {getDisplayStatus(order.status)}
                </div>
             </div>
             
             {/* Info Block (Gray Background) */}
             <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-2.5">
                {/* Order ID Row */}
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white ${getPlatformStyle(order.platform).bg}`}>
                          {getPlatformStyle(order.platform).text}
                      </div>
                      <span className="text-gray-500">订单号:</span>
                   </div>
                   <span className="font-medium text-gray-800 font-mono">{order.orderId}</span>
                </div>
                
                {/* Tracking Row */}
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-800 flex items-center justify-center text-[10px] text-white">
                          <Truck size={10} />
                      </div>
                      <span className="text-gray-500">快递单号:</span>
                   </div>
                   <span className="font-medium text-gray-800 font-mono select-all">{order.trackingNumber}</span>
                </div>

                {/* Divider Line */}
                <div className="border-t border-gray-200 my-1"></div>

                {/* Location Status Row */}
                <div className="flex items-start gap-2 text-gray-500">
                  <MapPin size={14} className="mt-0.5 flex-shrink-0 text-gray-400" />
                  <span className="leading-tight">{order.lastLogisticsUpdate}</span>
                </div>
             </div>

             {/* Anomaly Badge */}
             {order.anomalyType !== '无' && (
               <div className="mt-3 flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-lg text-xs font-medium">
                 <AlertOctagon size={14} />
                 {order.anomalyType}
               </div>
             )}
          </div>
        )) : (
          <div className="text-center py-12 text-gray-400">
            <p>未找到匹配订单</p>
          </div>
        )}
      </div>

      {/* Desktop Table View (Hidden on Mobile) */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">商品信息</th>
              <th className="px-6 py-4">平台 & 订单号</th>
              <th className="px-6 py-4">退款金额</th>
              <th className="px-6 py-4">物流 & 状态</th>
              <th className="px-6 py-4">异常情况</th>
              <th className="px-6 py-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedOrders.length > 0 ? sortedOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => onOrderClick(order)}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={order.productImage} alt={order.productName} className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">{order.productName}</p>
                      <p className="text-xs text-gray-500">{order.returnReason}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-700">{order.platform}</span>
                    <span className="text-xs text-gray-500 font-mono">{order.orderId}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                     <span className="text-sm font-medium text-gray-700">¥{(order.returnAmount || 0).toFixed(2)}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-mono text-gray-600">{order.trackingNumber}</span>
                    <span className={`inline-flex w-fit px-2 py-1 text-xs rounded border ${getStatusTableBadge(order.status)}`}>
                      {getDisplayStatus(order.status)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   {order.anomalyType !== '无' ? (
                     <div className="flex items-center text-red-600 text-xs font-medium">
                       <AlertOctagon size={14} className="mr-1" />
                       {order.anomalyType}
                     </div>
                   ) : (
                     <span className="text-xs text-gray-400">-</span>
                   )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400 text-sm">
                  没有找到符合条件的订单
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReturnList;