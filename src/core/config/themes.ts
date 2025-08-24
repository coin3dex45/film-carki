export type ThemeName = 'dark' | 'light' | 'cinema' | 'retro';

export interface Theme {
  name: string;
  icon: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: {
      primary: string;
      secondary: string;
      accent: string;
      muted: string;
    };
    background: {
      main: string;
      glass: string;
      card: string;
      hover: string;
    };
    border: {
      main: string;
      hover: string;
    };
    effects: {
      glow: string;
      particle: string;
      shimmer: string;
    };
  };
  styles: {
    wheelGlow: string;
    buttonGradient: string;
    headerGlow: string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  dark: {
    name: 'Gece',
    icon: '🌙',
    description: 'Yildizli gece gokyuzu atmosferi',
    colors: {
      primary: 'from-slate-900 via-blue-900 to-indigo-900',
      secondary: 'from-slate-800 to-slate-900',
      accent: 'from-blue-400 to-purple-400',
      text: {
        primary: 'text-gray-100',
        secondary: 'text-blue-200',
        accent: 'text-blue-300',
        muted: 'text-gray-400'
      },
      background: {
        main: 'bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900',
        glass: 'bg-black/30 backdrop-blur-xl',
        card: 'bg-slate-800/40 backdrop-blur-lg',
        hover: 'bg-blue-900/40'
      },
      border: {
        main: 'border-blue-400/30',
        hover: 'border-blue-400/50'
      },
      effects: {
        glow: 'shadow-2xl shadow-blue-500/40',
        particle: 'bg-gradient-to-r from-blue-200 to-white',
        shimmer: 'bg-gradient-to-r from-transparent via-blue-200/30 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-blue-400/60',
      buttonGradient: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/30',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  },

  light: {
    name: 'Gunduz',
    icon: '☀️',
    description: 'Bulutlu mavi gokyuzu atmosferi',
    colors: {
      primary: 'from-blue-800 via-blue-900 to-indigo-900',
      secondary: 'from-blue-700 via-blue-800 to-blue-900',
      accent: 'from-blue-700 to-blue-900',
      text: {
        primary: 'text-white',
        secondary: 'text-blue-50',
        accent: 'text-yellow-300',
        muted: 'text-blue-100'
      },
      background: {
        main: 'bg-gradient-to-br from-blue-800 via-blue-900 to-indigo-900',
        glass: 'bg-blue-800/70 backdrop-blur-xl',
        card: 'bg-blue-900/60 backdrop-blur-lg',
        hover: 'bg-blue-800/70'
      },
      border: {
        main: 'border-blue-700/40',
        hover: 'border-blue-700/60'
      },
      effects: {
        glow: 'shadow-2xl shadow-blue-700/70',
        particle: 'bg-gradient-to-r from-blue-400 to-blue-500',
        shimmer: 'bg-gradient-to-r from-transparent via-blue-400/60 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-blue-500/90',
      buttonGradient: 'bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-800/60',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  },

  cinema: {
    name: 'Sinema',
    icon: '🎬',
    description: 'Klasik sinema atmosferi',
    colors: {
      primary: 'from-red-900 via-black to-yellow-900',
      secondary: 'from-red-800 to-black',
      accent: 'from-yellow-400 to-red-400',
      text: {
        primary: 'text-yellow-100',
        secondary: 'text-red-200',
        accent: 'text-yellow-300',
        muted: 'text-red-300'
      },
      background: {
        main: 'bg-gradient-to-br from-red-900 via-black to-yellow-900',
        glass: 'bg-black/60 backdrop-blur-xl',
        card: 'bg-red-900/40 backdrop-blur-lg',
        hover: 'bg-red-800/50'
      },
      border: {
        main: 'border-yellow-500/30',
        hover: 'border-yellow-500/50'
      },
      effects: {
        glow: 'shadow-2xl shadow-red-500/50',
        particle: 'bg-gradient-to-r from-yellow-300 to-red-300',
        shimmer: 'bg-gradient-to-r from-transparent via-yellow-300/40 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-yellow-400/80',
      buttonGradient: 'bg-gradient-to-r from-red-700 to-yellow-600 hover:from-red-600 hover:to-yellow-500 shadow-lg shadow-red-500/40',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  },

  retro: {
    name: 'Retro',
    icon: '🕹️',
    description: '80ler neon atmosferi',
    colors: {
      primary: 'from-purple-900 via-pink-900 to-blue-900',
      secondary: 'from-purple-800 to-pink-800',
      accent: 'from-pink-400 to-cyan-400',
      text: {
        primary: 'text-pink-100',
        secondary: 'text-cyan-200',
        accent: 'text-pink-300',
        muted: 'text-purple-300'
      },
      background: {
        main: 'bg-gradient-to-br from-purple-900 via-pink-900 to-blue-900',
        glass: 'bg-purple-900/50 backdrop-blur-xl',
        card: 'bg-pink-900/40 backdrop-blur-lg',
        hover: 'bg-purple-800/50'
      },
      border: {
        main: 'border-pink-400/30',
        hover: 'border-pink-400/50'
      },
      effects: {
        glow: 'shadow-2xl shadow-pink-500/60',
        particle: 'bg-gradient-to-r from-pink-300 to-cyan-300',
        shimmer: 'bg-gradient-to-r from-transparent via-pink-300/50 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-pink-400/90',
      buttonGradient: 'bg-gradient-to-r from-purple-700 to-pink-600 hover:from-purple-600 hover:to-pink-500 shadow-lg shadow-pink-500/50',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  }
};
