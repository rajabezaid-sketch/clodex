import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('كلمات المرور غير متطابقة');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/register`, {
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('تم إنشاء الحساب بنجاح!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'خطأ في إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020408] flex items-center justify-center p-6">
      <div className="absolute inset-0 hero-glow opacity-50" />
      
      <motion.div 
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-10">
          <div className="w-12 h-12 rounded-xl bg-[#00FF94] flex items-center justify-center">
            <Smartphone className="w-7 h-7 text-black" />
          </div>
          <span className="text-3xl font-bold text-white">DroidBox</span>
        </Link>

        {/* Form Card */}
        <div className="glass rounded-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">إنشاء حساب جديد</h1>
            <p className="text-[#94A3B8]">ابدأ تجربتك المجانية الآن</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#94A3B8]">الاسم الكامل</Label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="أحمد محمد"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="pr-10 bg-black/20 border-white/10 text-white placeholder:text-[#64748B] focus:border-[#00FF94] focus:ring-[#00FF94]"
                  data-testid="register-name-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#94A3B8]">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="example@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="pr-10 bg-black/20 border-white/10 text-white placeholder:text-[#64748B] focus:border-[#00FF94] focus:ring-[#00FF94]"
                  data-testid="register-email-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#94A3B8]">كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="pr-10 pl-10 bg-black/20 border-white/10 text-white placeholder:text-[#64748B] focus:border-[#00FF94] focus:ring-[#00FF94]"
                  data-testid="register-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-[#94A3B8]">تأكيد كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="pr-10 pl-10 bg-black/20 border-white/10 text-white placeholder:text-[#64748B] focus:border-[#00FF94] focus:ring-[#00FF94]"
                  data-testid="register-confirm-password-input"
                />
              </div>
            </div>

            <div className="flex items-start gap-2">
              <input 
                type="checkbox" 
                required
                className="w-4 h-4 mt-1 rounded border-white/20 bg-black/20 text-[#00FF94] focus:ring-[#00FF94]" 
              />
              <span className="text-sm text-[#94A3B8]">
                أوافق على{' '}
                <a href="#" className="text-[#00FF94] hover:underline">شروط الخدمة</a>
                {' '}و{' '}
                <a href="#" className="text-[#00FF94] hover:underline">سياسة الخصوصية</a>
              </span>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00FF94] text-black font-bold rounded-full py-6 hover:shadow-[0_0_20px_rgba(0,255,148,0.4)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="register-submit-btn"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  إنشاء حساب
                  <ArrowRight className="w-5 h-5 mr-2" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[#94A3B8]">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-[#00FF94] hover:underline font-semibold" data-testid="login-link">
                سجّل الدخول
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
