import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { publicAPI } from '../services/api';

export function usePageTracking() {
  const location = useLocation();

  useEffect(() => {
    // Don't track admin pages
    if (location.pathname.startsWith('/cp-admin')) {
      return;
    }

    // Track page visit
    publicAPI.trackVisit(location.pathname);
  }, [location.pathname]);
}

export default usePageTracking;
