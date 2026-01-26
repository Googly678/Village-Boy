import React from 'react';
import { LayoutDashboard, PackageX, AlertTriangle, Settings, ScanBarcode } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean; // Kept for compatibility but controlled differently
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: '概览', icon: <LayoutDashboard size={22} /> },
    { id: 'returns', label: '退货管理', icon: <PackageX size={22} /> },
    // Swapped position: Scan Query (formerly Logistics) now comes before Anomalies
    { id: 'scan_query', label: '扫码查询', icon: <ScanBarcode size={22} /> },
    { id: 'anomalies', label: '异常管理', icon: <AlertTriangle size={22} /> },
    { id: 'settings', label: '设置', icon: <Settings size={22} /> },
  ];

  return (
    <>
      {/* Desktop Sidebar (Hidden on Mobile) */}
      <div className="hidden md:flex flex-col w-64 bg-slate-900 text-white h-full shadow-xl">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
            退货宝
          </h1>
          <p className="text-xs text-slate-400 mt-1">中小电商ERP助手</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
              店
            </div>
            <div>
              <p className="text-sm font-medium">张老板</p>
              <p className="text-xs text-slate-400">管理员</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation (Visible only on Mobile) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 pb-safe">
        <div className="flex justify-around items-center h-16">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                activeTab === item.id ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <div className={`p-1 rounded-full ${activeTab === item.id ? 'bg-blue-50' : ''}`}>
                {item.icon}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

export default Sidebar;