'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { useTheme } from '@/core/config/ThemeContext';

interface AnimatedBackgroundProps {
  children: React.ReactNode;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ children }) => {
  const { currentTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sabit seed kullanarak tutarlı rastgele değerler
  const generateSeededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  // Tema özel animasyonlu arka plan efektleri
  const backgroundElements = useMemo(() => {
    if (!mounted) return null;

    switch (currentTheme) {
      case 'dark':
        // Yıldızlı gece gökyüzü
        const stars = [...Array(50)].map((_, i) => ({
          left: generateSeededRandom(i * 7) * 100,
          top: generateSeededRandom(i * 11) * 100,
          size: generateSeededRandom(i * 13) * 3 + 1,
          opacity: generateSeededRandom(i * 17) * 0.8 + 0.2,
          duration: generateSeededRandom(i * 19) * 2 + 2,
          delay: generateSeededRandom(i * 23) * 3,
        }));

        const clouds = [...Array(5)].map((_, i) => ({
          left: generateSeededRandom(i * 29) * 100,
          top: generateSeededRandom(i * 31) * 60,
          width: generateSeededRandom(i * 37) * 200 + 100,
          height: generateSeededRandom(i * 41) * 50 + 30,
          duration: generateSeededRandom(i * 43) * 20 + 30,
          translateX: generateSeededRandom(i * 47) * 100,
        }));

        return (
          <>
            {/* Ana gece gökyüzü gradyanı */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-blue-900 to-indigo-900" />
            
            {/* Yıldızlar */}
            <div className="absolute inset-0">
              {stars.map((star, i) => (
                <div
                  key={`star-${i}`}
                  className="absolute bg-white rounded-full animate-pulse"
                  style={{
                    left: `${star.left}%`,
                    top: `${star.top}%`,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    animationDelay: `${star.delay}s`,
                    animationDuration: `${star.duration}s`,
                    opacity: star.opacity
                  }}
                />
              ))}
            </div>
            
            {/* Ay ışığı */}
            <div 
              className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                transform: 'translate(30%, -30%)'
              }}
            />
            
            {/* Gece bulutları */}
            <div className="absolute inset-0 opacity-10">
              {clouds.map((cloud, i) => (
                <div
                  key={`cloud-${i}`}
                  className="absolute bg-white rounded-full"
                  style={{
                    left: `${cloud.left}%`,
                    top: `${cloud.top}%`,
                    width: `${cloud.width}px`,
                    height: `${cloud.height}px`,
                    animation: `float ${cloud.duration}s infinite linear`,
                    transform: `translateX(-${cloud.translateX}px)`
                  }}
                />
              ))}
            </div>
          </>
        );

      case 'light':
        // Gündüz bulutlu gökyüzü
        const rays = [...Array(8)].map((_, i) => ({
          rotation: i * 45,
          duration: generateSeededRandom(i * 53) * 10 + 20,
        }));

        const lightClouds = [...Array(8)].map((_, i) => ({
          left: generateSeededRandom(i * 59) * 120 - 10,
          top: generateSeededRandom(i * 61) * 70 + 10,
          width: generateSeededRandom(i * 67) * 150 + 80,
          height: generateSeededRandom(i * 71) * 60 + 40,
          duration: generateSeededRandom(i * 73) * 30 + 40,
          translateX: generateSeededRandom(i * 79) * 50,
        }));

        return (
          <>
            {/* Ana gündüz gökyüzü gradyanı */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-800 via-blue-900 to-indigo-900" />
            
            {/* Güneş */}
            <div 
              className="absolute top-10 right-10 w-24 h-24 rounded-full animate-pulse"
              style={{
                background: 'radial-gradient(circle, rgba(255,223,0,0.8) 0%, rgba(255,165,0,0.6) 50%, transparent 70%)',
                boxShadow: '0 0 50px rgba(255,223,0,0.5)'
              }}
            />
            
            {/* Güneş ışınları */}
            <div className="absolute top-8 right-8 w-28 h-28">
              {rays.map((ray, i) => (
                <div
                  key={`ray-${i}`}
                  className="absolute w-1 bg-yellow-300 opacity-40"
                  style={{
                    height: '40px',
                    left: '50%',
                    top: '50%',
                    transformOrigin: '50% 20px',
                    transform: `rotate(${ray.rotation}deg) translateX(-50%)`,
                    animation: `spin ${ray.duration}s infinite linear`
                  }}
                />
              ))}
            </div>
            
            {/* Beyaz bulutlar */}
            <div className="absolute inset-0">
              {lightClouds.map((cloud, i) => (
                <div
                  key={`cloud-light-${i}`}
                  className="absolute bg-white rounded-full opacity-80 shadow-lg"
                  style={{
                    left: `${cloud.left}%`,
                    top: `${cloud.top}%`,
                    width: `${cloud.width}px`,
                    height: `${cloud.height}px`,
                    animation: `float ${cloud.duration}s infinite linear`,
                    transform: `translateX(-${cloud.translateX}px)`
                  }}
                />
              ))}
            </div>
          </>
        );

      case 'cinema':
        // Sinema salonu atmosferi
        const particles = [...Array(30)].map((_, i) => ({
          left: generateSeededRandom(i * 83) * 100,
          top: generateSeededRandom(i * 89) * 100,
          size: generateSeededRandom(i * 97) * 2 + 1,
          duration: generateSeededRandom(i * 101) * 5 + 3,
          delay: generateSeededRandom(i * 103) * 5,
        }));

        return (
          <>
            {/* Ana sinema salonu gradyanı */}
            <div className="absolute inset-0 bg-gradient-to-b from-red-900 via-black to-red-900" />
            
            {/* Projektör ışığı */}
            <div 
              className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-full opacity-20"
              style={{
                background: 'linear-gradient(to bottom, rgba(255,255,0,0.3) 0%, rgba(255,255,0,0.1) 30%, transparent 100%)',
                clipPath: 'polygon(45% 0%, 55% 0%, 70% 100%, 30% 100%)'
              }}
            />
            
            {/* Film tanecikleri */}
            <div className="absolute inset-0">
              {particles.map((particle, i) => (
                <div
                  key={`particle-${i}`}
                  className="absolute bg-red-400 opacity-30"
                  style={{
                    left: `${particle.left}%`,
                    top: `${particle.top}%`,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    animation: `float ${particle.duration}s infinite ease-in-out`,
                    animationDelay: `${particle.delay}s`
                  }}
                />
              ))}
            </div>
            
            {/* Film şeridi efekti */}
            <div 
              className="absolute left-0 top-0 w-full h-full opacity-10"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(
                    90deg,
                    transparent 0px,
                    transparent 20px,
                    rgba(255,0,0,0.3) 20px,
                    rgba(255,0,0,0.3) 22px
                  )
                `
              }}
            />
          </>
        );

      case 'retro':
        // Retro neon atmosferi
        const neonDots = [...Array(20)].map((_, i) => ({
          left: generateSeededRandom(i * 107) * 100,
          top: generateSeededRandom(i * 109) * 100,
          size: generateSeededRandom(i * 113) * 10 + 5,
          isBlue: i % 2 === 0,
          duration: generateSeededRandom(i * 127) * 2 + 2,
          delay: generateSeededRandom(i * 131) * 3,
        }));

        return (
          <>
            {/* Ana retro gradyanı */}
            <div className="absolute inset-0 bg-gradient-to-b from-purple-900 via-pink-900 to-purple-900" />
            
            {/* Grid pattern */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(0,255,255,0.3) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,0,255,0.3) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px'
              }}
            />
            
            {/* Neon glow noktaları */}
            <div className="absolute inset-0">
              {neonDots.map((dot, i) => (
                <div
                  key={`neon-${i}`}
                  className="absolute rounded-full animate-pulse"
                  style={{
                    left: `${dot.left}%`,
                    top: `${dot.top}%`,
                    width: `${dot.size}px`,
                    height: `${dot.size}px`,
                    background: dot.isBlue ? 'rgba(0,255,255,0.6)' : 'rgba(255,0,255,0.6)',
                    boxShadow: `0 0 20px ${dot.isBlue ? 'rgba(0,255,255,0.8)' : 'rgba(255,0,255,0.8)'}`,
                    animationDelay: `${dot.delay}s`,
                    animationDuration: `${dot.duration}s`
                  }}
                />
              ))}
            </div>
            
            {/* Retro scanlines */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(
                    0deg,
                    transparent 0px,
                    transparent 2px,
                    rgba(0,255,255,0.1) 2px,
                    rgba(0,255,255,0.1) 4px
                  )
                `
              }}
            />
          </>
        );

      default:
        return null;
    }
  }, [currentTheme, mounted]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animasyonlu arka plan efektleri */}
      {backgroundElements}
      
      {/* İçerik katmanı */}
      <div className="relative z-10">
        {children}
      </div>
      
      {/* CSS animasyonları */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-10px) translateX(5px); }
          50% { transform: translateY(-20px) translateX(-5px); }
          75% { transform: translateY(-10px) translateX(10px); }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
