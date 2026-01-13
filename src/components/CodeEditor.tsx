import React from 'react';
import {
  View,
  StyleSheet,
  Platform,
  TextInput,
} from 'react-native';

let Editor: any;
let highlight: any;
let languages: any;

if (Platform.OS === 'web') {
  Editor = require('react-simple-code-editor').default;
  const Prism = require('prismjs');
  highlight = Prism.highlight;
  languages = Prism.languages;
  require('prismjs/components/prism-clike');
  require('prismjs/components/prism-glsl');
  require('prismjs/themes/prism-tomorrow.css');
}

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  fontSize: number;
  visible: boolean;
}

export function CodeEditor({ value, onChange, fontSize, visible }: CodeEditorProps) {
  if (!visible) return null;

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          <TextInput
            style={[
              styles.textInput,
              {
                fontSize,
                lineHeight: fontSize * 1.5,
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
            placeholder="// Write your shader code here..."
            placeholderTextColor="rgba(255, 255, 255, 0.3)"
          />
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
          highlight={(code: string) => highlight(code, languages.glsl || languages.clike, 'glsl')}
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
    overflow: Platform.OS === 'web' ? ('auto' as any) : undefined,
  },
  textInput: {
    flex: 1,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#fff',
    paddingHorizontal: 12,
    textAlignVertical: 'top',
  },
});
