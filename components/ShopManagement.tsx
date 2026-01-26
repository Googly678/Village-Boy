import React, { useState } from 'react';
import { Shop, Platform } from '../types';
import { ChevronLeft, Trash2, Store, AlertCircle, Plus, ShoppingBag, ArrowRight, CreditCard } from 'lucide-react';

interface ShopManagementProps {
  shops: Shop[];
  onDelete: (id: string) => void;
  onAdd: (shop: Shop) => void;
  onBack: () => void;
  initialIsAdding?: boolean;
}

const ShopManagement: React.FC<ShopManagementProps> = ({ shops, onDelete, onAdd, onBack, initialIsAdding = false }) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Add Shop State
  const [isAdding, setIsAdding] = useState(initialIsAdding);
  const [addStep, setAddStep] = useState(1); // 1: Select Platform, 2: Bind Info
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [newShopName, setNewShopName] = useState('');
  const [newShopPhone, setNewShopPhone] = useState('');

  // Payment Confirmation State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingShop, setPendingShop] = useState<Shop | null>(null);

  const handleDeleteConfirm = () => {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  };

  const startAddShop = () => {
    setIsAdding(true);
    setAddStep(1);
    setSelectedPlatform(null);
    setNewShopName('');
    setNewShopPhone('');
  };

  const handlePlatformSelect = (platform: Platform) => {
    setSelectedPlatform(platform);
    setAddStep(2);
  };

  // Step 1: Prepare data and show payment modal
  const handleAddSubmit = () => {
    if (selectedPlatform && newShopPhone) {
      const newShop: Shop = {
        id: `SHOP-${Date.now()}`,
        platform: selectedPlatform,
        name: newShopName || `${selectedPlatform}店铺`,
        phone: newShopPhone,
        bindTime: new Date().toISOString().split('T')[0]
      };
      setPendingShop(newShop);
      setShowPaymentModal(true);
    }
  };

  // Step 2: Confirm payment and actually add the shop
  const handlePaymentConfirm = () => {
    if (pendingShop) {
      onAdd(pendingShop);
      // Reset all states
      setShowPaymentModal(false);
      setPendingShop(null);
      setIsAdding(false); // Close add modal
      setAddStep(1);
    }
  };

  const getPlatformColor = (p: Platform) => {
      switch(p) {
          case Platform.TAOBAO: return 'bg-orange-500';
          case Platform.PINDUODUO: return 'bg-red-500';
          case Platform.JD: return 'bg-red-600';
          case Platform.DOUYIN: return 'bg-gray-900';
          default: return 'bg-blue-500';
      }
  };

  // Price Calculation for Display
  const currentPrice = new Date().getDate() <= 15 ? 9.90 : 4.95;

  return (
    <div className="bg-gray-50 min-h-full pb-20 relative">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3 z-20">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">授权店铺管理</h2>
      </div>

      <div className="p-4 space-y-4">
        {shops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
             <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                <Store size={32} />
             </div>
             <p className="text-gray-500 text-sm">暂无授权店铺，请点击下方按钮进行添加。</p>
          </div>
        ) : (
          shops.map(shop => (
            <div key={shop.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 animate-fade-in">
               <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-50">
                  <div className="flex items-center gap-2">
                     <div className={`w-8 h-8 rounded-lg ${getPlatformColor(shop.platform)} text-white flex items-center justify-center font-bold text-xs`}>
                        {shop.platform[0]}
                     </div>
                     <div>
                        <h3 className="font-bold text-gray-800 text-sm">{shop.platform}</h3>
                        {shop.name && <p className="text-xs text-gray-500">{shop.name}</p>}
                     </div>
                  </div>
               </div>
               <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                     <span>绑定手机号</span>
                     <span className="font-medium text-gray-800">{shop.phone}</span>
                  </div>
                  <div className="flex justify-between">
                     <span>绑定时间</span>
                     <span className="font-medium text-gray-800">{shop.bindTime}</span>
                  </div>
               </div>
               <div className="mt-4 pt-3 border-t border-gray-50 flex justify-end">
                  <button 
                    onClick={() => setDeleteId(shop.id)}
                    className="flex items-center gap-1 px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50"
                  >
                    <Trash2 size={14} /> 删除店铺
                  </button>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Add Button / Fixed Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:pl-64 z-30">
        <button 
            onClick={startAddShop}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
        >
            <Plus size={20} />
            添加授权店铺
        </button>
      </div>

      {/* Add Shop Modal */}
      {isAdding && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setIsAdding(false)}></div>
             <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative z-10 shadow-2xl animate-fade-in overflow-hidden">
                
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">
                        {addStep === 1 ? '第一步：选择平台' : '第二步：关联店铺'}
                    </h3>
                    <div className="flex gap-1">
                        <div className={`w-2 h-2 rounded-full ${addStep >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                        <div className={`w-2 h-2 rounded-full ${addStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                    </div>
                </div>

                {/* Step 1: Select Platform */}
                {addStep === 1 && (
                    <div className="grid grid-cols-2 gap-3">
                        {Object.values(Platform).map(p => (
                            <button 
                                key={p}
                                onClick={() => handlePlatformSelect(p)}
                                className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all gap-2 group"
                            >
                                <div className={`w-10 h-10 rounded-full ${getPlatformColor(p)} text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-110 transition-transform`}>
                                    {p[0]}
                                </div>
                                <span className="text-sm font-medium text-gray-700">{p}</span>
                            </button>
                        ))}
                    </div>
                )}

                {/* Step 2: Input Info */}
                {addStep === 2 && (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-3 rounded-lg flex items-center gap-3 mb-4">
                            <div className={`w-8 h-8 rounded-full ${getPlatformColor(selectedPlatform!)} text-white flex items-center justify-center font-bold text-xs`}>
                                {selectedPlatform![0]}
                            </div>
                            <div className="text-sm">
                                <p className="text-gray-500 text-xs">当前选择</p>
                                <p className="font-bold text-gray-800">{selectedPlatform}</p>
                            </div>
                            <button onClick={() => setAddStep(1)} className="ml-auto text-xs text-blue-600 font-medium">更换</button>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">店铺名称</label>
                            <input 
                                type="text"
                                value={newShopName}
                                onChange={(e) => setNewShopName(e.target.value)}
                                placeholder="例如：张老板的旗舰店"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">绑定手机号 <span className="text-red-500">*</span></label>
                            <input 
                                type="tel"
                                value={newShopPhone}
                                onChange={(e) => setNewShopPhone(e.target.value)}
                                placeholder="请输入店铺绑定的手机号"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            />
                        </div>

                        <div className="pt-4 flex gap-3">
                             <button 
                                onClick={() => setIsAdding(false)}
                                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium text-sm hover:bg-gray-50"
                            >
                                取消
                            </button>
                            <button 
                                onClick={handleAddSubmit}
                                disabled={!newShopPhone}
                                className={`flex-1 py-2.5 rounded-xl text-white font-medium text-sm shadow-lg transition-colors flex items-center justify-center gap-1
                                    ${!newShopPhone ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'}
                                `}
                            >
                                确认绑定 <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
             </div>
         </div>
      )}

      {/* Payment Confirmation Modal */}
      {showPaymentModal && pendingShop && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setShowPaymentModal(false)}></div>
            <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden relative z-10 shadow-2xl animate-fade-in">
                <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-6 text-white text-center">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                        <CreditCard size={24} className="text-white" />
                    </div>
                    <h3 className="text-lg font-bold">确认开通并支付</h3>
                    <p className="text-blue-100 text-xs mt-1">立即生效，开启智能退货管理</p>
                </div>
                
                <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                        <span className="text-gray-500 text-sm">绑定店铺</span>
                        <div className="flex items-center gap-2">
                             <span className="text-xs px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">{pendingShop.platform}</span>
                             <span className="text-gray-800 font-medium text-sm truncate max-w-[120px]">{pendingShop.name}</span>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                         <span className="text-gray-500 text-sm">本期费用</span>
                         <div className="text-right">
                             <span className="text-xl font-bold text-gray-900">¥{currentPrice.toFixed(2)}</span>
                             <p className="text-[10px] text-gray-400">
                                {new Date().getDate() <= 15 ? '全月计费 (15日前)' : '半价计费 (15日后)'}
                             </p>
                         </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg flex gap-2">
                        <AlertCircle size={14} className="text-blue-600 shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-700 leading-relaxed">
                            点击确认支付后将直接从账户余额扣除。服务开通后不支持退款。
                        </p>
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button 
                            onClick={() => setShowPaymentModal(false)}
                            className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-medium text-sm hover:bg-gray-50"
                        >
                            取消
                        </button>
                        <button 
                            onClick={handlePaymentConfirm}
                            className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700"
                        >
                            确认支付
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setDeleteId(null)}></div>
           <div className="bg-white rounded-2xl w-full max-w-xs md:max-w-sm p-6 relative z-10 shadow-2xl animate-fade-in">
              <div className="flex flex-col items-center text-center mb-6">
                 <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-gray-900 mb-2">确认删除该店铺？</h3>
                 <div className="text-sm text-gray-500 leading-relaxed text-left bg-gray-50 p-3 rounded-lg">
                   <p className="mb-2">删除店铺后，将无法获取店铺信息，并删除历史店铺数据。</p>
                   <p className="text-red-500 font-bold text-xs flex items-center gap-1">
                      <AlertCircle size={12} />
                      注意：删除后，本月已缴纳费用不予退还。
                   </p>
                 </div>
              </div>
              <div className="flex gap-3">
                 <button 
                   onClick={() => setDeleteId(null)}
                   className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
                 >
                   取消
                 </button>
                 <button 
                   onClick={handleDeleteConfirm}
                   className="flex-1 py-2.5 bg-red-600 rounded-xl text-white font-medium text-sm hover:bg-red-700 shadow-lg shadow-red-200 transition-colors"
                 >
                   确认删除
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ShopManagement;