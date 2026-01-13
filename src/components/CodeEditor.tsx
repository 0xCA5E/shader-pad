import React from 'react';
import {
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-glsl';
import 'prismjs/themes/prism-tomorrow.css';

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  fontSize: number;
  visible: boolean;
}

export function CodeEditor({ value, onChange, fontSize, visible }: CodeEditorProps) {
  if (!visible || Platform.OS !== 'web') {
    // Basic fallback for non-web or hidden
    if (!visible) return null;
    return (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          {/* Fallback to simple view or original implementation if needed for mobile */}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.editorContainer}>
        <Editor
          value={value}
          onValueChange={onChange}
          highlight={code => highlight(code, languages.glsl || languages.clike, 'glsl')}
          padding={10}
          style={{
            fontFamily: '"Fira code", "Fira Mono", monospace',
            fontSize: fontSize,
            backgroundColor: 'transparent',
            color: '#fff',
            minHeight: '100%',
          }}
        />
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
    overflow: 'auto' as any,
  },
});
