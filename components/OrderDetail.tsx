import React from 'react';
import { ReturnOrder, ReturnStatus, AnomalyType } from '../types';
import { ChevronLeft, MapPin, Copy, MessageSquare, CheckCircle, XCircle, Clock, Package, Truck, AlertOctagon, ClipboardCheck, Gavel, XOctagon } from 'lucide-react';

interface OrderDetailProps {
  order: ReturnOrder;
  onBack: () => void;
}

const OrderDetail: React.FC<OrderDetailProps> = ({ order, onBack }) => {
  const getStatusColor = (status: ReturnStatus) => {
    switch (status) {
      case ReturnStatus.REQUESTED: return "bg-gray-500";
      // case ReturnStatus.COLLECTED: return "bg-indigo-500"; // Removed
      case ReturnStatus.IN_TRANSIT: return "bg-blue-500";
      case ReturnStatus.WAITING_FOR_PICKUP: return "bg-orange-500";
      case ReturnStatus.RECEIVED: return "bg-green-600";
      case ReturnStatus.REFUNDED: return "bg-green-500";
      
      // Anomaly States
      case ReturnStatus.UNPROCESSED: return "bg-red-500";
      case ReturnStatus.APPEALING: return "bg-purple-500";
      case ReturnStatus.APPEAL_RETURNED: return "bg-orange-600";
      case ReturnStatus.APPEAL_APPROVED: return "bg-green-600";
      // case ReturnStatus.REJECTED: return "bg-gray-700"; // Removed
      
      default: return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: ReturnStatus) => {
    switch (status) {
      case ReturnStatus.UNPROCESSED: return <AlertOctagon size={24} />;
      case ReturnStatus.APPEALING: return <Gavel size={24} />;
      // case ReturnStatus.REJECTED: return <XOctagon size={24} />; // Removed
      case ReturnStatus.REFUNDED: return <CheckCircle size={24} />;
      case ReturnStatus.APPEAL_APPROVED: return <CheckCircle size={24} />;
      case ReturnStatus.WAITING_FOR_PICKUP: return <Package size={24} />;
      case ReturnStatus.IN_TRANSIT: return <Truck size={24} />;
      // case ReturnStatus.COLLECTED: return <Clock size={24} />; // Removed
      case ReturnStatus.REQUESTED: return <ClipboardCheck size={24} />;
      default: return <Package size={24} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-full pb-24 animate-fade-in relative z-30">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3 z-40">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">订单详情</h2>
      </div>

      <div className="p-4 space-y-4">
        {/* Status Banner */}
        <div className={`${getStatusColor(order.status)} text-white rounded-xl p-6 shadow-md flex justify-between items-center`}>
          <div>
            <p className="text-white/80 text-xs mb-1">当前状态</p>
            <h3 className="text-2xl font-bold">{order.status}</h3>
            {order.anomalyType !== AnomalyType.NONE && (
              <p className="mt-2 text-xs bg-white/20 px-2 py-1 rounded inline-block">
                异常: {order.anomalyType}
              </p>
            )}
          </div>
          <div className="opacity-80">
            {getStatusIcon(order.status)}
          </div>
        </div>

        {/* Product Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-3 border-l-4 border-blue-500 pl-2">退货商品</h3>
          <div className="flex gap-4">
            <img src={order.productImage} alt={order.productName} className="w-20 h-20 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 line-clamp-2">{order.productName}</p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500">退货原因: <span className="text-gray-700 font-medium">{order.returnReason}</span></p>
                <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-500">申请时间: {order.requestDate}</p>
                    {order.returnAmount && (
                        <p className="text-sm font-bold text-red-500">¥{order.returnAmount.toFixed(2)}</p>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Logistics Info */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-3 border-l-4 border-indigo-500 pl-2">物流信息</h3>
          
          <div className="bg-gray-50 p-3 rounded-lg flex justify-between items-center mb-4">
            <div>
              <p className="text-xs text-gray-500">快递单号</p>
              <p className="font-mono text-gray-800 font-medium text-base">{order.trackingNumber}</p>
            </div>
            <button className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg">
              <Copy size={18} />
            </button>
          </div>

          <div className="relative pl-4 border-l-2 border-gray-200 space-y-6">
            <div className="relative">
              <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white"></div>
              <p className="text-sm font-medium text-gray-800">{order.lastLogisticsUpdate}</p>
              <p className="text-xs text-gray-500 mt-1">最新更新</p>
            </div>
            {/* Mock History */}
            <div className="relative opacity-50">
              <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-gray-300 ring-4 ring-white"></div>
              <p className="text-sm font-medium text-gray-800">已发货</p>
              <p className="text-xs text-gray-500 mt-1">{order.requestDate} 18:00</p>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-3 border-l-4 border-orange-500 pl-2">订单信息</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-50 pb-2">
              <span className="text-gray-500">所属平台</span>
              <span className="font-medium text-gray-800">{order.platform}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-2">
              <span className="text-gray-500">原始订单号</span>
              <span className="font-medium text-gray-800 font-mono">{order.orderId}</span>
            </div>
            <div className="flex justify-between border-b border-gray-50 pb-2">
              <span className="text-gray-500">客户姓名</span>
              <span className="font-medium text-gray-800">{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">系统编号</span>
              <span className="text-gray-800">{order.id}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 px-4 flex gap-3 z-50 md:pl-64">
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-gray-600 hover:bg-gray-50 rounded-lg py-1">
          <MessageSquare size={18} />
          <span className="text-[10px]">联系客户</span>
        </button>
        <button className="flex-[2] bg-gray-100 text-gray-700 font-medium py-2 rounded-lg text-sm">
          拒绝/申诉
        </button>
        <button className="flex-[2] bg-blue-600 text-white font-medium py-2 rounded-lg text-sm shadow-blue-200 shadow-lg">
          同意退款
        </button>
      </div>
    </div>
  );
};

export default OrderDetail;