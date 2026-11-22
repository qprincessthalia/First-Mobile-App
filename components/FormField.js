// useMemo caches computed styles; useState holds focus/password-visibility
import { useMemo, useState } from 'react';
// Basic React Native building blocks
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';

// Small eye icon drawn with Views (no image needed); `open` = password is visible
function EyeIcon({ open, color }) {
  return (
    <View style={eyeStyles.box}>
      {/* The eye outline */}
      <View style={[eyeStyles.outline, { borderColor: color }]}>
        {/* The pupil in the middle */}
        <View style={[eyeStyles.pupil, { backgroundColor: color }]} />
      </View>
      {/* A diagonal line across the eye when the password is hidden */}
      {!open && <View style={[eyeStyles.slash, { backgroundColor: color }]} />}
    </View>
  );
}

// Reusable labeled text input; extra props (value, onChangeText, placeholder...) pass through
export default function FormField({ label, multiline, error, secureTextEntry, ...inputProps }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // rebuild styles only when colors change

  const [focused, setFocused] = useState(false); // is the input being typed in?
  const [hidden, setHidden] = useState(true); // is the password currently hidden?

  const isPassword = !!secureTextEntry; // convert to a true/false value

  return (
    <View style={styles.field}>
      {/* Label above the input */}
      <Text style={styles.label}>{label}</Text>

      {/* Box around the input; extra styles are added for multiline/focus/error states */}
      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.multiline]} // taller when multiline
          placeholderTextColor={colors.muted} // placeholder color
          multiline={multiline} // allow several lines
          textAlignVertical={multiline ? 'top' : 'center'} // Android: where the text starts
          secureTextEntry={isPassword && hidden} // dots instead of letters when hidden
          onFocus={() => setFocused(true)} // highlight border while typing
          onBlur={() => setFocused(false)} // remove highlight when leaving
          {...inputProps} // value, onChangeText, placeholder, etc. from the parent
        />

        {/* Show/hide button only for password fields */}
        {isPassword && (
          <TouchableOpacity
            style={styles.eyeButton}
            activeOpacity={0.7}
            onPress={() => setHidden((previous) => !previous)} // flip hidden/visible
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <EyeIcon open={!hidden} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Error message under the input, only when there is one */}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// Styles for the eye icon (they don't depend on the theme)
const eyeStyles = StyleSheet.create({
  box: {
    width: 28, // icon area width
    height: 28, // icon area height
    alignItems: 'center', // center horizontally
    justifyContent: 'center', // center vertically
  },

  outline: {
    width: 24, // eye width
    height: 14, // eye height
    borderWidth: 2, // outline thickness
    borderRadius: 7, // rounded to look like an eye
    alignItems: 'center', // center the pupil
    justifyContent: 'center',
  },

  pupil: {
    width: 6, // pupil size
    height: 6,
    borderRadius: 3, // makes it a circle
  },

  slash: {
    position: 'absolute', // draw on top of the eye
    width: 28, // line length
    height: 2, // line thickness
    borderRadius: 1, // rounded ends
    transform: [{ rotate: '-45deg' }], // tilt into a diagonal
  },
});

// Function that builds themed styles from the current colors
const makeStyles = (colors) =>
  StyleSheet.create({
    field: {
      marginBottom: 20, // space below each field
    },

    label: {
      fontFamily: fonts.medium, // label font
      fontSize: 14, // label size
      color: colors.muted, // label color
      marginBottom: 8, // gap between label and input
    },

    inputWrap: {
      flexDirection: 'row', // input and eye button side by side
      alignItems: 'center', // vertically centered
      backgroundColor: colors.surfaceAlt, // input background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // default border color
      borderRadius: 10, // rounded corners
      paddingHorizontal: 16, // inner left/right space
    },

    multilineWrap: {
      alignItems: 'flex-start', // multiline text starts at the top
    },

    input: {
      flex: 1, // take the remaining width
      fontFamily: fonts.regular, // typed text font
      fontSize: 15, // typed text size
      color: colors.text, // typed text color
      paddingVertical: 12, // inner top/bottom space
    },

    multiline: {
      minHeight: 100, // taller box for descriptions
    },

    eyeButton: {
      paddingLeft: 10, // space before the eye
      paddingVertical: 8, // bigger tap area
    },

    inputFocused: {
      borderColor: colors.primary, // accent border while focused
    },

    inputError: {
      borderColor: colors.danger, // red border on error
    },

    errorText: {
      fontFamily: fonts.regular, // error font
      fontSize: 12, // small text
      color: colors.danger, // red text
      marginTop: 6, // gap under the input
    },
  });
