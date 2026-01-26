import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ChevronLeft, Loader2, Camera, Trash2, CheckCircle, UploadCloud, RefreshCw, XCircle, ChevronUp, AlertOctagon, Image as ImageIcon, Zap, Filter, AlertTriangle, Truck } from 'lucide-react';
import { ReturnOrder, ReturnStatus, AnomalyType } from '../types';

interface ScanQueryProps {
  orders: ReturnOrder[];
  onBack: () => void;
  onScanComplete: (results: ScanResultItem[]) => void;
}

export interface ScanResultItem {
  code: string;
  image: string; // Base64 Data URL with Watermark
  timestamp: number;
  manualStatus?: 'abnormal' | 'returned'; // Added manual override status
}

interface MatchResult {
  code: string;
  image: string;
  status: 'matched' | 'unmatched' | 'abnormal' | 'returned';
  order?: ReturnOrder;
  manualOverride?: boolean;
}

const ScanQuery: React.FC<ScanQueryProps> = ({ orders, onBack, onScanComplete }) => {
  // Views: 'start' | 'camera' | 'results'
  const [viewState, setViewState] = useState<'start' | 'camera' | 'results'>('start');
  
  // Camera & Permission
  const [permissionGranted, setPermissionGranted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Data
  const [scannedItems, setScannedItems] = useState<ScanResultItem[]>([]);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  
  // Results
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [resultFilter, setResultFilter] = useState<'all' | 'matched' | 'unmatched' | 'abnormal'>('all');
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize Camera
  useEffect(() => {
    if (viewState === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [viewState]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      setPermissionGranted(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      alert("无法访问摄像头，请检查权限。");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  // Mock detection for demo purposes (real OCR in browser is heavy)
  // In a real app, we would pass the blob to a backend OCR service or use a heavy WASM library.
  const simulateCodeDetection = (): string => {
     // 70% chance to match an existing order from the list for demo
     const random = Math.random();
     if (random > 0.3 && orders.length > 0) {
         const randomOrder = orders[Math.floor(Math.random() * orders.length)];
         return randomOrder.trackingNumber;
     } 
     // 30% chance to return a random new code (Unmatched)
     return `UKN-${Math.floor(Math.random() * 100000)}`;
  };

  const takePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw Video Frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // 2. Add Watermark
    const timestamp = new Date().toLocaleString('zh-CN');
    const location = "杭州市·余杭区 (模拟定位)";
    
    // Watermark Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(10, canvas.height - 80, 300, 70);

    // Watermark Text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText("退货宝留底", 20, canvas.height - 50);
    
    ctx.font = '16px sans-serif';
    ctx.fillText(timestamp, 20, canvas.height - 25);
    // ctx.fillText(location, 20, canvas.height - 10);

    // 3. Export Image
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);

    // 4. Simulate Recognition (Get a tracking code)
    // In production: await detectBarcode(imageDataUrl);
    const detectedCode = simulateCodeDetection();

    // 5. Add to list
    const newItem: ScanResultItem = {
        code: detectedCode,
        image: imageDataUrl,
        timestamp: Date.now()
    };

    setScannedItems(prev => [newItem, ...prev]);
    setLastPhoto(imageDataUrl);
    
    // Flash effect
    const flash = document.getElementById('camera-flash');
    if(flash) {
        flash.style.opacity = '0.8';
        setTimeout(() => { flash.style.opacity = '0'; }, 100);
    }
  };

  const processUpload = async () => {
    setIsProcessing(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const results: MatchResult[] = scannedItems.map(item => {
        const match = orders.find(o => 
            o.trackingNumber === item.code || o.orderId === item.code
        );

        let status: 'matched' | 'unmatched' | 'abnormal' | 'returned' = 'unmatched';

        if (match) {
            // Check if it was already marked abnormal
            // Use new UNPROCESSED status or old anomaly checks
            if (match.status === ReturnStatus.UNPROCESSED || match.anomalyType !== AnomalyType.NONE) {
                status = 'abnormal';
            } else {
                status = 'matched';
            }
        }

        return {
            code: item.code,
            image: item.image,
            status: status,
            order: match
        };
    });

    // Sort Results: Unmatched > Abnormal > Matched (Concentrate attention on problems)
    results.sort((a, b) => {
        const score = (s: string) => {
            if (s === 'unmatched') return 3;
            if (s === 'abnormal') return 2;
            if (s === 'matched') return 1;
            return 0;
        };
        return score(b.status || '') - score(a.status || '');
    });

    setMatchResults(results);
    setResultFilter('all'); // Reset filter on new upload
    setIsProcessing(false);
    setViewState('results');
  };

  const handleFinish = () => {
    // Reconstruct ScanResultItem array with manual overrides
    const finalResults: ScanResultItem[] = matchResults.map(res => {
        // Find original timestamp/image info if needed, but matchResults has code/image
        // We need to attach manualStatus if it was overridden
        let manualStatus: 'abnormal' | 'returned' | undefined = undefined;
        if (res.manualOverride) {
            if (res.status === 'abnormal') manualStatus = 'abnormal';
            if (res.status === 'returned') manualStatus = 'returned';
        }

        return {
            code: res.code,
            image: res.image,
            timestamp: Date.now(), // Approximate
            manualStatus
        };
    });

    onScanComplete(finalResults);
    onBack();
  };

  const handleMarkAbnormal = (index: number) => {
      setMatchResults(prev => {
          const next = [...prev];
          next[index] = { ...next[index], status: 'abnormal', manualOverride: true };
          return next;
      });
  };

  const handleReturnCourier = (index: number) => {
      setMatchResults(prev => {
          const next = [...prev];
          next[index] = { ...next[index], status: 'returned', manualOverride: true };
          return next;
      });
  };

  // --- RENDER: START ---
  if (viewState === 'start') {
    return (
      <div className="bg-gray-50 h-full flex flex-col pb-20 md:pb-0">
         <div className="bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-bold text-gray-800">包裹核对</h2>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8 animate-fade-in">
          <div className="relative">
             <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-20"></div>
             <div className="w-32 h-32 bg-gradient-to-tr from-blue-50 to-white border border-blue-100 rounded-full flex items-center justify-center relative shadow-sm">
                <Camera size={64} className="text-blue-600" />
             </div>
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">连续拍照核对模式</h3>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto mb-2">
              1. 拍摄包裹面单，系统自动添加<span className="text-blue-600 font-bold">时间/地点水印</span>。
            </p>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
              2. 自动识别单号，未匹配订单将自动转入<span className="text-red-600 font-bold">异常管理</span>。
            </p>
          </div>
          
          <button 
            onClick={() => setViewState('camera')}
            className="w-full max-w-xs bg-gray-900 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl hover:translate-y-[-2px] transition-all flex items-center justify-center gap-3"
          >
            <Camera size={22} />
            <span>开启摄像头</span>
          </button>
        </div>
      </div>
    );
  }

  // --- RENDER: RESULTS ---
  if (viewState === 'results') {
    const stats = {
        total: matchResults.length,
        matched: matchResults.filter(r => r.status === 'matched').length,
        unmatched: matchResults.filter(r => r.status === 'unmatched').length,
        abnormal: matchResults.filter(r => r.status === 'abnormal').length
    };

    const toggleFilter = (status: 'matched' | 'unmatched' | 'abnormal') => {
        setResultFilter(prev => prev === status ? 'all' : status);
    };

    // Include 'returned' in visible list but maybe under 'unmatched' or all? 
    // Let's keep it visible in 'all' or specific. For simplicity, 'returned' items show in All.
    const visibleResults = matchResults.filter(r => {
        if (resultFilter === 'all') return true;
        if (resultFilter === 'matched') return r.status === 'matched';
        if (resultFilter === 'unmatched') return r.status === 'unmatched' || r.status === 'returned';
        if (resultFilter === 'abnormal') return r.status === 'abnormal';
        return true;
    });

    return (
        <div className="bg-gray-50 h-full flex flex-col animate-fade-in pb-20 md:pb-0">
             <div className="bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3">
                <h2 className="text-lg font-bold text-gray-800">核对结果确认</h2>
            </div>

            <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                {/* Stats - Clickable for Filter */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    <div 
                        onClick={() => toggleFilter('matched')}
                        className={`bg-white p-3 rounded-xl border shadow-sm text-center cursor-pointer transition-all ${
                            resultFilter === 'matched' 
                            ? 'border-green-500 ring-2 ring-green-100 bg-green-50' 
                            : 'border-green-100 hover:border-green-200'
                        } ${resultFilter !== 'all' && resultFilter !== 'matched' ? 'opacity-40' : ''}`}
                    >
                        <p className="text-xs text-gray-400 mb-1">已匹配 (收货)</p>
                        <p className="text-xl font-bold text-green-600">{stats.matched}</p>
                    </div>
                    <div 
                        onClick={() => toggleFilter('unmatched')}
                        className={`bg-white p-3 rounded-xl border shadow-sm text-center cursor-pointer transition-all ${
                            resultFilter === 'unmatched' 
                            ? 'border-red-500 ring-2 ring-red-100 bg-red-50' 
                            : 'border-red-100 hover:border-red-200'
                        } ${resultFilter !== 'all' && resultFilter !== 'unmatched' ? 'opacity-40' : ''}`}
                    >
                        <p className="text-xs text-gray-400 mb-1">未匹配 (异常)</p>
                        <p className="text-xl font-bold text-red-500">{stats.unmatched}</p>
                    </div>
                    <div 
                        onClick={() => toggleFilter('abnormal')}
                        className={`bg-white p-3 rounded-xl border shadow-sm text-center cursor-pointer transition-all ${
                            resultFilter === 'abnormal' 
                            ? 'border-amber-500 ring-2 ring-amber-100 bg-amber-50' 
                            : 'border-amber-100 hover:border-amber-200'
                        } ${resultFilter !== 'all' && resultFilter !== 'abnormal' ? 'opacity-40' : ''}`}
                    >
                        <p className="text-xs text-gray-400 mb-1">异常订单</p>
                        <p className="text-xl font-bold text-amber-500">{stats.abnormal}</p>
                    </div>
                </div>

                {/* Filter Hint */}
                {resultFilter !== 'all' && (
                    <div className="text-xs text-gray-500 mb-2 flex items-center gap-1 justify-end animate-fade-in">
                        <Filter size={12} /> 已筛选显示 {
                            resultFilter === 'matched' ? '已匹配' : resultFilter === 'unmatched' ? '未匹配' : '异常'
                        }记录
                        <span onClick={() => setResultFilter('all')} className="text-blue-600 ml-1 cursor-pointer hover:underline">显示全部</span>
                    </div>
                )}

                <div className="space-y-3">
                    {visibleResults.map((res, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3 animate-fade-in">
                             <div className="flex gap-3">
                                <div className="w-16 h-16 rounded-lg bg-gray-100 shrink-0 overflow-hidden relative">
                                    <img src={res.image} className="w-full h-full object-cover" alt="evidence" />
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-[8px] text-white text-center py-0.5">
                                        带水印
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-sm text-gray-800 truncate">{res.code}</span>
                                        {res.status === 'matched' && <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">已收货</span>}
                                        {res.status === 'unmatched' && <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">未匹配</span>}
                                        {res.status === 'abnormal' && <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">异常</span>}
                                        {res.status === 'returned' && <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">已退还</span>}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {res.status === 'matched' && <p>订单已自动确认收货。</p>}
                                        {res.status === 'unmatched' && <p className="text-red-500">系统无此单号，已转入异常管理。</p>}
                                        {res.status === 'abnormal' && <p className="text-amber-500">该订单被标记为异常，请复核。</p>}
                                        {res.status === 'returned' && <p className="text-gray-400">已现场退还快递。</p>}
                                    </div>
                                </div>
                             </div>

                             {/* Action Buttons */}
                             {res.status === 'matched' && (
                                <div className="flex justify-end pt-2 border-t border-gray-50">
                                    <button 
                                        onClick={() => handleMarkAbnormal(matchResults.indexOf(res))}
                                        className="text-xs text-red-500 border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg flex items-center gap-1 font-medium"
                                    >
                                        <AlertTriangle size={12} />
                                        转为异常
                                    </button>
                                </div>
                             )}

                             {res.status === 'unmatched' && (
                                <div className="flex justify-end pt-2 border-t border-gray-50">
                                    <button 
                                        onClick={() => handleReturnCourier(matchResults.indexOf(res))}
                                        className="text-xs text-gray-600 border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg flex items-center gap-1 font-medium"
                                    >
                                        <Truck size={12} />
                                        退还快递
                                    </button>
                                </div>
                             )}
                        </div>
                    ))}
                    {visibleResults.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            该分类下暂无记录
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white border-t border-gray-200 p-4 pb-safe">
                <button 
                    onClick={handleFinish}
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-blue-700"
                >
                    确认并完成
                </button>
            </div>
        </div>
    );
  }

  // --- RENDER: CAMERA ---
  return (
    <div className="fixed inset-0 bg-black z-[60] flex flex-col">
        {/* Flash Effect Layer */}
        <div id="camera-flash" className="absolute inset-0 bg-white opacity-0 pointer-events-none z-50 transition-opacity duration-100"></div>

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 z-20 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent">
            <button onClick={() => setViewState('start')} className="p-2 text-white bg-black/20 backdrop-blur-md rounded-full">
                <ChevronLeft size={24} />
            </button>
            <div className="px-3 py-1 bg-black/30 backdrop-blur-md rounded-full text-white text-xs font-medium">
                已拍 {scannedItems.length} 张
            </div>
            <div className="w-10"></div>
        </div>

        {/* Video Viewport */}
        <div className="flex-1 relative overflow-hidden bg-gray-900">
             <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
                onLoadedMetadata={() => { if(videoRef.current) videoRef.current.play(); }}
             />
             
             {/* Center Focus Frame */}
             <div className={`absolute inset-0 pointer-events-none flex items-center justify-center transition-opacity duration-300 ${isListExpanded ? 'opacity-0' : 'opacity-100'}`}>
                <div className="w-[70%] aspect-square border-2 border-white/50 rounded-2xl relative">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-yellow-400 -mt-0.5 -ml-0.5 rounded-tl-sm"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-yellow-400 -mt-0.5 -mr-0.5 rounded-tr-sm"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-yellow-400 -mb-0.5 -ml-0.5 rounded-bl-sm"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-yellow-400 -mb-0.5 -mr-0.5 rounded-br-sm"></div>
                    <div className="absolute bottom-4 left-0 right-0 text-center text-white/80 text-xs">
                        请将面单放入框内，自动添加水印
                    </div>
                </div>
             </div>
        </div>

        {/* Bottom Controls */}
        <div 
            className={`bg-white rounded-t-2xl z-30 flex flex-col shadow-[0_-5px_20px_rgba(0,0,0,0.3)] transition-all duration-300 ease-in-out absolute bottom-0 left-0 right-0
                ${isListExpanded ? 'h-[80vh]' : 'h-[160px]'}
            `}
        >
             {/* Handle */}
             <div 
                onClick={() => setIsListExpanded(!isListExpanded)}
                className="w-full flex flex-col items-center pt-3 pb-2 cursor-pointer hover:bg-gray-50 rounded-t-2xl"
            >
                <div className="w-12 h-1.5 bg-gray-300 rounded-full mb-1"></div>
            </div>

            {/* Expanded List Content */}
            {isListExpanded ? (
                 <div className="flex-1 px-4 overflow-y-auto custom-scrollbar">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800">临时清单 ({scannedItems.length})</h3>
                        {scannedItems.length > 0 && <button onClick={() => setScannedItems([])} className="text-red-500 text-xs">清空</button>}
                     </div>
                     <div className="grid grid-cols-2 gap-3">
                         {scannedItems.map((item, idx) => (
                             <div key={idx} className="bg-gray-50 p-2 rounded-lg border border-gray-200 relative">
                                 <img src={item.image} className="w-full h-24 object-cover rounded bg-gray-200 mb-2" alt="scanned" />
                                 <p className="font-mono text-xs font-bold text-gray-800 truncate">{item.code}</p>
                                 <p className="text-[10px] text-gray-500">{new Date(item.timestamp).toLocaleTimeString()}</p>
                                 <button 
                                    onClick={() => setScannedItems(prev => prev.filter((_, i) => i !== idx))}
                                    className="absolute top-1 right-1 bg-white/80 p-1 rounded-full text-red-500 hover:bg-red-50"
                                 >
                                     <Trash2 size={12} />
                                 </button>
                             </div>
                         ))}
                     </div>
                 </div>
            ) : (
                // Collapsed View: Shutter Button
                <div className="flex-1 flex flex-col items-center justify-start pt-1 pb-4 px-6">
                    <div className="w-full flex justify-between items-center mb-2">
                        {/* Thumbnail of last shot */}
                        <div 
                            onClick={() => setIsListExpanded(true)}
                            className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-300 overflow-hidden relative cursor-pointer"
                        >
                            {lastPhoto ? (
                                <img src={lastPhoto} className="w-full h-full object-cover" alt="last" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <ImageIcon size={20} />
                                </div>
                            )}
                            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                {scannedItems.length}
                            </div>
                        </div>

                        {/* Shutter Button */}
                        <button 
                            onClick={takePhoto}
                            className="w-16 h-16 rounded-full border-4 border-blue-600 p-1 flex items-center justify-center active:scale-95 transition-transform"
                        >
                            <div className="w-full h-full bg-blue-600 rounded-full"></div>
                        </button>

                        {/* Upload Button */}
                        <button 
                            onClick={processUpload}
                            disabled={scannedItems.length === 0}
                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors
                                ${scannedItems.length > 0 ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-gray-100 text-gray-300'}
                            `}
                        >
                             <CheckCircle size={24} />
                        </button>
                    </div>
                    <p className="text-xs text-gray-400">点击拍照，自动识别并添加水印</p>
                </div>
            )}
            
            {/* Upload Button (Only in Expanded) */}
            {isListExpanded && (
                <div className="p-4 border-t border-gray-100 pb-safe">
                     <button 
                        onClick={processUpload}
                        disabled={scannedItems.length === 0 || isProcessing}
                        className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg transition-all
                            ${scannedItems.length === 0 ? 'bg-gray-300' : 'bg-blue-600 hover:bg-blue-700'}
                        `}
                    >
                        {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />}
                        {isProcessing ? '正在核对...' : `上传核对 (${scannedItems.length})`}
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default ScanQuery;