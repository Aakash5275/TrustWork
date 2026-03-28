/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark': '#0F0F0F',
        'dark-2': '#111827',
        'card': '#1F2937',
        'card-border': '#374151',
        'accent': '#F97316',
        'accent-hover': '#EA6C00',
        'trust': '#3B82F6',
        'trust-dark': '#1D4ED8',
        'text-primary': '#F9FAFB',
        'text-muted': '#9CA3AF',
        'success': '#10B981',
        'warning': '#F59E0B',
        'danger': '#EF4444',
      },
      fontFamily: {
        'heading': ['"Space Grotesk"', 'sans-serif'],
        'body': ['"DM Sans"', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'hero-pattern': "linear-gradient(to bottom, rgba(15,15,15,0.7), rgba(15,15,15,0.95))",
        'card-gradient': "linear-gradient(135deg, #1F2937, #111827)",
        'accent-gradient': "linear-gradient(135deg, #F97316, #EA580C)",
        'trust-gradient': "linear-gradient(135deg, #3B82F6, #1D4ED8)",
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'score-circle': 'score-circle 1.5s ease-out forwards',
        'slide-up': 'slide-up 0.5s ease-out forwards',
        'fade-in': 'fade-in 0.4s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      boxShadow: {
        'accent': '0 0 30px rgba(249, 115, 22, 0.3)',
        'trust': '0 0 30px rgba(59, 130, 246, 0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}
