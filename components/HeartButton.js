// Basic building blocks
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
// Colors from the theme
import { useTheme } from '../theme/ThemeContext';

// Favorite toggle; `active` = is it a favorite, `onPress` = what to do on tap
export default function HeartButton({ active, onPress }) {
  const { colors } = useTheme(); // current palette

  return (
    <TouchableOpacity
      style={styles.button} // spacing around the heart
      activeOpacity={0.7} // fade while pressed
      onPress={onPress} // tell the parent it was tapped
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} // makes the tap area bigger than the icon
      accessibilityLabel={active ? 'Remove from favorites' : 'Add to favorites'} // screen reader text
    >
      {/* Colored and filled when active, muted and outlined when not */}
      <Text style={[styles.heart, { color: active ? colors.primary : colors.muted }]}>
        {active ? '♥' : '♡'}
      </Text>
    </TouchableOpacity>
  );
}

// Static styles
const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 6, // space left/right of the heart
    marginRight: 6, // gap before the next item (badge)
  },

  heart: {
    fontSize: 26, // heart size
    lineHeight: 30, // keeps the heart vertically centered
  },
});
