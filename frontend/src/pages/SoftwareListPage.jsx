import { useState, useEffect } from 'react';
import { Link, useSearchParams, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Download, Grid, List, X, Loader2, Smartphone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicAPI } from '../services/api';

export default function SoftwareListPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { slug: categorySlug } = useParams();
  const initialSearch = searchParams.get('search') || '';
  const categoryFromUrl = searchParams.get('category') || categorySlug || '';
  const isTopDownloads = location.pathname === '/top-downloads';
  
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
  const [viewMode, setViewMode] = useState('grid');
  const [software, setSoftware] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchSoftware();
  }, [selectedCategory, initialSearch]);

  useEffect(() => {
    // Update selected category when URL changes
    const urlCategory = searchParams.get('category') || categorySlug || '';
    if (urlCategory !== selectedCategory) {
      setSelectedCategory(urlCategory);
    }
  }, [searchParams, categorySlug]);

  const fetchCategories = async () => {
    try {
      const data = await publicAPI.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchSoftware = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (initialSearch) params.search = initialSearch;
      
      if (isTopDownloads) {
        // Fetch both software and apps for top downloads
        const [softwareData, appsData] = await Promise.all([
          publicAPI.getSoftware(params).catch(() => []),
          publicAPI.getApps(params).catch(() => [])
        ]);
        
        // Combine and sort by downloads
        const combined = [
          ...softwareData.map(s => ({ ...s, type: 'software' })),
          ...appsData.map(a => ({ ...a, type: 'app' }))
        ];
        
        combined.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
        setSoftware(combined);
      } else {
        // Normal software list
        const data = await publicAPI.getSoftware(params);
        setSoftware(data);
      }
    } catch (error) {
      console.error('Error fetching software:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter locally for immediate feedback
  const filteredSoftware = software.filter(s => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return s.name.toLowerCase().includes(query) || 
             s.description.toLowerCase().includes(query);
    }
    return true;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/software?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const currentCategory = categories.find(c => c.slug === selectedCategory);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="section-container">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
              {isTopDownloads 
                ? 'Top Downloads' 
                : currentCategory 
                  ? currentCategory.name 
                  : 'All Software'}
            </h1>
            <p className="text-[var(--text-secondary)]">
              {isTopDownloads 
                ? 'Most downloaded software and apps' 
                : currentCategory 
                  ? `Browse ${currentCategory.name} software` 
                  : 'Browse our complete library of software'}
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            {/* Search */}
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <Input
                type="text"
                placeholder="Search software..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 h-12 rounded-xl"
                data-testid="search-input"
              />
              {searchQuery && (
                <button 
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <X className="w-5 h-5 text-[var(--text-secondary)]" />
                </button>
              )}
            </form>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                if (e.target.value) {
                  window.location.href = `/category/${e.target.value}`;
                } else {
                  window.location.href = '/software';
                }
              }}
              className="h-12 px-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] text-[var(--text-primary)] min-w-[180px]"
              data-testid="category-filter"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.slug}>{cat.name}</option>
              ))}
            </select>

            {/* View Mode */}
            <div className="flex items-center gap-2 bg-[var(--surface)] border border-[var(--border-color)] rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-secondary)]'}`}
                data-testid="grid-view-btn"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[var(--primary)] text-white' : 'text-[var(--text-secondary)]'}`}
                data-testid="list-view-btn"
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Results Count */}
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Showing {filteredSoftware.length} results
          </p>

          {/* Loading State */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-[var(--primary)]" />
            </div>
          ) : (
            <>
              {/* Software Grid/List */}
              {viewMode === 'grid' ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredSoftware.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link to={item.type === 'app' ? `/apps/${item.slug}` : `/software/${item.slug}`}>
                        <div className={`software-card h-full ${
                          item.type === 'app' ? 'border-green-500/20 hover:border-green-500/50' : ''
                        }`}>
                          <div className={`relative aspect-video overflow-hidden ${
                            item.type === 'app' 
                              ? 'bg-gradient-to-br from-green-500/10 to-blue-500/10'
                              : 'bg-[var(--surface-highlight)]'
                          }`}>
                            {item.image ? (
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {item.type === 'app' ? (
                                  <Smartphone className="w-16 h-16 text-green-500 opacity-30" />
                                ) : (
                                  <Download className="w-16 h-16 text-[var(--primary)] opacity-30" />
                                )}
                              </div>
                            )}
                            <div className="absolute top-3 left-3 flex gap-2">
                              <Badge variant="secondary" className="bg-[var(--background)]/80 backdrop-blur text-xs">
                                {item.license || 'Free'}
                              </Badge>
                              {item.type === 'app' && (
                                <Badge className="bg-green-500/80 text-white text-xs">
                                  APK
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="p-4">
                            <span className={`text-xs font-medium ${
                              item.type === 'app' ? 'text-green-500' : 'text-[var(--primary)]'
                            }`}>
                              {item.category_name}
                            </span>
                            <h3 className="text-base font-bold text-[var(--text-primary)] mt-1 mb-2 line-clamp-1">{item.name}</h3>
                            <p className="text-sm text-[var(--text-secondary)] line-clamp-2">{item.description}</p>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border-color)]">
                              <span className="text-xs text-[var(--text-secondary)]">v{item.version} • {item.size}</span>
                              <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                                <Download className="w-3.5 h-3.5" />
                                {(item.downloads || 0).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSoftware.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link to={item.type === 'app' ? `/apps/${item.slug}` : `/software/${item.slug}`}>
                        <div className={`flex gap-4 p-4 rounded-xl bg-[var(--surface)] border transition-colors ${
                          item.type === 'app' 
                            ? 'border-green-500/20 hover:border-green-500/50'
                            : 'border-[var(--border-color)] hover:border-[var(--primary)]/50'
                        }`}>
                          <div className={`w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 ${
                            item.type === 'app'
                              ? 'bg-gradient-to-br from-green-500/10 to-blue-500/10'
                              : 'bg-[var(--surface-highlight)]'
                          }`}>
                            {item.image ? (
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {item.type === 'app' ? (
                                  <Smartphone className="w-10 h-10 text-green-500 opacity-30" />
                                ) : (
                                  <Download className="w-10 h-10 text-[var(--primary)] opacity-30" />
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-xs font-medium ${
                                    item.type === 'app' ? 'text-green-500' : 'text-[var(--primary)]'
                                  }`}>
                                    {item.category_name}
                                  </span>
                                  {item.type === 'app' && (
                                    <Badge className="bg-green-500/10 text-green-500 text-xs">APK</Badge>
                                  )}
                                </div>
                                <h3 className="font-bold text-[var(--text-primary)] mt-1">{item.name}</h3>
                                {item.type === 'app' && item.developer && (
                                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{item.developer}</p>
                                )}
                                <p className="text-sm text-[var(--text-secondary)] line-clamp-1 mt-1">{item.description}</p>
                              </div>
                              <Badge variant="secondary" className="flex-shrink-0">
                                {item.license || 'Free'}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 mt-3 text-xs text-[var(--text-secondary)]">
                              <span>Version {item.version}</span>
                              <span>•</span>
                              <span>{item.size}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Download className="w-3 h-3" />
                                {(item.downloads || 0).toLocaleString()} downloads
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* No Results */}
              {filteredSoftware.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-xl text-[var(--text-secondary)]">No results found</p>
                  <p className="text-sm text-[var(--text-secondary)] mt-2">Try different search terms</p>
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
