/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Roomly Official Color System
        bg: '#FFFDFA',
        surface: {
          DEFAULT: '#FFFFFF',
          warm: '#FAF5F1',
          warm2: '#F7EFEB',
          warm3: '#F5EBE6',
          warm4: '#F4EBE5',
        },
        card: {
          DEFAULT: '#FFFFFF',
          warm: '#FAF5F1',
        },
        // Primary Brand Accent: Muted dusty rose / mauve-brown
        rose: {
          DEFAULT: '#8D5961',
          600: '#8D5961',
          700: '#7C4D55',
          dark: '#7C4D55',
          soft: '#EAD9D5',
          light: '#F5EBE6',
          border: '#EADBD3',
          50: '#FAF4F3',
          100: '#F5EBE6',
          200: '#EAD9D5',
          300: '#DBBFC0',
          400: '#C2989D',
          500: '#A6757C',
          800: '#643C42',
          900: '#4F2E33',
        },
        // Typography Colors
        ink: {
          DEFAULT: '#443631',
          primary: '#443631',
          heading: '#443631',
          secondary: '#51433E',
          body: '#756963',
          muted: '#8B7D76',
          veryMuted: '#A0928C',
          900: '#443631',
          800: '#453731',
          700: '#51433E',
          600: '#756963',
          500: '#8B7D76',
          400: '#A0928C',
          300: '#C8BEB8',
          200: '#EADFD8',
          100: '#FAF5F1',
        },
        // Borders
        roomly: {
          border: '#EEE4DD',
          borderSearch: '#EADFD8',
          roseBorder: '#EADBD3',
        },
        // Status System
        status: {
          successBg: '#E7F1E8',
          successText: '#58775D',
          warningBg: '#F6EAD7',
          warningText: '#A47745',
          dangerBg: '#F1DDDD',
          dangerText: '#9A5D64',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Playfair Display', 'Georgia', 'serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'subtle': '0 8px 20px rgba(88, 67, 59, 0.06)',
        'modal': '0 30px 80px rgba(68, 54, 49, 0.22)',
        'card': '0 8px 20px rgba(88, 67, 59, 0.06)',
      },
      borderRadius: {
        'card': '18px',
        'modal': '19px',
        'btn': '11px',
        'input': '11px',
        'badge': '9999px',
      }
    },
  },
  plugins: [],
}
