import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  StyleSheet,
  Text,
  Platform,
  Dimensions,
} from 'react-native';

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  fontSize: number;
  visible: boolean;
}

export function CodeEditor({ value, onChange, fontSize, visible }: CodeEditorProps) {
  const scrollViewRef = useRef<ScrollView>(null);
  const textInputRef = useRef<TextInput>(null);
  const [scrollY, setScrollY] = useState(0);
  const lineHeight = fontSize * 1.5;

  const lines = value.split('\n');
  const lineCount = lines.length;

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.editorContainer}>
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={(e) => setScrollY(e.nativeEvent.contentOffset.y)}
          scrollEventThrottle={16}
        >
          <View style={styles.row}>
            <View style={[styles.lineNumbers, { paddingTop: 8 }]}>
              {Array.from({ length: lineCount }, (_, i) => (
                <Text
                  key={i}
                  style={[
                    styles.lineNumber,
                    { fontSize, lineHeight, height: lineHeight },
                  ]}
                >
                  {i + 1}
                </Text>
              ))}
            </View>
            <TextInput
              ref={textInputRef}
              style={[
                styles.textInput,
                {
                  fontSize,
                  lineHeight,
                  paddingTop: 8,
                },
              ]}
              value={value}
              onChangeText={onChange}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              spellCheck={false}
              textAlignVertical="top"
              keyboardType="ascii-capable"
              placeholder="// Write your shader code here..."
              placeholderTextColor="rgba(255, 255, 255, 0.3)"
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  editorContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    flex: 1,
  },
  lineNumbers: {
    width: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  lineNumber: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: 'rgba(255, 255, 255, 0.4)',
    textAlign: 'right',
  },
  textInput: {
    flex: 1,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#fff',
    paddingHorizontal: 12,
    textAlignVertical: 'top',
  },
});
