import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Monitor, 
  Shield, 
  Video, 
  Palette, 
  FileText, 
  Archive, 
  Globe, 
  Download,
  Loader2,
  FolderOpen,
  ArrowRight,
  Smartphone
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicAPI } from '../services/api';

// Icon mapping for categories
const iconMap = {
  Monitor, Shield, Video, Palette, FileText, Archive, Globe, Download, FolderOpen
};

const defaultIcon = FolderOpen;

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [appCategories, setAppCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const [softwareCategories, appsCategories] = await Promise.all([
        publicAPI.getCategories().catch(() => []),
        publicAPI.getAppCategories().catch(() => [])
      ]);
      setCategories(softwareCategories);
      setAppCategories(appsCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (iconName) => {
    const Icon = iconMap[iconName] || defaultIcon;
    return Icon;
  };

  // Category colors based on name/type
  const getCategoryColor = (categoryName) => {
    const name = categoryName.toLowerCase();
    if (name.includes('browser')) return 'from-blue-500 to-cyan-500';
    if (name.includes('security') || name.includes('antivirus')) return 'from-green-500 to-emerald-500';
    if (name.includes('video') || name.includes('media')) return 'from-purple-500 to-pink-500';
    if (name.includes('graphic') || name.includes('design')) return 'from-orange-500 to-amber-500';
    if (name.includes('office') || name.includes('document')) return 'from-blue-600 to-indigo-500';
    if (name.includes('download')) return 'from-teal-500 to-cyan-500';
    if (name.includes('compress') || name.includes('archive')) return 'from-yellow-500 to-orange-500';
    if (name.includes('util')) return 'from-gray-500 to-slate-500';
    if (name.includes('develop') || name.includes('program')) return 'from-violet-500 to-purple-500';
    if (name.includes('game')) return 'from-red-500 to-rose-500';
    return 'from-blue-500 to-purple-500';
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
              Browse Categories
            </h1>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Explore our complete collection of software and apps by category
            </p>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
            </div>
          ) : (
            <>
              {/* Software Categories */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <Monitor className="w-6 h-6 text-[var(--primary)]" />
                  <h2 className="text-2xl font-bold text-[var(--text-primary)]">Software Categories</h2>
                  <span className="text-sm text-[var(--text-secondary)]">({categories.length})</span>
                </div>

                {/* Software Categories Grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categories.map((category, index) => {
                    const Icon = getCategoryIcon(category.icon);
                    const colorClass = getCategoryColor(category.name);
                    
                    return (
                      <motion.div
                        key={category.id || category.slug}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <Link 
                          to={`/category/${category.slug}`}
                          className="group block"
                          data-testid={`category-${category.slug}`}
                        >
                          <div className="relative p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                            {/* Gradient Background */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${colorClass} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`} />
                            
                            {/* Icon */}
                          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center mb-4 shadow-lg`}>
                            <Icon className="w-7 h-7 text-white" />
                          </div>
                          
                          {/* Content */}
                          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 group-hover:text-[var(--primary)] transition-colors">
                            {category.name}
                          </h3>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-[var(--text-secondary)]">
                              {category.count || 0} {category.count === 1 ? 'program' : 'programs'}
                            </span>
                            <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)] group-hover:translate-x-1 transition-all" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* App Categories */}
            <div className="mt-16">
              <div className="flex items-center gap-3 mb-6">
                <Smartphone className="w-6 h-6 text-green-500" />
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">Android App Categories</h2>
                <span className="text-sm text-[var(--text-secondary)]">({appCategories.length})</span>
              </div>

              {/* App Categories Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {appCategories.map((category, index) => {
                  return (
                    <motion.div
                      key={category.id || category.slug}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Link 
                        to={`/apps/category/${category.slug}`}
                        className="group block"
                      >
                        <div className="relative p-6 rounded-2xl bg-[var(--surface)] border border-green-500/20 hover:border-green-500/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                          {/* Gradient Background */}
                          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-blue-500 opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300" />
                          
                          {/* Icon */}
                          <div className="relative mb-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/10 to-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                              <span className="text-3xl">{category.icon}</span>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="relative">
                            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2 group-hover:text-green-500 transition-colors">
                              {category.name}
                            </h3>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-[var(--text-secondary)]">
                                {category.count || 0} apps
                              </p>
                              <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Empty State */}
            {categories.length === 0 && appCategories.length === 0 && (
              <div className="text-center py-20">
                <FolderOpen className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No Categories Yet</h3>
                <p className="text-[var(--text-secondary)]">
                  Categories will appear here once content is added.
                </p>
              </div>
            )}

            {/* Browse All Section */}
            <div className="mt-12 text-center">
              <div className="p-8 rounded-2xl bg-gradient-to-br from-[var(--primary)]/10 to-green-500/10 border border-[var(--border-color)]">
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">
                    Looking for something specific?
                  </h2>
                  <p className="text-[var(--text-secondary)] mb-6">
                    Browse our complete software library or search for specific programs.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Link 
                      to="/software" 
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary)]/90 transition-colors"
                    >
                      <Download className="w-5 h-5" />
                      Browse All Software
                    </Link>
                    <Link 
                      to="/request" 
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border-color)] text-[var(--text-primary)] font-medium hover:border-[var(--primary)]/50 transition-colors"
                    >
                      Request Software
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
