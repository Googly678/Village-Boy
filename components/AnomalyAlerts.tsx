import React, { useState } from 'react';
import { ReturnOrder, ReturnStatus, AnomalyType, Platform } from '../types';
import { AlertTriangle, Clock, Scale, MapPin, CheckCircle, ArrowRight, Search, Filter, ChevronRight, Truck, Image as ImageIcon, ArrowUpDown } from 'lucide-react';

interface AnomalyAlertsProps {
  orders: ReturnOrder[];
  onResolve: (order: ReturnOrder) => void;
}

const AnomalyAlerts: React.FC<AnomalyAlertsProps> = ({ orders, onResolve }) => {
  const [filterStatus, setFilterStatus] = useState<string>('全部');
  const [sortOption, setSortOption] = useState<string>('date_desc');
  const [searchTerm, setSearchTerm] = useState('');

  // Define the statuses relevant to this view for filtering
  const anomalyStatuses = [
      ReturnStatus.UNPROCESSED,
      ReturnStatus.APPEALING,
      ReturnStatus.APPEAL_RETURNED,
      ReturnStatus.APPEAL_APPROVED
  ];

  // 1. Filter out non-anomalies (Base set)
  // Include orders that are explicitly in an Anomaly Status OR have an AnomalyType
  const baseAnomalies = orders.filter(o => {
     // Explicit anomaly statuses
     const isAnomalyStatus = anomalyStatuses.includes(o.status);

     // Also show Unmatched orders that are not resolved (REFUNDED implies done and not an anomaly anymore typically)
     const isUnmatched = o.anomalyType === AnomalyType.UNMATCHED && 
                         o.status !== ReturnStatus.REFUNDED;

     return isAnomalyStatus || isUnmatched;
  });

  // 2. Apply Search and Status Filter
  const filteredOrders = baseAnomalies.filter(order => {
    let matchesStatus = true;
    
    if (filterStatus === '全部') {
        matchesStatus = true;
    } else {
        matchesStatus = order.status === filterStatus;
    }

    const matchesSearch = 
      order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // 3. Apply Sort Logic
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

  const getPlatformStyle = (p: Platform) => {
      switch(p) {
          case Platform.TAOBAO: return { bg: 'bg-orange-500', text: '淘' };
          case Platform.PINDUODUO: return { bg: 'bg-red-500', text: '拼' };
          case Platform.JD: return { bg: 'bg-red-600', text: '京' };
          case Platform.DOUYIN: return { bg: 'bg-black', text: '抖' };
          default: return { bg: 'bg-blue-500', text: '店' };
      }
  };

  const getAnomalyIcon = (type: AnomalyType) => {
    switch (type) {
      case AnomalyType.LOGISTICS_STALLED: return <Clock className="text-amber-500" size={14} />;
      case AnomalyType.WEIGHT_MISMATCH: return <Scale className="text-red-500" size={14} />;
      case AnomalyType.WRONG_ADDRESS: return <MapPin className="text-purple-500" size={14} />;
      case AnomalyType.UNMATCHED: return <AlertTriangle className="text-red-500" size={14} />;
      default: return <AlertTriangle className="text-gray-500" size={14} />;
    }
  };

  const getStatusBadge = (status: ReturnStatus) => {
    switch(status) {
        case ReturnStatus.UNPROCESSED: 
            return <span className="text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">未处理</span>;
        case ReturnStatus.APPEALING:
            return <span className="text-[10px] px-2 py-0.5 rounded bg-purple-100 text-purple-700 font-bold">申诉中</span>;
        case ReturnStatus.APPEAL_RETURNED:
            return <span className="text-[10px] px-2 py-0.5 rounded bg-orange-100 text-orange-700 font-bold">申诉退回</span>;
        case ReturnStatus.APPEAL_APPROVED:
            return <span className="text-[10px] px-2 py-0.5 rounded bg-green-100 text-green-700 font-bold">申诉通过</span>;
        case ReturnStatus.REFUNDED:
             return <span className="text-[10px] px-2 py-0.5 rounded bg-green-50 text-green-600 font-bold">已退款</span>;
        default:
            return null;
    }
  };

  return (
    <div className="space-y-4 pb-20 md:pb-0 animate-fade-in">
      {/* Mobile-optimized Header (Consistent with ReturnList) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-0 z-10">
        <div className="flex flex-col gap-3">
          {/* Search Bar */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索异常单号 / 订单号" 
              className="pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            {/* Status Filter (Replaces Anomaly Type Filter) */}
            <div className="relative flex-1">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                    <option value="全部">全部状态</option>
                    {/* Removed UNKNOWN_PACKAGE option */}
                    {anomalyStatuses.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                    <ChevronRight size={16} className="rotate-90" />
                </div>
            </div>

            {/* Sort Filter */}
            <div className="relative flex-1">
                <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
                <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-red-500"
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

      {/* Mobile Card List View */}
      <div className="md:hidden space-y-3">
        {sortedOrders.length > 0 ? sortedOrders.map((order) => (
          <div 
            key={order.id} 
            className="bg-white p-4 rounded-xl shadow-sm border border-red-100 relative active:scale-[0.99] transition-transform"
          >
             {/* Top Section: Product + Status Badge */}
             <div className="flex gap-3 mb-4 relative">
                <img src={order.productImage} alt={order.productName} className="w-16 h-16 rounded-lg object-cover bg-gray-100 shrink-0" />
                <div className="flex-1 min-w-0 pr-8">
                  <h4 className="text-base font-bold text-gray-900 truncate mb-1">{order.productName}</h4>
                  <div className="flex items-center gap-2 mt-1 mb-2">
                      <span className="text-sm font-bold text-red-600">¥{(order.returnAmount || 0).toFixed(2)}</span>
                      <span className="text-xs text-gray-400">{order.requestDate}</span>
                  </div>
                </div>
                {/* Status Badge (Absolute Top Right) */}
                <div className="absolute -top-1 -right-1">
                   {getStatusBadge(order.status)}
                </div>
             </div>
             
             {/* Info Block */}
             <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-2.5 mb-3">
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] text-white ${getPlatformStyle(order.platform).bg}`}>
                          {getPlatformStyle(order.platform).text}
                      </div>
                      <span className="text-gray-500">订单号:</span>
                   </div>
                   <span className="font-medium text-gray-800 font-mono">{order.orderId}</span>
                </div>
                
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <Truck size={12} className="text-gray-400" />
                      <span className="text-gray-500">快递单号:</span>
                   </div>
                   <span className="font-medium text-gray-800 font-mono">{order.trackingNumber}</span>
                </div>

                <div className="border-t border-gray-200 my-1"></div>

                {/* Specific Anomaly Detail */}
                <div className="flex items-start gap-2 text-red-600 bg-red-50 p-2 rounded">
                  <div className="mt-0.5 shrink-0">{getAnomalyIcon(order.anomalyType)}</div>
                  <div className="flex-1">
                      <span className="font-bold block mb-0.5">{order.anomalyType}</span>
                      <span className="text-gray-500 font-normal leading-tight block">{order.lastLogisticsUpdate}</span>
                      {order.anomalyType === AnomalyType.UNMATCHED && order.evidenceImage && (
                          <div className="mt-2 w-full h-24 bg-gray-200 rounded overflow-hidden relative group">
                              <img src={order.evidenceImage} className="w-full h-full object-cover" alt="留底" />
                              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-[10px] text-white text-center py-0.5">
                                  拍照留底
                              </div>
                          </div>
                      )}
                  </div>
                </div>
             </div>

             {/* Actions - Only if not final state */}
             {order.status !== ReturnStatus.REFUNDED && order.status !== ReturnStatus.APPEAL_APPROVED && (
                 <div className="flex gap-3">
                    <button className="flex-1 py-2.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50">
                        联系快递
                    </button>
                    <button 
                        onClick={() => onResolve(order)}
                        className="flex-1 py-2.5 bg-red-600 rounded-lg text-xs font-bold text-white shadow-lg shadow-red-100 hover:bg-red-700 flex items-center justify-center gap-1"
                    >
                        处理 <ArrowRight size={12} />
                    </button>
                 </div>
             )}
          </div>
        )) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle size={32} className="text-green-500" />
                </div>
                <p className="font-medium text-gray-600">没有找到匹配的异常订单</p>
                <p className="text-xs text-gray-400 mt-1">系统运行良好</p>
            </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">商品信息</th>
              <th className="px-6 py-4">平台 & 订单号</th>
              <th className="px-6 py-4">状态</th>
              <th className="px-6 py-4">异常详情</th>
              <th className="px-6 py-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedOrders.length > 0 ? sortedOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={order.productImage} alt={order.productName} className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">{order.productName}</p>
                      <div className="flex gap-2 mt-1">
                          <p className="text-xs text-gray-500">{order.returnReason}</p>
                          <span className="text-xs font-medium text-red-500">¥{(order.returnAmount || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-700">{order.platform}</span>
                    <span className="text-xs text-gray-500 font-mono">{order.orderId}</span>
                    <span className="text-xs text-gray-400 font-mono">{order.trackingNumber}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   {getStatusBadge(order.status)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-start gap-2 text-red-600 bg-red-50 p-2 rounded-lg max-w-[200px]">
                     <div className="mt-0.5 shrink-0">{getAnomalyIcon(order.anomalyType)}</div>
                     <div>
                        <p className="text-xs font-bold">{order.anomalyType}</p>
                        <p className="text-[10px] text-gray-500 line-clamp-2">{order.lastLogisticsUpdate}</p>
                        {order.anomalyType === AnomalyType.UNMATCHED && (
                            <div className="flex items-center gap-1 text-[10px] text-blue-500 mt-1">
                                <ImageIcon size={10} /> 包含拍照凭证
                            </div>
                        )}
                     </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  {order.status !== ReturnStatus.REFUNDED && order.status !== ReturnStatus.APPEAL_APPROVED && (
                      <button 
                        onClick={() => onResolve(order)}
                        className="inline-flex items-center gap-1 bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-700 shadow-sm transition-colors"
                      >
                        处理 <ArrowRight size={12} />
                      </button>
                  )}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                        <CheckCircle size={32} className="text-green-500 mb-2" />
                        <p className="text-sm">暂无待处理异常</p>
                    </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AnomalyAlerts;