// useMemo caches styles; useState holds form data
import { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView, // moves content up when the keyboard opens
  ScrollView,
  Platform, // tells us iOS or Android
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// login and register functions from the auth context
import { useAuth } from '../context/AuthContext';
// Reusable input and button
import FormField from '../components/FormField';
import AppButton from '../components/AppButton';

// Login / Create account screen
export default function LogIn({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { login, register } = useAuth(); // auth actions

  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [studentNumber, setStudentNumber] = useState(''); // typed student number
  const [username, setUsername] = useState(''); // typed name (register only)
  const [password, setPassword] = useState(''); // typed password
  const [errors, setErrors] = useState({}); // per-field error messages
  const [formError, setFormError] = useState(''); // error from the server/auth (e.g. wrong password)
  const [busy, setBusy] = useState(false); // true while waiting for login/register

  const isRegister = mode === 'register'; // shortcut for readability

  // Keep only digits (0-9) and dashes (-): letters and other symbols are removed as the student types or pastes
  const handleStudentNumberChange = (text) => {
    setStudentNumber(text.replace(/[^0-9-]/g, ''));
  };

  // Toggle between login and register, clearing old errors
  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setErrors({});
    setFormError('');
  };

  // Check the inputs; returns true when everything is valid
  const validate = () => {
    const found = {}; // collect errors here

    if (!studentNumber.trim()) {
      found.studentNumber = 'Please enter your student number.';
    } else if (!/^\d[\d-]*$/.test(studentNumber.trim())) {
      // must start with a number and use only numbers and dashes
      found.studentNumber = 'Student number can only contain numbers and dashes.';
    }
    if (isRegister && username.trim().length < 2) {
      found.username = 'Please enter your name.';
    }
    if (password.length < 6) {
      found.password = 'Password must be at least 6 characters.';
    }

    setErrors(found); // show them
    return Object.keys(found).length === 0; // valid if no errors were found
  };

  // Runs when the main button is pressed
  const handleSubmit = async () => {
    // ignore taps while busy or when validation fails
    if (busy || !validate()) {
      return;
    }

    setBusy(true); // block double taps
    setFormError(''); // clear old error

    // register or login depending on the mode (both return { ok, error })
    const result = isRegister
      ? await register({ studentNumber, username, password })
      : await login({ studentNumber, password });

    if (!result.ok) {
      setFormError(result.error); // show the reason
      setBusy(false); // allow trying again
      return;
    }

    // Success: make Activity the only screen in the stack so Back can't return to login
    navigation.reset({ index: 0, routes: [{ name: 'Activity' }] });
  };

  return (
    // Keeps inputs visible above the keyboard on iOS
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled" // buttons still work while the keyboard is open
      >
        {/* Heading area */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>STUDENT PORTAL</Text>
          <Text style={styles.title}>{isRegister ? 'Create Account' : 'Student Login'}</Text>
          <View style={styles.goldLine} />
          <Text style={styles.subtitle}>
            {isRegister ? 'Set up your account once' : 'Sign in to see your tasks'}
          </Text>
        </View>

        {/* Form card */}
        <View style={styles.card}>
          <FormField
            label="Student Number"
            placeholder="Enter student number"
            // number keyboard with a dash key (iOS: numbers and punctuation, Android: numeric)
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
            autoCapitalize="none" // don't auto-capitalize
            value={studentNumber}
            onChangeText={handleStudentNumberChange} // numbers and dashes only
            error={errors.studentNumber}
          />

          {/* Name field only when registering */}
          {isRegister && (
            <FormField
              label="Your Name"
              placeholder="Enter your name"
              value={username}
              onChangeText={setUsername}
              error={errors.username}
            />
          )}

          <FormField
            label="Password"
            placeholder="Enter password"
            secureTextEntry // hides the text and adds the eye button
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          {/* Error from login/register */}
          {!!formError && <Text style={styles.formError}>{formError}</Text>}

          <AppButton title={isRegister ? 'CREATE ACCOUNT' : 'LOG IN'} onPress={handleSubmit} />

          {/* Link to switch between the two modes */}
          <TouchableOpacity style={styles.switchRow} onPress={switchMode}>
            <Text style={styles.switchText}>
              {isRegister ? 'Already have an account? ' : 'New here? '}
              <Text style={styles.switchLink}>
                {isRegister ? 'Log in' : 'Create account'}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    flex: {
      flex: 1, // fill the screen
      backgroundColor: colors.background,
    },

    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    content: {
      flexGrow: 1, // content can grow to fill the scroll area
      padding: 24, // space around content
    },

    header: {
      marginTop: 12, // gap above the heading
      marginBottom: 28, // gap below the heading
    },

    eyebrow: {
      fontFamily: fonts.semiBold, // small label font
      fontSize: 12,
      letterSpacing: 2, // wide spacing
      color: colors.gold, // accent color
      marginBottom: 6,
    },

    title: {
      fontFamily: fonts.bold, // big heading
      fontSize: 30,
      color: colors.text,
    },

    goldLine: {
      width: 48, // line length
      height: 4, // thickness
      borderRadius: 2, // rounded ends
      backgroundColor: colors.gold,
      marginTop: 10,
      marginBottom: 12,
    },

    subtitle: {
      fontFamily: fonts.regular,
      fontSize: 15,
      color: colors.muted,
    },

    card: {
      backgroundColor: colors.surface, // card background
      borderRadius: 16, // rounded corners
      borderWidth: 1, // border thickness
      borderColor: colors.border,
      padding: 24, // inner space
    },

    formError: {
      fontFamily: fonts.medium, // error font
      fontSize: 13,
      color: colors.danger, // red
      marginBottom: 14,
    },

    switchRow: {
      alignItems: 'center', // center the link text
      marginTop: 18,
    },

    switchText: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.muted,
    },

    switchLink: {
      fontFamily: fonts.semiBold, // emphasized link text
      color: colors.primary,
    },
  });