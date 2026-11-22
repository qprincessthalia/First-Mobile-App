// useMemo caches styles; useState tracks whether the menu is open
import React, { useMemo, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal, // popup layer
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';
// logout function
import { useAuth } from '../context/AuthContext';

// Hamburger button + popup menu shown in the header (navigation is passed from App.js)
export default function MenuBar({ navigation }) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles
  const { logout } = useAuth(); // logout action

  const [menuOpen, setMenuOpen] = useState(false); // is the popup visible?

  // Close the popup
  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Close the menu and jump to a screen
  const goTo = (screen) => {
    closeMenu();

    if (screen === 'Activity') {
      // Home: make Activity the only screen in the stack
      navigation.reset({ index: 0, routes: [{ name: 'Activity' }] });
    } else {
      // Others: Activity underneath, chosen screen on top
      navigation.reset({
        index: 1,
        routes: [{ name: 'Activity' }, { name: screen }],
      });
    }
  };

  // Log out, then return to the welcome screen
  const handleLogout = async () => {
    closeMenu();
    await logout(); // wait until the session is cleared
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  // Menu items: label shown + screen name registered in App.js
  const options = [
    { label: 'Home', screen: 'Activity' },
    { label: 'Pending', screen: 'Pending Tasks' },
    { label: 'Completed', screen: 'Completed Tasks' },
    { label: 'Favorites', screen: 'Favorites' },
    { label: 'Subjects', screen: 'Manage Subjects' },
  ];

  return (
    <View>

      {/* The ☰ button in the header */}
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => setMenuOpen(true)}
      >
        <Text style={styles.menuText}>☰</Text>
      </TouchableOpacity>

      {/* The popup menu */}
      <Modal
        visible={menuOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeMenu} // Android back button closes it
      >

        {/* Dim background; tapping it closes the menu */}
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeMenu}
        >

          {/* Menu box; capturing touches stops taps inside from closing it */}
          <View style={styles.menuBox} onStartShouldSetResponder={() => true}>

            <Text style={styles.menuTitle}>MENU</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* One button per option */}
              {options.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={styles.menuOption}
                  onPress={() => goTo(option.screen)}
                >
                  <Text style={styles.menuOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}

              {/* Log out button, styled differently */}
              <TouchableOpacity
                style={[styles.menuOption, styles.logoutOption]}
                onPress={handleLogout}
              >
                <Text style={[styles.menuOptionText, { color: colors.danger }]}>Log Out</Text>
              </TouchableOpacity>
            </ScrollView>

          </View>

        </TouchableOpacity>

      </Modal>

    </View>
  );
}

// Builds themed styles
const makeStyles = (colors) =>
  StyleSheet.create({
    menuButton: {
      width: 42, // button size
      height: 42,
      justifyContent: 'center',
      alignItems: 'center',
    },

    menuText: {
      color: colors.text,
      fontSize: 25, // ☰ size
    },

    overlay: {
      flex: 1, // cover the screen
      backgroundColor: colors.overlay, // dim color
      alignItems: 'flex-end', // menu on the right
      paddingTop: 65, // space for the header
      paddingRight: 15,
      paddingBottom: 20,
    },

    menuBox: {
      width: 220,
      maxHeight: '100%', // never taller than the screen
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 8, // Android shadow
      shadowColor: colors.shadow, // iOS shadow color
      shadowOpacity: 0.25,
      shadowRadius: 8,
    },

    menuTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 12,
      letterSpacing: 2,
      color: colors.gold,
      paddingHorizontal: 5,
      paddingVertical: 8,
    },

    menuOption: {
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 15,
      marginBottom: 8, // gap between options
    },

    logoutOption: {
      marginBottom: 0, // last item, no gap
      marginTop: 4, // small gap above
    },

    menuOptionText: {
      fontFamily: fonts.medium,
      fontSize: 15,
      color: colors.text,
      textAlign: 'center',
    },
  });
