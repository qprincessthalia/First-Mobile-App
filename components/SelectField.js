// useMemo caches styles; useState tracks whether the picker is open
import { useMemo, useState } from 'react';
import {
  Modal, // popup layer shown over the screen
  ScrollView, // scrollable list
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// Fonts and theme colors
import { fonts, useTheme } from '../theme/ThemeContext';

// Dropdown-like field: tap to open a popup list of options
export default function SelectField({
  label, // text above the field and popup title
  placeholder, // text shown when nothing is selected
  options, // array of choices (strings)
  selected, // currently chosen option
  onSelect, // function called with the chosen option
  error, // optional error message
  emptyText, // message when options is empty
  onRemove, // optional: shows a ✕ button next to each option
}) {
  const { colors } = useTheme(); // current palette
  const styles = useMemo(() => makeStyles(colors), [colors]); // themed styles

  const [open, setOpen] = useState(false); // is the popup visible?

  // Pick an option, tell the parent, and close the popup
  const choose = (option) => {
    onSelect(option);
    setOpen(false);
  };

  return (
    <View style={styles.field}>
      {/* Label above the box */}
      <Text style={styles.label}>{label}</Text>

      {/* The closed box; tapping opens the popup */}
      <TouchableOpacity
        style={[styles.box, open && styles.boxOpen, !!error && styles.boxError]}
        activeOpacity={0.85}
        onPress={() => setOpen(true)}
      >
        {/* Show the chosen value, or the placeholder in muted style */}
        <Text style={selected ? styles.value : styles.placeholder}>
          {selected || placeholder}
        </Text>
        <Text style={styles.arrow}>⌄</Text>
      </TouchableOpacity>

      {/* Error message under the box */}
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      {/* The popup with all options */}
      <Modal
        visible={open} // show only when open is true
        transparent={true} // lets us see the dimmed screen behind
        animationType="fade" // fade in/out
        onRequestClose={() => setOpen(false)} // Android back button closes it
      >
        {/* Full-screen dim area; tapping outside the sheet closes the popup */}
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          {/* The white sheet; capturing touches stops taps inside it from closing the popup */}
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text style={styles.sheetTitle}>{label.toUpperCase()}</Text>

            <ScrollView>
              {/* Message when there are no options */}
              {options.length === 0 && (
                <Text style={styles.emptyText}>{emptyText || 'Nothing to choose from yet.'}</Text>
              )}

              {/* One row per option */}
              {options.map((option) => {
                const active = option === selected; // is this the chosen one?

                return (
                  <View key={option} style={styles.optionRow}>
                    <TouchableOpacity
                      style={[styles.option, active && styles.optionActive]}
                      activeOpacity={0.85}
                      onPress={() => choose(option)}
                    >
                      <Text style={[styles.optionText, active && styles.optionTextActive]}>
                        {option}
                      </Text>
                      {/* Checkmark on the selected option */}
                      {active && <Text style={styles.check}>✓</Text>}
                    </TouchableOpacity>

                    {/* Optional remove button if the parent gave onRemove */}
                    {!!onRemove && (
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => onRemove(option)}
                        accessibilityLabel={`Remove ${option}`}
                      >
                        <Text style={styles.removeText}>✕</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Builds themed styles from the current colors
const makeStyles = (colors) =>
  StyleSheet.create({
    field: {
      marginBottom: 20, // space below the field
    },

    label: {
      fontFamily: fonts.medium, // label font
      fontSize: 14, // label size
      color: colors.muted, // label color
      marginBottom: 8, // gap under the label
    },

    box: {
      flexDirection: 'row', // text and arrow side by side
      justifyContent: 'space-between', // push the arrow to the right
      alignItems: 'center', // vertical centering
      backgroundColor: colors.surfaceAlt, // box background
      borderWidth: 1, // border thickness
      borderColor: colors.border, // default border
      borderRadius: 10, // rounded corners
      paddingVertical: 12, // inner top/bottom space
      paddingHorizontal: 16, // inner left/right space
    },

    boxOpen: {
      borderColor: colors.primary, // accent border while open
    },

    boxError: {
      borderColor: colors.danger, // red border on error
    },

    errorText: {
      fontFamily: fonts.regular, // error font
      fontSize: 12, // small text
      color: colors.danger, // red
      marginTop: 6, // gap under the box
    },

    value: {
      fontFamily: fonts.regular, // selected text font
      fontSize: 15,
      color: colors.text, // normal text color
    },

    placeholder: {
      fontFamily: fonts.regular, // placeholder font
      fontSize: 15,
      color: colors.muted, // muted color
    },

    arrow: {
      color: colors.muted, // arrow color
      fontSize: 16, // arrow size
    },

    overlay: {
      flex: 1, // cover the whole screen
      backgroundColor: colors.overlay, // dim color
      justifyContent: 'center', // sheet in the vertical center
      padding: 24, // margin around the sheet
    },

    sheet: {
      maxHeight: '70%', // never taller than 70% of the screen
      backgroundColor: colors.surface, // sheet background
      borderRadius: 16, // rounded corners
      borderWidth: 1, // border thickness
      borderColor: colors.border, // border color
      padding: 14, // inner space
    },

    sheetTitle: {
      fontFamily: fonts.semiBold, // title font
      fontSize: 12, // small caps-style title
      letterSpacing: 2, // wide letter spacing
      color: colors.gold, // accent color
      paddingHorizontal: 6, // inner left/right space
      paddingVertical: 8, // inner top/bottom space
    },

    emptyText: {
      fontFamily: fonts.regular, // empty message font
      fontSize: 14,
      color: colors.muted,
      paddingHorizontal: 6,
      paddingVertical: 12,
    },

    optionRow: {
      flexDirection: 'row', // option and remove button side by side
      alignItems: 'center',
      marginBottom: 8, // gap between rows
    },

    option: {
      flex: 1, // take remaining width
      flexDirection: 'row', // text and checkmark side by side
      justifyContent: 'space-between', // checkmark to the right
      alignItems: 'center',
      backgroundColor: colors.surfaceAlt, // option background
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingVertical: 14,
      paddingHorizontal: 16,
    },

    optionActive: {
      borderColor: colors.primary, // highlight the selected option
    },

    optionText: {
      fontFamily: fonts.medium, // option font
      fontSize: 15,
      color: colors.text,
    },

    optionTextActive: {
      color: colors.primary, // selected option text color
    },

    check: {
      fontFamily: fonts.bold, // checkmark font
      fontSize: 16,
      color: colors.primary,
    },

    removeButton: {
      paddingHorizontal: 12, // tap area around the ✕
      paddingVertical: 12,
    },

    removeText: {
      fontFamily: fonts.bold, // ✕ font
      fontSize: 16,
      color: colors.danger, // red ✕
    },
  });
