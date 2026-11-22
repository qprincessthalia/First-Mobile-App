// Basic building blocks
import { StyleSheet, Text, View } from 'react-native';
// Fonts and colors
import { fonts, useTheme } from '../theme/ThemeContext';

// Centered page title with a small colored line under it
export default function ScreenTitle({ title }) {
  const { colors } = useTheme(); // current palette

  return (
    <View>
      {/* The title text, colored by the theme */}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {/* The decorative line under the title */}
      <View style={[styles.line, { backgroundColor: colors.gold }]} />
    </View>
  );
}

// Static styles
const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.bold, // bold font
    fontSize: 22, // text size
    textAlign: 'center', // center the title
    letterSpacing: 1, // small letter spacing
  },

  line: {
    width: 48, // line length
    height: 4, // line thickness
    borderRadius: 2, // rounded ends
    alignSelf: 'center', // center the line
    marginTop: 12, // gap below the title
    marginBottom: 20, // gap before the next content
  },
});
