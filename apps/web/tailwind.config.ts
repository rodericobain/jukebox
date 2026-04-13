import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif']
      },
      colors: {
        lounge: {
          burgundy: '#631f2d',
          brass: '#c79c48',
          copper: '#a56036',
          ebony: '#0f0a0d',
          ivory: '#ece4d0',
          wood: '#3a231a'
        }
      },
      boxShadow: {
        chrome: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 18px 40px rgba(0,0,0,0.35)',
        neon: '0 0 30px rgba(247,180,98,0.35)'
      },
      keyframes: {
        glow: {
          '0%,100%': { opacity: '0.35', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.03)' }
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' }
        }
      },
      animation: {
        glow: 'glow 4s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        spinSlow: 'spinSlow 16s linear infinite'
      }
    }
  },
  plugins: []
};

export default config;
