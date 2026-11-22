// Core React Native pieces: StyleSheet (styles), Text, TouchableOpacity (pressable that fades)
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
// fonts = font names, useTheme = current colors
import { fonts, useTheme } from '../theme/ThemeContext';

// Reusable button; variant chooses the look, style lets the parent adjust layout
export default function AppButton({ title, onPress, variant = 'solid', style }) {
  const { colors } = useTheme(); // get the current palette

  // The three looks the button can have
  const variants = {
    solid: {
      button: { backgroundColor: colors.primary, borderColor: colors.primary }, // filled
      text: { color: colors.onPrimary }, // dark text on the fill
    },
    outline: {
      button: { backgroundColor: 'transparent', borderColor: colors.primary }, // only a colored border
      text: { color: colors.primary }, // colored text
    },
    ghost: {
      button: { backgroundColor: 'transparent', borderColor: colors.border }, // subtle border
      text: { color: colors.muted }, // muted text
    },
  };

  // Use the requested variant, or fall back to solid if the name is unknown
  const chosen = variants[variant] || variants.solid;

  return (
    <TouchableOpacity
      style={[styles.button, chosen.button, style]} // base style + variant style + parent override
      activeOpacity={0.85} // how faded it gets while pressed
      onPress={onPress} // run the parent's function when tapped
    >
      <Text style={[styles.text, chosen.text]}>{title}</Text>
    </TouchableOpacity>
  );
}

// Styles that never change with the theme
const styles = StyleSheet.create({
  button: {
    width: '100%', // fill the available width
    paddingVertical: 14, // space above and below the text
    borderRadius: 12, // rounded corners
    borderWidth: 1.5, // border thickness
    alignItems: 'center', // center the text horizontally
  },

  text: {
    fontFamily: fonts.semiBold, // button font
    fontSize: 15, // text size
    letterSpacing: 0.8, // slight space between letters
  },
});
