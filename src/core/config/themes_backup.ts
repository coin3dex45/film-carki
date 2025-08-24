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
        main: 'bg-gradient-to-b from-slate-900 via-blue-900 to-indigo-900',
        glass: 'bg-black/30 backdrop-blur-xl border border-blue-300/20 shadow-lg shadow-blue-500/10',
        card: 'bg-slate-800/40 border border-blue-400/30 backdrop-blur-lg shadow-xl shadow-blue-500/20',
        hover: 'hover:bg-blue-900/40 hover:shadow-blue-400/30 transition-all duration-300'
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
        main: 'bg-gradient-to-b from-blue-800 via-blue-900 to-indigo-900',
        glass: 'bg-blue-800/70 backdrop-blur-xl border border-blue-700/50 shadow-lg shadow-blue-900/40',
        card: 'bg-blue-900/60 border border-blue-700/40 backdrop-blur-lg shadow-xl shadow-indigo-900/30',
        hover: 'hover:bg-blue-800/70 hover:shadow-blue-700/50 transition-all duration-300'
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
    description: 'Karanlik sinema salonu atmosferi',
    colors: {
      primary: 'from-red-900 via-black to-red-900',
      secondary: 'from-gray-900 to-black',
      accent: 'from-red-500 to-yellow-500',
      text: {
        primary: 'text-red-100',
        secondary: 'text-gray-300',
        accent: 'text-red-300',
        muted: 'text-gray-500'
      },
      background: {
        main: 'bg-gradient-to-b from-red-900 via-black to-red-900',
        glass: 'bg-black/70 backdrop-blur-xl border border-red-500/40 shadow-lg shadow-red-600/20',
        card: 'bg-red-900/30 border border-red-600/40 backdrop-blur-lg shadow-xl shadow-red-500/30',
        hover: 'hover:bg-red-900/50 hover:shadow-red-400/40 transition-all duration-300'
      },
      effects: {
        glow: 'shadow-2xl shadow-red-600/60',
        particle: 'bg-gradient-to-r from-red-400 to-yellow-400',
        shimmer: 'bg-gradient-to-r from-transparent via-red-400/40 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-red-500/80',
      buttonGradient: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 shadow-lg shadow-red-600/50',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  },

  retro: {
    name: 'Retro',
    icon: '🕹️',
    description: 'Neon isikli retro 80s atmosferi',
    colors: {
      primary: 'from-purple-900 via-pink-900 to-purple-900',
      secondary: 'from-gray-900 to-purple-900',
      accent: 'from-cyan-400 to-pink-400',
      text: {
        primary: 'text-cyan-100',
        secondary: 'text-pink-200',
        accent: 'text-cyan-300',
        muted: 'text-purple-300'
      },
      background: {
        main: 'bg-gradient-to-b from-purple-900 via-pink-900 to-purple-900',
        glass: 'bg-black/50 backdrop-blur-xl border border-cyan-400/50 shadow-lg shadow-cyan-500/30',
        card: 'bg-purple-900/40 border border-pink-400/40 backdrop-blur-lg shadow-xl shadow-pink-500/30',
        hover: 'hover:bg-purple-800/50 hover:shadow-cyan-400/40 transition-all duration-300'
      },
      effects: {
        glow: 'shadow-2xl shadow-cyan-400/70',
        particle: 'bg-gradient-to-r from-cyan-400 to-pink-400',
        shimmer: 'bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent'
      }
    },
    styles: {
      wheelGlow: 'drop-shadow-2xl filter shadow-cyan-400/90',
      buttonGradient: 'bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 shadow-lg shadow-cyan-500/50',
      headerGlow: 'drop-shadow-lg filter text-shadow-lg'
    }
  }
};

export const getThemeList = (): Array<{ key: ThemeName; name: string; icon: string; description: string }> => {
  return Object.entries(themes).map(([key, theme]) => ({
    key: key as ThemeName,
    name: theme.name,
    icon: theme.icon,
    description: theme.description
  }));
};