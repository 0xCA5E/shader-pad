import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  TextInput,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import { IconSymbol } from '../../components/ui/IconSymbol';

let WebEditor: any;
let highlight: any;
let languages: any;
let NativeCodeEditor: any;
let CodeEditorSyntaxStyles: any;

if (Platform.OS === 'web') {
  try {
    WebEditor = require('react-simple-code-editor').default;
    const Prism = require('prismjs');
    highlight = Prism.highlight;
    languages = Prism.languages;
    
    // Ensure GLSL support is loaded
    require('prismjs/components/prism-clike');
    require('prismjs/components/prism-glsl');
    
    // Inject styles for the web editor
    if (typeof document !== 'undefined') {
      const styleId = 'prism-tomorrow-theme';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          .prism-editor-wrapper {
            background-color: transparent !important;
            color: #fff !important;
          }
          .prism-editor-wrapper textarea, .prism-editor-wrapper pre {
            font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace !important;
            font-size: inherit !important;
            line-height: 1.5 !important;
            padding: 10px !important;
            outline: none !important;
          }
          code[class*="language-"], pre[class*="language-"] {
            color: #ccc;
            background: none;
            text-align: left;
            white-space: pre;
            word-spacing: normal;
            word-break: normal;
            word-wrap: normal;
            tab-size: 4;
            hyphens: none;
          }
        `;
        document.head.appendChild(style);
      }
    }
  } catch (e) {
    console.error('Failed to load web editor dependencies:', e);
  }
} else {
  try {
    const CodeEditorModule = require('@rivascva/react-native-code-editor');
    NativeCodeEditor = CodeEditorModule.default;
    CodeEditorSyntaxStyles = CodeEditorModule.CodeEditorSyntaxStyles;
  } catch (e) {
    console.error('Failed to load native editor dependencies:', e);
  }
}

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  fontSize: number;
  visible: boolean;
}

export function CodeEditor({ value, onChange, fontSize, visible }: CodeEditorProps) {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (!visible) return null;

  const lineHeight = Math.round(fontSize * 1.5);

  const renderDismissButton = () => {
    if (!isKeyboardVisible || Platform.OS === 'web') return null;
    return (
      <TouchableOpacity 
        style={styles.dismissButton} 
        onPress={() => Keyboard.dismiss()}
        activeOpacity={0.7}
      >
        <IconSymbol name="keyboard.chevron.compact.down" size={24} color="#fff" />
      </TouchableOpacity>
    );
  };

  if (Platform.OS === 'web' && WebEditor && highlight && languages) {
    return (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          <WebEditor
            value={value}
            onValueChange={onChange}
            highlight={(code: string) => {
              const lang = languages.glsl || languages.clike || languages.javascript || {};
              return highlight(code, lang, 'glsl');
            }}
            padding={10}
            style={{
              fontFamily: 'monospace',
              fontSize: fontSize,
              backgroundColor: 'transparent',
              color: '#fff',
              minHeight: '100%',
              outline: 'none',
            }}
          />
        </View>
      </View>
    );
  }

  if (NativeCodeEditor && Platform.OS !== 'web') {
    const nativeEditorContent = (
      <View style={styles.container}>
        <View style={styles.editorContainer}>
          <NativeCodeEditor
            style={{
              fontSize: fontSize,
              inputLineHeight: lineHeight,
              highlighterLineHeight: lineHeight,
              backgroundColor: 'transparent',
            }}
            language="javascript"
            syntaxStyle={CodeEditorSyntaxStyles.atomOneDark}
            showLineNumbers
            initialValue={value}
            onChange={onChange}
          />
        </View>
        {renderDismissButton()}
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

  // Fallback for any platform if specialized editors fail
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
      {renderDismissButton()}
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
    ...(Platform.OS === 'web' ? { overflow: 'auto' as any } : {}),
  },
  textInput: {
    flex: 1,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#fff',
    paddingHorizontal: 12,
    textAlignVertical: 'top',
  },
  dismissButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
