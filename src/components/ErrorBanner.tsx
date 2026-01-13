import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface ErrorBannerProps {
  error: string | null;
}

export function ErrorBanner({ error }: ErrorBannerProps) {
  const [expanded, setExpanded] = useState(false);

  if (!error) return null;

  const shortError = error.split('\n')[0].substring(0, 60) + (error.length > 60 ? '...' : '');

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Shader Compile Error</Text>
        <Text style={styles.expandIcon}>{expanded ? '▼' : '▶'}</Text>
      </View>
      {expanded ? (
        <ScrollView style={styles.expandedContent}>
          <Text style={styles.errorText}>{error}</Text>
        </ScrollView>
      ) : (
        <Text style={styles.shortError} numberOfLines={1}>
          {shortError}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(220, 38, 38, 0.95)',
    padding: 12,
    marginHorizontal: 8,
    marginTop: 8,
    borderRadius: 8,
    maxHeight: 200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  expandIcon: {
    color: '#fff',
    fontSize: 12,
  },
  shortError: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  expandedContent: {
    maxHeight: 140,
  },
  errorText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
});
