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
    console.log('CodeEditor keyboard listeners setup', { platform: Platform.OS });
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(showEvent, () => {
      console.log('Keyboard event fired:', showEvent);
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      console.log('Keyboard event fired:', hideEvent);
      setKeyboardVisible(false);
    });

    // Fallback: Also listen to generic show/hide for some Android versions
    const showSubFallback = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubFallback = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
      showSubFallback.remove();
      hideSubFallback.remove();
    };
  }, []);

  if (!visible) return null;

  const lineHeight = Math.round(fontSize * 1.5);

  const renderDismissButton = () => {
    // Show dismiss button on mobile when keyboard is visible.
    // On web, isKeyboardVisible will be false because listeners won't fire.
    if (!isKeyboardVisible && Platform.OS !== 'web') {
      // For debugging/fallback, if the listener fails but user is in editor
      // we might want a way to show it. But idiomatic way is event-driven.
    }
    
    if (!isKeyboardVisible || Platform.OS === 'web') {
      return null;
    }

    return (
      <View 
        style={styles.dismissButtonContainer}
        pointerEvents="box-none"
      >
        <TouchableOpacity 
          style={styles.dismissButton} 
          onPress={() => {
            Keyboard.dismiss();
          }}
          activeOpacity={0.7}
        >
          <IconSymbol name="keyboard.chevron.compact.down" size={32} color="#fff" />
        </TouchableOpacity>
      </View>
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
  dismissButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    zIndex: 9999,
  },
  dismissButton: {
    margin: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});
