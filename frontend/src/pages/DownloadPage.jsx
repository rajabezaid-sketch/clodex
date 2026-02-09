import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Download, Clock, Shield, AlertTriangle, ExternalLink, ArrowLeft, Magnet } from 'lucide-react';
import { Button } from '../components/ui/button';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdBanner from '../components/AdBanner';
import { publicAPI } from '../services/api';

export default function DownloadPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const linkIndex = parseInt(searchParams.get('link') || '0');
  const isTorrent = searchParams.get('type') === 'torrent';
  
  const [software, setSoftware] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(10);
  const [canDownload, setCanDownload] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  useEffect(() => {
    const fetchSoftware = async () => {
      try {
        const data = await publicAPI.getSoftwareBySlug(slug);
        setSoftware(data);
      } catch (error) {
        console.error('Error fetching software:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSoftware();
  }, [slug]);

  useEffect(() => {
    if (countdown > 0 && !canDownload) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setCanDownload(true);
    }
  }, [countdown, canDownload]);

  const handleDownload = async () => {
    if (!software || !canDownload) return;
    
    setDownloadStarted(true);
    
    // Track download
    try {
      await publicAPI.trackDownload(software.id, isTorrent ? -1 : linkIndex);
    } catch (error) {
      console.error('Error tracking download:', error);
    }

    // Handle torrent or regular download
    if (isTorrent && software.torrent_magnet) {
      window.location.href = software.torrent_magnet;
    } else {
      const downloadLink = software.download_links?.[linkIndex];
      if (downloadLink) {
        window.open(downloadLink.url, '_blank');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--primary)] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!software) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Software not found</h1>
          <Link to="/" className="text-[var(--primary)] hover:underline">Go back home</Link>
        </div>
      </div>
    );
  }

  const downloadLink = isTorrent ? null : software.download_links?.[linkIndex];
  const downloadName = isTorrent ? 'Torrent' : (downloadLink?.name || software.name);

  return (
    <>
      <Helmet>
        <title>Download {software.name} {isTorrent ? '(Torrent)' : ''} - Clodex</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          {/* Top Ad */}
          <div className="mb-6">
            <AdBanner placement="header" />
          </div>

          <div className="max-w-3xl mx-auto">
            {/* Back Link */}
            <Link 
              to={`/software/${slug}`} 
              className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--primary)] mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {software.name}
            </Link>

            {/* Download Card */}
            <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)]">
              {/* Software Info */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[var(--border-color)]">
                {software.image_url ? (
                  <img 
                    src={software.image_url} 
                    alt={software.name}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center">
                    <Download className="w-10 h-10 text-white" />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)]">{software.name}</h1>
                  <p className="text-[var(--text-secondary)]">Version {software.version} • {software.size}</p>
                </div>
              </div>

              {/* Warning */}
              <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 mb-6 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-[var(--text-primary)]">Security Notice</p>
                  <p className="text-[var(--text-secondary)]">
                    Always scan downloaded files with antivirus software. Make sure you&apos;re downloading from official sources.
                  </p>
                </div>
              </div>

              {/* Middle Ad */}
              <div className="mb-6">
                <AdBanner placement="in_content" />
              </div>

              {/* Download Section */}
              <div className="text-center">
                {!canDownload ? (
                  <div className="py-8">
                    <div className="w-24 h-24 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-10 h-10 text-[var(--primary)]" />
                    </div>
                    <p className="text-lg text-[var(--text-secondary)] mb-2">Your download will start in</p>
                    <div className="text-5xl font-bold text-[var(--primary)] mb-4">{countdown}</div>
                    <p className="text-sm text-[var(--text-muted)]">Please wait while we prepare your download...</p>
                    
                    {/* Progress Bar */}
                    <div className="w-full max-w-xs mx-auto mt-6 h-2 bg-[var(--border-color)] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-all duration-1000"
                        style={{ width: `${((10 - countdown) / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    {!downloadStarted ? (
                      <>
                        <div className={`w-24 h-24 rounded-full ${isTorrent ? 'bg-orange-500/10' : 'bg-green-500/10'} flex items-center justify-center mx-auto mb-4`}>
                          {isTorrent ? (
                            <Magnet className="w-10 h-10 text-orange-500" />
                          ) : (
                            <Shield className="w-10 h-10 text-green-500" />
                          )}
                        </div>
                        <p className="text-lg text-[var(--text-primary)] mb-4">Your download is ready!</p>
                        
                        {(downloadLink || isTorrent) && (
                          <Button 
                            size="lg" 
                            className={`px-12 py-6 text-lg rounded-xl ${isTorrent ? 'bg-orange-500 hover:bg-orange-600' : ''}`}
                            onClick={handleDownload}
                          >
                            {isTorrent ? (
                              <Magnet className="w-6 h-6 mr-2" />
                            ) : (
                              <Download className="w-6 h-6 mr-2" />
                            )}
                            Download {downloadName}
                          </Button>
                        )}
                        
                        <p className="text-sm text-[var(--text-muted)] mt-4">
                          {isTorrent ? 'Torrent download' : `File size: ${software.size}`}
                        </p>
                      </>
                    ) : (
                      <>
                        <div className={`w-24 h-24 rounded-full ${isTorrent ? 'bg-orange-500/10' : 'bg-green-500/10'} flex items-center justify-center mx-auto mb-4`}>
                          {isTorrent ? (
                            <Magnet className="w-10 h-10 text-orange-500 animate-pulse" />
                          ) : (
                            <Download className="w-10 h-10 text-green-500 animate-bounce" />
                          )}
                        </div>
                        <p className={`text-lg ${isTorrent ? 'text-orange-500' : 'text-green-500'} font-medium mb-2`}>
                          {isTorrent ? 'Opening Torrent Client...' : 'Download Started!'}
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          {isTorrent ? 'Your torrent client should open automatically. ' : 'If download doesn\'t start automatically, '}
                          <button 
                            onClick={handleDownload}
                            className="text-[var(--primary)] hover:underline ml-1"
                          >
                            click here
                          </button>
                        </p>
                        
                        <div className="mt-6 pt-6 border-t border-[var(--border-color)]">
                          <Link 
                            to={`/software/${slug}`}
                            className="text-[var(--primary)] hover:underline inline-flex items-center gap-1"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Return to software page
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Ad */}
            <div className="mt-6">
              <AdBanner placement="footer" />
            </div>

            {/* Related Info */}
            <div className="mt-8 p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
              <h3 className="font-bold text-[var(--text-primary)] mb-3">About this download</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-[var(--text-muted)]">Software</p>
                  <p className="text-[var(--text-primary)] font-medium">{software.name}</p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Version</p>
                  <p className="text-[var(--text-primary)] font-medium">{software.version}</p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">Size</p>
                  <p className="text-[var(--text-primary)] font-medium">{software.size}</p>
                </div>
                <div>
                  <p className="text-[var(--text-muted)]">License</p>
                  <p className="text-[var(--text-primary)] font-medium">{software.license}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
