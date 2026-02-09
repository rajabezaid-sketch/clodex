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
  Copy,
  Check,
  AlertCircle,
  Loader2,
  History,
  ChevronDown,
  Star,
  Magnet
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { RatingDisplay, RatingInput } from '../components/StarRating';
import { publicAPI } from '../services/api';
import { toast } from 'sonner';

export default function SoftwareDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ name: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState(null);
  
  // Rating states
  const [userRating, setUserRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const [ratingData, setRatingData] = useState(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    fetchSoftware();
  }, [slug]);

  const fetchSoftware = async () => {
    try {
      setLoading(true);
      const data = await publicAPI.getSoftwareBySlug(slug);
      setItem(data);
      setSelectedVersion(null); // Reset to current version
      
      // Fetch comments
      const commentsData = await publicAPI.getComments(data.id);
      setComments(commentsData);
      
      // Fetch ratings data
      try {
        const ratings = await publicAPI.getRatings(data.id);
        setRatingData(ratings);
        
        // Check if user has rated
        const userRatingData = await publicAPI.getUserRating(data.id);
        if (userRatingData.has_rated) {
          setUserRating(userRatingData.rating);
          setHasRated(true);
        }
      } catch (ratingError) {
        console.error('Error fetching ratings:', ratingError);
      }
    } catch (error) {
      console.error('Error fetching software:', error);
      setItem(null);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRatingSubmit = async (newRating) => {
    if (submittingRating) return;
    
    setSubmittingRating(true);
    try {
      await publicAPI.submitRating(item.id, newRating);
      setUserRating(newRating);
      setHasRated(true);
      
      // Refresh ratings data
      const ratings = await publicAPI.getRatings(item.id);
      setRatingData(ratings);
      
      toast.success(hasRated ? 'Rating updated!' : 'Thanks for rating!');
    } catch (error) {
      toast.error('Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  // Get current display version (selected or latest)
  const displayVersion = selectedVersion || {
    version: item?.version,
    size: item?.size,
    file_name: item?.file_name,
    download_links: item?.download_links,
    is_current: true
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.name.trim() || !newComment.content.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const response = await publicAPI.createComment({
        software_id: item.id,
        name: newComment.name,
        content: newComment.content
      });
      
      // Note: Comment is pending approval, so don't add to list
      setNewComment({ name: '', content: '' });
      toast.success('Comment submitted! It will appear after approval.');
    } catch (error) {
      toast.error('Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = (linkIndex = 0) => {
    navigate(`/download/${slug}?link=${linkIndex}`);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <Navbar />
        <div className="flex items-center justify-center pt-32">
          <Loader2 className="w-10 h-10 animate-spin text-[var(--primary)]" />
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Software not found</h1>
          <Link to="/software" className="text-[var(--primary)] mt-4 inline-block">
            Back to Software
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar />
      
      <main className="pt-20 pb-16">
        {/* Breadcrumb */}
        <div className="bg-[var(--surface)] border-b border-[var(--border-color)]">
          <div className="section-container py-3">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Link to="/" className="hover:text-[var(--primary)]">Home</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/software" className="hover:text-[var(--primary)]">Software</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-[var(--text-primary)] truncate max-w-[200px]">{item.name}</span>
            </div>
          </div>
        </div>

        {/* Header Section */}
        <div className="bg-[var(--surface)] border-b border-[var(--border-color)]">
          <div className="section-container py-8">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Software Icon */}
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden bg-[var(--surface-highlight)] flex-shrink-0 border border-[var(--border-color)]">
                <img 
                  src={item.image || 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=400&q=80'} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-2">{item.name}</h1>
                <p className="text-[var(--text-secondary)] mb-3">{item.description}</p>
                
                {/* Rating Display */}
                <div className="flex items-center gap-3 mb-4">
                  <RatingDisplay 
                    rating={ratingData?.average_rating || item.average_rating || 0} 
                    count={ratingData?.rating_count || item.rating_count || 0}
                    size="md"
                  />
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="bg-green-500/10 text-green-500 hover:bg-green-500/20">
                    {item.license || 'Free'}
                  </Badge>
                  <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">
                    {item.os || 'Windows'}
                  </Badge>
                  <Badge variant="outline">
                    Version: {item.version}
                  </Badge>
                  <Badge variant="outline">
                    File size: {item.size}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="section-container py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tabs */}
              <div className="flex gap-2 border-b border-[var(--border-color)]">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'overview' 
                      ? 'border-[var(--primary)] text-[var(--primary)]' 
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'notes' 
                      ? 'border-[var(--primary)] text-[var(--primary)]' 
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Important Notes
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]"
                >
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Program Description</h2>
                  <div className="prose prose-sm max-w-none text-[var(--text-secondary)] whitespace-pre-line leading-relaxed">
                    {item.long_description || item.description}
                  </div>
                </motion.div>
              )}

              {activeTab === 'notes' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]"
                >
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Warnings</h2>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-[var(--text-secondary)]">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>The software is completely safe and tested.</span>
                    </li>
                    <li className="flex items-start gap-3 text-[var(--text-secondary)]">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Does not contain any malware or advertisements.</span>
                    </li>
                    <li className="flex items-start gap-3 text-[var(--text-secondary)]">
                      <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <span>Disable antivirus during installation if needed.</span>
                    </li>
                    <li className="flex items-start gap-3 text-[var(--text-secondary)]">
                      <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <span>Run as Administrator for best results.</span>
                    </li>
                  </ul>
                </motion.div>
              )}

              {/* System Requirements */}
              {item.requirements && item.requirements.length > 0 && (
                <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">System Requirements</h2>
                  <ul className="space-y-2">
                    {item.requirements.map((req, index) => (
                      <li key={index} className="flex items-center gap-3 text-[var(--text-secondary)]">
                        <CheckCircle className="w-4 h-4 text-[var(--primary)]" />
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Gallery */}
              {item.gallery && item.gallery.length > 0 && (
                <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Screenshots</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {item.gallery.map((img, index) => (
                      <img 
                        key={index} 
                        src={img} 
                        alt={`${item.name} screenshot ${index + 1}`}
                        className="rounded-lg w-full h-auto"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Rate This Software Section */}
              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">Rate This Software</h2>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm text-[var(--text-secondary)] mb-3">
                      {hasRated ? 'You rated this software:' : 'How would you rate this software?'}
                    </p>
                    <RatingInput 
                      value={userRating} 
                      onChange={handleRatingSubmit}
                      size="xl"
                    />
                    {submittingRating && (
                      <p className="text-xs text-[var(--text-muted)] mt-2 flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Submitting...
                      </p>
                    )}
                  </div>
                  
                  {ratingData && ratingData.rating_count > 0 && (
                    <div className="p-4 rounded-lg bg-[var(--background)] border border-[var(--border-color)]">
                      <p className="text-xs text-[var(--text-muted)] mb-2">Rating Distribution</p>
                      <div className="space-y-1">
                        {[5, 4, 3, 2, 1].map((star) => (
                          <div key={star} className="flex items-center gap-2 text-xs">
                            <span className="w-3 text-[var(--text-secondary)]">{star}</span>
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <div className="w-20 h-2 bg-[var(--surface-highlight)] rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-yellow-500 transition-all"
                                style={{ 
                                  width: `${ratingData.rating_count > 0 
                                    ? (ratingData.distribution[star] / ratingData.rating_count) * 100 
                                    : 0}%` 
                                }}
                              />
                            </div>
                            <span className="w-6 text-[var(--text-muted)]">
                              {ratingData.distribution[star]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments Section */}
              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <div className="flex items-center gap-2 mb-6">
                  <MessageCircle className="w-5 h-5 text-[var(--primary)]" />
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">Comments ({comments.length})</h2>
                </div>

                {/* Add Comment Form */}
                <form onSubmit={handleSubmitComment} className="mb-8 space-y-4">
                  <Input
                    placeholder="Your Name"
                    value={newComment.name}
                    onChange={(e) => setNewComment({ ...newComment, name: e.target.value })}
                    className="h-12"
                    data-testid="comment-name-input"
                  />
                  <Textarea
                    placeholder="Write your comment..."
                    value={newComment.content}
                    onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                    rows={3}
                    data-testid="comment-content-input"
                  />
                  <Button type="submit" disabled={submitting} className="rounded-lg" data-testid="submit-comment-btn">
                    {submitting ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Post Comment
                  </Button>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border-color)]">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-[var(--primary)]" />
                        </div>
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{comment.name}</p>
                          <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(comment.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-[var(--text-secondary)] ml-13">{comment.content}</p>
                    </div>
                  ))}

                  {comments.length === 0 && (
                    <p className="text-center text-[var(--text-secondary)] py-8">
                      No comments yet. Be the first to comment!
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Download Sidebar */}
            <div className="space-y-6">
              {/* Download Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="sticky top-24 p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]"
              >
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">Download Software</h3>
                  <Badge variant="secondary" className="bg-green-500/10 text-green-500">
                    <Shield className="w-3 h-3 mr-1" />
                    Checked
                  </Badge>
                </div>

                {/* Version Selector */}
                {item.version_history && item.version_history.length > 0 && (
                  <div className="mb-4">
                    <button
                      onClick={() => setShowVersionHistory(!showVersionHistory)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <History className="w-4 h-4 text-[var(--primary)]" />
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {selectedVersion ? `v${selectedVersion.version}` : `v${item.version} (Latest)`}
                        </span>
                        {!selectedVersion && (
                          <Badge className="text-xs bg-green-500/10 text-green-500">Latest</Badge>
                        )}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-[var(--text-secondary)] transition-transform ${showVersionHistory ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {showVersionHistory && (
                      <div className="mt-2 p-2 rounded-lg bg-[var(--background)] border border-[var(--border-color)] max-h-48 overflow-y-auto">
                        {/* Current/Latest Version */}
                        <button
                          onClick={() => { setSelectedVersion(null); setShowVersionHistory(false); }}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${!selectedVersion ? 'bg-[var(--primary)]/10' : 'hover:bg-[var(--surface-highlight)]'}`}
                        >
                          <div>
                            <p className="text-sm font-medium text-[var(--text-primary)]">v{item.version}</p>
                            <p className="text-xs text-[var(--text-secondary)]">{item.size}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="text-xs bg-green-500/10 text-green-500">Latest</Badge>
                            {!selectedVersion && <CheckCircle className="w-4 h-4 text-[var(--primary)]" />}
                          </div>
                        </button>
                        
                        {/* Previous Versions */}
                        {item.version_history.map((ver, index) => (
                          <button
                            key={index}
                            onClick={() => { setSelectedVersion(ver); setShowVersionHistory(false); }}
                            className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${selectedVersion?.version === ver.version ? 'bg-[var(--primary)]/10' : 'hover:bg-[var(--surface-highlight)]'}`}
                          >
                            <div>
                              <p className="text-sm font-medium text-[var(--text-primary)]">v{ver.version}</p>
                              <p className="text-xs text-[var(--text-secondary)]">{ver.size}</p>
                            </div>
                            {selectedVersion?.version === ver.version && <CheckCircle className="w-4 h-4 text-[var(--primary)]" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* File Info */}
                <div className="space-y-3 mb-6 text-sm">
                  {displayVersion.file_name && (
                    <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-secondary)]">File:</span>
                      <span className="text-[var(--text-primary)] font-medium truncate max-w-[180px]">{displayVersion.file_name}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Version:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-primary)] font-medium">{displayVersion.version}</span>
                      {displayVersion.is_current && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Size:</span>
                    <span className="text-[var(--text-primary)] font-medium">{displayVersion.size}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">OS:</span>
                    <span className="text-[var(--text-primary)] font-medium text-right text-xs">{item.os || 'Windows'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Downloads:</span>
                    <span className="text-[var(--text-primary)] font-medium">{(item.downloads || 0).toLocaleString()}</span>
                  </div>
                  {item.updated_at && (
                    <div className="flex items-center justify-between py-2">
                      <span className="text-[var(--text-secondary)]">Updated:</span>
                      <span className="text-[var(--text-primary)] font-medium">{new Date(item.updated_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {/* Download Links */}
                {displayVersion.download_links && displayVersion.download_links.length > 0 ? (
                  <>
                    {/* Main Download Button */}
                    <Button 
                      className="w-full rounded-xl py-6 text-base font-bold bg-[var(--primary)] hover:bg-[var(--primary)]/90"
                      data-testid="main-download-btn"
                      onClick={() => handleDownload(0)}
                    >
                      <Download className="w-5 h-5 mr-2" />
                      {displayVersion.download_links[0].name}
                    </Button>

                    {/* Alternative Links */}
                    {displayVersion.download_links.length > 1 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-xs text-[var(--text-secondary)] text-center">Alternative download links:</p>
                        {displayVersion.download_links.slice(1).map((link, index) => (
                          <button
                            key={index}
                            onClick={() => handleDownload(index + 1)}
                            className="w-full flex items-center justify-between p-3 rounded-lg bg-[var(--background)] border border-[var(--border-color)] hover:border-[var(--primary)]/50 transition-colors group text-sm"
                            data-testid={`download-link-${index}`}
                          >
                            <span className="font-medium text-[var(--text-primary)]">{link.name}</span>
                            <ExternalLink className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--primary)]" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-4 text-[var(--text-secondary)]">
                    No download links available
                  </div>
                )}

                {/* Torrent Download */}
                {(item.torrent_magnet || displayVersion.torrent_magnet) && (
                  <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                    <p className="text-xs text-[var(--text-secondary)] text-center mb-2">Download via Torrent:</p>
                    <Button 
                      variant="outline"
                      className="w-full rounded-xl py-5 text-sm font-medium border-orange-500/30 text-orange-500 hover:bg-orange-500/10 hover:border-orange-500"
                      data-testid="torrent-download-btn"
                      onClick={() => {
                        const magnetLink = displayVersion.torrent_magnet || item.torrent_magnet;
                        window.open(magnetLink, '_self');
                        publicAPI.trackDownload(item.id, -1); // -1 indicates torrent
                      }}
                    >
                      <Magnet className="w-5 h-5 mr-2" />
                      Download via Torrent
                    </Button>
                  </div>
                )}

                {/* Share */}
                <div className="mt-6 pt-6 border-t border-[var(--border-color)]">
                  <p className="text-xs text-[var(--text-secondary)] mb-2">Share this software:</p>
                  <button 
                    onClick={() => copyToClipboard(window.location.href)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--surface-highlight)] transition-colors text-sm text-[var(--text-secondary)]"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                </div>
              </motion.div>

              {/* Category Card */}
              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <p className="text-xs text-[var(--text-secondary)] mb-2">Category</p>
                <Link 
                  to={`/category/${item.category}`}
                  className="flex items-center gap-2 text-[var(--primary)] font-medium hover:underline"
                >
                  <Tag className="w-4 h-4" />
                  {item.category_name}
                </Link>
              </div>

              {/* Tags */}
              {item.tags && item.tags.length > 0 && (
                <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                  <p className="text-xs text-[var(--text-secondary)] mb-3">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
