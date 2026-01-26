import React, { useMemo, useState } from 'react';
import { ReturnOrder, ReturnStatus, AnomalyType, Platform, Shop } from '../types';
import { Package, Truck, AlertCircle, TrendingUp, Download, FileSpreadsheet, CalendarDays, X, Check, Filter, Coins, Store, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  orders: ReturnOrder[];
  shops?: Shop[]; // Added optional shops prop
}

const Dashboard: React.FC<DashboardProps> = ({ orders, shops = [] }) => {
  // Export State
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [exportConfig, setExportConfig] = useState({
    timeRange: 'this_month',
    platform: 'all',
    format: 'excel'
  });

  const stats = useMemo(() => {
    return {
      total: orders.length,
      // "Waiting" - Arrived at station, ready for pickup
      waiting: orders.filter(o => 
        o.status === ReturnStatus.WAITING_FOR_PICKUP
      ).length, 
      // In Transit + Requested
      transit: orders.filter(o => 
        o.status === ReturnStatus.IN_TRANSIT || 
        o.status === ReturnStatus.REQUESTED
      ).length,
      abnormal: orders.filter(o => o.status === ReturnStatus.UNPROCESSED).length,
      totalAmount: orders.reduce((sum, o) => sum + (o.returnAmount || 0), 0)
    };
  }, [orders]);

  const platformData = useMemo(() => {
    const data: Record<string, { 
        normal: number; 
        abnormal: number; 
        appealSuccess: number;
        amountNormal: number; 
        amountAbnormal: number; 
        amountAppealSuccess: number;
    }> = {};
    
    orders.forEach(o => {
      if (!data[o.platform]) {
        data[o.platform] = { normal: 0, abnormal: 0, appealSuccess: 0, amountNormal: 0, amountAbnormal: 0, amountAppealSuccess: 0 };
      }
      
      const amount = o.returnAmount || 0;

      if (o.status === ReturnStatus.APPEAL_APPROVED) {
         data[o.platform].appealSuccess += 1;
         data[o.platform].amountAppealSuccess += amount;
      } else if (o.status === ReturnStatus.UNPROCESSED || o.anomalyType !== AnomalyType.NONE) {
         data[o.platform].abnormal += 1;
         data[o.platform].amountAbnormal += amount;
      } else {
         data[o.platform].normal += 1;
         data[o.platform].amountNormal += amount;
      }
    });

    const totalOrders = orders.length;

    return Object.keys(data).map(key => {
      const item = data[key];
      const subTotal = item.normal + item.abnormal + item.appealSuccess;
      const percentage = totalOrders > 0 ? Math.round((subTotal / totalOrders) * 100) : 0;
      return { 
        name: key, 
        displayName: `${key} ${percentage}%`, // For Volume chart axis
        nameRaw: key, // For Amount chart axis
        normal: item.normal, 
        abnormal: item.abnormal,
        appealSuccess: item.appealSuccess,
        total: subTotal,
        amountNormal: item.amountNormal,
        amountAbnormal: item.amountAbnormal,
        amountAppealSuccess: item.amountAppealSuccess,
        totalAmount: item.amountNormal + item.amountAbnormal + item.amountAppealSuccess
      };
    }).sort((a, b) => b.total - a.total);
  }, [orders]);

  const handleDownload = () => {
    setIsDownloading(true);
    // Simulate API delay
    setTimeout(() => {
      setIsDownloading(false);
      setShowDownloadModal(false);
      // In a real app, this would trigger a file download
      alert(`报表下载成功！\n格式: ${exportConfig.format.toUpperCase()}\n范围: ${exportConfig.timeRange}`);
    }, 1500);
  };

  const StatCard = ({ title, value, icon, color, subtext }: { title: string, value: string | number, icon: any, color: string, subtext: string }) => (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold mt-1 text-gray-800">{value}</h3>
        </div>
        <div className={`p-2 rounded-lg ${color} text-white`}>
          {icon}
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-3 flex items-center">
        <TrendingUp size={14} className="mr-1" /> {subtext}
      </p>
    </div>
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg text-xs z-50">
          <p className="font-bold text-gray-800 mb-1">{data.name}</p>
          {data.total !== undefined && (
             <>
                <p className="text-gray-500">总量: {data.total}</p>
                <div className="my-1 border-t border-gray-100"></div>
                <p className="text-blue-600">正常: {data.normal}</p>
                <p className="text-red-500">异常: {data.abnormal}</p>
                <p className="text-emerald-600">申诉成功: {data.appealSuccess}</p>
             </>
          )}
        </div>
      );
    }
    return null;
  };

  const AmountTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg text-xs z-50 min-w-[120px]">
          <p className="font-bold text-gray-800 mb-1">{data.nameRaw}</p>
          <p className="text-gray-500 mb-1">总计: ¥{data.totalAmount.toLocaleString()}</p>
          <div className="my-1 border-t border-gray-100"></div>
          <p className="text-amber-600 flex justify-between">
            <span>正常:</span> 
            <span className="font-medium">¥{data.amountNormal.toLocaleString()}</span>
          </p>
          <p className="text-red-500 flex justify-between">
            <span>异常:</span>
            <span className="font-medium">¥{data.amountAbnormal.toLocaleString()}</span>
          </p>
          <p className="text-emerald-600 flex justify-between">
            <span>申诉成功:</span>
            <span className="font-medium">¥{data.amountAppealSuccess.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // --- Empty State for No Shops ---
  if (shops.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center h-[80vh] animate-fade-in px-4 text-center">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                  <Store size={48} className="text-blue-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">欢迎使用退货宝</h2>
              <p className="text-gray-500 text-sm max-w-xs mb-8">
                  您尚未绑定任何电商店铺。请先前往设置页面授权绑定店铺，系统将自动同步退货订单数据。
              </p>
              
              {/* Note: Actual navigation is handled by parent, but visually this prompts the user */}
              <div className="flex items-center gap-2 text-blue-600 text-sm font-medium bg-blue-50 px-4 py-2 rounded-lg animate-pulse">
                  请点击左侧/底部菜单的 <span className="font-bold">“设置”</span> 按钮添加店铺
              </div>
          </div>
      );
  }

  return (
    <div className="space-y-4 md:space-y-6 pb-20 md:pb-0 animate-fade-in relative">
      
      {/* Top Action Bar */}
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400">数据更新于: {new Date().toLocaleTimeString()}</p>
        <button 
          onClick={() => setShowDownloadModal(true)}
          className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-blue-600 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Download size={14} />
          数据导出
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard 
          title="进行中" 
          value={stats.transit} 
          icon={<Truck size={20} />} 
          color="bg-blue-500" 
          subtext="申请/运输"
        />
        <StatCard 
          title="待取货/验收" 
          value={stats.waiting} 
          icon={<Package size={20} />} 
          color="bg-orange-500" 
          subtext="已到达网点"
        />
        <StatCard 
          title="异常订单" 
          value={stats.abnormal} 
          icon={<AlertCircle size={20} />} 
          color="bg-red-500" 
          subtext="需立即处理"
        />
        <StatCard 
          title="本月退货金额" 
          value={`¥${(stats.totalAmount / 10000).toFixed(2)}w`} 
          icon={<Coins size={20} />} 
          color="bg-amber-500" 
          subtext="涉及资金规模"
        />
      </div>

      {/* Charts Grid - Swapped Order */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
         {/* Chart 1: Order Amount (Moved to first) */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-gray-800">各平台退货金额 (元)</h3>
            <div className="flex gap-2 text-[10px] md:text-xs">
               <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-amber-400 rounded-sm"></div>
                <span className="text-gray-500">正常</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-sm"></div>
                <span className="text-gray-500">异常</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div>
                <span className="text-gray-500">申诉成功</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <YAxis dataKey="nameRaw" type="category" width={50} tick={{fontSize: 11, fill: '#4b5563'}} tickLine={false} axisLine={false} />
                <Tooltip content={<AmountTooltip />} cursor={{fill: '#f9fafb'}} />
                {/* StackId 'b' groups these three bars together on the same line */}
                <Bar dataKey="amountNormal" stackId="b" fill="#FBBF24" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="amountAbnormal" stackId="b" fill="#EF4444" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="amountAppealSuccess" stackId="b" fill="#10B981" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Order Volume (Moved to second) */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-gray-800">各平台退货量分布</h3>
            <div className="flex gap-2 text-[10px] md:text-xs">
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-sm"></div>
                <span className="text-gray-500">正常</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-sm"></div>
                <span className="text-gray-500">异常</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></div>
                <span className="text-gray-500">申诉成功</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <YAxis dataKey="displayName" type="category" width={80} tick={{fontSize: 11, fill: '#4b5563'}} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: '#f9fafb'}} />
                <Bar dataKey="normal" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="abnormal" stackId="a" fill="#EF4444" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="appealSuccess" stackId="a" fill="#10B981" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Download Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setShowDownloadModal(false)}></div>
          <div className="bg-white rounded-2xl w-full max-w-sm relative z-10 shadow-2xl animate-fade-in overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <FileSpreadsheet size={20} className="text-green-600" />
                数据报表导出
              </h3>
              <button onClick={() => setShowDownloadModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Time Range Filter */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <CalendarDays size={16} /> 时间范围
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'week', label: '近7天' },
                    { id: 'this_month', label: '本月' },
                    { id: 'last_month', label: '上月' }
                  ].map((range) => (
                    <button
                      key={range.id}
                      onClick={() => setExportConfig(prev => ({ ...prev, timeRange: range.id }))}
                      className={`py-2 text-xs rounded-lg border transition-all ${
                        exportConfig.timeRange === range.id 
                        ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold' 
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platform Filter */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Filter size={16} /> 平台筛选
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                     onClick={() => setExportConfig(prev => ({ ...prev, platform: 'all' }))}
                     className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                        exportConfig.platform === 'all'
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                     }`}
                  >
                    全部平台
                  </button>
                  {Object.values(Platform).map(p => (
                    <button
                      key={p}
                      onClick={() => setExportConfig(prev => ({ ...prev, platform: p }))}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                        exportConfig.platform === p
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                     }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Format Filter */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                   <Download size={16} /> 文件格式
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input 
                      type="radio" 
                      name="format" 
                      checked={exportConfig.format === 'excel'}
                      onChange={() => setExportConfig(prev => ({ ...prev, format: 'excel' }))}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>Excel (.xlsx)</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input 
                      type="radio" 
                      name="format" 
                      checked={exportConfig.format === 'csv'}
                      onChange={() => setExportConfig(prev => ({ ...prev, format: 'csv' }))}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span>CSV (.csv)</span>
                  </label>
                </div>
              </div>

            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowDownloadModal(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium text-sm hover:bg-gray-100 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex-1 py-2.5 bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-200 hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                {isDownloading ? (
                  <>正在导出...</>
                ) : (
                  <>
                    <Check size={16} /> 确认导出
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;