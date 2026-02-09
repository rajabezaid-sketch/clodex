import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, 
  Download, 
  Star, 
  ArrowRight,
  ChevronRight,
  Monitor,
  Shield,
  Video,
  Palette,
  FileText,
  Archive,
  Globe,
  TrendingUp,
  Sparkles,
  Cloud,
  Loader2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { RatingDisplay } from '../components/StarRating';
import { SEO, OrganizationSchema, WebsiteSchema } from '../components/SEO';
import { HeaderBannerAd, InContentAd, FooterBannerAd, SidebarAd, AD_POSITIONS } from '../components/AdBanner';
import { publicAPI } from '../services/api';

const iconMap = {
  Monitor, Shield, Video, Palette, FileText, Archive, Globe, Download
};

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [appCategories, setAppCategories] = useState([]);
  const [featuredSoftware, setFeaturedSoftware] = useState([]);
  const [featuredApps, setFeaturedApps] = useState([]);
  const [latestItems, setLatestItems] = useState([]);
  const [appsByCategory, setAppsByCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ software: 0, downloads: 0, categories: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [categoriesData, appCategoriesData, allSoftware, allApps] = await Promise.all([
        publicAPI.getCategories().catch(() => []),
        publicAPI.getAppCategories().catch(() => []),
        publicAPI.getSoftware().catch(() => []),
        publicAPI.getApps().catch(() => [])
      ]);
      
      setCategories(categoriesData);
      setAppCategories(appCategoriesData);
      
      // Group apps by category
      const appsGrouped = {};
      appCategoriesData.forEach(cat => {
        appsGrouped[cat.slug] = allApps
          .filter(app => app.category === cat.slug)
          .slice(0, 16); // Limit to 16 apps per category
      });
      setAppsByCategory(appsGrouped);
      
      // Filter featured software and apps
      const featuredSoft = allSoftware.filter(s => s.featured).slice(0, 4);
      const featuredAppsData = allApps.filter(a => a.featured).slice(0, 4);
      
      setFeaturedSoftware(featuredSoft);
      setFeaturedApps(featuredAppsData);
      
      // Combine and sort latest items (software + apps)
      const allItems = [
        ...allSoftware.map(s => ({ ...s, type: 'software' })),
        ...allApps.map(a => ({ ...a, type: 'app' }))
      ];
      
      // Sort by created_at and take latest 8
      const sortedLatest = allItems
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 8);
      
      setLatestItems(sortedLatest);
      
      // Calculate combined stats (Software + Apps)
      const softwareDownloads = allSoftware.reduce((acc, s) => acc + (s.downloads || 0), 0);
      const appsDownloads = allApps.reduce((acc, a) => acc + (a.downloads || 0), 0);
      
      setStats({
        software: allSoftware.length + allApps.length, // Total: software + apps
        downloads: softwareDownloads + appsDownloads,  // Total: all downloads
        categories: categoriesData.length + appCategoriesData.length // Total: all categories
      });
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/software?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SEO 
        title="Clodex - Download Quality Software for Free"
        description="Download the best Windows software with detailed installation guides and multiple direct download links. 100% safe, fast, and always updated."
        keywords="free software download, Windows programs, full version software, software hub, download manager, antivirus, office suite"
        url="https://clodex.net"
      />
      <OrganizationSchema />
      <WebsiteSchema />

      <Navbar />
      
      <div className="pt-20">
        <HeaderBannerAd />
      </div>

      {/* Hero Section - Enhanced */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        {/* Animated Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[var(--primary)]/20 via-[var(--accent)]/10 to-transparent rounded-full blur-3xl opacity-60" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--accent)]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[var(--primary)]/10 rounded-full blur-3xl" />
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>
        
        <div className="section-container relative z-10">
          <motion.div 
            className="max-w-5xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Logo Badge */}
            <motion.div 
              className="flex items-center justify-center mb-8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-[var(--primary)] rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity animate-pulse" />
                <div className="relative flex items-center gap-4 px-6 py-3 bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl shadow-2xl">
                  <div className="relative w-14 h-14">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-xl rotate-6 animate-pulse" />
                    <div className="absolute inset-0 bg-[var(--surface)] rounded-xl flex items-center justify-center border border-[var(--border-color)]">
                      <Cloud className="w-8 h-8 text-[var(--primary)]" />
                    </div>
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-3xl font-black tracking-tight">
                      <span className="text-[var(--text-primary)]">Clo</span>
                      <span className="text-[var(--primary)]">Dex</span>
                      <span className="text-[var(--accent)]">.net</span>
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-medium tracking-widest uppercase">Premium Software & Apps Hub</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[var(--primary)]/10 to-[var(--accent)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-semibold mb-8"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              #1 Trusted Software & Apps Download Site
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-[var(--text-primary)] mb-6 leading-[1.1] tracking-tight">
              Download Premium
              <br />
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-[var(--primary)] via-[#8B5CF6] to-[var(--accent)] bg-clip-text text-transparent">
                  Software & Apps Free
                </span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 10C50 4 150 2 298 10" stroke="url(#underline-gradient)" strokeWidth="4" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="underline-gradient" x1="0" y1="0" x2="300" y2="0">
                      <stop stopColor="var(--primary)"/>
                      <stop offset="0.5" stopColor="#8B5CF6"/>
                      <stop offset="1" stopColor="var(--accent)"/>
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>
            
            <p className="text-lg lg:text-xl text-[var(--text-secondary)] mb-10 max-w-3xl mx-auto leading-relaxed">
              Discover thousands of premium software and Android apps with detailed guides, multiple download mirrors, and lightning-fast speeds. 
              <span className="text-[var(--primary)] font-medium"> Safe, verified, and always free.</span>
            </p>
            
            {/* Search Box - Enhanced */}
            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-8">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative flex items-center">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                  <Input
                    type="text"
                    placeholder="Search software, apps, games..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-14 pr-40 h-16 text-base rounded-2xl border-2 border-[var(--border-color)] bg-[var(--surface)] focus:border-[var(--primary)] shadow-xl"
                    data-testid="hero-search-input"
                  />
                  <Button 
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-8 h-12 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] hover:opacity-90 font-semibold text-white shadow-lg"
                    data-testid="hero-search-btn"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </div>
            </form>

            {/* Popular Searches */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
              <span className="text-sm text-[var(--text-muted)]">Popular:</span>
              {[
                { name: 'IDM', link: '/software?search=IDM' },
                { name: 'WinRAR', link: '/software?search=WinRAR' },
                { name: 'WhatsApp', link: '/apps?search=WhatsApp' },
                { name: 'Photoshop', link: '/software?search=Photoshop' },
                { name: 'Instagram', link: '/apps?search=Instagram' }
              ].map((term) => (
                <Link
                  key={term.name}
                  to={term.link}
                  className="px-3 py-1.5 text-sm bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 rounded-lg text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors border border-[var(--border-color)]"
                >
                  {term.name}
                </Link>
              ))}
            </div>

            {/* Stats - Enhanced */}
            <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16">
              <motion.div 
                className="text-center p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">{formatNumber(stats.software)}+</p>
                <p className="text-sm text-[var(--text-muted)] font-medium mt-1">Software & Apps</p>
              </motion.div>
              <div className="hidden sm:block w-px h-16 bg-gradient-to-b from-transparent via-[var(--border-color)] to-transparent" />
              <motion.div 
                className="text-center p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <p className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-[#8B5CF6] to-[var(--primary)] bg-clip-text text-transparent">{formatNumber(stats.downloads)}+</p>
                <p className="text-sm text-[var(--text-muted)] font-medium mt-1">Total Downloads</p>
              </motion.div>
              <div className="hidden sm:block w-px h-16 bg-gradient-to-b from-transparent via-[var(--border-color)] to-transparent" />
              <motion.div 
                className="text-center p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-[var(--accent)] to-[#10B981] bg-clip-text text-transparent">{stats.categories}+</p>
                <p className="text-sm text-[var(--text-muted)] font-medium mt-1">Categories</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* App Categories Showcase */}
      <section className="py-12 bg-[var(--surface)]">
        <div className="section-container">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Browse Apps by Category</h2>
            <p className="text-[var(--text-secondary)]">Explore our collection of Android applications</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-green-500" />
            </div>
          ) : (
            <div className="space-y-12">
              {/* Display all app categories with their apps */}
              {appCategories.map((category, categoryIndex) => {
                const categoryApps = appsByCategory[category.slug] || [];
                
                return (
                  <div key={category.id}>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10">
                          <span className="text-2xl">{category.icon}</span>
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-[var(--text-primary)]">{category.name}</h2>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {categoryApps.length > 0 ? `${categoryApps.length} apps` : 'No apps yet'}
                          </p>
                        </div>
                      </div>
                      {categoryApps.length > 0 && (
                        <Link 
                          to={`/apps/category/${category.slug}`}
                          className="text-green-500 hover:underline flex items-center gap-1 text-sm font-medium"
                        >
                          View All
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>

                    {/* Horizontal Scrollable Apps */}
                    {categoryApps.length > 0 ? (
                      <div className="relative">
                        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory">
                          {categoryApps.map((app, index) => (
                            <motion.div
                              key={app.id}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="flex-shrink-0 snap-start"
                            >
                              <Link to={`/apps/${app.slug}`}>
                                <div className="w-40 rounded-2xl bg-[var(--background)] border-2 border-transparent hover:border-green-500/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden group">
                                  {/* App Image/Icon */}
                                  <div className="relative aspect-square bg-gradient-to-br from-green-500/10 to-blue-500/10">
                                    {app.image ? (
                                      <img 
                                        src={app.image} 
                                        alt={app.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <Download className="w-12 h-12 text-green-500 opacity-30" />
                                      </div>
                                    )}
                                    {app.featured && (
                                      <div className="absolute top-2 left-2">
                                        <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-green-500/80 text-white">
                                          Featured
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {/* App Info */}
                                  <div className="p-3">
                                    <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1 line-clamp-2 group-hover:text-green-500 transition-colors">
                                      {app.name}
                                    </h3>
                                    
                                    {app.developer && (
                                      <p className="text-xs text-[var(--text-secondary)] mb-2 line-clamp-1">
                                        {app.developer}
                                      </p>
                                    )}

                                    <div className="flex items-center justify-between text-xs">
                                      <div className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                                        <span className="text-[var(--text-primary)] font-medium">
                                          {app.average_rating > 0 ? app.average_rating.toFixed(1) : 'N/A'}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                                        <Download className="w-3 h-3" />
                                        <span>{formatDownloads(app.downloads)}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </motion.div>
                          ))}

                          {/* View All Card */}
                          <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: categoryApps.length * 0.05 }}
                            className="flex-shrink-0 snap-start"
                          >
                            <Link to={`/apps/category/${category.slug}`}>
                              <div className="w-40 h-full rounded-2xl bg-gradient-to-br from-green-500/10 to-blue-500/10 border-2 border-green-500/30 hover:border-green-500/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col items-center justify-center min-h-[240px] group">
                                <ArrowRight className="w-8 h-8 text-green-500 mb-2 group-hover:translate-x-1 transition-transform" />
                                <h3 className="text-sm font-bold text-green-500 text-center px-4">
                                  View All<br />{category.name}
                                </h3>
                              </div>
                            </Link>
                          </motion.div>
                        </div>

                        {/* Scroll Indicator */}
                        <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-[var(--surface)] to-transparent pointer-events-none" />
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-[var(--background)] rounded-2xl border-2 border-dashed border-green-500/20">
                        <Download className="w-12 h-12 text-green-500 opacity-30 mx-auto mb-3" />
                        <p className="text-[var(--text-secondary)] text-sm">
                          No apps in this category yet. Check back soon!
                        </p>
                        <Link 
                          to="/apps"
                          className="inline-block mt-4 text-green-500 hover:underline text-sm font-medium"
                        >
                          Browse All Apps
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12">
        <div className="section-container">
          {/* Software Categories */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">Software Categories</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">Browse Windows software by category</p>
              </div>
              <Link to="/categories" className="text-[var(--primary)] hover:underline flex items-center gap-1 text-sm font-medium">
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {categories.slice(0, 8).map((category, index) => {
                  const IconComponent = iconMap[category.icon] || Monitor;
                  return (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={`/category/${category.slug}`}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5 transition-all group"
                        data-testid={`category-${category.slug}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary)]/10 to-[#06B6D4]/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                          <IconComponent className="w-6 h-6 text-[var(--primary)]" />
                        </div>
                        <span className="text-sm font-medium text-[var(--text-primary)] text-center">{category.name}</span>
                        <span className="text-xs text-[var(--text-secondary)] mt-1">{category.count || 0}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* App Categories */}
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">Android Apps Categories</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">Browse Android apps by category</p>
              </div>
              <Link to="/apps" className="text-green-500 hover:underline flex items-center gap-1 text-sm font-medium">
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-green-500" />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {appCategories.slice(0, 8).map((category, index) => {
                  return (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={`/apps/category/${category.slug}`}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[var(--surface)] border border-green-500/20 hover:border-green-500/50 hover:bg-green-500/5 transition-all group"
                        data-testid={`app-category-${category.slug}`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                          <span className="text-2xl">{category.icon}</span>
                        </div>
                        <span className="text-sm font-medium text-[var(--text-primary)] text-center">{category.name}</span>
                        <span className="text-xs text-[var(--text-secondary)] mt-1">{category.count || 0}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="section-container">
        <InContentAd />
      </div>

      {/* Featured Apps */}
      <section className="py-12 bg-gradient-to-br from-green-500/5 to-blue-500/5">
        <div className="section-container">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Star className="w-5 h-5 text-green-500 fill-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">Featured Android Apps</h2>
            </div>
            <Link to="/apps" className="text-green-500 hover:underline flex items-center gap-1 text-sm font-medium">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-green-500" />
            </div>
          ) : featuredApps.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-secondary)]">
              No featured apps yet. Check back soon!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredApps.map((app, index) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/apps/${app.slug}`}>
                    <article className="software-card h-full border-green-500/20 hover:border-green-500/50">
                      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-green-500/10 to-blue-500/10">
                        {app.image ? (
                          <img 
                            src={app.image} 
                            alt={app.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Download className="w-16 h-16 text-green-500 opacity-30" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <span className="px-2 py-1 text-xs font-medium rounded-md bg-green-500/80 text-white">
                            Featured
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <span className="text-xs text-green-500 font-medium">
                          {app.category_name}
                        </span>
                        <h3 className="text-base font-bold text-[var(--text-primary)] mt-1 mb-1 line-clamp-1">{app.name}</h3>
                        <p className="text-xs text-[var(--text-secondary)] mb-2">{app.developer || 'Unknown Developer'}</p>
                        {(app.average_rating > 0 || app.rating_count > 0) && (
                          <div className="mb-2">
                            <RatingDisplay 
                              rating={app.average_rating || 0} 
                              count={app.rating_count || 0}
                              size="sm"
                            />
                          </div>
                        )}
                        <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-3">{app.description}</p>
                        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                          <span>v{app.version}</span>
                          <span className="flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            {app.downloads}+
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Software */}
      <section className="py-12 bg-[var(--surface)]">
        <div className="section-container">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">Featured Software</h2>
            </div>
            <Link to="/software" className="text-[var(--primary)] hover:underline flex items-center gap-1 text-sm font-medium">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
            </div>
          ) : featuredSoftware.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-secondary)]">
              No featured software yet. Check back soon!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredSoftware.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/software/${item.slug}`}>
                    <article className="software-card h-full" data-testid={`featured-software-${item.id}`} itemScope itemType="https://schema.org/SoftwareApplication">
                      <div className="relative aspect-video overflow-hidden bg-[var(--surface-highlight)]">
                        <img 
                          src={item.image || 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=400&q=80'} 
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                          itemProp="image"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-2 py-1 text-xs font-medium rounded-md bg-[var(--background)]/80 backdrop-blur text-[var(--text-primary)]">
                            {item.license || 'Free'}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <span className="text-xs text-[var(--primary)] font-medium" itemProp="applicationCategory">
                          {item.category_name}
                        </span>
                        <h3 className="text-base font-bold text-[var(--text-primary)] mt-1 mb-1 line-clamp-1" itemProp="name">{item.name}</h3>
                        {/* Star Rating */}
                        {(item.average_rating > 0 || item.rating_count > 0) && (
                          <div className="mb-2">
                            <RatingDisplay 
                              rating={item.average_rating || 0} 
                              count={item.rating_count || 0}
                              size="sm"
                            />
                          </div>
                        )}
                        <p className="text-sm text-[var(--text-secondary)] line-clamp-2" itemProp="description">{item.description}</p>
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border-color)]">
                          <span className="text-xs text-[var(--text-secondary)]">
                            <span itemProp="softwareVersion">v{item.version}</span> • <span itemProp="fileSize">{item.size}</span>
                          </span>
                          <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                            <Download className="w-3.5 h-3.5" />
                            {(item.downloads || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Software with Sidebar Ad */}
      <section className="py-12">
        <div className="section-container">
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[var(--primary)]/10">
                    <TrendingUp className="w-5 h-5 text-[var(--primary)]" />
                  </div>
                  <h2 className="text-2xl font-bold text-[var(--text-primary)]">Latest Additions</h2>
                </div>
                <Link to="/software" className="text-[var(--primary)] hover:underline flex items-center gap-1 text-sm font-medium">
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                </div>
              ) : latestItems.length === 0 ? (
                <div className="text-center py-12 text-[var(--text-secondary)]">
                  No items added yet. Check back soon!
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {latestItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link to={item.type === 'app' ? `/apps/${item.slug}` : `/software/${item.slug}`}>
                        <div className={`flex gap-4 p-4 rounded-xl bg-[var(--surface)] border transition-all ${
                          item.type === 'app' 
                            ? 'border-green-500/20 hover:border-green-500/50' 
                            : 'border-[var(--border-color)] hover:border-[var(--primary)]/50'
                        }`}>
                          <div className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 ${
                            item.type === 'app' 
                              ? 'bg-gradient-to-br from-green-500/10 to-blue-500/10' 
                              : 'bg-[var(--surface-highlight)]'
                          }`}>
                            {item.image ? (
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Download className={`w-8 h-8 opacity-30 ${
                                  item.type === 'app' ? 'text-green-500' : 'text-[var(--primary)]'
                                }`} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-medium ${
                                item.type === 'app' ? 'text-green-500' : 'text-[var(--primary)]'
                              }`}>
                                {item.category_name}
                              </span>
                              {item.type === 'app' && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-green-500/10 text-green-500">
                                  APK
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-[var(--text-primary)] mt-0.5 truncate">{item.name}</h3>
                            {item.type === 'app' && item.developer && (
                              <p className="text-xs text-[var(--text-secondary)] truncate">{item.developer}</p>
                            )}
                            <div className="flex items-center gap-3 mt-2 text-xs text-[var(--text-secondary)]">
                              <span>{item.size}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Download className="w-3 h-3" />
                                {(item.downloads || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-1 space-y-6">
              <SidebarAd position={AD_POSITIONS.SIDEBAR_TOP} />
              <SidebarAd position={AD_POSITIONS.SIDEBAR_BOTTOM} />
            </div>
          </div>
        </div>
      </section>

      <FooterBannerAd />

      <Footer />
    </div>
  );
}

function formatDownloads(count) {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M+`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K+`;
  }
  return count.toString();
}

