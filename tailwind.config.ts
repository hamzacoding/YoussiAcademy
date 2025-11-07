import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette Aesthetic Academy - Élégante et Classe
        primary: {
          50: '#faf7f5',
          100: '#f5ede7',
          200: '#e8d5c4',
          300: '#dbbda1',
          400: '#c8a582',
          500: '#b58d63', // Beige doré principal
          600: '#9a7350',
          700: '#7f5d42',
          800: '#654936',
          900: '#4d382b',
        },
        champagne: {
          50: '#fdfcfb',
          100: '#faf7f2',
          200: '#f5ede3',
          300: '#f0e3d4',
          400: '#e8d4bb',
          500: '#e0c5a2', // Champagne
          600: '#c9a887',
          700: '#b28b6d',
          800: '#8f6f56',
          900: '#6d5442',
        },
        rose: {
          50: '#fdf8f8',
          100: '#fceef0',
          200: '#f8dade',
          300: '#f4c6cc',
          400: '#eeacb5',
          500: '#e8929e', // Rose poudré
          600: '#d97589',
          700: '#c75975',
          800: '#a4475e',
          900: '#7d3647',
        },
        rosegold: {
          50: '#fdf9f8',
          100: '#faf1ee',
          200: '#f5ddd5',
          300: '#f0c9bc',
          400: '#e8ae9d',
          500: '#e0937e', // Or rose
          600: '#d17560',
          700: '#bf5844',
          800: '#9a4536',
          900: '#75342a',
        },
        pearl: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373', // Gris perle
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        bordeaux: {
          50: '#faf6f7',
          100: '#f2e8ea',
          200: '#e0c5cb',
          300: '#cda2ac',
          400: '#b37989',
          500: '#995066', // Bordeaux
          600: '#7f3c51',
          700: '#652f41',
          800: '#4d2432',
          900: '#3a1b25',
        },
      },
      fontFamily: {
        // Police Serif élégante pour les titres
        serif: ['Playfair Display', 'Georgia', 'serif'],
        // Police Sans-Serif moderne pour le corps
        sans: ['Inter', 'system-ui', 'sans-serif'],
        // Police pour l'arabe
        arabic: ['Tajawal', 'Cairo', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-elegant': 'linear-gradient(135deg, #faf7f5 0%, #f5ede7 100%)',
        'gradient-rose': 'linear-gradient(135deg, #fdf8f8 0%, #f8dade 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
