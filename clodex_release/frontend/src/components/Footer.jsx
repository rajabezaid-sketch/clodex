import { Link } from 'react-router-dom';
import { Cloud, Mail, Github, Twitter, Heart, Shield, Zap, Download, ExternalLink, Facebook, Instagram, Youtube, Bell, Send } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="relative bg-[var(--surface)] border-t border-[var(--border-color)] overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[var(--primary)]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[var(--accent)]/5 rounded-full blur-3xl" />
      </div>
      
      <div className="section-container relative z-10">
        {/* Top Section - Features */}
        <div className="grid md:grid-cols-3 gap-6 py-8 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--surface-highlight)]/50">
            <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-[var(--primary)]" />
            </div>
            <div>
              <h4 className="font-semibold text-[var(--text-primary)]">100% Safe & Secure</h4>
              <p className="text-sm text-[var(--text-muted)]">All files are virus-scanned</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--surface-highlight)]/50">
            <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center">
              <Zap className="w-6 h-6 text-[var(--accent)]" />
            </div>
            <div>
              <h4 className="font-semibold text-[var(--text-primary)]">Fast Downloads</h4>
              <p className="text-sm text-[var(--text-muted)]">Multiple high-speed mirrors</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--surface-highlight)]/50">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Download className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h4 className="font-semibold text-[var(--text-primary)]">Always Free</h4>
              <p className="text-sm text-[var(--text-muted)]">No hidden charges ever</p>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid md:grid-cols-5 gap-8 py-12">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-xl rotate-6" />
                <div className="absolute inset-0 bg-[var(--surface)] rounded-xl flex items-center justify-center border border-[var(--border-color)]">
                  <Cloud className="w-7 h-7 text-[var(--primary)]" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight">
                  <span className="text-[var(--text-primary)]">Clo</span>
                  <span className="text-[var(--primary)]">Dex</span>
                  <span className="text-[var(--accent)]">.net</span>
                </span>
                <p className="text-[10px] text-[var(--text-muted)] font-medium tracking-widest uppercase -mt-1">Premium Software Hub</p>
              </div>
            </Link>
            <p className="text-[var(--text-secondary)] mb-6 leading-relaxed">
              Your trusted destination for premium software downloads. We provide safe, verified applications with detailed guides and lightning-fast download speeds.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a href="#" className="p-2.5 rounded-xl bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-all group">
                <Twitter className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)]" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 transition-all group">
                <Facebook className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)]" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 transition-all group">
                <Instagram className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)]" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 transition-all group">
                <Youtube className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)]" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[var(--surface-highlight)] hover:bg-[var(--primary)]/10 transition-all group">
                <Github className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--primary)]" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Home' },
                { to: '/software', label: 'All Software' },
                { to: '/categories', label: 'Categories' },
                { to: '/top-downloads', label: 'Top Downloads' },
                { to: '/request', label: 'Request Software' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors flex items-center gap-2 group">
                    <span className="w-0 group-hover:w-2 h-0.5 bg-[var(--primary)] transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Categories
            </h4>
            <ul className="space-y-3">
              {[
                { to: '/software?category=browsers', label: 'Browsers' },
                { to: '/software?category=security', label: 'Security' },
                { to: '/software?category=video', label: 'Multimedia' },
                { to: '/software?category=design', label: 'Graphics' },
                { to: '/software?category=system', label: 'Utilities' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors flex items-center gap-2 group">
                    <span className="w-0 group-hover:w-2 h-0.5 bg-[var(--accent)] transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h4 className="font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Support
            </h4>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a href="mailto:support@clodex.net" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors">
                  <Mail className="w-4 h-4" />
                  support@clodex.net
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter Section - Full Width */}
        <div className="py-8 border-t border-[var(--border-color)]">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[var(--primary)]/10 via-[var(--accent)]/5 to-[var(--primary)]/10 border border-[var(--primary)]/20 p-8">
            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--accent)]/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
              {/* Left Side - Text */}
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center">
                    <Bell className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)]">Stay Updated!</h3>
                    <p className="text-sm text-[var(--text-muted)]">Never miss new software releases</p>
                  </div>
                </div>
                <p className="text-[var(--text-secondary)] text-sm max-w-md">
                  Subscribe to our newsletter and be the first to know about new software, updates, and exclusive offers.
                </p>
              </div>
              
              {/* Right Side - Form */}
              <div className="w-full lg:w-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                    <input 
                      type="email" 
                      placeholder="Enter your email address" 
                      className="w-full sm:w-80 h-12 pl-12 pr-4 text-sm rounded-xl bg-[var(--surface)] border-2 border-[var(--border-color)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none transition-colors"
                    />
                  </div>
                  <button className="h-12 px-8 text-sm font-semibold rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white hover:opacity-90 transition-all hover:scale-105 shadow-lg shadow-[var(--primary)]/20 flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    Subscribe
                  </button>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-3 text-center sm:text-left flex items-center justify-center sm:justify-start gap-1">
                  <Shield className="w-3 h-3" />
                  We respect your privacy. Unsubscribe anytime.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-[var(--border-color)] flex flex-col lg:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
            © {currentYear} <span className="font-semibold text-[var(--text-secondary)]">CloDex.net</span> 
            <span className="hidden sm:inline">•</span> 
            <span className="hidden sm:flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-red-500 fill-red-500 animate-pulse" /> for software lovers
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-6 text-sm">
            <Link to="/about" className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors">
              About
            </Link>
            <Link to="/contact" className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors">
              Contact
            </Link>
            <Link to="/privacy" className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors">
              Terms of Service
            </Link>
            <Link to="/dmca" className="text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors">
              DMCA
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
