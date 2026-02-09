import { useState, useEffect } from 'react';
import { Link, useSearchParams, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Download, Grid, List, X, Loader2, Smartphone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Helmet } from 'react-helmet-async';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export default function AppsPage() {
  const [searchParams] = useSearchParams();
  const { slug: categorySlug } = useParams();
  const initialSearch = searchParams.get('search') || '';
  const categoryFromUrl = searchParams.get('category') || categorySlug || '';
  
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
  const [viewMode, setViewMode] = useState('grid');
  const [apps, setApps] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchApps();
  }, [selectedCategory, initialSearch]);

  useEffect(() => {
    const urlCategory = searchParams.get('category') || categorySlug || '';
    if (urlCategory !== selectedCategory) {
      setSelectedCategory(urlCategory);
    }
  }, [searchParams, categorySlug]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/app-categories`);
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching app categories:', error);
    }
  };

  const fetchApps = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (initialSearch) params.append('search', initialSearch);
      
      const response = await axios.get(`${API_BASE_URL}/api/apks?${params.toString()}`);
      setApps(response.data);
    } catch (error) {
      console.error('Error fetching apps:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredApps = apps.filter(app => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return app.name.toLowerCase().includes(query) || 
             app.description.toLowerCase().includes(query) ||
             app.developer.toLowerCase().includes(query);
    }
    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/apps?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const currentCategory = categories.find(c => c.slug === selectedCategory);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Helmet>
        <title>{currentCategory ? `${currentCategory.name} - Android Apps` : 'Android Apps'} | Clodex</title>
        <meta name="description" content="Download Android Apps APK for free" />
      </Helmet>

      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="section-container">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Smartphone className="w-8 h-8 text-green-500" />
              <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                {currentCategory ? currentCategory.name : 'Android Apps'}
              </h1>
            </div>
            <p className="text-[var(--text-secondary)]">
              {currentCategory 
                ? `Browse ${currentCategory.name} apps` 
                : 'Browse our complete library of Android applications'}
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 space-y-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
                <Input
                  type="text"
                  placeholder="Search for apps..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute left-3 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-4 h-4 text-[var(--text-secondary)]" />
                  </button>
                )}
              </div>
              <Button type="submit">Search</Button>
            </form>

            {/* Categories Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <Badge
                variant={!selectedCategory ? "default" : "outline"}
                className="cursor-pointer whitespace-nowrap"
                onClick={() => {
                  setSelectedCategory('');
                  window.history.pushState({}, '', '/apps');
                }}
              >
                All
              </Badge>
              {categories.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategory === category.slug ? "default" : "outline"}
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => {
                    setSelectedCategory(category.slug);
                    window.history.pushState({}, '', `/apps/category/${category.slug}`);
                  }}
                >
                  {category.icon && <span className="ml-1">{category.icon}</span>}
                  {category.name}
                  {category.count > 0 && (
                    <span className="mr-1 opacity-60">({category.count})</span>
                  )}
                </Badge>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex justify-between items-center">
              <p className="text-sm text-[var(--text-secondary)]">
                {filteredApps.length} apps
              </p>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* Apps Grid/List */}
          {!loading && (
            <>
              {filteredApps.length === 0 ? (
                <div className="text-center py-20">
                  <Smartphone className="w-16 h-16 mx-auto mb-4 text-[var(--text-secondary)] opacity-50" />
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                    No apps found
                  </h3>
                  <p className="text-[var(--text-secondary)]">
                    Try searching with different keywords
                  </p>
                </div>
              ) : (
                <div className={
                  viewMode === 'grid'
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    : "space-y-4"
                }>
                  {filteredApps.map((app, index) => (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      {viewMode === 'grid' ? (
                        <AppCard app={app} />
                      ) : (
                        <AppListItem app={app} />
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

function AppCard({ app }) {
  return (
    <Link to={`/apps/${app.slug}`}>
      <div className="card hover:shadow-xl transition-all duration-300 group h-full">
        <div className="relative overflow-hidden rounded-t-xl aspect-video bg-gradient-to-br from-green-400/10 to-blue-500/10">
          {app.image ? (
            <img
              src={app.image}
              alt={app.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Smartphone className="w-16 h-16 text-green-500 opacity-50" />
            </div>
          )}
          {app.featured && (
            <Badge className="absolute top-2 left-2 bg-gradient-to-r from-green-500 to-blue-500">
              Featured
            </Badge>
          )}
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-[var(--text-primary)] mb-1 group-hover:text-primary transition-colors line-clamp-1">
            {app.name}
          </h3>
          
          <p className="text-sm text-[var(--text-secondary)] mb-2">
            {app.developer || 'Unknown Developer'}
          </p>
          
          <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">
            {app.description}
          </p>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="text-yellow-500">★</span>
              <span className="text-[var(--text-primary)] font-medium">
                {app.average_rating > 0 ? app.average_rating.toFixed(1) : 'N/A'}
              </span>
            </div>
            
            <div className="flex items-center gap-1 text-[var(--text-secondary)]">
              <Download className="w-4 h-4" />
              <span>{formatDownloads(app.downloads)}</span>
            </div>
          </div>
          
          <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>v{app.version}</span>
            <span>{app.size}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function AppListItem({ app }) {
  return (
    <Link to={`/apps/${app.slug}`}>
      <div className="card hover:shadow-lg transition-all duration-300 group">
        <div className="flex gap-4 p-4">
          <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-green-400/10 to-blue-500/10">
            {app.image ? (
              <img
                src={app.image}
                alt={app.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Smartphone className="w-12 h-12 text-green-500 opacity-50" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <h3 className="font-bold text-[var(--text-primary)] group-hover:text-primary transition-colors">
                  {app.name}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {app.developer || 'Unknown Developer'}
                </p>
              </div>
              {app.featured && (
                <Badge className="bg-gradient-to-r from-green-500 to-blue-500 flex-shrink-0">
                  Featured
                </Badge>
              )}
            </div>
            
            <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">
              {app.description}
            </p>
            
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <span className="text-yellow-500">★</span>
                <span className="text-[var(--text-primary)] font-medium">
                  {app.average_rating > 0 ? app.average_rating.toFixed(1) : 'N/A'}
                </span>
              </div>
              
              <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                <Download className="w-4 h-4" />
                <span>{formatDownloads(app.downloads)}</span>
              </div>
              
              <span className="text-[var(--text-secondary)]">v{app.version}</span>
              <span className="text-[var(--text-secondary)]">{app.size}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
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
