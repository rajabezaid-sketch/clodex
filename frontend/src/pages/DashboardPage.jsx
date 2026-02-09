import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  LayoutDashboard, 
  CreditCard, 
  Settings, 
  LogOut,
  ExternalLink,
  Clock,
  HardDrive,
  Cpu,
  Activity,
  ChevronRight,
  Bell,
  User,
  Menu,
  X
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!storedUser || !token) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(storedUser));
    fetchSubscription(token);
  }, [navigate]);

  const fetchSubscription = async (token) => {
    try {
      const response = await axios.get(`${API}/subscriptions/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubscription(response.data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('تم تسجيل الخروج');
    navigate('/');
  };

  const stats = [
    {
      icon: Clock,
      label: "وقت الاستخدام",
      value: subscription?.usage_hours || "0",
      unit: "ساعة",
      color: "#00FF94"
    },
    {
      icon: HardDrive,
      label: "التخزين",
      value: subscription?.storage_used || "0",
      unit: `/ ${subscription?.storage_limit || '32'} GB`,
      progress: ((subscription?.storage_used || 0) / (subscription?.storage_limit || 32)) * 100,
      color: "#06B6D4"
    },
    {
      icon: Cpu,
      label: "استخدام المعالج",
      value: "45",
      unit: "%",
      progress: 45,
      color: "#8B5CF6"
    },
    {
      icon: Activity,
      label: "الأجهزة النشطة",
      value: subscription?.active_devices || "0",
      unit: `/ ${subscription?.max_devices || '1'}`,
      color: "#FFB020"
    }
  ];

  const sidebarLinks = [
    { icon: LayoutDashboard, label: "لوحة التحكم", href: "/dashboard", active: true },
    { icon: Smartphone, label: "أجهزتي", href: "/dashboard/devices" },
    { icon: CreditCard, label: "الاشتراك", href: "/dashboard/subscription" },
    { icon: Settings, label: "الإعدادات", href: "/dashboard/settings" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020408] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#00FF94] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020408]">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 glass h-16 flex items-center justify-between px-4">
        <button onClick={() => setSidebarOpen(true)} data-testid="mobile-sidebar-btn">
          <Menu className="w-6 h-6 text-white" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#00FF94] flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold text-white">DroidBox</span>
        </Link>
        <button data-testid="notifications-btn">
          <Bell className="w-6 h-6 text-[#94A3B8]" />
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`fixed top-0 right-0 bottom-0 w-64 bg-[#0B0F17] border-l border-white/5 z-50 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:transform-none`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#00FF94] flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-black" />
              </div>
              <span className="text-2xl font-bold text-white">DroidBox</span>
            </Link>
            <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6">
            <ul className="space-y-2">
              {sidebarLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.href}
                    className={`sidebar-link ${link.active ? 'active' : ''}`}
                    data-testid={`sidebar-link-${index}`}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#131824] flex items-center justify-center">
                <User className="w-5 h-5 text-[#94A3B8]" />
              </div>
              <div>
                <p className="text-white font-medium">{user?.name}</p>
                <p className="text-[#64748B] text-sm">{user?.email}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-[#FF3B30] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10"
              onClick={handleLogout}
              data-testid="logout-btn"
            >
              <LogOut className="w-5 h-5 ml-2" />
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:mr-64 pt-20 lg:pt-0">
        <div className="p-6 lg:p-10">
          {/* Header */}
          <div className="mb-10">
            <motion.h1 
              className="text-3xl lg:text-4xl font-bold text-white mb-2"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              مرحباً، {user?.name?.split(' ')[0]} 👋
            </motion.h1>
            <p className="text-[#94A3B8]">إليك ملخص حسابك اليوم</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="stats-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                data-testid={`stat-card-${index}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                </div>
                <p className="text-[#94A3B8] text-sm mb-1">{stat.label}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">{stat.value}</span>
                  <span className="text-[#64748B]">{stat.unit}</span>
                </div>
                {stat.progress !== undefined && (
                  <Progress value={stat.progress} className="mt-3 h-1.5 bg-white/5" style={{ '--progress-color': stat.color }} />
                )}
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {/* Connect to Device */}
            <motion.div
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">اتصل بجهازك</h3>
                  <p className="text-[#94A3B8]">افتح جهاز الأندرويد الافتراضي الخاص بك</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-[#00FF94]/10 flex items-center justify-center">
                  <Smartphone className="w-7 h-7 text-[#00FF94]" />
                </div>
              </div>
              <Button 
                className="w-full bg-[#00FF94] text-black font-bold rounded-xl py-6 hover:shadow-[0_0_20px_rgba(0,255,148,0.4)] transition-all hover:scale-[1.02]"
                data-testid="connect-device-btn"
              >
                <ExternalLink className="w-5 h-5 ml-2" />
                فتح الجهاز
              </Button>
            </motion.div>

            {/* Subscription Status */}
            <motion.div
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">حالة الاشتراك</h3>
                  <p className="text-[#94A3B8]">
                    {subscription ? `خطة ${subscription.plan_name}` : 'لم يتم الاشتراك بعد'}
                  </p>
                </div>
                <span className={`status-badge ${subscription?.status === 'active' ? 'active' : 'pending'}`}>
                  {subscription?.status === 'active' ? 'نشط' : 'غير نشط'}
                </span>
              </div>
              {subscription ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#94A3B8]">تاريخ التجديد</span>
                    <span className="text-white">{new Date(subscription.renewal_date).toLocaleDateString('ar-SA')}</span>
                  </div>
                  <Link to="/dashboard/subscription">
                    <Button 
                      variant="outline"
                      className="w-full bg-white/5 text-white border-white/10 rounded-xl py-6 hover:bg-white/10"
                      data-testid="manage-subscription-btn"
                    >
                      إدارة الاشتراك
                      <ChevronRight className="w-5 h-5 mr-2" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link to="/#pricing">
                  <Button 
                    className="w-full bg-[#6366F1] text-white font-bold rounded-xl py-6 hover:bg-[#4F46E5] transition-all"
                    data-testid="subscribe-btn"
                  >
                    اشترك الآن
                    <ChevronRight className="w-5 h-5 mr-2" />
                  </Button>
                </Link>
              )}
            </motion.div>
          </div>

          {/* Recent Activity */}
          <motion.div
            className="feature-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h3 className="text-xl font-bold text-white mb-6">النشاط الأخير</h3>
            <div className="space-y-4">
              {[
                { action: "تسجيل دخول ناجح", time: "منذ 5 دقائق", device: "Chrome - Windows" },
                { action: "بدء جلسة RDP", time: "منذ ساعة", device: "Android 14" },
                { action: "تحديث الإعدادات", time: "منذ يومين", device: "Chrome - MacOS" }
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <div>
                    <p className="text-white font-medium">{activity.action}</p>
                    <p className="text-[#64748B] text-sm">{activity.device}</p>
                  </div>
                  <span className="text-[#94A3B8] text-sm">{activity.time}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
