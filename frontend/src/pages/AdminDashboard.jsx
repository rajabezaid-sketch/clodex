import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Cloud, 
  LayoutDashboard, 
  Package, 
  FolderOpen, 
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  Search,
  MoreVertical,
  Download,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  Upload,
  Image,
  Megaphone,
  Server,
  Loader2,
  Save,
  Power,
  PowerOff,
  RefreshCw,
  History,
  ArrowUpCircle,
  HardDrive,
  Database,
  Shield,
  RotateCcw,
  FileArchive,
  Wifi,
  WifiOff,
  AlertTriangle,
  ChevronRight,
  Play,
  FileQuestion,
  Mail,
  ExternalLink,
  Smartphone,
  Key,
  Globe,
  Lock,
  Palette,
  Bell,
  Copy,
  Monitor,
  Users,
  UserPlus,
  UserCog,
  UserX,
  ShieldCheck,
  Sun,
  Moon,
  BarChart3,
  Globe2,
  MousePointerClick,
  TrendingDown,
  Calendar,
  MapPin,
  Link2,
  Crown
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useTheme } from '../context/ThemeContext';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../components/ui/dialog";
import { adminAPI, publicAPI } from '../services/api';
import { toast } from 'sonner';
import { getSoftwareIcon } from '../data/softwareIcons';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  
  // Data states
  const [stats, setStats] = useState({
    total_software: 0,
    total_downloads: 0,
    total_categories: 0,
    total_comments: 0,
    pending_comments: 0,
    total_ads: 0,
    active_ads: 0,
    total_apks: 0,
    total_apk_downloads: 0,
    total_app_categories: 0
  });
  const [softwareList, setSoftwareList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [comments, setComments] = useState([]);
  const [ads, setAds] = useState([]);
  const [requests, setRequests] = useState([]);
  const [aiSettings, setAiSettings] = useState({ enabled: false, model: 'gpt-4o', provider: 'openai' });
  
  // System states
  const [storageServers, setStorageServers] = useState([]);
  const [backups, setBackups] = useState([]);
  const [siteUpdates, setSiteUpdates] = useState([]);
  const [siteInfo, setSiteInfo] = useState({ version: '1.0.0' });
  
  // Site Settings states
  const [siteSettings, setSiteSettings] = useState({
    general: {},
    security: {},
    email: {}
  });
  const [twoFAStatus, setTwoFAStatus] = useState({
    enabled: false,
    methods: [],
    totp_configured: false
  });
  const [showTOTPSetup, setShowTOTPSetup] = useState(false);
  const [totpSetupData, setTotpSetupData] = useState(null);
  const [trustedDevices, setTrustedDevices] = useState([]);
  
  // User Management states
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: '', email: '', password: '', role: 'editor', is_active: true
  });
  
  // Analytics states
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsDays, setAnalyticsDays] = useState(30);
  
  // Activity Log states
  const [activityLogs, setActivityLogs] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityFilter, setActivityFilter] = useState({ action: '', resource_type: '' });
  const [activityPage, setActivityPage] = useState(1);
  const [activityTotal, setActivityTotal] = useState(0);
  
  // UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [commentFilter, setCommentFilter] = useState('all');
  const [settingsTab, setSettingsTab] = useState('general');
  
  // Modal states
  const [showSoftwareModal, setShowSoftwareModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [recentUpdates, setRecentUpdates] = useState([]);
  const [testingServer, setTestingServer] = useState(null);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [applyingUpdate, setApplyingUpdate] = useState(null);
  
  // User permissions state
  const [userPermissions, setUserPermissions] = useState([]);
  const [userRole, setUserRole] = useState('');
  
  // Check if user has a specific permission
  const hasPermission = (permission) => {
    if (userRole === 'super_admin') return true;
    if (userPermissions.includes('*')) return true;
    return userPermissions.includes(permission);
  };
  
  // Check if user can access a section
  const canAccess = {
    dashboard: true, // Everyone can see dashboard
    software: hasPermission('software.view'),
    categories: hasPermission('categories.view'),
    comments: hasPermission('comments.view'),
    ads: hasPermission('ads.view'),
    requests: hasPermission('requests.view'),
    users: hasPermission('users.view'),
    system: hasPermission('system.view'),
    settings: hasPermission('settings.view'),
    analytics: hasPermission('analytics.view'),
  };
  
  // Check if user can perform action
  const canCreate = (resource) => hasPermission(`${resource}.create`);
  const canEdit = (resource) => hasPermission(`${resource}.edit`);
  const canDelete = (resource) => hasPermission(`${resource}.delete`);
  const canModerate = () => hasPermission('comments.moderate');
  const canManageRequests = () => hasPermission('requests.manage');
  const canManageSystem = () => hasPermission('system.manage');

  // Form states
  const [softwareForm, setSoftwareForm] = useState({
    name: '', slug: '', description: '', long_description: '',
    category: '', category_name: '', version: '', size: '',
    image: '', gallery: [], download_links: [{ name: 'Direct Download', url: '', type: 'direct', size: '' }],
    requirements: [], license: 'Free', os: 'Windows', file_name: '', tags: [], featured: false,
    torrent_magnet: ''
  });
  
  const [versionForm, setVersionForm] = useState({
    version: '', size: '', file_name: '', 
    download_links: [{ name: 'Direct Download', url: '', type: 'direct', size: '' }],
    changelog: '',
    torrent_magnet: ''
  });
  
  const [adForm, setAdForm] = useState({
    name: '', type: 'banner', position: 'header_banner',
    image_url: '', link: '', adsense_code: '', enabled: true
  });
  
  const [categoryForm, setCategoryForm] = useState({
    name: '', slug: '', icon: 'Monitor'
  });
  
  const [storageForm, setStorageForm] = useState({
    name: '', type: 's3', endpoint: '', access_key: '', secret_key: '',
    bucket: '', port: null, base_path: '/', is_default: false, extra_config: {}
  });
  
  const [updateForm, setUpdateForm] = useState({
    version: '', changelog: '', notes: '', file: null
  });

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    const token = localStorage.getItem('adminToken');
    
    if (!storedAdmin || !token) {
      navigate('/cp-admin-2024/login');
      return;
    }
    
    const adminData = JSON.parse(storedAdmin);
    setAdmin(adminData);
    
    // Set user permissions from stored admin data
    if (adminData.role) {
      setUserRole(adminData.role);
    }
    if (adminData.permissions) {
      setUserPermissions(adminData.permissions);
    }
    
    fetchAllData();
  }, [navigate]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [statsData, softwareData, categoriesData, commentsData, adsData, aiSettingsData, updatesData, storageData, backupsData, siteUpdatesData, siteInfoData, requestsData, settingsData, twoFAData, devicesData, usersData, rolesData] = await Promise.all([
        adminAPI.getStats(),
        publicAPI.getSoftware(),
        publicAPI.getCategories(),
        adminAPI.getAllComments(),
        adminAPI.getAllAds().catch(() => []),
        adminAPI.getAISettings().catch(() => ({ enabled: false, model: 'gpt-4o', provider: 'openai' })),
        adminAPI.getRecentUpdates().catch(() => []),
        adminAPI.getStorageServers().catch(() => []),
        adminAPI.getBackups().catch(() => []),
        adminAPI.getSiteUpdates().catch(() => []),
        adminAPI.getSiteInfo().catch(() => ({ version: '1.0.0' })),
        adminAPI.getRequests().catch(() => []),
        adminAPI.getSiteSettings().catch(() => ({ general: {}, security: {}, email: {} })),
        adminAPI.get2FAStatus().catch(() => ({ enabled: false, methods: [], totp_configured: false })),
        adminAPI.getTrustedDevices().catch(() => []),
        adminAPI.getUsers().catch(() => []),
        adminAPI.getRoles().catch(() => ({ roles: [] }))
      ]);
      
      setStats(statsData);
      setSoftwareList(softwareData);
      setCategories(categoriesData);
      setComments(commentsData);
      setAds(adsData);
      setAiSettings(aiSettingsData);
      setRecentUpdates(updatesData);
      setStorageServers(storageData);
      setBackups(backupsData);
      setSiteUpdates(siteUpdatesData);
      setSiteInfo(siteInfoData);
      setRequests(requestsData);
      setSiteSettings(settingsData);
      setTwoFAStatus(twoFAData);
      setTrustedDevices(devicesData);
      setUsers(usersData);
      setRoles(rolesData.roles || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    toast.success('Logged out successfully');
    navigate('/');
  };

  // ============ Software Functions ============
  
  const openSoftwareModal = (software = null) => {
    if (software) {
      setEditingItem(software);
      setSoftwareForm({
        name: software.name || '',
        slug: software.slug || '',
        description: software.description || '',
        long_description: software.long_description || '',
        category: software.category || '',
        category_name: software.category_name || '',
        version: software.version || '',
        size: software.size || '',
        image: software.image || '',
        gallery: software.gallery || [],
        download_links: software.download_links?.length > 0 
          ? software.download_links 
          : [{ name: 'Direct Download', url: '', type: 'direct', size: '' }],
        requirements: software.requirements || [],
        license: software.license || 'Free',
        os: software.os || 'Windows',
        file_name: software.file_name || '',
        tags: software.tags || [],
        featured: software.featured || false,
        torrent_magnet: software.torrent_magnet || ''
      });
    } else {
      setEditingItem(null);
      setSoftwareForm({
        name: '', slug: '', description: '', long_description: '',
        category: '', category_name: '', version: '', size: '',
        image: '', gallery: [], download_links: [{ name: 'Direct Download', url: '', type: 'direct', size: '' }],
        requirements: [], license: 'Free', os: 'Windows', file_name: '', tags: [], featured: false,
        torrent_magnet: ''
      });
    }
    setShowSoftwareModal(true);
  };

  const handleSaveSoftware = async () => {
    if (!softwareForm.name || !softwareForm.slug || !softwareForm.category) {
      toast.error('Please fill in required fields (Name, Slug, Category)');
      return;
    }
    
    setSaving(true);
    try {
      if (editingItem) {
        await adminAPI.updateSoftware(editingItem.id, softwareForm);
        toast.success('Software updated successfully');
      } else {
        await adminAPI.createSoftware(softwareForm);
        toast.success('Software created successfully');
      }
      setShowSoftwareModal(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to save software');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSoftware = async (id) => {
    if (!window.confirm('Are you sure you want to delete this software?')) return;
    
    try {
      await adminAPI.deleteSoftware(id);
      toast.success('Software deleted');
      setSoftwareList(softwareList.filter(s => s.id !== id));
    } catch (error) {
      toast.error('Failed to delete software');
    }
  };

  const handleImageUpload = async (e, field = 'image') => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const result = await adminAPI.uploadFile(file);
      if (field === 'image') {
        setSoftwareForm({ ...softwareForm, image: result.url });
      } else if (field === 'gallery') {
        setSoftwareForm({ ...softwareForm, gallery: [...softwareForm.gallery, result.url] });
      } else if (field === 'ad_image') {
        setAdForm({ ...adForm, image_url: result.url });
      }
      toast.success('Image uploaded');
    } catch (error) {
      toast.error('Failed to upload image');
    }
  };

  const handleGenerateDescription = async () => {
    if (!softwareForm.name || !softwareForm.category_name) {
      toast.error('Please enter software name and category first');
      return;
    }
    
    setGenerating(true);
    try {
      const result = await adminAPI.generateDescription({
        software_name: softwareForm.name,
        category: softwareForm.category_name,
        features: softwareForm.description,
        language: 'en'
      });
      
      if (result.success) {
        setSoftwareForm({ ...softwareForm, long_description: result.description });
        toast.success('Description generated!');
      }
    } catch (error) {
      toast.error('Failed to generate description');
    } finally {
      setGenerating(false);
    }
  };

  // ============ Version Functions ============
  
  const openVersionModal = (software) => {
    setEditingItem(software);
    setVersionForm({
      version: '',
      size: software.size || '',
      file_name: software.file_name || '',
      download_links: [{ name: 'Direct Download', url: '', type: 'direct', size: '' }],
      changelog: '',
      torrent_magnet: ''
    });
    setShowVersionModal(true);
  };

  const handleAddNewVersion = async () => {
    if (!versionForm.version) {
      toast.error('Please enter version number');
      return;
    }
    
    if (!versionForm.download_links.some(link => link.url) && !versionForm.torrent_magnet) {
      toast.error('Please add at least one download link or torrent magnet');
      return;
    }
    
    setSaving(true);
    try {
      await adminAPI.addNewVersion(editingItem.id, {
        version: versionForm.version,
        size: versionForm.size,
        file_name: versionForm.file_name,
        download_links: versionForm.download_links.filter(link => link.url),
        changelog: versionForm.changelog,
        torrent_magnet: versionForm.torrent_magnet
      });
      
      toast.success(`Version ${versionForm.version} added successfully!`);
      setShowVersionModal(false);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to add new version');
    } finally {
      setSaving(false);
    }
  };

  // ============ Comment Functions ============
  
  const handleApproveComment = async (commentId) => {
    try {
      await adminAPI.approveComment(commentId);
      setComments(comments.map(c => c.id === commentId ? { ...c, status: 'approved' } : c));
      toast.success('Comment approved');
    } catch (error) {
      toast.error('Failed to approve comment');
    }
  };

  const handleRejectComment = async (commentId) => {
    try {
      await adminAPI.rejectComment(commentId);
      setComments(comments.map(c => c.id === commentId ? { ...c, status: 'rejected' } : c));
      toast.success('Comment rejected');
    } catch (error) {
      toast.error('Failed to reject comment');
    }
  };

  const handleSetPending = async (commentId) => {
    try {
      await adminAPI.setCommentPending(commentId);
      setComments(comments.map(c => c.id === commentId ? { ...c, status: 'pending' } : c));
      toast.success('Comment moved to pending');
    } catch (error) {
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await adminAPI.deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Failed to delete comment');
    }
  };

  // ============ Ad Functions ============
  
  const openAdModal = (ad = null) => {
    if (ad) {
      setEditingItem(ad);
      setAdForm({
        name: ad.name || '',
        type: ad.type || 'banner',
        position: ad.position || 'header_banner',
        image_url: ad.image_url || '',
        link: ad.link || '',
        adsense_code: ad.adsense_code || '',
        enabled: ad.enabled !== false
      });
    } else {
      setEditingItem(null);
      setAdForm({
        name: '', type: 'banner', position: 'header_banner',
        image_url: '', link: '', adsense_code: '', enabled: true
      });
    }
    setShowAdModal(true);
  };

  const handleSaveAd = async () => {
    if (!adForm.name || !adForm.position) {
      toast.error('Please fill in required fields');
      return;
    }
    
    setSaving(true);
    try {
      if (editingItem) {
        await adminAPI.updateAd(editingItem.id, adForm);
        toast.success('Ad updated');
      } else {
        await adminAPI.createAd(adForm);
        toast.success('Ad created');
      }
      setShowAdModal(false);
      const adsData = await adminAPI.getAllAds();
      setAds(adsData);
    } catch (error) {
      toast.error('Failed to save ad');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAd = async (adId) => {
    try {
      const result = await adminAPI.toggleAd(adId);
      setAds(ads.map(a => a.id === adId ? { ...a, enabled: result.enabled } : a));
      toast.success(result.enabled ? 'Ad enabled' : 'Ad disabled');
    } catch (error) {
      toast.error('Failed to toggle ad');
    }
  };

  const handleDeleteAd = async (adId) => {
    if (!window.confirm('Delete this ad?')) return;
    try {
      await adminAPI.deleteAd(adId);
      setAds(ads.filter(a => a.id !== adId));
      toast.success('Ad deleted');
    } catch (error) {
      toast.error('Failed to delete ad');
    }
  };

  // ============ Category Functions ============
  
  const openCategoryModal = (category = null) => {
    if (category) {
      setEditingItem(category);
      setCategoryForm({
        name: category.name || '',
        slug: category.slug || '',
        icon: category.icon || 'Monitor'
      });
    } else {
      setEditingItem(null);
      setCategoryForm({ name: '', slug: '', icon: 'Monitor' });
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.name || !categoryForm.slug) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setSaving(true);
    try {
      if (editingItem) {
        await adminAPI.updateCategory(editingItem.id, categoryForm);
        toast.success('Category updated');
      } else {
        await adminAPI.createCategory(categoryForm);
        toast.success('Category created');
      }
      setShowCategoryModal(false);
      const categoriesData = await publicAPI.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      toast.error('Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await adminAPI.deleteCategory(categoryId);
      setCategories(categories.filter(c => c.id !== categoryId));
      toast.success('Category deleted');
    } catch (error) {
      toast.error('Failed to delete category');
    }
  };

  // ============ AI Functions ============
  
  const handleToggleAI = async () => {
    try {
      const newSettings = { ...aiSettings, enabled: !aiSettings.enabled };
      await adminAPI.updateAISettings(newSettings);
      setAiSettings(newSettings);
      toast.success(newSettings.enabled ? 'AI enabled' : 'AI disabled');
    } catch (error) {
      toast.error('Failed to update AI settings');
    }
  };

  // ============ Request Functions ============
  
  const handleRequestStatus = async (requestId, status) => {
    try {
      await adminAPI.updateRequest(requestId, status);
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status } : r));
      toast.success(`Request ${status}`);
    } catch (error) {
      toast.error('Failed to update request');
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request?')) return;
    try {
      await adminAPI.deleteRequest(requestId);
      setRequests(prev => prev.filter(r => r.id !== requestId));
      toast.success('Request deleted');
    } catch (error) {
      toast.error('Failed to delete request');
    }
  };

  // ============ Settings Functions ============
  
  const handleSaveGeneralSettings = async () => {
    setSaving(true);
    try {
      await adminAPI.updateGeneralSettings(siteSettings.general);
      toast.success('General settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSecuritySettings = async () => {
    setSaving(true);
    try {
      await adminAPI.updateSecuritySettings(siteSettings.security);
      toast.success('Security settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmailSettings = async () => {
    setSaving(true);
    try {
      await adminAPI.updateEmailSettings(siteSettings.email);
      toast.success('Email settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    try {
      await adminAPI.testEmailSettings();
      toast.success('Test email sent');
    } catch (error) {
      toast.error('Failed to send test email');
    }
  };

  // ============ 2FA Functions ============

  const handleSetupTOTP = async () => {
    try {
      const data = await adminAPI.setupTOTP();
      setTotpSetupData(data);
      setShowTOTPSetup(true);
    } catch (error) {
      toast.error('Failed to setup TOTP');
    }
  };

  const handleVerifyTOTP = async (code) => {
    try {
      const result = await adminAPI.verifyTOTP(code);
      setTwoFAStatus(prev => ({ ...prev, enabled: true, methods: result.methods, totp_configured: true }));
      setShowTOTPSetup(false);
      setTotpSetupData(null);
      toast.success('Authenticator app enabled!');
    } catch (error) {
      toast.error('Invalid code');
    }
  };

  const handleEnableEmail2FA = async () => {
    try {
      const result = await adminAPI.enableEmail2FA();
      setTwoFAStatus(prev => ({ ...prev, enabled: true, methods: result.methods }));
      toast.success('Email 2FA enabled!');
    } catch (error) {
      toast.error('Failed to enable email 2FA');
    }
  };

  const handleDisable2FA = async (method) => {
    if (!window.confirm(`Are you sure you want to disable ${method} 2FA?`)) return;
    try {
      const result = await adminAPI.disable2FA(method);
      setTwoFAStatus(prev => ({ 
        ...prev, 
        methods: result.methods, 
        enabled: result.methods.length > 0,
        totp_configured: method === 'totp' ? false : prev.totp_configured
      }));
      toast.success(`${method} 2FA disabled`);
    } catch (error) {
      toast.error('Failed to disable 2FA');
    }
  };

  const handleRemoveTrustedDevice = async (deviceToken) => {
    try {
      await adminAPI.removeTrustedDevice(deviceToken);
      setTrustedDevices(prev => prev.filter(d => d.device_token !== deviceToken));
      toast.success('Device removed');
    } catch (error) {
      toast.error('Failed to remove device');
    }
  };

  // ============ User Management Functions ============
  
  const openUserModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setUserForm({
        name: user.name,
        email: user.email,
        password: '',
        role: user.role,
        is_active: user.is_active
      });
    } else {
      setEditingUser(null);
      setUserForm({
        name: '', email: '', password: '', role: 'editor', is_active: true
      });
    }
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    if (!userForm.name || !userForm.email || (!editingUser && !userForm.password)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setSaving(true);
    try {
      if (editingUser) {
        const updateData = { 
          name: userForm.name, 
          email: userForm.email, 
          role: userForm.role,
          is_active: userForm.is_active
        };
        if (userForm.password) {
          updateData.password = userForm.password;
        }
        await adminAPI.updateUser(editingUser.id, updateData);
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...updateData } : u));
        toast.success('User updated');
      } else {
        const newUser = await adminAPI.createUser(userForm);
        setUsers(prev => [...prev, newUser]);
        toast.success('User created');
      }
      setShowUserModal(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('User deleted');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete user');
    }
  };

  const handleToggleUserActive = async (userId) => {
    try {
      const result = await adminAPI.toggleUserActive(userId);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: result.is_active } : u));
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to toggle user status');
    }
  };

  const handleResetPassword = async (userId) => {
    if (!window.confirm('This will reset the password and show a temporary one. Continue?')) return;
    try {
      const result = await adminAPI.resetUserPassword(userId);
      alert(`Temporary password: ${result.temporary_password}\n\nPlease share this securely with the user.`);
      toast.success('Password reset');
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  const getRoleBadgeColor = (role) => {
    switch(role) {
      case 'super_admin': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'admin': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'editor': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'moderator': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  // ============ Analytics Functions ============
  
  const loadAnalytics = async (days = 30) => {
    setAnalyticsLoading(true);
    try {
      const data = await adminAPI.getAnalytics(days);
      setAnalytics(data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Load analytics when section changes
  useEffect(() => {
    if (activeSection === 'analytics' && !analytics) {
      loadAnalytics(analyticsDays);
    }
  }, [activeSection]);

  // ============ Activity Log Functions ============
  
  const loadActivityLogs = async (page = 1, filters = {}) => {
    setActivityLoading(true);
    try {
      const params = {
        skip: (page - 1) * 20,
        limit: 20,
        ...filters
      };
      const data = await adminAPI.getActivityLogs(params);
      setActivityLogs(data.logs || []);
      setActivityTotal(data.total || 0);
      setActivityPage(page);
    } catch (error) {
      toast.error('Failed to load activity logs');
    } finally {
      setActivityLoading(false);
    }
  };
  
  // Load activity logs when section changes
  useEffect(() => {
    if (activeSection === 'activity') {
      loadActivityLogs(1, activityFilter);
    }
  }, [activeSection]);

  // ============ Storage Server Functions ============
  
  const openStorageModal = (server = null) => {
    if (server) {
      setEditingItem(server);
      setStorageForm({
        name: server.name || '',
        type: server.type || 's3',
        endpoint: server.endpoint || '',
        access_key: '',
        secret_key: '',
        bucket: server.bucket || '',
        port: server.port || null,
        base_path: server.base_path || '/',
        is_default: server.is_default || false,
        extra_config: server.extra_config || {}
      });
    } else {
      setEditingItem(null);
      setStorageForm({
        name: '', type: 's3', endpoint: '', access_key: '', secret_key: '',
        bucket: '', port: null, base_path: '/', is_default: false, extra_config: {}
      });
    }
    setShowStorageModal(true);
  };

  const handleSaveStorageServer = async () => {
    if (!storageForm.name || !storageForm.endpoint) {
      toast.error('Please fill in required fields');
      return;
    }
    
    setSaving(true);
    try {
      if (editingItem) {
        await adminAPI.updateStorageServer(editingItem.id, storageForm);
        toast.success('Server updated');
      } else {
        await adminAPI.createStorageServer(storageForm);
        toast.success('Server added');
      }
      setShowStorageModal(false);
      const data = await adminAPI.getStorageServers();
      setStorageServers(data);
    } catch (error) {
      toast.error('Failed to save server');
    } finally {
      setSaving(false);
    }
  };

  const handleTestStorageServer = async (serverId) => {
    setTestingServer(serverId);
    try {
      const result = await adminAPI.testStorageServer(serverId);
      if (result.status === 'connected') {
        toast.success('Connection successful!');
      } else if (result.status === 'pending_verification') {
        toast.info('Manual verification required for FTP/SFTP');
      } else {
        toast.error(`Connection failed: ${result.message}`);
      }
      const data = await adminAPI.getStorageServers();
      setStorageServers(data);
    } catch (error) {
      toast.error('Test failed');
    } finally {
      setTestingServer(null);
    }
  };

  const handleSetDefaultServer = async (serverId) => {
    try {
      await adminAPI.setDefaultStorageServer(serverId);
      toast.success('Default server updated');
      const data = await adminAPI.getStorageServers();
      setStorageServers(data);
    } catch (error) {
      toast.error('Failed to set default');
    }
  };

  const handleDeleteStorageServer = async (serverId) => {
    if (!window.confirm('Delete this storage server?')) return;
    try {
      await adminAPI.deleteStorageServer(serverId);
      setStorageServers(storageServers.filter(s => s.id !== serverId));
      toast.success('Server deleted');
    } catch (error) {
      toast.error('Failed to delete server');
    }
  };

  // ============ Backup Functions ============
  
  const handleCreateBackup = async () => {
    setCreatingBackup(true);
    try {
      const result = await adminAPI.createBackup('Manual backup');
      toast.success('Backup started! Check status in the list.');
      // Refresh after a delay
      setTimeout(async () => {
        const data = await adminAPI.getBackups();
        setBackups(data);
        setCreatingBackup(false);
      }, 3000);
    } catch (error) {
      toast.error('Failed to create backup');
      setCreatingBackup(false);
    }
  };

  const handleDownloadBackup = (backupId) => {
    const token = localStorage.getItem('adminToken');
    const url = adminAPI.downloadBackup(backupId);
    // Open download with auth
    window.open(`${url}?token=${token}`, '_blank');
  };

  const handleRestoreBackup = async (backupId) => {
    if (!window.confirm('⚠️ This will restore the site to this backup. Are you sure?')) return;
    
    try {
      const result = await adminAPI.restoreBackup(backupId);
      toast.success('Restore completed! Please refresh the page.');
    } catch (error) {
      toast.error('Restore failed');
    }
  };

  const handleDeleteBackup = async (backupId) => {
    if (!window.confirm('Delete this backup?')) return;
    try {
      await adminAPI.deleteBackup(backupId);
      setBackups(backups.filter(b => b.id !== backupId));
      toast.success('Backup deleted');
    } catch (error) {
      toast.error('Failed to delete backup');
    }
  };

  // ============ Site Update Functions ============
  
  const openUpdateModal = () => {
    setUpdateForm({ version: '', changelog: '', notes: '', file: null });
    setShowUpdateModal(true);
  };

  const handleUploadUpdate = async () => {
    if (!updateForm.version || !updateForm.file) {
      toast.error('Please enter version and select a file');
      return;
    }
    
    setSaving(true);
    try {
      const result = await adminAPI.uploadSiteUpdate(
        updateForm.file,
        updateForm.version,
        updateForm.changelog,
        updateForm.notes
      );
      toast.success('Update uploaded successfully');
      setShowUpdateModal(false);
      const data = await adminAPI.getSiteUpdates();
      setSiteUpdates(data);
    } catch (error) {
      toast.error('Failed to upload update');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyUpdate = async (updateId, createBackup = true) => {
    if (!window.confirm(`⚠️ This will update the site. ${createBackup ? 'A backup will be created first.' : 'NO BACKUP will be created!'} Continue?`)) return;
    
    setApplyingUpdate(updateId);
    try {
      const result = await adminAPI.applySiteUpdate(updateId, createBackup);
      toast.success('Update applied successfully! Please refresh.');
      const [updatesData, infoData, backupsData] = await Promise.all([
        adminAPI.getSiteUpdates(),
        adminAPI.getSiteInfo(),
        adminAPI.getBackups()
      ]);
      setSiteUpdates(updatesData);
      setSiteInfo(infoData);
      setBackups(backupsData);
    } catch (error) {
      toast.error('Update failed: ' + (error.response?.data?.detail || error.message));
    } finally {
      setApplyingUpdate(null);
    }
  };

  const handleRollbackUpdate = async (updateId) => {
    if (!window.confirm('⚠️ This will rollback to the previous version. Continue?')) return;
    
    try {
      const result = await adminAPI.rollbackSiteUpdate(updateId);
      toast.success('Rollback completed! Please refresh.');
      const [updatesData, infoData] = await Promise.all([
        adminAPI.getSiteUpdates(),
        adminAPI.getSiteInfo()
      ]);
      setSiteUpdates(updatesData);
      setSiteInfo(infoData);
    } catch (error) {
      toast.error('Rollback failed');
    }
  };

  // ============ Filtered Data ============
  
  const filteredSoftware = softwareList.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredComments = comments.filter(c => {
    if (commentFilter === 'all') return true;
    return c.status === commentFilter;
  });

  const pendingCount = comments.filter(c => c.status === 'pending').length;
  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length;

  const getSoftwareName = (softwareId) => {
    const sw = softwareList.find(s => s.id === softwareId);
    return sw ? sw.name : 'Unknown';
  };

  const allSidebarLinks = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard', permission: null }, // Everyone
    { icon: BarChart3, label: 'Analytics', id: 'analytics', permission: 'analytics.view' },
    { icon: Package, label: 'Software', id: 'software', permission: 'software.view' },
    { icon: Smartphone, label: 'Android Apps', id: 'apps', permission: 'software.view' },
    { icon: ArrowUpCircle, label: 'Updates', id: 'updates', badge: recentUpdates.length > 0 ? recentUpdates.length : null, permission: 'software.view' },
    { icon: FolderOpen, label: 'Categories', id: 'categories', permission: 'categories.view' },
    { icon: MessageSquare, label: 'Comments', id: 'comments', badge: pendingCount > 0 ? pendingCount : null, permission: 'comments.view' },
    { icon: FileQuestion, label: 'Requests', id: 'requests', badge: pendingRequestsCount > 0 ? pendingRequestsCount : null, permission: 'requests.view' },
    { icon: Megaphone, label: 'Ads', id: 'ads', permission: 'ads.view' },
    { icon: Users, label: 'Users', id: 'users', permission: 'users.view' },
    { icon: History, label: 'Activity Log', id: 'activity', permission: 'system.view' },
    { icon: HardDrive, label: 'System', id: 'system', permission: 'system.view' },
    { icon: Settings, label: 'Settings', id: 'settings', permission: 'settings.view' },
  ];
  
  // Filter sidebar links based on user permissions
  const sidebarLinks = allSidebarLinks.filter(link => {
    if (!link.permission) return true; // No permission required
    return hasPermission(link.permission);
  });

  const storageTypes = [
    { value: 's3', label: 'Amazon S3 / S3-Compatible' },
    { value: 'ftp', label: 'FTP Server' },
    { value: 'sftp', label: 'SFTP Server' },
    { value: 'webdav', label: 'WebDAV' },
    { value: 'custom_api', label: 'Custom API' },
  ];

  const statsCards = [
    { icon: Package, label: 'Windows Software', value: stats.total_software, color: '#3B82F6' },
    { icon: Smartphone, label: 'Android Apps', value: stats.total_apks, color: '#10B981' },
    { icon: Download, label: 'Total Downloads', value: (stats.total_downloads + stats.total_apk_downloads)?.toLocaleString(), color: '#8B5CF6' },
    { icon: FolderOpen, label: 'All Categories', value: stats.total_categories + stats.total_app_categories, color: '#F59E0B' },
    { icon: MessageSquare, label: 'Pending Comments', value: stats.pending_comments, color: '#EF4444' },
  ];

  const adPositions = [
    { value: 'header_banner', label: 'Header Banner (728x90)' },
    { value: 'sidebar_top', label: 'Sidebar Top (300x250)' },
    { value: 'sidebar_bottom', label: 'Sidebar Bottom (300x250)' },
    { value: 'in_content', label: 'In Content (728x90)' },
    { value: 'footer_banner', label: 'Footer Banner (728x90)' },
  ];

  const iconOptions = ['Monitor', 'Shield', 'Video', 'Palette', 'FileText', 'Archive', 'Globe', 'Download', 'Code', 'Music', 'Camera', 'Gamepad'];

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4 bg-[var(--surface)] border-b border-[var(--border-color)]">
        <button onClick={() => setSidebarOpen(true)} data-testid="admin-mobile-menu">
          <Menu className="w-6 h-6 text-[var(--text-primary)]" />
        </button>
        <div className="flex items-center gap-2">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] rounded-lg rotate-6"></div>
            <div className="absolute inset-0 bg-[var(--surface)] rounded-lg flex items-center justify-center">
              <Cloud className="w-5 h-5 text-[#3B82F6]" />
            </div>
          </div>
          <span className="text-lg font-bold text-[var(--text-primary)]">Admin</span>
        </div>
        <div className="w-6" />
      </header>

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 bottom-0 w-72 bg-[var(--surface)] border-r border-[var(--border-color)] z-50 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:transform-none`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] rounded-xl rotate-6"></div>
                <div className="absolute inset-0 bg-[var(--surface)] rounded-xl flex items-center justify-center">
                  <Cloud className="w-6 h-6 text-[#3B82F6]" />
                </div>
              </div>
              <div>
                <span className="text-xl font-bold text-[var(--text-primary)] block">Clodex</span>
                <span className="text-xs text-[var(--primary)]">Admin Panel</span>
              </div>
            </div>
            <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-6 h-6 text-[var(--text-primary)]" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6">
            <ul className="space-y-2">
              {sidebarLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => { setActiveSection(link.id); setSidebarOpen(false); }}
                    className={`sidebar-link w-full ${activeSection === link.id ? 'active' : ''}`}
                    data-testid={`admin-nav-${link.id}`}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                    {link.badge && (
                      <span className="ml-auto px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                        {link.badge}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* AI Toggle */}
          <div className="px-4 py-4 border-t border-[var(--border-color)]">
            <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-highlight)]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--primary)]" />
                <span className="text-sm font-medium text-[var(--text-primary)]">AI Writing</span>
              </div>
              <button
                onClick={handleToggleAI}
                className={`w-12 h-6 rounded-full transition-colors ${aiSettings.enabled ? 'bg-[var(--primary)]' : 'bg-[var(--border-color)]'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${aiSettings.enabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="px-4 pb-4">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-[var(--surface-highlight)] hover:bg-[var(--background)] transition-colors"
            >
              <div className="flex items-center gap-2">
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5 text-[var(--primary)]" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-500" />
                )}
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </span>
              </div>
              <div className={`w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-[var(--primary)]' : 'bg-yellow-500'}`}>
                <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </button>
          </div>

          {/* User Section */}
          <div className="p-4 border-t border-[var(--border-color)]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                <span className="text-[var(--primary)] font-bold">A</span>
              </div>
              <div>
                <p className="text-[var(--text-primary)] font-medium">{admin?.name || 'Admin'}</p>
                <p className="text-xs text-[var(--text-secondary)]">{admin?.email || 'admin@clodex.net'}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start text-red-500 hover:text-red-500 hover:bg-red-500/10"
              onClick={handleLogout}
              data-testid="admin-logout-btn"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 pt-20 lg:pt-0">
        <div className="p-6 lg:p-10">
          
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <>
              <div className="mb-10">
                <motion.h1 
                  className="text-3xl font-bold text-[var(--text-primary)] mb-2"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  Welcome to Dashboard
                </motion.h1>
                <p className="text-[var(--text-secondary)]">Manage your software and content</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {statsCards.map((stat, index) => (
                  <motion.div
                    key={index}
                    className="stats-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                        <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                      </div>
                      <TrendingUp className="w-5 h-5 text-green-500" />
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                    <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-4 gap-6">
                <button onClick={() => { setActiveSection('software'); openSoftwareModal(); }} className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors text-left">
                  <Plus className="w-8 h-8 text-[var(--primary)] mb-3" />
                  <h3 className="font-bold text-[var(--text-primary)]">Add Software</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Add new software to the library</p>
                </button>
                <button onClick={() => setActiveSection('apps')} className="p-6 rounded-xl bg-[var(--surface)] border border-green-500/20 hover:border-green-500/50 transition-colors text-left">
                  <Plus className="w-8 h-8 text-green-500 mb-3" />
                  <h3 className="font-bold text-[var(--text-primary)]">Add Android App</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Add new APK to the library</p>
                </button>
                <button onClick={() => setActiveSection('comments')} className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors text-left relative">
                  {pendingCount > 0 && (
                    <span className="absolute top-4 right-4 px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                      {pendingCount} pending
                    </span>
                  )}
                  <MessageSquare className="w-8 h-8 text-[var(--primary)] mb-3" />
                  <h3 className="font-bold text-[var(--text-primary)]">Review Comments</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Approve or reject comments</p>
                </button>
                <button onClick={() => setActiveSection('ads')} className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors text-left">
                  <Megaphone className="w-8 h-8 text-[var(--primary)] mb-3" />
                  <h3 className="font-bold text-[var(--text-primary)]">Manage Ads</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Configure ad placements</p>
                </button>
              </div>
            </>
          )}

          {/* Analytics Section */}
          {activeSection === 'analytics' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Analytics Dashboard</h1>
                  <p className="text-[var(--text-secondary)]">Track visitors, downloads, and performance</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={analyticsDays}
                    onChange={(e) => {
                      setAnalyticsDays(Number(e.target.value));
                      loadAnalytics(Number(e.target.value));
                    }}
                    className="h-10 px-3 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] text-[var(--text-primary)]"
                  >
                    <option value={7}>Last 7 days</option>
                    <option value={30}>Last 30 days</option>
                    <option value={90}>Last 90 days</option>
                  </select>
                  <Button variant="outline" onClick={() => loadAnalytics(analyticsDays)} disabled={analyticsLoading}>
                    <RefreshCw className={`w-4 h-4 ${analyticsLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>

              {analyticsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                </div>
              ) : analytics ? (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <Eye className="w-5 h-5 text-blue-500" />
                        </div>
                        <span className="text-sm text-[var(--text-secondary)]">Total Visitors</span>
                      </div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{analytics.total_visitors?.toLocaleString() || 0}</p>
                      <p className="text-xs text-green-500">+{analytics.visitors_today || 0} today</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                          <MousePointerClick className="w-5 h-5 text-purple-500" />
                        </div>
                        <span className="text-sm text-[var(--text-secondary)]">Page Views</span>
                      </div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{analytics.total_page_views?.toLocaleString() || 0}</p>
                      <p className="text-xs text-green-500">+{analytics.page_views_today || 0} today</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                          <Download className="w-5 h-5 text-green-500" />
                        </div>
                        <span className="text-sm text-[var(--text-secondary)]">Total Downloads</span>
                      </div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{analytics.total_downloads?.toLocaleString() || 0}</p>
                      <p className="text-xs text-green-500">+{analytics.downloads_today || 0} today</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-orange-500" />
                        </div>
                        <span className="text-sm text-[var(--text-secondary)]">Avg/Day</span>
                      </div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">
                        {Math.round((analytics.total_visitors || 0) / analyticsDays)}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">visitors</p>
                    </div>
                  </div>

                  {/* Charts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Daily Visitors Chart */}
                    <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5" /> Daily Traffic
                      </h3>
                      <div className="space-y-2">
                        {analytics.daily_stats?.slice(-10).map((day, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-xs text-[var(--text-muted)] w-20">{day.date?.slice(5)}</span>
                            <div className="flex-1 h-6 bg-[var(--background)] rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                                style={{ width: `${Math.min(100, ((day.unique_visitors || 0) / Math.max(...analytics.daily_stats.map(d => d.unique_visitors || 1))) * 100)}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-[var(--text-primary)] w-12 text-right">{day.unique_visitors || 0}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Top Countries */}
                    <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                        <Globe2 className="w-5 h-5" /> Top Countries
                      </h3>
                      <div className="space-y-3">
                        {analytics.top_countries?.slice(0, 8).map((country, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-[var(--text-muted)]" />
                              <span className="text-[var(--text-primary)]">{country.country}</span>
                            </div>
                            <Badge variant="secondary">{country.count}</Badge>
                          </div>
                        ))}
                        {(!analytics.top_countries || analytics.top_countries.length === 0) && (
                          <p className="text-sm text-[var(--text-muted)]">No data yet</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Referrers */}
                    <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                        <Link2 className="w-5 h-5" /> Traffic Sources
                      </h3>
                      <div className="space-y-3">
                        {analytics.top_referrers?.slice(0, 6).map((ref, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <span className="text-sm text-[var(--text-secondary)] truncate max-w-[200px]">
                              {ref.referrer || 'Direct'}
                            </span>
                            <Badge variant="secondary">{ref.count}</Badge>
                          </div>
                        ))}
                        {(!analytics.top_referrers || analytics.top_referrers.length === 0) && (
                          <p className="text-sm text-[var(--text-muted)]">No referrer data yet</p>
                        )}
                      </div>
                    </div>

                    {/* Top Downloads */}
                    <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                        <Download className="w-5 h-5" /> Top Downloads
                      </h3>
                      <div className="space-y-3">
                        {analytics.top_software?.slice(0, 6).map((sw, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <span className="text-sm text-[var(--text-primary)]">{sw.name}</span>
                            <Badge className="bg-green-500/10 text-green-500">{sw.count}</Badge>
                          </div>
                        ))}
                        {(!analytics.top_software || analytics.top_software.length === 0) && (
                          <p className="text-sm text-[var(--text-muted)]">No download data yet</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20">
                  <BarChart3 className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
                  <p className="text-[var(--text-secondary)]">Click refresh to load analytics</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Software Section */}
          {activeSection === 'software' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Software Management</h1>
                  <p className="text-[var(--text-secondary)]">Add, edit, or remove software</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
                    <Input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  {canCreate('software') && (
                    <Button className="rounded-lg" onClick={() => openSoftwareModal()} data-testid="add-software-btn">
                      <Plus className="w-5 h-5 mr-2" />
                      Add Software
                    </Button>
                  )}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Software</th>
                        <th>Category</th>
                        <th>Version</th>
                        <th>Downloads</th>
                        <th>Featured</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSoftware.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-[var(--surface-highlight)]">
                                <img src={item.image || 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=100'} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <p className="font-medium text-[var(--text-primary)]">{item.name}</p>
                                <p className="text-xs text-[var(--text-secondary)]">{item.size}</p>
                              </div>
                            </div>
                          </td>
                          <td><Badge variant="secondary">{item.category_name}</Badge></td>
                          <td className="text-[var(--text-secondary)]">{item.version}</td>
                          <td className="text-[var(--text-secondary)]">{(item.downloads || 0).toLocaleString()}</td>
                          <td>{item.featured && <Badge className="bg-yellow-500/10 text-yellow-600">Featured</Badge>}</td>
                          <td>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon"><MoreVertical className="w-5 h-5" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-[var(--surface)] border-[var(--border-color)]">
                                <DropdownMenuItem onClick={() => window.open(`/software/${item.slug}`, '_blank')} className="cursor-pointer">
                                  <Eye className="w-4 h-4 mr-2" />View
                                </DropdownMenuItem>
                                {canEdit('software') && (
                                  <>
                                    <DropdownMenuItem onClick={() => openVersionModal(item)} className="cursor-pointer text-green-600">
                                      <ArrowUpCircle className="w-4 h-4 mr-2" />New Version
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => openSoftwareModal(item)} className="cursor-pointer">
                                      <Edit className="w-4 h-4 mr-2" />Edit
                                    </DropdownMenuItem>
                                  </>
                                )}
                                {canDelete('software') && (
                                  <DropdownMenuItem onClick={() => handleDeleteSoftware(item.id)} className="cursor-pointer text-red-500">
                                    <Trash2 className="w-4 h-4 mr-2" />Delete
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredSoftware.length === 0 && (
                    <div className="text-center py-10 text-[var(--text-secondary)]">
                      No software found. Add your first software!
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Android Apps Section */}
          {activeSection === 'apps' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Android Apps Management</h1>
                  <p className="text-[var(--text-secondary)]">Manage your Android applications</p>
                </div>
                <div className="flex gap-2">
                  {canCreate('software') && (
                    <Button onClick={() => window.open('/apps', '_blank')}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Apps Page
                    </Button>
                  )}
                  <Button variant="outline" onClick={fetchAllData}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[var(--surface)] border border-green-500/20">
                <div className="text-center py-12">
                  <Smartphone className="w-16 h-16 text-green-500 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Android Apps Management</h3>
                  <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
                    Manage Android applications through the API or add app management interface here.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
                    <div className="p-4 rounded-lg bg-[var(--background)] border border-green-500/20">
                      <h4 className="font-bold text-[var(--text-primary)] mb-2">📝 To Add an App:</h4>
                      <ul className="text-sm text-[var(--text-secondary)] space-y-1">
                        <li>• Use POST /api/admin/apks</li>
                        <li>• Include: name, slug, package_name</li>
                        <li>• Set category and version</li>
                        <li>• Add download links</li>
                      </ul>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-[var(--background)] border border-green-500/20">
                      <h4 className="font-bold text-[var(--text-primary)] mb-2">🏷️ App Categories:</h4>
                      <ul className="text-sm text-[var(--text-secondary)] space-y-1">
                        <li>• Games 🎮</li>
                        <li>• Social 💬</li>
                        <li>• Tools 🔧</li>
                        <li>• Entertainment 🎬</li>
                        <li>• And 6 more categories...</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 max-w-2xl mx-auto">
                    <div className="flex items-start gap-3">
                      <div className="text-blue-500 mt-0.5">ℹ️</div>
                      <div className="text-left text-sm">
                        <p className="font-medium text-[var(--text-primary)] mb-1">Backend API is Ready</p>
                        <p className="text-[var(--text-secondary)]">
                          All Android app management APIs are functional. You can add, edit, and delete apps through the API endpoints. 
                          A full UI interface can be added here similar to the Software section.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex gap-3 justify-center">
                    <Button onClick={() => window.open('/apps', '_blank')} variant="outline">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Apps Page
                    </Button>
                    <Button onClick={() => window.open('/apps/category/games', '_blank')} className="bg-green-500 hover:bg-green-600">
                      <Smartphone className="w-4 h-4 mr-2" />
                      Browse Categories
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Updates Section */}
          {activeSection === 'updates' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Software Updates</h1>
                  <p className="text-[var(--text-secondary)]">Manage version updates for your software</p>
                </div>
                <Button variant="outline" onClick={fetchAllData}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {/* Recent Updates */}
              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] mb-6">
                <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-[var(--primary)]" />
                  Recent Updates
                </h2>
                
                {recentUpdates.length > 0 ? (
                  <div className="space-y-3">
                    {recentUpdates.map((update) => (
                      <div key={update.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <ArrowUpCircle className="w-5 h-5 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{update.software_name}</p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {update.old_version} → <span className="text-green-500 font-medium">{update.new_version}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-[var(--text-secondary)]">
                            {new Date(update.created_at).toLocaleDateString()}
                          </p>
                          {update.changelog && (
                            <p className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">{update.changelog}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[var(--text-secondary)]">
                    <History className="w-12 h-12 mx-auto mb-3 text-[var(--text-muted)]" />
                    <p>No updates yet</p>
                    <p className="text-sm text-[var(--text-muted)] mt-1">Upload a new version from the Software section</p>
                  </div>
                )}
              </div>

              {/* Software List for Quick Update */}
              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Quick Update</h2>
                <p className="text-sm text-[var(--text-secondary)] mb-4">Select a software to upload a new version</p>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {softwareList.map((item) => (
                    <div 
                      key={item.id}
                      className="p-4 rounded-lg bg-[var(--background)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-[var(--surface-highlight)]">
                          <img src={item.image || 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=100'} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[var(--text-primary)] truncate">{item.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">Current: v{item.version}</p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => openVersionModal(item)}
                      >
                        <ArrowUpCircle className="w-4 h-4 mr-1" />
                        Upload New Version
                      </Button>
                    </div>
                  ))}
                </div>
                
                {softwareList.length === 0 && (
                  <div className="text-center py-8 text-[var(--text-secondary)]">
                    No software to update. Add software first.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Comments Section */}
          {activeSection === 'comments' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Comments Management</h1>
                <p className="text-[var(--text-secondary)]">Review and moderate comments for software and apps</p>
              </div>

              <div className="flex gap-2 mb-6 flex-wrap">
                {['all', 'pending', 'approved', 'rejected'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setCommentFilter(filter)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      commentFilter === filter 
                        ? filter === 'pending' ? 'bg-yellow-500 text-white'
                        : filter === 'approved' ? 'bg-green-500 text-white'
                        : filter === 'rejected' ? 'bg-red-500 text-white'
                        : 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-highlight)]'
                    }`}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)} ({filter === 'all' ? comments.length : comments.filter(c => c.status === filter).length})
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {filteredComments.map((comment) => (
                  <div 
                    key={comment.id} 
                    className={`p-4 rounded-xl bg-[var(--surface)] border ${
                      comment.status === 'pending' ? 'border-yellow-500/50' 
                      : comment.status === 'rejected' ? 'border-red-500/50' 
                      : 'border-[var(--border-color)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                            <span className="text-[var(--primary)] font-bold">{comment.name?.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{comment.name}</p>
                            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                              <Clock className="w-3 h-3" />
                              {new Date(comment.created_at).toLocaleString()}
                              <span>•</span>
                              <span className="text-[var(--primary)]">{getSoftwareName(comment.software_id)}</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-[var(--text-secondary)] mt-2">{comment.content}</p>
                      </div>
                      <span className={`status-badge ${comment.status}`}>
                        {comment.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {comment.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {comment.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                        {comment.status}
                      </span>
                    </div>
                    
                    {canModerate() && (
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[var(--border-color)]">
                        {comment.status === 'pending' && (
                          <>
                            <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => handleApproveComment(comment.id)}>
                              <CheckCircle className="w-4 h-4 mr-1" />Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-500 border-red-500/50 hover:bg-red-500/10" onClick={() => handleRejectComment(comment.id)}>
                              <XCircle className="w-4 h-4 mr-1" />Reject
                            </Button>
                          </>
                        )}
                        {comment.status !== 'pending' && (
                          <Button size="sm" variant="outline" className="text-yellow-500 border-yellow-500/50 hover:bg-yellow-500/10" onClick={() => handleSetPending(comment.id)}>
                            <Clock className="w-4 h-4 mr-1" />Move to Pending
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-500/10 ml-auto" onClick={() => handleDeleteComment(comment.id)}>
                          <Trash2 className="w-4 h-4 mr-1" />Delete
                        </Button>
                      </div>
                    )}
                  </div>
                ))}

                {filteredComments.length === 0 && (
                  <div className="text-center py-10">
                    <MessageSquare className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
                    <p className="text-[var(--text-secondary)]">No comments found</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Categories Section */}
          {activeSection === 'categories' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Categories Management</h1>
                  <p className="text-[var(--text-secondary)]">Manage software and app categories</p>
                </div>
                {canCreate('categories') && (
                  <Button className="rounded-lg" onClick={() => openCategoryModal()}>
                    <Plus className="w-5 h-5 mr-2" />Add Category
                  </Button>
                )}
              </div>

              {/* Software Categories */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-blue-500" />
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">Software Categories</h2>
                  <Badge variant="secondary">{categories.length}</Badge>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-[var(--text-primary)]">{cat.name}</h3>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[var(--surface)] border-[var(--border-color)]">
                            <DropdownMenuItem onClick={() => openCategoryModal(cat)} className="cursor-pointer">
                              <Edit className="w-4 h-4 mr-2" />Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteCategory(cat.id)} className="cursor-pointer text-red-500">
                              <Trash2 className="w-4 h-4 mr-2" />Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <p className="text-sm text-[var(--text-secondary)]">{cat.count || 0} software</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">Icon: {cat.icon}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* App Categories */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Smartphone className="w-5 h-5 text-green-500" />
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">Android App Categories</h2>
                  <Badge variant="secondary" className="bg-green-500/10 text-green-500">{stats.total_app_categories || 10}</Badge>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {['Games 🎮', 'Social 💬', 'Tools 🔧', 'Entertainment 🎬', 'Education 📚', 'Photography 📷', 'Productivity 📊', 'Music 🎵', 'Health & Fitness 💪', 'Shopping 🛒'].map((cat, index) => (
                    <div key={index} className="p-4 rounded-xl bg-[var(--surface)] border border-green-500/20">
                      <h3 className="font-medium text-[var(--text-primary)] mb-2">{cat}</h3>
                      <p className="text-sm text-[var(--text-secondary)]">Ready</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm text-[var(--text-secondary)]">
                    <strong className="text-green-500">✓</strong> 10 Android app categories are pre-configured and ready to use.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Requests Section */}
          {activeSection === 'requests' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Software Requests</h1>
                  <p className="text-[var(--text-secondary)]">Manage user requests for new software</p>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {pendingRequestsCount} Pending
                </Badge>
              </div>

              <div className="space-y-4">
                {requests.map((request) => (
                  <div key={request.id} className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-[var(--text-primary)]">{request.software_name}</h3>
                          <Badge 
                            className={
                              request.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                              request.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                              request.status === 'completed' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                              'bg-red-500/10 text-red-500 border-red-500/20'
                            }
                          >
                            {request.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                            {request.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {request.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {request.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                            {request.status}
                          </Badge>
                        </div>
                        
                        {request.description && (
                          <p className="text-[var(--text-secondary)] text-sm mb-3">{request.description}</p>
                        )}
                        
                        <div className="flex flex-wrap gap-4 text-sm">
                          {request.requester_name && (
                            <span className="text-[var(--text-muted)] flex items-center gap-1">
                              <span className="font-medium">From:</span> {request.requester_name}
                            </span>
                          )}
                          {request.email && (
                            <a href={`mailto:${request.email}`} className="text-[var(--primary)] flex items-center gap-1 hover:underline">
                              <Mail className="w-3 h-3" /> {request.email}
                            </a>
                          )}
                          {request.official_url && (
                            <a href={request.official_url} target="_blank" rel="noopener noreferrer" className="text-[var(--primary)] flex items-center gap-1 hover:underline">
                              <ExternalLink className="w-3 h-3" /> Official Site
                            </a>
                          )}
                          <span className="text-[var(--text-muted)]">
                            {new Date(request.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        {request.status === 'pending' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-green-500 border-green-500/50 hover:bg-green-500/10"
                              onClick={() => handleRequestStatus(request.id, 'approved')}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" /> Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-500 border-red-500/50 hover:bg-red-500/10"
                              onClick={() => handleRequestStatus(request.id, 'rejected')}
                            >
                              <XCircle className="w-4 h-4 mr-1" /> Reject
                            </Button>
                          </>
                        )}
                        {request.status === 'approved' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="text-blue-500 border-blue-500/50 hover:bg-blue-500/10"
                            onClick={() => handleRequestStatus(request.id, 'completed')}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" /> Mark Complete
                          </Button>
                        )}
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="text-red-500"
                          onClick={() => handleDeleteRequest(request.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {requests.length === 0 && (
                  <div className="text-center py-10 bg-[var(--surface)] rounded-xl border border-[var(--border-color)]">
                    <FileQuestion className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
                    <p className="text-[var(--text-secondary)]">No software requests yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Ads Section */}
          {activeSection === 'ads' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Ad Management</h1>
                  <p className="text-[var(--text-secondary)]">Configure ad placements and AdSense</p>
                </div>
                <Button className="rounded-lg" onClick={() => openAdModal()}>
                  <Plus className="w-5 h-5 mr-2" />Add Ad
                </Button>
              </div>

              <div className="grid gap-4">
                {ads.map((ad) => (
                  <div key={ad.id} className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg bg-[var(--surface-highlight)] flex items-center justify-center overflow-hidden">
                        {ad.image_url ? (
                          <img src={ad.image_url} alt={ad.name} className="w-full h-full object-cover" />
                        ) : (
                          <Megaphone className="w-8 h-8 text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-[var(--text-primary)]">{ad.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{ad.type}</Badge>
                          <Badge variant="outline">{ad.position}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleToggleAd(ad.id)}
                        className={ad.enabled ? 'text-green-500 border-green-500/50' : 'text-red-500 border-red-500/50'}
                      >
                        {ad.enabled ? <Power className="w-4 h-4 mr-1" /> : <PowerOff className="w-4 h-4 mr-1" />}
                        {ad.enabled ? 'Active' : 'Inactive'}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openAdModal(ad)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDeleteAd(ad.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                {ads.length === 0 && (
                  <div className="text-center py-10 bg-[var(--surface)] rounded-xl border border-[var(--border-color)]">
                    <Megaphone className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
                    <p className="text-[var(--text-secondary)]">No ads configured yet</p>
                    <Button className="mt-4" onClick={() => openAdModal()}>Add Your First Ad</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Users Section */}
          {activeSection === 'users' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    User Management
                  </h1>
                  <p className="text-[var(--text-secondary)] mt-1">Manage staff accounts and permissions • {users.length} {users.length === 1 ? 'user' : 'users'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <Input
                      placeholder="Search users..."
                      className="pl-10 w-56"
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button className="rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700" onClick={() => openUserModal()}>
                    <UserPlus className="w-5 h-5 mr-2" />Add User
                  </Button>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{users.length}</p>
                      <p className="text-xs text-[var(--text-muted)]">Total Users</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{users.filter(u => u.is_active).length}</p>
                      <p className="text-xs text-[var(--text-muted)]">Active</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{users.filter(u => u.two_fa_enabled).length}</p>
                      <p className="text-xs text-[var(--text-muted)]">2FA Enabled</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                      <Crown className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{users.filter(u => u.role === 'super_admin' || u.role === 'admin').length}</p>
                      <p className="text-xs text-[var(--text-muted)]">Admins</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Roles Legend - Collapsible */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-[var(--surface)] to-[var(--background)] border border-[var(--border-color)] mb-6">
                <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[var(--primary)]" /> 
                  Role Permissions Guide
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                  {roles.map((role) => (
                    <div key={role.id} className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/30 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        {role.id === 'super_admin' && <Crown className="w-4 h-4 text-red-500" />}
                        {role.id === 'admin' && <ShieldCheck className="w-4 h-4 text-purple-500" />}
                        {role.id === 'editor' && <Edit className="w-4 h-4 text-blue-500" />}
                        {role.id === 'moderator' && <MessageSquare className="w-4 h-4 text-green-500" />}
                        {role.id === 'viewer' && <Eye className="w-4 h-4 text-gray-500" />}
                        <span className="font-semibold text-[var(--text-primary)] text-sm">{role.name}</span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{role.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Users Table */}
              <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-color)] overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[var(--background)]">
                      <th className="text-left py-4 px-6 text-sm font-semibold text-[var(--text-primary)]">User</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[var(--text-primary)]">Role</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[var(--text-primary)]">Status</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[var(--text-primary)]">Security</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-[var(--text-primary)]">Last Activity</th>
                      <th className="text-right py-4 px-6 text-sm font-semibold text-[var(--text-primary)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {users.filter(u => 
                      !searchQuery || 
                      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      u.email.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map((user, index) => (
                      <tr 
                        key={user.id} 
                        className={`hover:bg-[var(--background)]/50 transition-colors ${!user.is_active ? 'opacity-50' : ''}`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shadow-sm ${
                              user.role === 'super_admin' ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white' :
                              user.role === 'admin' ? 'bg-gradient-to-br from-purple-500 to-violet-600 text-white' :
                              user.role === 'editor' ? 'bg-gradient-to-br from-blue-500 to-cyan-600 text-white' :
                              user.role === 'moderator' ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white' :
                              'bg-gradient-to-br from-gray-400 to-slate-500 text-white'
                            }`}>
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="font-semibold text-[var(--text-primary)]">{user.name}</h3>
                              <p className="text-sm text-[var(--text-muted)]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {user.role === 'super_admin' && <Crown className="w-4 h-4 text-red-500" />}
                            {user.role === 'admin' && <ShieldCheck className="w-4 h-4 text-purple-500" />}
                            {user.role === 'editor' && <Edit className="w-4 h-4 text-blue-500" />}
                            {user.role === 'moderator' && <MessageSquare className="w-4 h-4 text-green-500" />}
                            {user.role === 'viewer' && <Eye className="w-4 h-4 text-gray-500" />}
                            <Badge className={getRoleBadgeColor(user.role)}>
                              {roles.find(r => r.id === user.role)?.name || user.role}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {user.is_active ? (
                            <Badge className="bg-green-500/10 text-green-500 border border-green-500/20">
                              <CheckCircle className="w-3 h-3 mr-1" />Active
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-500/10 text-gray-500 border border-gray-500/20">
                              <XCircle className="w-3 h-3 mr-1" />Inactive
                            </Badge>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          {user.two_fa_enabled ? (
                            <Badge className="bg-purple-500/10 text-purple-500 border border-purple-500/20">
                              <Shield className="w-3 h-3 mr-1" />2FA On
                            </Badge>
                          ) : (
                            <span className="text-xs text-[var(--text-muted)]">No 2FA</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm">
                            {user.last_login ? (
                              <>
                                <p className="text-[var(--text-primary)]">{new Date(user.last_login).toLocaleDateString()}</p>
                                <p className="text-xs text-[var(--text-muted)]">{new Date(user.last_login).toLocaleTimeString()}</p>
                              </>
                            ) : (
                              <span className="text-[var(--text-muted)]">Never</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {user.role !== 'super_admin' ? (
                            <div className="flex items-center justify-end gap-1">
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="h-8 w-8 p-0 hover:bg-yellow-500/10"
                                onClick={() => handleToggleUserActive(user.id)}
                                title={user.is_active ? 'Deactivate' : 'Activate'}
                              >
                                {user.is_active ? <PowerOff className="w-4 h-4 text-yellow-500" /> : <Power className="w-4 h-4 text-green-500" />}
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="h-8 w-8 p-0 hover:bg-blue-500/10"
                                onClick={() => handleResetPassword(user.id)}
                                title="Reset Password"
                              >
                                <Key className="w-4 h-4 text-blue-500" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="h-8 w-8 p-0 hover:bg-[var(--primary)]/10"
                                onClick={() => openUserModal(user)}
                                title="Edit User"
                              >
                                <Edit className="w-4 h-4 text-[var(--primary)]" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="h-8 w-8 p-0 hover:bg-red-500/10"
                                onClick={() => handleDeleteUser(user.id)}
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-[var(--text-muted)] bg-red-500/10 px-2 py-1 rounded">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {users.length === 0 && (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 rounded-full bg-[var(--background)] flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-[var(--text-muted)]" />
                    </div>
                    <p className="text-[var(--text-secondary)] mb-2">No users found</p>
                    <p className="text-sm text-[var(--text-muted)]">Add your first team member to get started</p>
                  </div>
                )}
              </div>

              {/* User Modal */}
              {showUserModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-[var(--surface)] rounded-2xl p-6 w-full max-w-md border border-[var(--border-color)]"
                  >
                    <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
                      {editingUser ? 'Edit User' : 'Add New User'}
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <Label>Full Name *</Label>
                        <Input
                          value={userForm.name}
                          onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label>Email *</Label>
                        <Input
                          type="email"
                          value={userForm.email}
                          onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="john@example.com"
                        />
                      </div>
                      <div>
                        <Label>{editingUser ? 'New Password (leave empty to keep)' : 'Password *'}</Label>
                        <Input
                          type="password"
                          value={userForm.password}
                          onChange={(e) => setUserForm(prev => ({ ...prev, password: e.target.value }))}
                          placeholder="••••••••"
                        />
                      </div>
                      <div>
                        <Label>Role</Label>
                        <select
                          value={userForm.role}
                          onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value }))}
                          className="w-full h-10 px-3 rounded-lg border border-[var(--border-color)] bg-[var(--background)] text-[var(--text-primary)]"
                        >
                          {roles.filter(r => r.id !== 'super_admin').map((role) => (
                            <option key={role.id} value={role.id}>{role.name} - {role.description}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="is_active"
                          checked={userForm.is_active}
                          onChange={(e) => setUserForm(prev => ({ ...prev, is_active: e.target.checked }))}
                          className="rounded"
                        />
                        <Label htmlFor="is_active" className="mb-0 cursor-pointer">Active account</Label>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-6">
                      <Button variant="outline" className="flex-1" onClick={() => setShowUserModal(false)}>
                        Cancel
                      </Button>
                      <Button className="flex-1" onClick={handleSaveUser} disabled={saving}>
                        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                        {editingUser ? 'Update' : 'Create'}
                      </Button>
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}

          {/* Activity Log Section */}
          {activeSection === 'activity' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">Activity Log</h1>
                  <p className="text-[var(--text-secondary)]">Track all admin actions and changes</p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={activityFilter.action}
                    onChange={(e) => {
                      const newFilter = { ...activityFilter, action: e.target.value };
                      setActivityFilter(newFilter);
                      loadActivityLogs(1, newFilter);
                    }}
                    className="h-10 px-3 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] text-[var(--text-primary)] text-sm"
                  >
                    <option value="">All Actions</option>
                    <option value="create">Create</option>
                    <option value="update">Update</option>
                    <option value="delete">Delete</option>
                    <option value="login">Login</option>
                  </select>
                  <select
                    value={activityFilter.resource_type}
                    onChange={(e) => {
                      const newFilter = { ...activityFilter, resource_type: e.target.value };
                      setActivityFilter(newFilter);
                      loadActivityLogs(1, newFilter);
                    }}
                    className="h-10 px-3 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] text-[var(--text-primary)] text-sm"
                  >
                    <option value="">All Resources</option>
                    <option value="software">Software</option>
                    <option value="category">Categories</option>
                    <option value="comment">Comments</option>
                    <option value="user">Users</option>
                    <option value="auth">Authentication</option>
                  </select>
                  <Button variant="outline" onClick={() => loadActivityLogs(activityPage, activityFilter)} disabled={activityLoading}>
                    <RefreshCw className={`w-4 h-4 ${activityLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                {activityLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                  </div>
                ) : activityLogs.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="data-table w-full">
                        <thead>
                          <tr>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-[var(--text-primary)]">User</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-[var(--text-primary)]">Action</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-[var(--text-primary)]">Resource</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-[var(--text-primary)]">Details</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-[var(--text-primary)]">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activityLogs.map((log) => (
                            <tr key={log.id} className="border-t border-[var(--border-color)]">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                                    <span className="text-xs font-bold text-[var(--primary)]">
                                      {log.admin_name?.charAt(0)?.toUpperCase() || 'A'}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-[var(--text-primary)]">{log.admin_name || 'Unknown'}</p>
                                    <p className="text-xs text-[var(--text-muted)]">{log.admin_email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <Badge className={
                                  log.action === 'create' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                  log.action === 'update' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                  log.action === 'delete' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                  log.action === 'login' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                                  'bg-gray-500/10 text-gray-500 border-gray-500/20'
                                }>
                                  {log.action?.charAt(0)?.toUpperCase() + log.action?.slice(1)}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                <div>
                                  <p className="text-sm text-[var(--text-primary)] capitalize">{log.resource_type}</p>
                                  {log.resource_name && (
                                    <p className="text-xs text-[var(--text-muted)] truncate max-w-[150px]">{log.resource_name}</p>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <p className="text-sm text-[var(--text-secondary)] truncate max-w-[200px]" title={log.details}>
                                  {log.details || '-'}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <div>
                                  <p className="text-sm text-[var(--text-primary)]">
                                    {new Date(log.timestamp).toLocaleDateString()}
                                  </p>
                                  <p className="text-xs text-[var(--text-muted)]">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                  </p>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    {/* Pagination */}
                    {activityTotal > 20 && (
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border-color)]">
                        <p className="text-sm text-[var(--text-secondary)]">
                          Showing {((activityPage - 1) * 20) + 1} - {Math.min(activityPage * 20, activityTotal)} of {activityTotal}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            disabled={activityPage === 1}
                            onClick={() => loadActivityLogs(activityPage - 1, activityFilter)}
                          >
                            Previous
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            disabled={activityPage * 20 >= activityTotal}
                            onClick={() => loadActivityLogs(activityPage + 1, activityFilter)}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <History className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
                    <p className="text-[var(--text-secondary)]">No activity logs found</p>
                    <p className="text-sm text-[var(--text-muted)]">Activity will appear here as admins make changes</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* System Section */}
          {activeSection === 'system' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">System Management</h1>
                <p className="text-[var(--text-secondary)]">Manage storage servers, backups, and site updates</p>
              </div>

              {/* Site Version Info */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-[var(--primary)]/10 to-[#06B6D4]/10 border border-[var(--primary)]/20 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[var(--primary)] flex items-center justify-center">
                      <Cloud className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--text-primary)]">Clodex</h3>
                      <p className="text-sm text-[var(--text-secondary)]">
                        Version: <span className="text-[var(--primary)] font-medium">v{siteInfo.version || '1.0.0'}</span>
                        {siteInfo.last_update && (
                          <span className="ml-2">• Updated: {new Date(siteInfo.last_update).toLocaleDateString()}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <Button onClick={openUpdateModal} className="bg-[var(--primary)]">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Update
                  </Button>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Storage Servers */}
                <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Server className="w-5 h-5 text-purple-500" />
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">Storage Servers</h2>
                    </div>
                    <Button size="sm" onClick={() => openStorageModal()}>
                      <Plus className="w-4 h-4 mr-1" />Add
                    </Button>
                  </div>
                  
                  <p className="text-sm text-[var(--text-secondary)] mb-4">
                    Connect your own cloud storage servers for file hosting
                  </p>

                  {storageServers.length > 0 ? (
                    <div className="space-y-3">
                      {storageServers.map((server) => (
                        <div key={server.id} className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)]">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                server.status === 'connected' ? 'bg-green-500/10' : 
                                server.status === 'error' ? 'bg-red-500/10' : 'bg-yellow-500/10'
                              }`}>
                                {server.status === 'connected' ? (
                                  <Wifi className="w-5 h-5 text-green-500" />
                                ) : server.status === 'error' ? (
                                  <WifiOff className="w-5 h-5 text-red-500" />
                                ) : (
                                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-[var(--text-primary)]">{server.name}</p>
                                  {server.is_default && <Badge className="text-xs">Default</Badge>}
                                </div>
                                <p className="text-xs text-[var(--text-secondary)]">{server.type.toUpperCase()} • {server.endpoint}</p>
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-[var(--surface)] border-[var(--border-color)]">
                                <DropdownMenuItem onClick={() => handleTestStorageServer(server.id)} className="cursor-pointer" disabled={testingServer === server.id}>
                                  {testingServer === server.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wifi className="w-4 h-4 mr-2" />}
                                  Test Connection
                                </DropdownMenuItem>
                                {!server.is_default && (
                                  <DropdownMenuItem onClick={() => handleSetDefaultServer(server.id)} className="cursor-pointer">
                                    <CheckCircle className="w-4 h-4 mr-2" />Set as Default
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => openStorageModal(server)} className="cursor-pointer">
                                  <Edit className="w-4 h-4 mr-2" />Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteStorageServer(server.id)} className="cursor-pointer text-red-500">
                                  <Trash2 className="w-4 h-4 mr-2" />Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-[var(--text-secondary)]">
                      <Server className="w-10 h-10 mx-auto mb-2 text-[var(--text-muted)]" />
                      <p>No servers configured</p>
                      <Button size="sm" className="mt-3" onClick={() => openStorageModal()}>Add Server</Button>
                    </div>
                  )}
                </div>

                {/* Backups */}
                <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-blue-500" />
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">Backups</h2>
                    </div>
                    <Button size="sm" onClick={handleCreateBackup} disabled={creatingBackup}>
                      {creatingBackup ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <FileArchive className="w-4 h-4 mr-1" />}
                      Create Backup
                    </Button>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] mb-4">
                    Full backups include files and database
                  </p>

                  {backups.length > 0 ? (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {backups.map((backup) => (
                        <div key={backup.id} className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)]">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-[var(--text-primary)] text-sm">{backup.name}</p>
                                <Badge variant="outline" className={`text-xs ${
                                  backup.status === 'completed' ? 'border-green-500 text-green-500' :
                                  backup.status === 'failed' ? 'border-red-500 text-red-500' :
                                  'border-yellow-500 text-yellow-500'
                                }`}>
                                  {backup.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] mt-1">
                                {backup.size} • {new Date(backup.created_at).toLocaleString()}
                              </p>
                            </div>
                            {backup.status === 'completed' && (
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" onClick={() => handleDownloadBackup(backup.id)} title="Download">
                                  <Download className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleRestoreBackup(backup.id)} title="Restore">
                                  <RotateCcw className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDeleteBackup(backup.id)} title="Delete">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-[var(--text-secondary)]">
                      <Database className="w-10 h-10 mx-auto mb-2 text-[var(--text-muted)]" />
                      <p>No backups yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Site Updates */}
              <div className="mt-6 p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ArrowUpCircle className="w-5 h-5 text-green-500" />
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">Site Updates</h2>
                  </div>
                  <Button size="sm" variant="outline" onClick={fetchAllData}>
                    <RefreshCw className="w-4 h-4 mr-1" />Refresh
                  </Button>
                </div>

                <p className="text-sm text-[var(--text-secondary)] mb-4">
                  Upload new versions and manage updates with automatic backup
                </p>

                {siteUpdates.length > 0 ? (
                  <div className="space-y-3">
                    {siteUpdates.map((update) => (
                      <div key={update.id} className={`p-4 rounded-lg border ${
                        update.status === 'completed' ? 'bg-green-500/5 border-green-500/30' :
                        update.status === 'failed' ? 'bg-red-500/5 border-red-500/30' :
                        update.status === 'rolled_back' ? 'bg-yellow-500/5 border-yellow-500/30' :
                        'bg-[var(--background)] border-[var(--border-color)]'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              update.status === 'completed' ? 'bg-green-500/10' :
                              update.status === 'failed' ? 'bg-red-500/10' :
                              update.status === 'rolled_back' ? 'bg-yellow-500/10' :
                              'bg-blue-500/10'
                            }`}>
                              {update.status === 'completed' ? <CheckCircle className="w-5 h-5 text-green-500" /> :
                               update.status === 'failed' ? <XCircle className="w-5 h-5 text-red-500" /> :
                               update.status === 'rolled_back' ? <RotateCcw className="w-5 h-5 text-yellow-500" /> :
                               <ArrowUpCircle className="w-5 h-5 text-blue-500" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-[var(--text-primary)]">v{update.version}</p>
                                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                                <span className="text-sm text-[var(--text-secondary)]">from v{update.previous_version}</span>
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] mt-1">
                                {update.status.charAt(0).toUpperCase() + update.status.slice(1)} • {new Date(update.created_at).toLocaleString()}
                              </p>
                              {update.changelog && (
                                <p className="text-xs text-[var(--text-muted)] mt-1 truncate max-w-md">{update.changelog}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {update.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  className="bg-green-500 hover:bg-green-600"
                                  onClick={() => handleApplyUpdate(update.id, true)}
                                  disabled={applyingUpdate === update.id}
                                >
                                  {applyingUpdate === update.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Play className="w-4 h-4 mr-1" />}
                                  Apply
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="text-yellow-600 border-yellow-500/50"
                                  onClick={() => handleApplyUpdate(update.id, false)}
                                  disabled={applyingUpdate === update.id}
                                  title="Apply without backup (risky)"
                                >
                                  <AlertTriangle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            {update.status === 'completed' && update.backup_id && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="text-yellow-600 border-yellow-500/50"
                                onClick={() => handleRollbackUpdate(update.id)}
                              >
                                <RotateCcw className="w-4 h-4 mr-1" />
                                Rollback
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[var(--text-secondary)]">
                    <ArrowUpCircle className="w-10 h-10 mx-auto mb-2 text-[var(--text-muted)]" />
                    <p>No updates uploaded yet</p>
                    <Button className="mt-3" onClick={openUpdateModal}>Upload First Update</Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Settings Section */}
          {activeSection === 'settings' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
                <p className="text-[var(--text-secondary)]">Configure your site and admin panel</p>
              </div>

              {/* Settings Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {[
                  { id: 'general', label: 'General', icon: Globe },
                  { id: 'security', label: 'Security', icon: Shield },
                  { id: 'ai', label: 'AI', icon: Sparkles },
                  { id: 'email', label: 'Email', icon: Mail },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSettingsTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                      settingsTab === tab.id
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-highlight)]'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* General Settings */}
              {settingsTab === 'general' && (
                <div className="space-y-6">
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                      <Globe className="w-5 h-5" /> Site Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Site Name</Label>
                        <Input
                          value={siteSettings.general.site_name || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, site_name: e.target.value }
                          }))}
                          placeholder="Clodex"
                        />
                      </div>
                      <div>
                        <Label>Contact Email</Label>
                        <Input
                          value={siteSettings.general.contact_email || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, contact_email: e.target.value }
                          }))}
                          placeholder="contact@clodex.net"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Site Description</Label>
                        <Textarea
                          value={siteSettings.general.site_description || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, site_description: e.target.value }
                          }))}
                          placeholder="Your trusted source for quality software"
                          rows={2}
                        />
                      </div>
                      <div>
                        <Label>SEO Keywords</Label>
                        <Input
                          value={siteSettings.general.seo_keywords || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, seo_keywords: e.target.value }
                          }))}
                          placeholder="software, downloads, free software"
                        />
                      </div>
                      <div>
                        <Label>Google Analytics ID</Label>
                        <Input
                          value={siteSettings.general.google_analytics_id || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, google_analytics_id: e.target.value }
                          }))}
                          placeholder="G-XXXXXXXXXX"
                        />
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                      <h4 className="font-medium text-[var(--text-primary)] mb-3">Social Links</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Input
                          value={siteSettings.general.social_twitter || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, social_twitter: e.target.value }
                          }))}
                          placeholder="Twitter URL"
                        />
                        <Input
                          value={siteSettings.general.social_facebook || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, social_facebook: e.target.value }
                          }))}
                          placeholder="Facebook URL"
                        />
                        <Input
                          value={siteSettings.general.social_github || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            general: { ...prev.general, social_github: e.target.value }
                          }))}
                          placeholder="GitHub URL"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <Label>Footer Text</Label>
                      <Input
                        value={siteSettings.general.footer_text || ''}
                        onChange={(e) => setSiteSettings(prev => ({
                          ...prev,
                          general: { ...prev.general, footer_text: e.target.value }
                        }))}
                        placeholder="Custom footer text"
                      />
                    </div>
                    <Button onClick={handleSaveGeneralSettings} className="mt-4" disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Save General Settings
                    </Button>
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {settingsTab === 'security' && (
                <div className="space-y-6">
                  {/* 2FA Setup */}
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5" /> Two-Factor Authentication
                    </h3>
                    
                    <div className="space-y-4">
                      {/* Authenticator App */}
                      <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--background)]">
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-8 h-8 text-[var(--text-secondary)]" />
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">Authenticator App (TOTP)</p>
                            <p className="text-sm text-[var(--text-secondary)]">Use Google Authenticator or similar</p>
                          </div>
                        </div>
                        {twoFAStatus.totp_configured ? (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-500/10 text-green-500">Enabled</Badge>
                            <Button size="sm" variant="destructive" onClick={() => handleDisable2FA('totp')}>
                              Disable
                            </Button>
                          </div>
                        ) : (
                          <Button size="sm" onClick={handleSetupTOTP}>Setup</Button>
                        )}
                      </div>

                      {/* Email 2FA */}
                      <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--background)]">
                        <div className="flex items-center gap-3">
                          <Mail className="w-8 h-8 text-[var(--text-secondary)]" />
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">Email Verification</p>
                            <p className="text-sm text-[var(--text-secondary)]">Receive codes via email</p>
                          </div>
                        </div>
                        {twoFAStatus.methods.includes('email') ? (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-500/10 text-green-500">Enabled</Badge>
                            <Button size="sm" variant="destructive" onClick={() => handleDisable2FA('email')}>
                              Disable
                            </Button>
                          </div>
                        ) : (
                          <Button size="sm" onClick={handleEnableEmail2FA}>Enable</Button>
                        )}
                      </div>
                    </div>

                    {/* TOTP Setup Modal */}
                    {showTOTPSetup && totpSetupData && (
                      <div className="mt-4 p-4 rounded-lg border border-[var(--primary)] bg-[var(--primary)]/5">
                        <h4 className="font-medium text-[var(--text-primary)] mb-3">Setup Authenticator</h4>
                        <div className="flex flex-col md:flex-row gap-4 items-start">
                          <div className="bg-white p-2 rounded-lg">
                            <img src={totpSetupData.qr_code} alt="QR Code" className="w-40 h-40" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-[var(--text-secondary)] mb-2">
                              1. Scan the QR code with your authenticator app
                            </p>
                            <p className="text-sm text-[var(--text-secondary)] mb-3">
                              2. Or manually enter this secret:
                            </p>
                            <div className="flex items-center gap-2 mb-4">
                              <code className="px-3 py-1 rounded bg-[var(--surface-highlight)] text-sm font-mono">
                                {totpSetupData.secret}
                              </code>
                              <Button size="sm" variant="ghost" onClick={() => {
                                navigator.clipboard.writeText(totpSetupData.secret);
                                toast.success('Copied!');
                              }}>
                                <Copy className="w-4 h-4" />
                              </Button>
                            </div>
                            <p className="text-sm text-[var(--text-secondary)] mb-2">
                              3. Enter the 6-digit code from your app:
                            </p>
                            <div className="flex gap-2">
                              <Input
                                placeholder="000000"
                                maxLength={6}
                                className="w-32 font-mono text-center"
                                id="totp-verify-code"
                              />
                              <Button onClick={() => {
                                const code = document.getElementById('totp-verify-code').value;
                                handleVerifyTOTP(code);
                              }}>
                                Verify
                              </Button>
                              <Button variant="ghost" onClick={() => {
                                setShowTOTPSetup(false);
                                setTotpSetupData(null);
                              }}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Trusted Devices */}
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                      <Monitor className="w-5 h-5" /> Trusted Devices
                    </h3>
                    {trustedDevices.length > 0 ? (
                      <div className="space-y-2">
                        {trustedDevices.map((device) => (
                          <div key={device.device_token} className="flex items-center justify-between p-3 rounded-lg bg-[var(--background)]">
                            <div>
                              <p className="text-sm text-[var(--text-primary)]">
                                Device added: {new Date(device.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleRemoveTrustedDevice(device.device_token)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--text-secondary)]">No trusted devices</p>
                    )}
                  </div>

                  {/* Security Policies */}
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                      <Lock className="w-5 h-5" /> Security Policies
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">Require 2FA for Login</p>
                          <p className="text-sm text-[var(--text-secondary)]">Force 2FA on every login</p>
                        </div>
                        <button
                          onClick={() => setSiteSettings(prev => ({
                            ...prev,
                            security: { ...prev.security, two_fa_required_for_login: !prev.security.two_fa_required_for_login }
                          }))}
                          className={`w-14 h-7 rounded-full transition-colors ${siteSettings.security.two_fa_required_for_login ? 'bg-[var(--primary)]' : 'bg-[var(--border-color)]'}`}
                        >
                          <div className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${siteSettings.security.two_fa_required_for_login ? 'translate-x-7' : 'translate-x-0.5'}`} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">2FA for Sensitive Actions</p>
                          <p className="text-sm text-[var(--text-secondary)]">Require 2FA for backups & updates</p>
                        </div>
                        <button
                          onClick={() => setSiteSettings(prev => ({
                            ...prev,
                            security: { ...prev.security, two_fa_required_for_sensitive: !prev.security.two_fa_required_for_sensitive }
                          }))}
                          className={`w-14 h-7 rounded-full transition-colors ${siteSettings.security.two_fa_required_for_sensitive !== false ? 'bg-[var(--primary)]' : 'bg-[var(--border-color)]'}`}
                        >
                          <div className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${siteSettings.security.two_fa_required_for_sensitive !== false ? 'translate-x-7' : 'translate-x-0.5'}`} />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Session Timeout (hours)</Label>
                          <Input
                            type="number"
                            value={siteSettings.security.session_timeout_hours || 24}
                            onChange={(e) => setSiteSettings(prev => ({
                              ...prev,
                              security: { ...prev.security, session_timeout_hours: parseInt(e.target.value) }
                            }))}
                          />
                        </div>
                        <div>
                          <Label>Max Login Attempts</Label>
                          <Input
                            type="number"
                            value={siteSettings.security.max_login_attempts || 5}
                            onChange={(e) => setSiteSettings(prev => ({
                              ...prev,
                              security: { ...prev.security, max_login_attempts: parseInt(e.target.value) }
                            }))}
                          />
                        </div>
                      </div>
                    </div>
                    <Button onClick={handleSaveSecuritySettings} className="mt-4" disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Security Settings
                    </Button>
                  </div>
                </div>
              )}

              {/* AI Settings */}
              {settingsTab === 'ai' && (
                <div className="space-y-6">
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
                          <Sparkles className="w-6 h-6 text-[var(--primary)]" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[var(--text-primary)]">AI Writing Assistant</h3>
                          <p className="text-sm text-[var(--text-secondary)]">Use AI to generate software descriptions</p>
                        </div>
                      </div>
                      <button
                        onClick={handleToggleAI}
                        className={`w-14 h-7 rounded-full transition-colors ${aiSettings.enabled ? 'bg-[var(--primary)]' : 'bg-[var(--border-color)]'}`}
                      >
                        <div className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${aiSettings.enabled ? 'translate-x-7' : 'translate-x-0.5'}`} />
                      </button>
                    </div>
                    {aiSettings.enabled && (
                      <div className="p-4 rounded-lg bg-[var(--primary)]/5 border border-[var(--primary)]/20">
                        <p className="text-sm text-[var(--primary)]">
                          AI Writing is enabled. When adding new software, click &quot;Generate with AI&quot; to auto-generate descriptions.
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-2">
                          Using: Emergent Universal Key (GPT-4o)
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Future: Custom API Keys */}
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] opacity-60">
                    <h3 className="font-bold text-[var(--text-primary)] mb-2">Custom AI Providers (Coming Soon)</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Connect your own API keys for OpenAI, Anthropic Claude, or Google Gemini.
                    </p>
                  </div>
                </div>
              )}

              {/* Email Settings */}
              {settingsTab === 'email' && (
                <div className="space-y-6">
                  <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                    <h3 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                      <Mail className="w-5 h-5" /> SMTP Configuration
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] mb-4">
                      Configure SMTP settings for sending emails (2FA codes, notifications).
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>SMTP Host</Label>
                        <Input
                          value={siteSettings.email.smtp_host || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, smtp_host: e.target.value }
                          }))}
                          placeholder="smtp.gmail.com"
                        />
                      </div>
                      <div>
                        <Label>SMTP Port</Label>
                        <Input
                          type="number"
                          value={siteSettings.email.smtp_port || 587}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, smtp_port: parseInt(e.target.value) }
                          }))}
                        />
                      </div>
                      <div>
                        <Label>SMTP Username</Label>
                        <Input
                          value={siteSettings.email.smtp_user || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, smtp_user: e.target.value }
                          }))}
                          placeholder="your@email.com"
                        />
                      </div>
                      <div>
                        <Label>SMTP Password</Label>
                        <Input
                          type="password"
                          value={siteSettings.email.smtp_pass || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, smtp_pass: e.target.value }
                          }))}
                          placeholder="••••••••"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>From Email</Label>
                        <Input
                          value={siteSettings.email.smtp_from || ''}
                          onChange={(e) => setSiteSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, smtp_from: e.target.value }
                          }))}
                          placeholder="noreply@clodex.net"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button onClick={handleSaveEmailSettings} disabled={saving}>
                        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Email Settings
                      </Button>
                      <Button variant="outline" onClick={handleTestEmail}>
                        <Mail className="w-4 h-4 mr-2" />
                        Send Test Email
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </div>
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Software Modal */}
      <Dialog open={showSoftwareModal} onOpenChange={setShowSoftwareModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)]">
              {editingItem ? 'Edit Software' : 'Add New Software'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <Label>Name *</Label>
              <Input 
                value={softwareForm.name} 
                onChange={(e) => {
                  const name = e.target.value;
                  const iconUrl = getSoftwareIcon(name);
                  setSoftwareForm({ 
                    ...softwareForm, 
                    name,
                    // Auto-fill icon if found and no existing image
                    ...(iconUrl && !softwareForm.image ? { image: iconUrl } : {})
                  });
                }}
                placeholder="Software name"
              />
              {getSoftwareIcon(softwareForm.name) && (
                <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Icon auto-detected! Click to apply if empty.
                  {!softwareForm.image && (
                    <button 
                      type="button"
                      onClick={() => setSoftwareForm({ ...softwareForm, image: getSoftwareIcon(softwareForm.name) })}
                      className="text-[var(--primary)] underline ml-1"
                    >
                      Apply Icon
                    </button>
                  )}
                </p>
              )}
            </div>
            <div className="col-span-2 md:col-span-1">
              <Label>Slug *</Label>
              <Input 
                value={softwareForm.slug} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, slug: e.target.value })}
                placeholder="software-name"
              />
            </div>
            <div className="col-span-2 md:col-span-1">
              <Label>Category *</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={softwareForm.category}
                onChange={(e) => {
                  const cat = categories.find(c => c.slug === e.target.value);
                  setSoftwareForm({ 
                    ...softwareForm, 
                    category: e.target.value,
                    category_name: cat?.name || ''
                  });
                }}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2 md:col-span-1">
              <Label>Version</Label>
              <Input 
                value={softwareForm.version} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, version: e.target.value })}
                placeholder="1.0.0"
              />
            </div>
            <div className="col-span-2 md:col-span-1">
              <Label>Size</Label>
              <Input 
                value={softwareForm.size} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, size: e.target.value })}
                placeholder="100 MB"
              />
            </div>
            <div className="col-span-2 md:col-span-1">
              <Label>License</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={softwareForm.license}
                onChange={(e) => setSoftwareForm({ ...softwareForm, license: e.target.value })}
              >
                <option value="Free">Free</option>
                <option value="Pre-Activated">Pre-Activated</option>
                <option value="Trial">Trial</option>
                <option value="Open Source">Open Source</option>
              </select>
            </div>
            <div className="col-span-2">
              <Label>Short Description</Label>
              <Textarea 
                value={softwareForm.description} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, description: e.target.value })}
                placeholder="Brief description..."
                rows={2}
              />
            </div>
            <div className="col-span-2">
              <div className="flex items-center justify-between mb-2">
                <Label>Long Description</Label>
                {aiSettings.enabled && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={handleGenerateDescription}
                    disabled={generating}
                  >
                    {generating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
                    Generate with AI
                  </Button>
                )}
              </div>
              <Textarea 
                value={softwareForm.long_description} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, long_description: e.target.value })}
                placeholder="Detailed description with features..."
                rows={6}
              />
            </div>
            <div className="col-span-2">
              <Label>Main Image</Label>
              <div className="flex items-center gap-2">
                <Input 
                  value={softwareForm.image} 
                  onChange={(e) => setSoftwareForm({ ...softwareForm, image: e.target.value })}
                  placeholder="Image URL or upload"
                  className="flex-1"
                />
                <label className="cursor-pointer">
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'image')} />
                  <Button type="button" variant="outline" asChild>
                    <span><Upload className="w-4 h-4 mr-1" />Upload</span>
                  </Button>
                </label>
                {getSoftwareIcon(softwareForm.name) && (
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setSoftwareForm({ ...softwareForm, image: getSoftwareIcon(softwareForm.name) })}
                    className="text-green-500 border-green-500/50 hover:bg-green-500/10"
                  >
                    <Sparkles className="w-4 h-4 mr-1" />
                    Auto Icon
                  </Button>
                )}
              </div>
              {softwareForm.image && (
                <img src={softwareForm.image} alt="Preview" className="mt-2 h-20 rounded-lg object-cover" />
              )}
            </div>
            <div className="col-span-2">
              <Label>Download Links</Label>
              {softwareForm.download_links.map((link, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input 
                    placeholder="Link name"
                    value={link.name}
                    onChange={(e) => {
                      const links = [...softwareForm.download_links];
                      links[index].name = e.target.value;
                      setSoftwareForm({ ...softwareForm, download_links: links });
                    }}
                    className="w-1/3"
                  />
                  <Input 
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) => {
                      const links = [...softwareForm.download_links];
                      links[index].url = e.target.value;
                      setSoftwareForm({ ...softwareForm, download_links: links });
                    }}
                    className="flex-1"
                  />
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      const links = softwareForm.download_links.filter((_, i) => i !== index);
                      setSoftwareForm({ ...softwareForm, download_links: links });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => setSoftwareForm({ 
                  ...softwareForm, 
                  download_links: [...softwareForm.download_links, { name: '', url: '', type: 'direct', size: '' }]
                })}
              >
                <Plus className="w-4 h-4 mr-1" />Add Link
              </Button>
            </div>
            <div className="col-span-2">
              <Label className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-orange-500" />
                Torrent Magnet Link (optional)
              </Label>
              <Input 
                value={softwareForm.torrent_magnet} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, torrent_magnet: e.target.value })}
                placeholder="magnet:?xt=urn:btih:..."
                className="mt-1 font-mono text-sm"
              />
              <p className="text-xs text-[var(--text-muted)] mt-1">Add a magnet link for torrent download option</p>
            </div>
            <div className="col-span-2">
              <Label>Requirements (one per line)</Label>
              <Textarea 
                value={softwareForm.requirements.join('\n')} 
                onChange={(e) => setSoftwareForm({ ...softwareForm, requirements: e.target.value.split('\n').filter(r => r.trim()) })}
                placeholder="Windows 10/11&#10;8GB RAM&#10;..."
                rows={3}
              />
            </div>
            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={softwareForm.featured}
                  onChange={(e) => setSoftwareForm({ ...softwareForm, featured: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-[var(--text-primary)]">Featured Software</span>
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSoftwareModal(false)}>Cancel</Button>
            <Button onClick={handleSaveSoftware} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ad Modal */}
      <Dialog open={showAdModal} onOpenChange={setShowAdModal}>
        <DialogContent className="max-w-lg bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)]">
              {editingItem ? 'Edit Ad' : 'Add New Ad'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input 
                value={adForm.name} 
                onChange={(e) => setAdForm({ ...adForm, name: e.target.value })}
                placeholder="Ad name"
              />
            </div>
            <div>
              <Label>Type</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={adForm.type}
                onChange={(e) => setAdForm({ ...adForm, type: e.target.value })}
              >
                <option value="banner">Banner Image</option>
                <option value="adsense">AdSense Code</option>
              </select>
            </div>
            <div>
              <Label>Position *</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={adForm.position}
                onChange={(e) => setAdForm({ ...adForm, position: e.target.value })}
              >
                {adPositions.map(pos => (
                  <option key={pos.value} value={pos.value}>{pos.label}</option>
                ))}
              </select>
            </div>
            {adForm.type === 'banner' && (
              <>
                <div>
                  <Label>Image URL</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={adForm.image_url} 
                      onChange={(e) => setAdForm({ ...adForm, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                    <label className="cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'ad_image')} />
                      <Button type="button" variant="outline" asChild>
                        <span><Upload className="w-4 h-4" /></span>
                      </Button>
                    </label>
                  </div>
                </div>
                <div>
                  <Label>Link URL</Label>
                  <Input 
                    value={adForm.link} 
                    onChange={(e) => setAdForm({ ...adForm, link: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </>
            )}
            {adForm.type === 'adsense' && (
              <div>
                <Label>AdSense Code</Label>
                <Textarea 
                  value={adForm.adsense_code} 
                  onChange={(e) => setAdForm({ ...adForm, adsense_code: e.target.value })}
                  placeholder="Paste your AdSense code here..."
                  rows={4}
                />
              </div>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={adForm.enabled}
                onChange={(e) => setAdForm({ ...adForm, enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-[var(--text-primary)]">Enable this ad</span>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdModal(false)}>Cancel</Button>
            <Button onClick={handleSaveAd} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Modal */}
      <Dialog open={showCategoryModal} onOpenChange={setShowCategoryModal}>
        <DialogContent className="max-w-md bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)]">
              {editingItem ? 'Edit Category' : 'Add New Category'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input 
                value={categoryForm.name} 
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                placeholder="Category name"
              />
            </div>
            <div>
              <Label>Slug *</Label>
              <Input 
                value={categoryForm.slug} 
                onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                placeholder="category-slug"
              />
            </div>
            <div>
              <Label>Icon</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={categoryForm.icon}
                onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
              >
                {iconOptions.map(icon => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCategoryModal(false)}>Cancel</Button>
            <Button onClick={handleSaveCategory} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Version Modal */}
      <Dialog open={showVersionModal} onOpenChange={setShowVersionModal}>
        <DialogContent className="max-w-lg bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)] flex items-center gap-2">
              <ArrowUpCircle className="w-5 h-5 text-green-500" />
              Upload New Version
            </DialogTitle>
          </DialogHeader>
          
          {editingItem && (
            <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-[var(--surface-highlight)]">
                  <img src={editingItem.image || 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=100'} alt={editingItem.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{editingItem.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Current version: <span className="text-[var(--primary)]">v{editingItem.version}</span></p>
                </div>
              </div>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <Label>New Version *</Label>
              <Input 
                value={versionForm.version} 
                onChange={(e) => setVersionForm({ ...versionForm, version: e.target.value })}
                placeholder="e.g., 2.0.0"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Size</Label>
                <Input 
                  value={versionForm.size} 
                  onChange={(e) => setVersionForm({ ...versionForm, size: e.target.value })}
                  placeholder="e.g., 150 MB"
                />
              </div>
              <div>
                <Label>File Name</Label>
                <Input 
                  value={versionForm.file_name} 
                  onChange={(e) => setVersionForm({ ...versionForm, file_name: e.target.value })}
                  placeholder="software_v2.zip"
                />
              </div>
            </div>
            <div>
              <Label>Download Links *</Label>
              {versionForm.download_links.map((link, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input 
                    placeholder="Link name"
                    value={link.name}
                    onChange={(e) => {
                      const links = [...versionForm.download_links];
                      links[index].name = e.target.value;
                      setVersionForm({ ...versionForm, download_links: links });
                    }}
                    className="w-1/3"
                  />
                  <Input 
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) => {
                      const links = [...versionForm.download_links];
                      links[index].url = e.target.value;
                      setVersionForm({ ...versionForm, download_links: links });
                    }}
                    className="flex-1"
                  />
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    onClick={() => {
                      const links = versionForm.download_links.filter((_, i) => i !== index);
                      setVersionForm({ ...versionForm, download_links: links.length ? links : [{ name: '', url: '', type: 'direct', size: '' }] });
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => setVersionForm({ 
                  ...versionForm, 
                  download_links: [...versionForm.download_links, { name: '', url: '', type: 'direct', size: '' }]
                })}
              >
                <Plus className="w-4 h-4 mr-1" />Add Link
              </Button>
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-orange-500" />
                Torrent Magnet Link (optional)
              </Label>
              <Input 
                value={versionForm.torrent_magnet} 
                onChange={(e) => setVersionForm({ ...versionForm, torrent_magnet: e.target.value })}
                placeholder="magnet:?xt=urn:btih:..."
                className="mt-1 font-mono text-sm"
              />
            </div>
            <div>
              <Label>Changelog (What&apos;s new)</Label>
              <Textarea 
                value={versionForm.changelog} 
                onChange={(e) => setVersionForm({ ...versionForm, changelog: e.target.value })}
                placeholder="- Fixed bugs&#10;- Added new features&#10;- Improved performance"
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVersionModal(false)}>Cancel</Button>
            <Button onClick={handleAddNewVersion} disabled={saving} className="bg-green-500 hover:bg-green-600">
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ArrowUpCircle className="w-4 h-4 mr-1" />}
              Upload Version
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Storage Server Modal */}
      <Dialog open={showStorageModal} onOpenChange={setShowStorageModal}>
        <DialogContent className="max-w-lg bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)] flex items-center gap-2">
              <Server className="w-5 h-5 text-purple-500" />
              {editingItem ? 'Edit Storage Server' : 'Add Storage Server'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input 
                value={storageForm.name} 
                onChange={(e) => setStorageForm({ ...storageForm, name: e.target.value })}
                placeholder="My Cloud Storage"
              />
            </div>
            <div>
              <Label>Type *</Label>
              <select 
                className="w-full h-10 px-3 rounded-md bg-[var(--background)] border border-[var(--border-color)]"
                value={storageForm.type}
                onChange={(e) => setStorageForm({ ...storageForm, type: e.target.value })}
              >
                {storageTypes.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Endpoint URL *</Label>
              <Input 
                value={storageForm.endpoint} 
                onChange={(e) => setStorageForm({ ...storageForm, endpoint: e.target.value })}
                placeholder="https://s3.example.com or ftp.example.com"
              />
            </div>
            {(storageForm.type === 's3' || storageForm.type === 'custom_api') && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Access Key</Label>
                    <Input 
                      type="password"
                      value={storageForm.access_key} 
                      onChange={(e) => setStorageForm({ ...storageForm, access_key: e.target.value })}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <Label>Secret Key</Label>
                    <Input 
                      type="password"
                      value={storageForm.secret_key} 
                      onChange={(e) => setStorageForm({ ...storageForm, secret_key: e.target.value })}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                {storageForm.type === 's3' && (
                  <div>
                    <Label>Bucket Name</Label>
                    <Input 
                      value={storageForm.bucket} 
                      onChange={(e) => setStorageForm({ ...storageForm, bucket: e.target.value })}
                      placeholder="my-bucket"
                    />
                  </div>
                )}
              </>
            )}
            {(storageForm.type === 'ftp' || storageForm.type === 'sftp') && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Username</Label>
                  <Input 
                    value={storageForm.access_key} 
                    onChange={(e) => setStorageForm({ ...storageForm, access_key: e.target.value })}
                    placeholder="username"
                  />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input 
                    type="password"
                    value={storageForm.secret_key} 
                    onChange={(e) => setStorageForm({ ...storageForm, secret_key: e.target.value })}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Port (optional)</Label>
                <Input 
                  type="number"
                  value={storageForm.port || ''} 
                  onChange={(e) => setStorageForm({ ...storageForm, port: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="21, 22, 443..."
                />
              </div>
              <div>
                <Label>Base Path</Label>
                <Input 
                  value={storageForm.base_path} 
                  onChange={(e) => setStorageForm({ ...storageForm, base_path: e.target.value })}
                  placeholder="/"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={storageForm.is_default}
                onChange={(e) => setStorageForm({ ...storageForm, is_default: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-[var(--text-primary)]">Set as default storage server</span>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStorageModal(false)}>Cancel</Button>
            <Button onClick={handleSaveStorageServer} disabled={saving} className="bg-purple-500 hover:bg-purple-600">
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
              Save Server
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Site Update Modal */}
      <Dialog open={showUpdateModal} onOpenChange={setShowUpdateModal}>
        <DialogContent className="max-w-lg bg-[var(--surface)] border-[var(--border-color)]">
          <DialogHeader>
            <DialogTitle className="text-[var(--text-primary)] flex items-center gap-2">
              <ArrowUpCircle className="w-5 h-5 text-green-500" />
              Upload Site Update
            </DialogTitle>
          </DialogHeader>
          
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 mb-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Important</p>
                <p className="text-xs text-yellow-600 dark:text-yellow-500">
                  Upload a .zip file containing the updated frontend/src folder. A backup will be created automatically before applying.
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label>Version *</Label>
              <Input 
                value={updateForm.version} 
                onChange={(e) => setUpdateForm({ ...updateForm, version: e.target.value })}
                placeholder="e.g., 1.2.0"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-1">Current version: v{siteInfo.version}</p>
            </div>
            <div>
              <Label>Update Package (.zip) *</Label>
              <Input 
                type="file"
                accept=".zip"
                onChange={(e) => setUpdateForm({ ...updateForm, file: e.target.files[0] })}
                className="cursor-pointer"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                ZIP should contain: frontend/src/... structure
              </p>
            </div>
            <div>
              <Label>Changelog</Label>
              <Textarea 
                value={updateForm.changelog} 
                onChange={(e) => setUpdateForm({ ...updateForm, changelog: e.target.value })}
                placeholder="- New feature added&#10;- Bug fixes&#10;- Performance improvements"
                rows={4}
              />
            </div>
            <div>
              <Label>Notes (internal)</Label>
              <Input 
                value={updateForm.notes} 
                onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                placeholder="Any notes for this update..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpdateModal(false)}>Cancel</Button>
            <Button onClick={handleUploadUpdate} disabled={saving} className="bg-green-500 hover:bg-green-600">
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
              Upload Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
