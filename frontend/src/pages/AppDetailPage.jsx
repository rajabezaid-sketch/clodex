import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Download, 
  MessageCircle,
  Send,
  User,
  Clock,
  ExternalLink,
  ChevronRight,
  CheckCircle,
  Shield,
  Tag,
  Smartphone,
  Info,
  Star,
  Package,
  FileCode,
  Loader2,
  Copy,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { toast } from 'sonner';
import { Helmet } from 'react-helmet-async';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

export default function AppDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ name: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Rating states
  const [userRating, setUserRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const [ratingData, setRatingData] = useState(null);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    fetchApp();
  }, [slug]);

  const fetchApp = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/apks/${slug}`);
      setApp(response.data);
      
      // Fetch comments
      try {
        const commentsResponse = await axios.get(`${API_BASE_URL}/api/apk-comments/${response.data.id}`);
        setComments(commentsResponse.data);
      } catch (err) {
        console.error('Error fetching comments:', err);
      }
      
      // Fetch ratings
      try {
        const ratingsResponse = await axios.get(`${API_BASE_URL}/api/apk-ratings/${response.data.id}`);
        setRatingData(ratingsResponse.data);
      } catch (err) {
        console.error('Error fetching ratings:', err);
      }
    } catch (error) {
      console.error('Error fetching app:', error);
      toast.error('فشل في تحميل التطبيق');
      navigate('/apps');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (linkIndex = 0) => {
    if (!app) return;
    
    try {
      await axios.post(`${API_BASE_URL}/api/apks/${app.id}/download`);
      
      if (app.download_links && app.download_links[linkIndex]) {
        window.open(app.download_links[linkIndex].url, '_blank');
        toast.success('بدأ التحميل!');
      }
    } catch (error) {
      console.error('Error tracking download:', error);
      if (app.download_links && app.download_links[linkIndex]) {
        window.open(app.download_links[linkIndex].url, '_blank');
      }
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.name.trim() || !newComment.content.trim()) {
      toast.error('الرجاء إدخال الاسم والتعليق');
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(`${API_BASE_URL}/api/apk-comments`, {
        apk_id: app.id,
        name: newComment.name,
        content: newComment.content
      });
      
      toast.success('تم إرسال تعليقك! سيظهر بعد المراجعة.');
      setNewComment({ name: '', content: '' });
    } catch (error) {
      console.error('Error submitting comment:', error);
      toast.error('فشل في إرسال التعليق');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRating = async (rating) => {
    if (submittingRating) return;

    try {
      setSubmittingRating(true);
      await axios.post(`${API_BASE_URL}/api/apk-ratings`, {
        apk_id: app.id,
        rating: rating,
        user_name: 'Anonymous'
      });
      
      setUserRating(rating);
      setHasRated(true);
      
      // Refresh ratings
      const ratingsResponse = await axios.get(`${API_BASE_URL}/api/apk-ratings/${app.id}`);
      setRatingData(ratingsResponse.data);
      
      toast.success('شكراً لتقييمك!');
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('فشل في إرسال التقييم');
    } finally {
      setSubmittingRating(false);
    }
  };

  const copyPackageName = () => {
    if (app && app.package_name) {
      navigator.clipboard.writeText(app.package_name);
      setCopied(true);
      toast.success('تم نسخ اسم الحزمة');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!app) {
    return null;
  }

  const images = [app.image, ...(app.gallery || [])].filter(Boolean);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Helmet>
        <title>{app.name} - Download APK | Clodex</title>
        <meta name="description" content={app.description} />
      </Helmet>

      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="section-container">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-6 text-[var(--text-secondary)]">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/apps" className="hover:text-primary transition-colors">Apps</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-[var(--text-primary)]">{app.name}</span>
          </nav>

          {/* Main Content */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - App Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <div className="card">
                <div className="flex gap-6 items-start">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-green-400/10 to-blue-500/10 flex-shrink-0">
                    {app.image ? (
                      <img src={app.image} alt={app.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Smartphone className="w-12 h-12 text-green-500 opacity-50" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                      {app.name}
                    </h1>
                    <p className="text-[var(--text-secondary)] mb-3">
                      {app.developer || 'Unknown Developer'}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {app.tags && app.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary">
                          <Tag className="w-3 h-3 ml-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-[var(--text-primary)]">
                          {ratingData?.average_rating > 0 ? ratingData.average_rating.toFixed(1) : 'N/A'}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          ({ratingData?.rating_count || 0})
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-[var(--text-secondary)]">
                        <Download className="w-5 h-5" />
                        <span>{formatDownloads(app.downloads)} تحميل</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Screenshots */}
              {images.length > 0 && (
                <div className="card">
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Screenshots</h2>
                  
                  <div className="space-y-4">
                    <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <img 
                        src={images[selectedImageIndex]} 
                        alt={`Screenshot ${selectedImageIndex + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    
                    {images.length > 1 && (
                      <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                        {images.map((img, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors ${
                              selectedImageIndex === index 
                                ? 'border-primary' 
                                : 'border-transparent hover:border-gray-300'
                            }`}
                          >
                            <img src={img} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="card">
                <div className="flex gap-2 border-b border-[var(--border)] mb-6">
                  {['overview', 'info', 'permissions'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 font-medium transition-colors ${
                        activeTab === tab
                          ? 'text-primary border-b-2 border-primary'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab === 'overview' && 'Overview'}
                      {tab === 'info' && 'App Info'}
                      {tab === 'permissions' && 'Permissions'}
                    </button>
                  ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Description</h3>
                      <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                        {app.long_description || app.description}
                      </p>
                    </div>

                    {app.whats_new && (
                      <div>
                        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">What's New</h3>
                        <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                          {app.whats_new}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Info Tab */}
                {activeTab === 'info' && (
                  <div className="space-y-3">
                    <InfoRow icon={<Package className="w-5 h-5" />} label="Package Name" value={app.package_name}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={copyPackageName}
                        className="mr-2"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </InfoRow>
                    <InfoRow icon={<FileCode className="w-5 h-5" />} label="Version" value={`${app.version} (${app.version_code || 'N/A'})`} />
                    <InfoRow icon={<Smartphone className="w-5 h-5" />} label="Requires Android" value={`${app.min_android}+`} />
                    <InfoRow icon={<Download className="w-5 h-5" />} label="File Size" value={app.size} />
                    <InfoRow icon={<Tag className="w-5 h-5" />} label="Category" value={app.category_name} />
                  </div>
                )}

                {/* Permissions Tab */}
                {activeTab === 'permissions' && (
                  <div className="space-y-3">
                    {app.permissions && app.permissions.length > 0 ? (
                      app.permissions.map((permission, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-[var(--card-secondary)]">
                          <Shield className="w-5 h-5 text-primary mt-0.5" />
                          <div className="flex-1">
                            <p className="text-[var(--text-primary)] font-medium">{permission}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[var(--text-secondary)] text-center py-8">
                        No permissions specified
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Rating Section */}
              <div className="card">
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">Rate this App</h2>
                
                {!hasRated ? (
                  <div className="text-center py-6">
                    <p className="text-[var(--text-secondary)] mb-4">How would you rate this app?</p>
                    <div className="flex justify-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => handleSubmitRating(rating)}
                          disabled={submittingRating}
                          className="group"
                        >
                          <Star 
                            className={`w-10 h-10 transition-all ${
                              rating <= userRating 
                                ? 'text-yellow-500 fill-yellow-500' 
                                : 'text-gray-300 group-hover:text-yellow-400'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                    <p className="text-[var(--text-primary)] font-medium">Thank you for rating!</p>
                    <p className="text-[var(--text-secondary)] text-sm">Your rating: {userRating} stars</p>
                  </div>
                )}
              </div>

              {/* Comments Section */}
              <div className="card">
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4">
                  <MessageCircle className="w-6 h-6 inline ml-2" />
                  Comments ({comments.length})
                </h2>

                {/* Add Comment Form */}
                <form onSubmit={handleSubmitComment} className="mb-8 p-4 rounded-lg bg-[var(--card-secondary)]">
                  <Input
                    placeholder="Your name"
                    value={newComment.name}
                    onChange={(e) => setNewComment({ ...newComment, name: e.target.value })}
                    className="mb-3"
                  />
                  <Textarea
                    placeholder="Write your comment here..."
                    value={newComment.content}
                    onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                    rows={4}
                    className="mb-3"
                  />
                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 ml-2" />
                        Submit Comment
                      </>
                    )}
                  </Button>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-center text-[var(--text-secondary)] py-8">
                      No comments yet. Be the first to comment!
                    </p>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="p-4 rounded-lg bg-[var(--card-secondary)]">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-5 h-5 text-[var(--text-secondary)]" />
                          <span className="font-medium text-[var(--text-primary)]">{comment.name}</span>
                          <span className="text-sm text-[var(--text-secondary)]">•</span>
                          <Clock className="w-4 h-4 text-[var(--text-secondary)]" />
                          <span className="text-sm text-[var(--text-secondary)]">
                            {new Date(comment.created_at).toLocaleDateString('en-US')}
                          </span>
                        </div>
                        <p className="text-[var(--text-secondary)]">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Download & Info */}
            <div className="space-y-6">
              {/* Download Card */}
              <div className="card sticky top-24">
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-primary mb-2">Free</div>
                  <p className="text-[var(--text-secondary)] text-sm">Available for download now</p>
                </div>

                {app.download_links && app.download_links.length > 0 ? (
                  <div className="space-y-3">
                    {app.download_links.map((link, index) => (
                      <Button
                        key={index}
                        onClick={() => handleDownload(index)}
                        className="w-full"
                        size="lg"
                      >
                        <Download className="w-5 h-5 ml-2" />
                        {link.name || `Download ${index + 1}`}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <Button disabled className="w-full" size="lg">
                    Download link unavailable
                  </Button>
                )}

                <div className="mt-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-[var(--text-secondary)]">
                      <p className="font-medium text-[var(--text-primary)] mb-1">Important Note</p>
                      <p>Make sure to enable "Unknown Sources" in your Android settings to install the app.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Info Card */}
              <div className="card">
                <h3 className="font-bold text-[var(--text-primary)] mb-4">Quick Info</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Version</span>
                    <span className="font-medium text-[var(--text-primary)]">{app.version}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Size</span>
                    <span className="font-medium text-[var(--text-primary)]">{app.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Requires Android</span>
                    <span className="font-medium text-[var(--text-primary)]">{app.min_android}+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Downloads</span>
                    <span className="font-medium text-[var(--text-primary)]">{formatDownloads(app.downloads)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function InfoRow({ icon, label, value, children }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--card-secondary)]">
      <div className="flex items-center gap-3">
        <div className="text-primary">{icon}</div>
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{label}</p>
          <p className="font-medium text-[var(--text-primary)]">{value}</p>
        </div>
      </div>
      {children}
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
