import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../constants/theme';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'normal',
  disabled = false,
  style,
}) {
  const bgColor =
    variant === 'primary'
      ? COLORS.primary
      : variant === 'success'
      ? COLORS.success
      : variant === 'danger'
      ? COLORS.error
      : variant === 'secondary'
      ? COLORS.surface
      : COLORS.primary;

  const textColor = variant === 'secondary' ? COLORS.text : '#FFF';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: disabled ? COLORS.textMuted : bgColor,
          paddingVertical: size === 'large' ? 18 : size === 'small' ? 10 : 14,
        },
        variant === 'secondary' && styles.secondaryBorder,
        ...SHADOWS.small,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: size === 'large' ? 18 : size === 'small' ? 14 : 16,
          },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryBorder: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  text: {
    fontWeight: '600',
  },
});
