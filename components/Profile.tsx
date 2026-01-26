import React, { useState } from 'react';
import { ChevronLeft, User, Phone, Mail, MapPin, Camera, Edit2, Save, Hash } from 'lucide-react';

interface ProfileProps {
  onBack: () => void;
}

interface UserProfile {
  id: string;
  nickname: string;
  phone: string;
  email: string;
  address: string;
  avatar: string;
}

const Profile: React.FC<ProfileProps> = ({ onBack }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Mock Initial Data
  const [user, setUser] = useState<UserProfile>({
    id: 'UID-882910',
    nickname: '张老板',
    phone: '13812348888',
    email: 'zhang@example.com',
    address: '浙江省杭州市余杭区仓前街道电商产业园 B座 302室',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
  });

  // Form State
  const [formData, setFormData] = useState<UserProfile>(user);

  const handleEdit = () => {
    setFormData(user);
    setIsEditing(true);
  };

  const handleSave = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setUser(formData);
      setIsEditing(false);
      setIsLoading(false);
    }, 800);
  };

  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  const handleChange = (field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-gray-50 min-h-full pb-20 relative animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-lg font-bold text-gray-800">个人信息</h2>
        </div>
        {!isEditing && (
          <button 
            onClick={handleEdit}
            className="text-blue-600 text-sm font-medium px-2 py-1 hover:bg-blue-50 rounded"
          >
            编辑
          </button>
        )}
      </div>

      <div className="p-4 max-w-lg mx-auto space-y-6">
        
        {/* Avatar Section */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-gray-200">
              <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors">
                <Camera size={16} />
              </button>
            )}
          </div>
          <p className="mt-3 text-sm text-gray-500">点击头像可更换照片</p>
        </div>

        {/* Form Fields */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          
          {/* ID (Read Only) */}
          <div className="p-4 border-b border-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 shrink-0">
              <Hash size={20} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">用户 ID (不可修改)</label>
              <div className="font-mono text-gray-800 font-medium">{formData.id}</div>
            </div>
          </div>

          {/* Nickname */}
          <div className="p-4 border-b border-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
              <User size={20} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">昵称</label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={formData.nickname}
                  onChange={(e) => handleChange('nickname', e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="text-gray-800 font-medium">{user.nickname}</div>
              )}
            </div>
          </div>

          {/* Phone */}
          <div className="p-4 border-b border-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-500 shrink-0">
              <Phone size={20} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">手机号</label>
              {isEditing ? (
                <input 
                  type="tel" 
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="text-gray-800 font-medium">{user.phone}</div>
              )}
            </div>
          </div>

          {/* Email */}
          <div className="p-4 border-b border-gray-50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-500 shrink-0">
              <Mail size={20} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">电子邮箱</label>
              {isEditing ? (
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="text-gray-800 font-medium">{user.email}</div>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500 shrink-0 mt-1">
              <MapPin size={20} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">联系地址</label>
              {isEditing ? (
                <textarea 
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              ) : (
                <div className="text-gray-800 font-medium leading-relaxed">{user.address}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Action Buttons (Only in Edit Mode) */}
      {isEditing && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:pl-64 z-30 flex gap-3 animate-slide-up">
          <button 
            onClick={handleCancel}
            className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl active:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            disabled={isLoading}
            className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 active:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? '保存中...' : (
              <>
                <Save size={18} /> 保存修改
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Profile;