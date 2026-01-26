import React, { useState } from 'react';
import { ReturnOrder, ReturnStatus, AnomalyType } from '../types';
import { ChevronLeft, AlertTriangle, ShieldAlert, Upload, X, Check, FileText, Camera, Video, AlertOctagon } from 'lucide-react';

interface AnomalyResolutionProps {
  order: ReturnOrder;
  onBack: () => void;
  onComplete: (action: 'refund' | 'appeal' | 'return_courier', evidence?: any) => void;
}

const AnomalyResolution: React.FC<AnomalyResolutionProps> = ({ order, onBack, onComplete }) => {
  const [mode, setMode] = useState<'decision' | 'evidence'>('decision');
  const [evidenceText, setEvidenceText] = useState('');
  const [files, setFiles] = useState<string[]>([]);

  const handleFileAdd = () => {
    // Mock file addition
    setFiles([...files, `evidence_${files.length + 1}.jpg`]);
  };

  const handleSubmitEvidence = () => {
    if (!evidenceText && files.length === 0) {
        alert('请至少上传一张凭证或填写说明');
        return;
    }
    onComplete('appeal', { text: evidenceText, files });
  };

  const isUnknownPackage = order.anomalyType === AnomalyType.UNMATCHED;

  const AnomalyCard = () => (
    <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4 flex items-start gap-3">
        <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
        <div>
            <h4 className="text-red-800 font-bold text-sm mb-1">系统检测异常: {order.anomalyType}</h4>
            <p className="text-red-600 text-xs leading-relaxed">
                {order.lastLogisticsUpdate}
            </p>
        </div>
    </div>
  );

  const OrderSummary = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
        <div className="flex gap-3 border-b border-gray-50 pb-3 mb-3">
            <img src={order.productImage} className="w-16 h-16 rounded bg-gray-100 object-cover" alt="product" />
            <div>
                <p className="text-sm font-bold text-gray-800 line-clamp-1">{order.productName}</p>
                <p className="text-xs text-gray-500 mt-1">退款金额: <span className="text-red-500 font-bold">¥{order.returnAmount.toFixed(2)}</span></p>
                <p className="text-xs text-gray-400 mt-1">单号: {order.trackingNumber}</p>
            </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
            <div>平台: {order.platform}</div>
            <div>申请时间: {order.requestDate}</div>
        </div>
    </div>
  );

  // --- VIEW 1: DECISION ---
  if (mode === 'decision') {
    return (
        <div className="bg-gray-50 min-h-full pb-safe flex flex-col h-full animate-fade-in">
            <div className="bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3 shrink-0">
                <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
                    <ChevronLeft size={24} />
                </button>
                <h2 className="text-lg font-bold text-gray-800">异常处理详情</h2>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                <AnomalyCard />
                <OrderSummary />
                
                <div className="bg-blue-50 p-4 rounded-xl flex gap-3 items-start">
                    <ShieldAlert className="text-blue-600 shrink-0" size={20} />
                    <div>
                        <h4 className="text-blue-800 font-bold text-sm">处理建议</h4>
                        <p className="text-blue-600 text-xs mt-1 leading-relaxed">
                            {isUnknownPackage 
                              ? "该包裹未匹配到系统订单，建议核实后退还给快递员或进行拒收处理。" 
                              : "建议先尝试联系快递核实情况。若确认商品/物流有问题，请准备好照片或视频凭证发起申诉。"
                            }
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-4 bg-white border-t border-gray-200 shrink-0 flex gap-3 pb-8 md:pb-4">
                <button 
                    onClick={() => setMode('evidence')}
                    className="flex-1 bg-white border-2 border-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-colors"
                >
                    拒绝 / 申诉
                </button>
                <button 
                    onClick={() => onComplete(isUnknownPackage ? 'return_courier' : 'refund')}
                    className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
                >
                    {isUnknownPackage ? '退还快递' : '同意退款'}
                </button>
            </div>
        </div>
    );
  }

  // --- VIEW 2: EVIDENCE SUBMISSION ---
  return (
    <div className="bg-gray-50 min-h-full pb-safe flex flex-col h-full animate-slide-in-right">
        <div className="bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3 shrink-0">
            <button onClick={() => setMode('decision')} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
                <ChevronLeft size={24} />
            </button>
            <h2 className="text-lg font-bold text-gray-800">提交申诉凭证</h2>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    情况说明
                </h3>
                <textarea 
                    value={evidenceText}
                    onChange={(e) => setEvidenceText(e.target.value)}
                    placeholder="请详细描述异常情况，例如：包裹空包、商品破损严重、物流长时间未更新等..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <Camera size={16} className="text-blue-500" />
                    上传凭证 (图片/视频)
                </h3>
                
                <div className="grid grid-cols-4 gap-2 mb-2">
                    {files.map((file, idx) => (
                        <div key={idx} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative group">
                             <img src={`https://picsum.photos/100/100?random=${idx + 100}`} className="w-full h-full object-cover rounded-lg" alt="evidence" />
                             <button 
                                onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                             >
                                 <X size={12} />
                             </button>
                        </div>
                    ))}
                    {files.length < 5 && (
                        <button 
                            onClick={handleFileAdd}
                            className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                        >
                            <Upload size={20} className="mb-1" />
                            <span className="text-[10px]">添加</span>
                        </button>
                    )}
                </div>
                <p className="text-xs text-gray-400">最多上传5张图片或视频</p>
            </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-200 shrink-0 pb-8 md:pb-4">
            <button 
                onClick={handleSubmitEvidence}
                className="w-full bg-red-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-200 hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
                <AlertOctagon size={18} /> 
                提交申诉
            </button>
        </div>
    </div>
  );
};

export default AnomalyResolution;