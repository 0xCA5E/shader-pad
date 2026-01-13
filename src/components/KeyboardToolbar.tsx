import React from 'react';
import {
  View,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

let KeyboardAccessoryView: any = null;
if (Platform.OS !== 'web') {
  try {
    const keyboardAccessory = require('react-native-keyboard-accessory');
    KeyboardAccessoryView = keyboardAccessory.KeyboardAccessoryView;
  } catch (e) {
  }
}

interface KeyboardToolbarProps {
  visible: boolean;
  onDismiss: () => void;
}

export function KeyboardToolbar({ visible, onDismiss }: KeyboardToolbarProps) {
  if (!visible || Platform.OS === 'web' || !KeyboardAccessoryView) {
    return null;
  }

  return (
    <KeyboardAccessoryView
      alwaysVisible={false}
      hideBorder={true}
      style={styles.accessoryContainer}
      androidAdjustResize
    >
      <View style={styles.toolbar}>
        <View style={styles.leftSection}>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons 
              name="arrow-undo" 
              size={20} 
              color={Platform.OS === 'ios' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)'} 
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons 
              name="arrow-redo" 
              size={20} 
              color={Platform.OS === 'ios' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)'} 
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.symbolsSection}>
          <TouchableOpacity style={styles.symbolButton} activeOpacity={0.7}>
            <Ionicons 
              name="code-slash" 
              size={18} 
              color={Platform.OS === 'ios' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)'} 
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.dismissButton} 
          onPress={onDismiss}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="chevron-down" 
            size={22} 
            color={Platform.OS === 'ios' ? '#007AFF' : '#fff'} 
          />
        </TouchableOpacity>
      </View>
    </KeyboardAccessoryView>
  );
}

const styles = StyleSheet.create({
  accessoryContainer: {
    backgroundColor: Platform.select({
      ios: '#D1D5DB',
      android: 'rgba(30, 30, 30, 0.98)',
    }),
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Platform.select({
      ios: '#D1D5DB',
      android: 'rgba(30, 30, 30, 0.98)',
    }),
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderTopWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : 0,
    borderTopColor: Platform.select({
      ios: 'rgba(0, 0, 0, 0.3)',
      android: 'rgba(255, 255, 255, 0.1)',
    }),
  },
  leftSection: {
    flexDirection: 'row',
    gap: 2,
  },
  actionButton: {
    padding: 6,
    borderRadius: 6,
  },
  symbolsSection: {
    flexDirection: 'row',
    gap: 2,
  },
  symbolButton: {
    padding: 6,
    borderRadius: 6,
  },
  dismissButton: {
    padding: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: Platform.select({
      ios: 'rgba(0, 0, 0, 0.08)',
      android: 'rgba(255, 255, 255, 0.1)',
    }),
  },
});
