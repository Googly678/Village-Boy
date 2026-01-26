import React from 'react';
import { ChevronRight, Store, User, Shield, HelpCircle, LogOut, PlusCircle, CreditCard } from 'lucide-react';

interface SettingsProps {
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onNavigate, onLogout }) => {
  const sections = [
    {
      title: '店铺管理',
      items: [
        { 
          id: 'shop_management', 
          label: '授权店铺管理', 
          icon: <Store size={20} className="text-blue-500" />,
          action: () => onNavigate('shop_management')
        },
        { 
          id: 'add_shop', 
          label: '添加店铺', 
          icon: <PlusCircle size={20} className="text-green-500" />,
          action: () => onNavigate('shop_management_add')
        }
      ]
    },
    {
      title: '增值服务',
      items: [
        { 
          id: 'subscription', 
          label: '订阅管理', 
          icon: <CreditCard size={20} className="text-yellow-500" />,
          action: () => onNavigate('subscription')
        },
      ]
    },
    {
      title: '账号安全',
      items: [
        { 
          id: 'profile', 
          label: '个人信息', 
          icon: <User size={20} className="text-gray-500" />,
          action: () => onNavigate('profile')
        },
        { id: 'security', label: '账号安全', icon: <Shield size={20} className="text-gray-500" /> },
      ]
    },
    {
      title: '其他',
      items: [
        { id: 'help', label: '帮助中心', icon: <HelpCircle size={20} className="text-gray-500" /> },
        { 
            id: 'logout', 
            label: '退出登录', 
            icon: <LogOut size={20} className="text-red-500" />, 
            isDanger: true,
            action: () => {
                if (window.confirm('确认要退出登录吗？')) {
                    onLogout();
                }
            }
        },
      ]
    }
  ];

  return (
    <div className="space-y-6 pb-20">
      {sections.map((section, idx) => (
        <div key={idx}>
           <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">{section.title}</h3>
           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {section.items.map((item, itemIdx) => (
                <button 
                  key={item.id}
                  onClick={item.action}
                  className={`w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors ${itemIdx !== section.items.length - 1 ? 'border-b border-gray-50' : ''}`}
                >
                   <div className="flex items-center gap-3">
                      {item.icon}
                      <span className={`text-sm font-medium ${item.isDanger ? 'text-red-500' : 'text-gray-700'}`}>{item.label}</span>
                   </div>
                   <ChevronRight size={16} className="text-gray-400" />
                </button>
              ))}
           </div>
        </div>
      ))}
    </div>
  );
};

export default Settings;