import React, { useState, useMemo } from 'react';
import { Shop, Platform } from '../types';
import { ChevronLeft, Crown, CreditCard, History, ArrowRight, Store, Calendar, Info, X, CheckCircle, Smartphone, MessageCircle, Wallet, Loader2 } from 'lucide-react';

interface SubscriptionManagementProps {
  shops: Shop[];
  onBack: () => void;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ shops, onBack }) => {
  // Mock State
  const [isTrial, setIsTrial] = useState(false); 
  const [balance, setBalance] = useState(0.00); // User Account Balance
  
  // Recharge Modal State
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState<number>(100);
  const [paymentMethod, setPaymentMethod] = useState<'alipay' | 'wechat' | 'union'>('alipay');
  const [isProcessing, setIsProcessing] = useState(false);

  const PRICE_PER_MONTH = 9.9;
  
  // Mock Current Date for calculation context
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // Billing Logic Helper
  const getShopFee = (bindTimeStr: string) => {
    const bindDate = new Date(bindTimeStr);
    const bindYear = bindDate.getFullYear();
    const bindMonth = bindDate.getMonth() + 1;
    const bindDay = bindDate.getDate();

    if (bindYear > currentYear || (bindYear === currentYear && bindMonth > currentMonth)) {
        return { amount: 0, type: '未开始' };
    }
    if (bindYear < currentYear || bindMonth < currentMonth) {
        return { amount: PRICE_PER_MONTH, type: '全月扣费' };
    }
    if (bindDay <= 15) {
        return { amount: PRICE_PER_MONTH, type: '全月扣费' };
    } else {
        return { amount: PRICE_PER_MONTH / 2, type: '半月扣费' };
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

  const handleRecharge = () => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
        setBalance(prev => prev + rechargeAmount);
        setIsProcessing(false);
        setShowRechargeModal(false);
        alert(`充值成功！\n金额: ¥${rechargeAmount}\n方式: ${
            paymentMethod === 'alipay' ? '支付宝' : 
            paymentMethod === 'wechat' ? '微信支付' : '银联支付'
        }`);
    }, 1500);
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

            <div className="flex justify-between items-end">
                <div>
                    <div className="flex items-end gap-1 mb-2">
                        <span className="text-3xl font-bold">¥{billingDetails.total}</span>
                        <span className="text-sm text-gray-400 mb-1">/ 本月应付</span>
                    </div>
                    <p className="text-xs text-gray-400">当前已授权 {shops.length} 个店铺</p>
                </div>
                <div className="text-right">
                     <p className="text-xs text-gray-400 mb-1">账户余额</p>
                     <p className="text-xl font-bold text-white">¥{balance.toFixed(2)}</p>
                </div>
            </div>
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
        <button 
            onClick={() => setShowRechargeModal(true)}
            className="bg-gray-900 text-white font-bold py-2.5 px-6 rounded-xl shadow-lg hover:bg-black transition-colors flex items-center gap-2 text-sm"
        >
            <Wallet size={16} /> 充值余额
        </button>
      </div>

      {/* RECHARGE MODAL */}
      {showRechargeModal && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setShowRechargeModal(false)}></div>
           
           <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl relative z-10 shadow-2xl animate-slide-up sm:animate-fade-in flex flex-col max-h-[90vh]">
               {/* Header */}
               <div className="flex justify-between items-center p-4 border-b border-gray-100">
                   <h3 className="font-bold text-gray-800 text-lg">充值中心</h3>
                   <button onClick={() => setShowRechargeModal(false)} className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
                       <X size={24} />
                   </button>
               </div>

               <div className="p-6 overflow-y-auto custom-scrollbar">
                   {/* Amount Selection */}
                   <p className="text-sm font-bold text-gray-700 mb-3">充值金额</p>
                   <div className="grid grid-cols-3 gap-3 mb-6">
                       {[50, 100, 200, 500, 1000].map(amt => (
                           <button
                                key={amt}
                                onClick={() => setRechargeAmount(amt)}
                                className={`py-3 rounded-xl border font-bold text-sm relative transition-all
                                    ${rechargeAmount === amt 
                                        ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-sm' 
                                        : 'border-gray-200 text-gray-600 hover:border-blue-300 hover:bg-gray-50'
                                    }
                                `}
                           >
                               ¥{amt}
                               {rechargeAmount === amt && (
                                   <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 text-blue-600 bg-white rounded-full">
                                       <CheckCircle size={16} fill="currentColor" className="text-white bg-blue-600 rounded-full" />
                                   </div>
                               )}
                           </button>
                       ))}
                       <button className="py-3 rounded-xl border border-gray-200 text-gray-400 text-xs hover:bg-gray-50">
                           自定义
                       </button>
                   </div>

                   {/* Payment Method */}
                   <p className="text-sm font-bold text-gray-700 mb-3">支付方式</p>
                   <div className="space-y-3">
                       {/* Alipay */}
                       <div 
                           onClick={() => setPaymentMethod('alipay')}
                           className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                               paymentMethod === 'alipay' ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 hover:bg-gray-50'
                           }`}
                       >
                           <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-[#1677FF] rounded-lg flex items-center justify-center text-white">
                                   <Smartphone size={24} />
                               </div>
                               <div>
                                   <p className="text-sm font-bold text-gray-800">支付宝</p>
                                   <p className="text-xs text-gray-500">数亿用户首选</p>
                               </div>
                           </div>
                           <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                               paymentMethod === 'alipay' ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                           }`}>
                               {paymentMethod === 'alipay' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                           </div>
                       </div>

                       {/* WeChat Pay */}
                       <div 
                           onClick={() => setPaymentMethod('wechat')}
                           className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                               paymentMethod === 'wechat' ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-gray-200 hover:bg-gray-50'
                           }`}
                       >
                           <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-[#07C160] rounded-lg flex items-center justify-center text-white">
                                   <MessageCircle size={24} />
                               </div>
                               <div>
                                   <p className="text-sm font-bold text-gray-800">微信支付</p>
                                   <p className="text-xs text-gray-500">亿万用户的选择</p>
                               </div>
                           </div>
                           <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                               paymentMethod === 'wechat' ? 'border-green-600 bg-green-600' : 'border-gray-300'
                           }`}>
                               {paymentMethod === 'wechat' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                           </div>
                       </div>

                       {/* UnionPay */}
                       <div 
                           onClick={() => setPaymentMethod('union')}
                           className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                               paymentMethod === 'union' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:bg-gray-50'
                           }`}
                       >
                           <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-gradient-to-r from-red-500 via-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white">
                                   <CreditCard size={24} />
                               </div>
                               <div>
                                   <p className="text-sm font-bold text-gray-800">银联支付</p>
                                   <p className="text-xs text-gray-500">云闪付/银行卡</p>
                               </div>
                           </div>
                           <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                               paymentMethod === 'union' ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'
                           }`}>
                               {paymentMethod === 'union' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                           </div>
                       </div>
                   </div>
               </div>

               {/* Footer Action */}
               <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl pb-safe">
                   <button 
                       onClick={handleRecharge}
                       disabled={isProcessing}
                       className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                   >
                       {isProcessing ? (
                           <>
                               <Loader2 size={20} className="animate-spin" /> 正在安全支付...
                           </>
                       ) : (
                           <>
                               立即支付 ¥{rechargeAmount}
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

export default SubscriptionManagement;