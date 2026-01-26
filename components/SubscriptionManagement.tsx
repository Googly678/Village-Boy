import React, { useState, useMemo } from 'react';
import { Shop, Platform } from '../types';
import { ChevronLeft, Crown, CreditCard, History, ArrowRight, Store, Calendar, Info } from 'lucide-react';

interface SubscriptionManagementProps {
  shops: Shop[];
  onBack: () => void;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ shops, onBack }) => {
  // Mock State
  const [isTrial, setIsTrial] = useState(false); // Assume trial ended for billing demo
  
  const PRICE_PER_MONTH = 9.9;
  
  // Mock Current Date for calculation context (Assuming it's current month billing)
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // Billing Logic Helper
  const getShopFee = (bindTimeStr: string) => {
    const bindDate = new Date(bindTimeStr);
    const bindYear = bindDate.getFullYear();
    const bindMonth = bindDate.getMonth() + 1;
    const bindDay = bindDate.getDate();

    // If bound in a future month (shouldn't happen in valid data, but for safety)
    if (bindYear > currentYear || (bindYear === currentYear && bindMonth > currentMonth)) {
        return { amount: 0, type: '未开始' };
    }

    // If bound in a previous month (or previous year), full price
    if (bindYear < currentYear || bindMonth < currentMonth) {
        return { amount: PRICE_PER_MONTH, type: '全月扣费' };
    }

    // If bound THIS month
    if (bindDay <= 15) {
        return { amount: PRICE_PER_MONTH, type: '全月扣费' }; // Before or on 15th
    } else {
        return { amount: PRICE_PER_MONTH / 2, type: '半月扣费' }; // After 15th
    }
  };

  // Calculate Total
  const billingDetails = useMemo(() => {
    let total = 0;
    const details = shops.map(shop => {
        const { amount, type } = getShopFee(shop.bindTime);
        total += amount;
        return { ...shop, fee: amount, feeType: type };
    });
    return { total: total.toFixed(2), details };
  }, [shops]);

  const getPlatformColor = (p: Platform) => {
    switch(p) {
        case Platform.TAOBAO: return 'bg-orange-500';
        case Platform.PINDUODUO: return 'bg-red-500';
        case Platform.JD: return 'bg-red-600';
        case Platform.DOUYIN: return 'bg-gray-900';
        default: return 'bg-blue-500';
    }
  };

  return (
    <div className="bg-gray-50 min-h-full pb-28 relative">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3 z-20">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">订阅管理</h2>
      </div>

      <div className="p-4 space-y-6 animate-fade-in">
        
        {/* Status Card */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 text-yellow-500">
            <Crown size={120} />
          </div>
          
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 text-yellow-400">
                  <Crown size={20} fill="currentColor" />
                  {isTrial ? '新用户试用中' : '尊贵订阅会员'}
                </h3>
                <p className="text-gray-400 text-xs mt-1">
                   计费周期: 每月1日 - 月底结算
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm text-white border border-white/20 text-xs font-bold px-3 py-1 rounded-full">
                  {currentYear}年{currentMonth}月账单
              </div>
            </div>

            <div className="flex items-end gap-1 mb-2">
              <span className="text-3xl font-bold">¥{billingDetails.total}</span>
              <span className="text-sm text-gray-400 mb-1">/ 本月应付</span>
            </div>
            <p className="text-xs text-gray-400">当前已授权 {shops.length} 个店铺</p>
          </div>
        </div>

        {/* Detailed Shop Billing List */}
        <div>
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm px-1">
                <Store size={18} className="text-blue-600" />
                店铺扣费明细
            </h3>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {billingDetails.details.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">暂无绑定店铺</div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {billingDetails.details.map((shop) => (
                            <div key={shop.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg ${getPlatformColor(shop.platform)} text-white flex items-center justify-center font-bold text-xs shrink-0`}>
                                        {shop.platform[0]}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-gray-800 text-sm">{shop.platform}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${shop.feeType === '全月扣费' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                                                {shop.feeType}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                                            <Calendar size={10} />
                                            <span>绑定于 {shop.bindTime}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-gray-900 block">-¥{shop.fee.toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
                {/* Billing Rules Footer inside card */}
                <div className="bg-gray-50 p-3 text-[10px] text-gray-500 flex gap-2 border-t border-gray-100">
                    <Info size={14} className="shrink-0 mt-0.5 text-blue-500" />
                    <div>
                        <p className="font-medium text-gray-700 mb-1">计费规则说明：</p>
                        <p>1. 收费日为每月1日，结算日为每月月底。</p>
                        <p>2. 月中前(含15日)绑定收取全月费用(¥9.9)。</p>
                        <p>3. 月中后(16日起)绑定收取半月费用(¥4.95)。</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Current Plan Summary (Simplified) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 text-sm">
            <CreditCard size={18} className="text-blue-600" />
            账单汇总
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">全月扣费店铺</span>
              <span className="font-medium text-gray-900">{billingDetails.details.filter(s => s.feeType === '全月扣费').length} 家</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">半月扣费店铺</span>
              <span className="font-medium text-gray-900">{billingDetails.details.filter(s => s.feeType === '半月扣费').length} 家</span>
            </div>
            <div className="border-t border-gray-100 my-2 pt-2 flex justify-between text-sm">
              <span className="font-bold text-gray-800">本期合计</span>
              <span className="font-bold text-blue-600">¥{billingDetails.total}</span>
            </div>
          </div>
        </div>

        {/* History Mock */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 opacity-75">
           <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                <History size={18} className="text-purple-600" />
                往期缴费记录
              </h3>
              <button className="text-xs text-gray-500 flex items-center">查看全部 <ArrowRight size={12} /></button>
           </div>
           <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                  <div>
                      <p className="text-sm font-medium text-gray-800">上月账单</p>
                      <p className="text-xs text-gray-400">2023-09-30 23:59:59</p>
                  </div>
                  <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">- ¥{((shops.length - 1) * 9.9).toFixed(2)}</p>
                      <p className="text-xs text-green-500">已自动扣款</p>
                  </div>
              </div>
           </div>
        </div>
      </div>

      {/* Fixed Action Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:pl-64 z-30 flex justify-between items-center">
        <div className="text-sm">
            <span className="text-gray-500">本月待结算:</span>
            <span className="text-xl font-bold text-blue-600 ml-1">¥{billingDetails.total}</span>
        </div>
        <button className="bg-gray-900 text-white font-bold py-2.5 px-6 rounded-xl shadow-lg hover:bg-black transition-colors flex items-center gap-2 text-sm">
            <CreditCard size={16} /> 充值余额
        </button>
      </div>
    </div>
  );
};

export default SubscriptionManagement;