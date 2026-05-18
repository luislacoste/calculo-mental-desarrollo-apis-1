export const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  secondary: '#FF6B6B',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  text: '#2D3436',
  textLight: '#636E72',
  textMuted: '#B2BEC3',
  border: '#DFE6E9',
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
};

export const FONTS = {
  regular: { fontSize: 16, color: COLORS.text },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  subtitle: { fontSize: 20, fontWeight: '600', color: COLORS.text },
  caption: { fontSize: 13, color: COLORS.textLight },
  big: { fontSize: 48, fontWeight: 'bold', color: COLORS.text },
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};
