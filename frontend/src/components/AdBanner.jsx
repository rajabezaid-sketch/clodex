// Ad Banner Component with Database Integration
import { useState, useEffect } from 'react';
import { publicAPI } from '../services/api';

// Ad Slot Types
export const AD_POSITIONS = {
  HEADER_BANNER: 'header_banner',
  SIDEBAR_TOP: 'sidebar_top',
  SIDEBAR_BOTTOM: 'sidebar_bottom',
  IN_CONTENT: 'in_content',
  FOOTER_BANNER: 'footer_banner',
};

// Global ads state
let cachedAds = null;
let adsPromise = null;

// Fetch ads from API (with caching)
async function fetchAds() {
  if (cachedAds) return cachedAds;
  if (adsPromise) return adsPromise;
  
  adsPromise = publicAPI.getActiveAds()
    .then(data => {
      cachedAds = data;
      return data;
    })
    .catch(() => ({}));
  
  return adsPromise;
}

// Ad Banner Component
export function AdBanner({ position, className = '' }) {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAds().then(ads => {
      // Get first ad for this position
      const positionAds = ads[position] || [];
      if (positionAds.length > 0) {
        setAd(positionAds[0]);
      }
      setLoading(false);
    });
  }, [position]);

  // Don't render anything while loading or if no ad
  if (loading) return null;
  if (!ad || !ad.enabled) return null;

  // Custom Banner Ad
  if (ad.type === 'banner' && ad.image_url) {
    return (
      <div className={`ad-banner active ${className}`} data-ad-position={position} data-testid={`ad-${position}`}>
        <a 
          href={ad.link || '#'} 
          target="_blank" 
          rel="noopener noreferrer sponsored"
          className="block w-full h-full"
        >
          <img 
            src={ad.image_url} 
            alt={ad.name || 'Advertisement'} 
            className="w-full h-full object-cover rounded-lg"
            loading="lazy"
          />
        </a>
      </div>
    );
  }

  // AdSense Ad
  if (ad.type === 'adsense' && ad.adsense_code) {
    return (
      <div 
        className={`adsense-slot ${className}`} 
        data-ad-position={position}
        data-testid={`ad-${position}`}
        dangerouslySetInnerHTML={{ __html: ad.adsense_code }}
      />
    );
  }

  return null;
}

// Sidebar Ad Component
export function SidebarAd({ position = AD_POSITIONS.SIDEBAR_TOP, className = '' }) {
  return (
    <AdBanner 
      position={position} 
      className={`min-h-[250px] w-full ${className}`}
    />
  );
}

// Header Banner Ad
export function HeaderBannerAd({ className = '' }) {
  return (
    <div className={`section-container py-3 ${className}`}>
      <AdBanner 
        position={AD_POSITIONS.HEADER_BANNER} 
        className="h-[90px] w-full max-w-[728px] mx-auto"
      />
    </div>
  );
}

// In-Content Ad (between items)
export function InContentAd({ className = '' }) {
  return (
    <AdBanner 
      position={AD_POSITIONS.IN_CONTENT} 
      className="h-[90px] w-full my-6"
    />
  );
}

// Footer Banner Ad
export function FooterBannerAd({ className = '' }) {
  return (
    <div className={`section-container py-4 ${className}`}>
      <AdBanner 
        position={AD_POSITIONS.FOOTER_BANNER} 
        className="h-[90px] w-full max-w-[728px] mx-auto"
      />
    </div>
  );
}

// Force refresh ads cache
export function refreshAdsCache() {
  cachedAds = null;
  adsPromise = null;
}

export default AdBanner;
