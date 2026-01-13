import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Keyboard,
  Animated,
  TouchableOpacity,
  KeyboardEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface KeyboardToolbarProps {
  visible: boolean;
  onDismiss: () => void;
}

export function KeyboardToolbar({ visible, onDismiss }: KeyboardToolbarProps) {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const translateY = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (event: KeyboardEvent) => {
        setKeyboardHeight(event.endCoordinates.height);
        setIsKeyboardVisible(true);
        Animated.timing(translateY, {
          toValue: 0,
          duration: Platform.OS === 'ios' ? event.duration || 250 : 150,
          useNativeDriver: true,
        }).start();
      }
    );

    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      (event: KeyboardEvent) => {
        const duration = Platform.OS === 'ios' ? (event?.duration || 250) : 150;
        Animated.timing(translateY, {
          toValue: 100,
          duration,
          useNativeDriver: true,
        }).start(() => {
          setIsKeyboardVisible(false);
          setKeyboardHeight(0);
        });
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, [translateY]);

  if (!visible || Platform.OS === 'web') return null;

  if (!isKeyboardVisible && keyboardHeight === 0) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: keyboardHeight,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.toolbar}>
        <View style={styles.leftSection}>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons name="arrow-undo" size={20} color="rgba(255,255,255,0.5)" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Ionicons name="arrow-redo" size={20} color="rgba(255,255,255,0.5)" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.symbolsSection}>
          <TouchableOpacity style={styles.symbolButton} activeOpacity={0.7}>
            <Ionicons name="code-slash" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.dismissButton} 
          onPress={onDismiss}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-down" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  leftSection: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
  },
  symbolsSection: {
    flexDirection: 'row',
    gap: 4,
  },
  symbolButton: {
    padding: 8,
    borderRadius: 6,
  },
  dismissButton: {
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});
