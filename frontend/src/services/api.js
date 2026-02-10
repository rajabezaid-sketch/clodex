import axios from 'axios';

// استخدم مسار نسبي للـ API بدلاً من environment variable
const API_URL = '/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      // Redirect to login if on admin pages
      if (window.location.pathname.includes('/cp-admin-2024')) {
        window.location.href = '/cp-admin-2024/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============ Public API ============

export const publicAPI = {
  // Software
  getSoftware: async (params = {}) => {
    const { data } = await apiClient.get('/software', { params });
    return data;
  },
  
  getSoftwareBySlug: async (slug) => {
    const { data } = await apiClient.get(`/software/${slug}`);
    return data;
  },
  
  incrementDownload: async (softwareId) => {
    const { data } = await apiClient.post(`/software/${softwareId}/download`);
    return data;
  },
  
  // Categories
  getCategories: async () => {
    const { data } = await apiClient.get('/categories');
    return data;
  },
  
  // App Categories
  getAppCategories: async () => {
    const { data } = await apiClient.get('/app-categories');
    return data;
  },
  
  // Apps
  getApps: async (params = {}) => {
    const { data } = await apiClient.get('/apks', { params });
    return data;
  },
  
  // Comments
  getComments: async (softwareId) => {
    const { data } = await apiClient.get(`/comments/${softwareId}`);
    return data;
  },
  
  createComment: async (commentData) => {
    const { data } = await apiClient.post('/comments', commentData);
    return data;
  },
  
  // Ads
  getActiveAds: async () => {
    const { data } = await apiClient.get('/ads');
    return data;
  },
  
  // Software Requests (public)
  createRequest: async (requestData) => {
    const { data } = await apiClient.post('/requests', requestData);
    return data;
  },
  
  // Recent Updates (public)
  getRecentUpdates: async () => {
    const { data } = await apiClient.get('/updates/recent');
    return data;
  },
  
  // Analytics tracking (public)
  trackVisit: async (page, referrer = null) => {
    try {
      await apiClient.post('/track/visit', { 
        page, 
        referrer: referrer || document.referrer,
        user_agent: navigator.userAgent 
      });
    } catch (error) {
      // Silently fail tracking
    }
  },
  
  trackDownload: async (softwareId, linkIndex = 0) => {
    try {
      await apiClient.post('/track/download', { 
        software_id: softwareId,
        link_index: linkIndex 
      });
    } catch (error) {
      // Silently fail
    }
  },
  
  // Ratings (public)
  getRatings: async (softwareId) => {
    const { data } = await apiClient.get(`/ratings/${softwareId}`);
    return data;
  },
  
  submitRating: async (softwareId, rating, userName = null) => {
    const { data } = await apiClient.post('/ratings', {
      software_id: softwareId,
      rating,
      user_name: userName
    });
    return data;
  },
  
  getUserRating: async (softwareId) => {
    const { data } = await apiClient.get(`/ratings/${softwareId}/user`);
    return data;
  },
};

// ============ Admin API ============

export const adminAPI = {
  // Auth
  login: async (email, password, rememberDevice = false, deviceToken = null) => {
    const { data } = await apiClient.post('/admin/login', { 
      email, 
      password, 
      remember_device: rememberDevice,
      device_token: deviceToken 
    });
    return data;
  },
  
  verify2FA: async (email, otpCode, method, rememberDevice = false) => {
    const { data } = await apiClient.post('/admin/login/verify-2fa', {
      email,
      otp_code: otpCode,
      method,
      remember_device: rememberDevice
    });
    return data;
  },
  
  resendOTP: async (email) => {
    const { data } = await apiClient.post('/admin/resend-otp', null, { params: { email } });
    return data;
  },
  
  verifySensitive: async (method, code) => {
    const { data } = await apiClient.post('/admin/sensitive-verify', { method, code });
    return data;
  },
  
  // 2FA Management
  get2FAStatus: async () => {
    const { data } = await apiClient.get('/admin/2fa/status');
    return data;
  },
  
  setupTOTP: async () => {
    const { data } = await apiClient.post('/admin/2fa/setup/totp');
    return data;
  },
  
  verifyTOTP: async (code) => {
    const { data } = await apiClient.post('/admin/2fa/verify/totp', { method: 'totp', code });
    return data;
  },
  
  enableEmail2FA: async () => {
    const { data } = await apiClient.post('/admin/2fa/setup/email');
    return data;
  },
  
  disable2FA: async (method) => {
    const { data } = await apiClient.delete(`/admin/2fa/disable/${method}`);
    return data;
  },
  
  getTrustedDevices: async () => {
    const { data } = await apiClient.get('/admin/trusted-devices');
    return data;
  },
  
  removeTrustedDevice: async (deviceToken) => {
    const { data } = await apiClient.delete(`/admin/trusted-devices/${deviceToken}`);
    return data;
  },
  
  // Site Settings
  getSiteSettings: async () => {
    const { data } = await apiClient.get('/admin/site-settings');
    return data;
  },
  
  updateGeneralSettings: async (settings) => {
    const { data } = await apiClient.put('/admin/site-settings/general', settings);
    return data;
  },
  
  updateSecuritySettings: async (settings) => {
    const { data } = await apiClient.put('/admin/site-settings/security', settings);
    return data;
  },
  
  updateEmailSettings: async (settings) => {
    const formData = new FormData();
    Object.entries(settings).forEach(([key, value]) => {
      formData.append(key, value);
    });
    const { data } = await apiClient.put('/admin/site-settings/email', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },
  
  testEmailSettings: async () => {
    const { data } = await apiClient.post('/admin/site-settings/email/test');
    return data;
  },
  
  // User Management
  getRoles: async () => {
    const { data } = await apiClient.get('/admin/roles');
    return data;
  },
  
  getUsers: async () => {
    const { data } = await apiClient.get('/admin/users');
    return data;
  },
  
  getUser: async (userId) => {
    const { data } = await apiClient.get(`/admin/users/${userId}`);
    return data;
  },
  
  createUser: async (userData) => {
    const { data } = await apiClient.post('/admin/users', userData);
    return data;
  },
  
  updateUser: async (userId, userData) => {
    const { data } = await apiClient.put(`/admin/users/${userId}`, userData);
    return data;
  },
  
  deleteUser: async (userId) => {
    const { data } = await apiClient.delete(`/admin/users/${userId}`);
    return data;
  },
  
  resetUserPassword: async (userId) => {
    const { data } = await apiClient.post(`/admin/users/${userId}/reset-password`);
    return data;
  },
  
  toggleUserActive: async (userId) => {
    const { data } = await apiClient.post(`/admin/users/${userId}/toggle-active`);
    return data;
  },
  
  // Analytics
  getAnalytics: async (days = 30) => {
    const { data } = await apiClient.get('/admin/analytics', { params: { days } });
    return data;
  },
  
  getDownloadAnalytics: async (days = 7) => {
    const { data } = await apiClient.get('/admin/analytics/downloads', { params: { days } });
    return data;
  },
  
  getStats: async () => {
    const { data } = await apiClient.get('/admin/stats');
    return data;
  },
  
  // Software Management
  createSoftware: async (softwareData) => {
    const { data } = await apiClient.post('/admin/software', softwareData);
    return data;
  },
  
  updateSoftware: async (softwareId, softwareData) => {
    const { data } = await apiClient.put(`/admin/software/${softwareId}`, softwareData);
    return data;
  },
  
  deleteSoftware: async (softwareId) => {
    const { data } = await apiClient.delete(`/admin/software/${softwareId}`);
    return data;
  },
  
  // Category Management
  createCategory: async (categoryData) => {
    const { data } = await apiClient.post('/admin/categories', categoryData);
    return data;
  },
  
  updateCategory: async (categoryId, categoryData) => {
    const { data } = await apiClient.put(`/admin/categories/${categoryId}`, categoryData);
    return data;
  },
  
  deleteCategory: async (categoryId) => {
    const { data } = await apiClient.delete(`/admin/categories/${categoryId}`);
    return data;
  },
  
  // Comment Management
  getAllComments: async () => {
    const { data } = await apiClient.get('/admin/comments');
    return data;
  },
  
  approveComment: async (commentId) => {
    const { data } = await apiClient.post(`/admin/comments/${commentId}/approve`);
    return data;
  },
  
  rejectComment: async (commentId) => {
    const { data } = await apiClient.post(`/admin/comments/${commentId}/reject`);
    return data;
  },
  
  setCommentPending: async (commentId) => {
    const { data } = await apiClient.post(`/admin/comments/${commentId}/pending`);
    return data;
  },
  
  deleteComment: async (commentId) => {
    const { data } = await apiClient.delete(`/admin/comments/${commentId}`);
    return data;
  },
  
  // Request Management
  getRequests: async (status = null) => {
    const params = status ? { status } : {};
    const { data } = await apiClient.get('/admin/requests', { params });
    return data;
  },
  
  updateRequest: async (requestId, status, notes = null) => {
    const params = { status };
    if (notes) params.notes = notes;
    const { data } = await apiClient.put(`/admin/requests/${requestId}`, null, { params });
    return data;
  },
  
  deleteRequest: async (requestId) => {
    const { data } = await apiClient.delete(`/admin/requests/${requestId}`);
    return data;
  },
  
  // Ad Management
  getAllAds: async () => {
    const { data } = await apiClient.get('/admin/ads');
    return data;
  },
  
  createAd: async (adData) => {
    const { data } = await apiClient.post('/admin/ads', adData);
    return data;
  },
  
  updateAd: async (adId, adData) => {
    const { data } = await apiClient.put(`/admin/ads/${adId}`, adData);
    return data;
  },
  
  toggleAd: async (adId) => {
    const { data } = await apiClient.post(`/admin/ads/${adId}/toggle`);
    return data;
  },
  
  deleteAd: async (adId) => {
    const { data } = await apiClient.delete(`/admin/ads/${adId}`);
    return data;
  },
  
  // File Upload
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    // Return full URL
    return { ...data, url: `${API_URL}${data.url}` };
  },
  
  uploadMultipleFiles: async (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    const { data } = await apiClient.post('/admin/upload/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    // Return full URLs
    return {
      files: data.files.map(f => ({ ...f, url: `${API_URL}${f.url}` }))
    };
  },
  
  // AI
  getAISettings: async () => {
    const { data } = await apiClient.get('/admin/ai/settings');
    return data;
  },
  
  updateAISettings: async (settings) => {
    const { data } = await apiClient.put('/admin/ai/settings', settings);
    return data;
  },
  
  generateDescription: async (params) => {
    const { data } = await apiClient.post('/admin/ai/generate', params);
    return data;
  },
  
  // Servers
  getServers: async () => {
    const { data } = await apiClient.get('/admin/servers');
    return data;
  },
  
  addServer: async (formData) => {
    const { data } = await apiClient.post('/admin/servers', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  
  deleteServer: async (serverId) => {
    const { data } = await apiClient.delete(`/admin/servers/${serverId}`);
    return data;
  },
  
  // Version Management
  getSoftwareVersions: async (softwareId) => {
    const { data } = await apiClient.get(`/software/${softwareId}/versions`);
    return data;
  },
  
  addNewVersion: async (softwareId, versionData) => {
    const { data } = await apiClient.post(`/admin/software/${softwareId}/version`, versionData);
    return data;
  },
  
  getRecentUpdates: async () => {
    const { data } = await apiClient.get('/admin/updates');
    return data;
  },
  
  // Storage Servers Management
  getStorageServers: async () => {
    const { data } = await apiClient.get('/admin/storage-servers');
    return data;
  },
  
  createStorageServer: async (serverData) => {
    const { data } = await apiClient.post('/admin/storage-servers', serverData);
    return data;
  },
  
  updateStorageServer: async (serverId, serverData) => {
    const { data } = await apiClient.put(`/admin/storage-servers/${serverId}`, serverData);
    return data;
  },
  
  testStorageServer: async (serverId) => {
    const { data } = await apiClient.post(`/admin/storage-servers/${serverId}/test`);
    return data;
  },
  
  setDefaultStorageServer: async (serverId) => {
    const { data } = await apiClient.post(`/admin/storage-servers/${serverId}/set-default`);
    return data;
  },
  
  deleteStorageServer: async (serverId) => {
    const { data } = await apiClient.delete(`/admin/storage-servers/${serverId}`);
    return data;
  },
  
  // Backup System
  getBackups: async () => {
    const { data } = await apiClient.get('/admin/backups');
    return data;
  },
  
  createBackup: async (notes = '') => {
    const { data } = await apiClient.post('/admin/backups', null, { params: { notes } });
    return data;
  },
  
  downloadBackup: (backupId) => {
    // Return URL for download
    return `${API}/admin/backups/${backupId}/download`;
  },
  
  restoreBackup: async (backupId) => {
    const { data } = await apiClient.post(`/admin/backups/${backupId}/restore`);
    return data;
  },
  
  deleteBackup: async (backupId) => {
    const { data } = await apiClient.delete(`/admin/backups/${backupId}`);
    return data;
  },
  
  // Site Updates
  getSiteInfo: async () => {
    const { data } = await apiClient.get('/admin/site-info');
    return data;
  },
  
  getSiteUpdates: async () => {
    const { data } = await apiClient.get('/admin/site-updates');
    return data;
  },
  
  uploadSiteUpdate: async (file, version, changelog, notes) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('version', version);
    formData.append('changelog', changelog || '');
    formData.append('notes', notes || '');
    const { data } = await apiClient.post('/admin/site-updates/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  
  applySiteUpdate: async (updateId, createBackup = true) => {
    const { data } = await apiClient.post(`/admin/site-updates/${updateId}/apply`, null, {
      params: { create_backup: createBackup }
    });
    return data;
  },
  
  rollbackSiteUpdate: async (updateId) => {
    const { data } = await apiClient.post(`/admin/site-updates/${updateId}/rollback`);
    return data;
  },
  
  // Activity Logs
  getActivityLogs: async (params = {}) => {
    const { data } = await apiClient.get('/admin/activity-logs', { params });
    return data;
  },
  
  getActivitySummary: async (days = 7) => {
    const { data } = await apiClient.get('/admin/activity-logs/summary', { params: { days } });
    return data;
  },
};

export default { publicAPI, adminAPI };
