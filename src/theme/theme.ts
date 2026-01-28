import { createTheme, alpha } from '@mui/material/styles';

// Earth Tones Palette
const earthTones = {
  background: '#FAF9F6', // Off-white / Warm White
  surface: '#F0F2F0',    // Warm Grey for cards
  primary: '#005A31',    // EVA Green
  secondary: '#909E8F',  // Olive Green
  textMain: '#3C3C3C',   // Dark Grey
  textSecondary: '#4B3621', // Dark Brown
  accent: '#D2B48C',     // Light Brown
  white: '#FFFFFF',
  shadowLight: '#FFFFFF',
  shadowDark: '#D1D9E6',
};

export const theme = createTheme({
  palette: {
    primary: {
      main: earthTones.primary,
    },
    secondary: {
      main: earthTones.secondary,
    },
    background: {
      default: earthTones.background,
      paper: earthTones.surface,
    },
    text: {
      primary: earthTones.textMain,
      secondary: earthTones.textSecondary,
    },
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: '"Noto Sans TC", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, color: earthTones.textMain },
    h2: { fontWeight: 700, color: earthTones.textMain },
    h3: { fontWeight: 600, color: earthTones.textMain },
    body1: { color: earthTones.textMain },
    body2: { color: earthTones.textSecondary },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: earthTones.background,
          minHeight: '100vh',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          padding: '12px 28px',
          transition: 'all 0.3s ease',
          boxShadow: `6px 6px 12px ${earthTones.shadowDark}, -6px -6px 12px ${earthTones.shadowLight}`,
          '&:hover': {
            boxShadow: `8px 8px 16px ${earthTones.shadowDark}, -8px -8px 16px ${earthTones.shadowLight}`,
            transform: 'translateY(-2px)',
          },
          '&:active': {
            boxShadow: `inset 4px 4px 8px ${earthTones.shadowDark}, inset -4px -4px 8px ${earthTones.shadowLight}`,
            transform: 'translateY(0) scale(0.98)',
          },
        },
        containedPrimary: {
          background: earthTones.primary,
          color: earthTones.white,
          '&:hover': {
            background: alpha(earthTones.primary, 0.9),
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: earthTones.surface,
          borderRadius: 20,
          boxShadow: `10px 10px 20px ${earthTones.shadowDark}, -10px -10px 20px ${earthTones.shadowLight}`,
          border: '1px solid rgba(255, 255, 255, 0.6)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 16,
            backgroundColor: earthTones.background,
            boxShadow: `inset 3px 3px 6px ${earthTones.shadowDark}, inset -3px -3px 6px ${earthTones.shadowLight}`,
            '& fieldset': {
              border: 'none',
            },
            '&.Mui-focused fieldset': {
              border: `1px solid ${alpha(earthTones.primary, 0.3)}`,
            },
          },
        },
      },
    },
  },
});
