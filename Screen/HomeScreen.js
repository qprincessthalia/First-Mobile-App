// useMemo caches the themed styles
import { useMemo } from 'react';
// Basic building blocks
import {
  StyleSheet,
  Text,
  View,
  Image,
} from 'react-native';

// The logo image file (imported so the bundler includes it)
import logo_pic from '../assets/task.png';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// Reusable button
import AppButton from '../components/AppButton';

// Welcome screen; `navigation` is given by React Navigation
export default function HomeScreen({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles

  return (
    <View style={styles.container}>

      {/* App logo */}
      <Image source={logo_pic} style={styles.logo} />

      {/* App name: two Text pieces with different colors inside one Text */}
      <Text style={styles.title}>
        <Text style={styles.task}>TASK</Text>
        <Text style={styles.sphere}>SPHERE</Text>
      </Text>

      {/* Small decorative line */}
      <View style={styles.goldLine} />

      {/* Welcome message */}
      <Text style={styles.subtitle}>
        Welcome to your Task and Assignment Planner!
      </Text>

      {/* Go to the login screen (registered as "Start" in App.js) */}
      <AppButton
        title="START"
        onPress={() => navigation.navigate('Start')}
      />

    </View>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1, // fill the screen
      backgroundColor: colors.background, // themed background
      alignItems: 'center', // center horizontally
      justifyContent: 'center', // center vertically
      padding: 32, // space from the screen edges
    },

    logo: {
      width: 110, // logo width
      height: 110, // logo height
      marginBottom: 12, // gap below the logo
    },

    title: {
      fontFamily: fonts.bold, // bold title
      fontSize: 36, // big text
      textAlign: 'center', // centered
      letterSpacing: 1, // slight letter spacing
    },

    task: {
      color: colors.text, // "TASK" in text color
    },

    sphere: {
      color: colors.gold, // "SPHERE" in accent color
    },

    goldLine: {
      width: 48, // line length
      height: 4, // line thickness
      borderRadius: 2, // rounded ends
      backgroundColor: colors.gold, // accent color
      marginTop: 10, // gap above
      marginBottom: 16, // gap below
    },

    subtitle: {
      fontFamily: fonts.regular, // normal font
      fontSize: 15, // text size
      color: colors.muted, // muted color
      textAlign: 'center', // centered
      marginBottom: 32, // gap before the button
    },
  });
