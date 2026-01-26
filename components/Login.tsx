import React, { useState, useEffect } from 'react';
import { User, Lock, Smartphone, MessageSquare, ArrowRight, Loader2, ShieldCheck, Mail, MapPin, ChevronLeft } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
  onRegisterSuccess: (userData: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onRegisterSuccess }) => {
  const [view, setView] = useState<'login' | 'register'>('login');
  const [loginMethod, setLoginMethod] = useState<'account' | 'phone'>('account');
  const [isLoading, setIsLoading] = useState(false);
  
  // Login Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');

  // Register Form States
  const [regNickname, setRegNickname] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');

  // OTP Timer State
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer: number;
    if (countdown > 0) {
      timer = window.setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleGetCode = () => {
    if (!phone) {
      alert('请输入手机号');
      return;
    }
    if (countdown === 0) {
      setCountdown(60);
      alert('验证码已发送 (模拟: 1234)');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (loginMethod === 'account') {
        if (username && password) {
          onLoginSuccess();
        } else {
          alert('请输入账号和密码 (任意字符即可)');
        }
      } else {
        if (phone && otp) {
          onLoginSuccess();
        } else {
          alert('请输入手机号和验证码 (任意字符即可)');
        }
      }
    }, 1200);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!regNickname || !regPhone || !regPassword) {
          alert('请填写必填信息');
          return;
      }
      setIsLoading(true);
      setTimeout(() => {
          setIsLoading(false);
          // Pass mock user data
          onRegisterSuccess({
              nickname: regNickname,
              phone: regPhone,
              email: regEmail,
              address: regAddress
          });
      }, 1500);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-fade-in-up transition-all duration-300">
        
        {/* Header Section */}
        <div className="bg-blue-600 p-8 text-center relative overflow-hidden shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-blue-500 opacity-20 transform -skew-y-6 origin-top-left scale-150"></div>
          <div className="relative z-10">
            {view === 'register' && (
                <button 
                    onClick={() => setView('login')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-white/80 hover:text-white"
                >
                    <ChevronLeft size={24} />
                </button>
            )}
            <div className="w-16 h-16 bg-white rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-4 text-blue-600">
               <ShieldCheck size={36} />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-wide">乡镇电商退货宝</h1>
            <p className="text-blue-100 text-sm mt-2">中小电商 ERP 智能管理系统</p>
          </div>
        </div>

        {view === 'login' ? (
            <>
                {/* Tab Switcher */}
                <div className="flex border-b border-gray-100">
                <button 
                    onClick={() => setLoginMethod('account')}
                    className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
                    loginMethod === 'account' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                    }`}
                >
                    账号密码登录
                    {loginMethod === 'account' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 mx-12 rounded-t-full"></div>}
                </button>
                <button 
                    onClick={() => setLoginMethod('phone')}
                    className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
                    loginMethod === 'phone' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                    }`}
                >
                    手机验证码登录
                    {loginMethod === 'phone' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 mx-12 rounded-t-full"></div>}
                </button>
                </div>

                {/* Login Form */}
                <div className="p-8">
                <form onSubmit={handleLoginSubmit} className="space-y-5">
                    
                    {loginMethod === 'account' ? (
                    <>
                        <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">账号</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="text" 
                            placeholder="请输入用户名/手机号" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-gray-800"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                        </div>
                        <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">密码</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="password" 
                            placeholder="请输入登录密码" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-gray-800"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        </div>
                    </>
                    ) : (
                    <>
                        <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">手机号</label>
                        <div className="relative">
                            <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="tel" 
                            placeholder="请输入11位手机号码" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-gray-800"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                        </div>
                        <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">验证码</label>
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                            <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                                type="text" 
                                placeholder="请输入验证码" 
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-sm text-gray-800"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                            </div>
                            <button 
                            type="button"
                            onClick={handleGetCode}
                            disabled={countdown > 0}
                            className={`px-4 rounded-xl text-sm font-medium border transition-colors ${
                                countdown > 0 
                                ? 'bg-gray-100 text-gray-400 border-gray-100 cursor-not-allowed' 
                                : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50'
                            }`}
                            >
                            {countdown > 0 ? `${countdown}s 后重试` : '获取验证码'}
                            </button>
                        </div>
                        </div>
                    </>
                    )}

                    <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2"
                    >
                    {isLoading ? (
                        <>
                        <Loader2 size={20} className="animate-spin" /> 正在登录...
                        </>
                    ) : (
                        <>
                        登录系统 <ArrowRight size={20} />
                        </>
                    )}
                    </button>

                </form>

                <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
                    <a href="#" className="hover:text-blue-600">忘记密码?</a>
                    <button onClick={() => setView('register')} className="hover:text-blue-600 font-medium">注册新账号</button>
                </div>
                </div>
            </>
        ) : (
            // Register View
            <div className="p-8 h-full overflow-y-auto custom-scrollbar">
                 <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">创建新账号</h2>
                    <p className="text-sm text-gray-400 mt-1">完善信息以开启智能管理</p>
                 </div>

                 <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">昵称/店铺称呼 <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="text" 
                            required
                            placeholder="例如：张老板" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-gray-800"
                            value={regNickname}
                            onChange={(e) => setRegNickname(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">手机号 (登录账号) <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="tel" 
                            required
                            placeholder="11位手机号码" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-gray-800"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">设置密码 <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="password" 
                            required
                            placeholder="6-20位字符" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-gray-800"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">电子邮箱 (选填)</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input 
                            type="email" 
                            placeholder="用于接收账单" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-gray-800"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">联系地址 (选填)</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 text-gray-400" size={20} />
                            <textarea 
                            rows={2}
                            placeholder="店铺或仓库地址" 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-gray-800 resize-none"
                            value={regAddress}
                            onChange={(e) => setRegAddress(e.target.value)}
                            />
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
                        >
                        {isLoading ? (
                            <>
                            <Loader2 size={20} className="animate-spin" /> 注册中...
                            </>
                        ) : (
                            <>
                            立即注册并登录
                            </>
                        )}
                    </button>
                 </form>
            </div>
        )}
        
        {/* Footer */}
        <div className="bg-gray-50 p-4 text-center border-t border-gray-100 shrink-0">
          <p className="text-[10px] text-gray-400">© 2023 乡镇电商退货宝 · 安全认证系统</p>
        </div>
      </div>
    </div>
  );
};

export default Login;