import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TopBarProps {
  shaderName: string;
  fps: number;
  paused: boolean;
  onMenuPress: () => void;
  onPlayPausePress: () => void;
  onFullscreenPress: () => void;
  visible: boolean;
}

export function TopBar({
  shaderName,
  fps,
  paused,
  onMenuPress,
  onPlayPausePress,
  onFullscreenPress,
  visible,
}: TopBarProps) {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <Ionicons name="menu" size={24} color="#fff" />
      </TouchableOpacity>
      
      <Text style={styles.shaderName} numberOfLines={1}>
        {shaderName}
      </Text>
      
      <View style={styles.rightSection}>
        <TouchableOpacity onPress={onFullscreenPress} style={styles.fullscreenButton}>
          <Ionicons name="expand" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onPlayPausePress} style={styles.playButton}>
          <Ionicons 
            name={paused ? 'play' : 'pause'} 
            size={20} 
            color="#fff" 
          />
        </TouchableOpacity>
        <View style={styles.fpsContainer}>
          <Text style={styles.fpsText}>{fps} FPS</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  menuButton: {
    padding: 4,
  },
  shaderName: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 12,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fullscreenButton: {
    padding: 4,
  },
  playButton: {
    padding: 4,
  },
  fpsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  fpsText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
  },
});
