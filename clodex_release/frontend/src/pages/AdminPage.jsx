import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut,
  Search,
  MoreVertical,
  TrendingUp,
  DollarSign,
  Activity,
  Menu,
  X,
  User,
  ChevronDown
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!storedUser || !token) {
      navigate('/login');
      return;
    }
    
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    
    setUser(parsedUser);
    fetchData(token);
  }, [navigate]);

  const fetchData = async (token) => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        axios.get(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('خطأ في جلب البيانات');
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

  const handleUserAction = async (userId, action) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API}/admin/users/${userId}/${action}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('تم التحديث بنجاح');
      fetchData(token);
    } catch (error) {
      toast.error('خطأ في تنفيذ العملية');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const dashboardStats = [
    {
      icon: Users,
      label: "إجمالي المستخدمين",
      value: stats.total_users || 0,
      change: "+12%",
      color: "#00FF94"
    },
    {
      icon: CreditCard,
      label: "الاشتراكات النشطة",
      value: stats.active_subscriptions || 0,
      change: "+8%",
      color: "#06B6D4"
    },
    {
      icon: DollarSign,
      label: "الإيرادات الشهرية",
      value: `$${stats.monthly_revenue || 0}`,
      change: "+23%",
      color: "#8B5CF6"
    },
    {
      icon: Activity,
      label: "الأجهزة النشطة",
      value: stats.active_devices || 0,
      change: "+5%",
      color: "#FFB020"
    }
  ];

  const sidebarLinks = [
    { icon: LayoutDashboard, label: "لوحة التحكم", href: "/admin", active: true },
    { icon: Users, label: "المستخدمون", href: "/admin/users" },
    { icon: CreditCard, label: "الاشتراكات", href: "/admin/subscriptions" },
    { icon: Settings, label: "الإعدادات", href: "/admin/settings" }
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
        <button onClick={() => setSidebarOpen(true)} data-testid="admin-mobile-sidebar-btn">
          <Menu className="w-6 h-6 text-white" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#00FF94] flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold text-white">Admin</span>
        </Link>
        <div className="w-6" />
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
              <div>
                <span className="text-xl font-bold text-white block">DroidBox</span>
                <span className="text-xs text-[#00FF94]">Admin Panel</span>
              </div>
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
                    data-testid={`admin-sidebar-link-${index}`}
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
              <div className="w-10 h-10 rounded-full bg-[#00FF94]/20 flex items-center justify-center">
                <User className="w-5 h-5 text-[#00FF94]" />
              </div>
              <div>
                <p className="text-white font-medium">{user?.name}</p>
                <p className="text-[#00FF94] text-xs">مسؤول</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-[#FF3B30] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10"
              onClick={handleLogout}
              data-testid="admin-logout-btn"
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
              لوحة تحكم المسؤول
            </motion.h1>
            <p className="text-[#94A3B8]">إدارة المستخدمين والاشتراكات</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {dashboardStats.map((stat, index) => (
              <motion.div
                key={index}
                className="stats-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                data-testid={`admin-stat-${index}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                  <div className="flex items-center gap-1 text-[#00FF94] text-sm">
                    <TrendingUp className="w-4 h-4" />
                    {stat.change}
                  </div>
                </div>
                <p className="text-[#94A3B8] text-sm mb-1">{stat.label}</p>
                <span className="text-3xl font-bold text-white">{stat.value}</span>
              </motion.div>
            ))}
          </div>

          {/* Users Table */}
          <motion.div
            className="feature-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h3 className="text-xl font-bold text-white">المستخدمون</h3>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                <Input
                  type="text"
                  placeholder="بحث..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 w-full md:w-64 bg-black/20 border-white/10 text-white placeholder:text-[#64748B]"
                  data-testid="admin-search-input"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>المستخدم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الخطة</th>
                    <th>الحالة</th>
                    <th>تاريخ التسجيل</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, index) => (
                    <tr key={u.id} data-testid={`user-row-${index}`}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#131824] flex items-center justify-center">
                            <User className="w-5 h-5 text-[#94A3B8]" />
                          </div>
                          <span className="text-white font-medium">{u.name}</span>
                        </div>
                      </td>
                      <td className="text-[#94A3B8]">{u.email}</td>
                      <td className="text-white">{u.plan || 'لا يوجد'}</td>
                      <td>
                        <span className={`status-badge ${u.status === 'active' ? 'active' : u.status === 'pending' ? 'pending' : 'expired'}`}>
                          {u.status === 'active' ? 'نشط' : u.status === 'pending' ? 'معلق' : 'غير نشط'}
                        </span>
                      </td>
                      <td className="text-[#94A3B8]">{new Date(u.created_at).toLocaleDateString('ar-SA')}</td>
                      <td>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-[#94A3B8] hover:text-white">
                              <MoreVertical className="w-5 h-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[#0B0F17] border-white/10">
                            <DropdownMenuItem 
                              className="text-white hover:bg-white/5 cursor-pointer"
                              onClick={() => handleUserAction(u.id, 'activate')}
                            >
                              تفعيل
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-white hover:bg-white/5 cursor-pointer"
                              onClick={() => handleUserAction(u.id, 'suspend')}
                            >
                              تعليق
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                              onClick={() => handleUserAction(u.id, 'delete')}
                            >
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-[#94A3B8]">لا يوجد مستخدمون</p>
                </div>
              )}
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
