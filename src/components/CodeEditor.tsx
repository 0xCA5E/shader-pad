import React from 'react';
import {
  View,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  TextInput,
} from 'react-native';

let WebEditor: any;
let highlight: any;
let languages: any;
let NativeCodeEditor: any;
let CodeEditorSyntaxStyles: any;

if (Platform.OS === 'web') {
  WebEditor = require('react-simple-code-editor').default;
  const Prism = require('prismjs');
  highlight = Prism.highlight;
  languages = Prism.languages;
  require('prismjs/components/prism-clike');
  require('prismjs/components/prism-glsl');
  require('prismjs/themes/prism-tomorrow.css');
} else {
  const CodeEditorModule = require('@rivascva/react-native-code-editor');
  NativeCodeEditor = CodeEditorModule.default;
  CodeEditorSyntaxStyles = CodeEditorModule.CodeEditorSyntaxStyles;
}

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  fontSize: number;
  visible: boolean;
}

export function CodeEditor({ value, onChange, fontSize, visible }: CodeEditorProps) {
  if (!visible) return null;

  const lineHeight = Math.round(fontSize * 1.5);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          <WebEditor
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

  if (!NativeCodeEditor) {
    return (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          <TextInput
            style={[
              styles.textInput,
              {
                fontSize,
                lineHeight: lineHeight,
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

  const nativeEditorContent = (
    <View style={styles.container}>
      <View style={styles.editorContainer}>
        <NativeCodeEditor
          style={{
            fontSize: fontSize,
            inputLineHeight: lineHeight,
            highlighterLineHeight: lineHeight,
          }}
          language="javascript"
          syntaxStyle={CodeEditorSyntaxStyles.atomOneDark}
          showLineNumbers
          initialValue={value}
          onChange={onChange}
        />
      </View>
    </View>
  );

  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        {nativeEditorContent}
      </KeyboardAvoidingView>
    );
  }

  return nativeEditorContent;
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
