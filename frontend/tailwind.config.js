/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#0F172A',
          slate: '#1E293B',
          muted: '#64748B',
          border: '#E2E8F0',
          bg: '#F8FAFC',
          red: '#DC2626',
          'red-dark': '#991B1B',
          'red-light': '#FEE2E2',
          blue: '#2563EB',
          'blue-light': '#EFF6FF',
          emerald: '#059669',
          'emerald-light': '#D1FAE5',
          amber: '#D97706',
          'amber-light': '#FEF3C7'
        }
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        messageIn: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        subtlePulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.82', transform: 'scale(1.03)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1.2deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(8px) translateX(-4px)' },
        },
        orbitSpin: {
          '0%': { transform: 'rotateX(68deg) rotateY(-12deg) rotateZ(0deg)' },
          '100%': { transform: 'rotateX(68deg) rotateY(-12deg) rotateZ(360deg)' },
        }
      },
      animation: {
        'fade-in-up': 'fadeInUp 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in-up-delay-1': 'fadeInUp 480ms cubic-bezier(0.16, 1, 0.3, 1) 90ms both',
        'fade-in-up-delay-2': 'fadeInUp 520ms cubic-bezier(0.16, 1, 0.3, 1) 180ms both',
        'fade-in': 'fadeIn 320ms ease-out forwards',
        'slide-down': 'slideDown 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-right': 'slideInRight 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'modal-in': 'modalIn 260ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'message-in': 'messageIn 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'subtle-pulse': 'subtlePulse 3s ease-in-out infinite',
        'float-slow': 'floatSlow 4.8s ease-in-out infinite',
        'float-reverse': 'floatReverse 5.4s ease-in-out infinite',
        'orbit-spin': 'orbitSpin 20s linear infinite',
      }
    },
  },
  plugins: [],
}
