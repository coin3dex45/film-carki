'use client';

import { useState, useEffect } from 'react';

/**
 * Mobile cihaz tespiti için hook
 * @returns boolean - cihazın mobile olup olmadığı
 */
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  return isMobile;
};
