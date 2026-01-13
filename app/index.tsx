import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

import { WebGLCanvas, WebGLCanvasRef } from '../src/components/WebGLCanvas';
import { CodeEditor } from '../src/components/CodeEditor';
import { ErrorBanner } from '../src/components/ErrorBanner';
import { TopBar } from '../src/components/TopBar';
import { Ionicons } from '@expo/vector-icons';
import {
  Menu,
  LoadModal,
  RenameModal,
  ExamplesModal,
  InputsModal,
} from '../src/components/Menu';
import { useUndoRedo } from '../src/hooks/useUndoRedo';
import {
  getShaderIndex,
  getShader,
  saveShader,
  createNewShader,
  deleteShader,
  renameShader,
  setCurrentShader,
  getCurrentShader,
} from '../src/utils/storage';
import { Shader, ShaderIndex } from '../src/types/shader';
import { ShaderExample, DEFAULT_SHADER_CODE } from '../src/data/examples';

const AUTOSAVE_DEBOUNCE = 1000;
const COMPILE_DEBOUNCE = 200;

export default function ShaderEditorScreen() {
  const [currentShader, setCurrentShaderState] = useState<Shader | null>(null);
  const [shaderIndex, setShaderIndex] = useState<ShaderIndex>({ shaders: [] });
  const [editMode, setEditMode] = useState(true);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touch, setTouch] = useState({ x: 0.5, y: 0.5 });
  
  const [menuVisible, setMenuVisible] = useState(false);
  const [loadModalVisible, setLoadModalVisible] = useState(false);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [examplesModalVisible, setExamplesModalVisible] = useState(false);
  const [inputsModalVisible, setInputsModalVisible] = useState(false);

  const {
    value: code,
    setValue: setCode,
    undo,
    redo,
    reset: resetHistory,
    canUndo,
    canRedo,
  } = useUndoRedo(DEFAULT_SHADER_CODE);

  const [debouncedCode, setDebouncedCode] = useState(code);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const compileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef<number>(0);
  const canvasRef = useRef<WebGLCanvasRef>(null);

  useEffect(() => {
    loadInitialShader();
  }, []);

  useEffect(() => {
    if (compileTimerRef.current) {
      clearTimeout(compileTimerRef.current);
    }
    compileTimerRef.current = setTimeout(() => {
      setDebouncedCode(code);
    }, COMPILE_DEBOUNCE);

    return () => {
      if (compileTimerRef.current) {
        clearTimeout(compileTimerRef.current);
      }
    };
  }, [code]);

  useEffect(() => {
    if (!currentShader || code === currentShader.code) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      if (currentShader) {
        const updatedShader = { ...currentShader, code };
        await saveShader(updatedShader);
        setCurrentShaderState(updatedShader);
      }
    }, AUTOSAVE_DEBOUNCE);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [code, currentShader]);

  const loadInitialShader = async () => {
    const index = await getShaderIndex();
    setShaderIndex(index);

    let shader = await getCurrentShader();
    if (!shader) {
      shader = await createNewShader();
      await setCurrentShader(shader.id);
    }
    setCurrentShaderState(shader);
    resetHistory(shader.code);
    setPaused(shader.settings.paused);
  };

  const refreshShaderIndex = async () => {
    const index = await getShaderIndex();
    setShaderIndex(index);
  };

  const handleToggleFullscreen = useCallback(() => {
    setEditMode(prev => !prev);
  }, []);

  const handleTouchMove = useCallback((event: any) => {
    if (Platform.OS === 'web') {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      setTouch({ x, y });
    }
  }, []);

  const handleNew = async () => {
    const shader = await createNewShader();
    await setCurrentShader(shader.id);
    setCurrentShaderState(shader);
    resetHistory(shader.code);
    await refreshShaderIndex();
  };

  const handleSave = async () => {
    if (currentShader) {
      const updatedShader = { ...currentShader, code };
      await saveShader(updatedShader);
      setCurrentShaderState(updatedShader);
      await refreshShaderIndex();
      if (Platform.OS === 'web') {
        alert('Shader saved!');
      } else {
        Alert.alert('Saved', 'Shader saved successfully!');
      }
    }
  };

  const handleLoad = async (id: string) => {
    const shader = await getShader(id);
    if (shader) {
      await setCurrentShader(id);
      setCurrentShaderState(shader);
      resetHistory(shader.code);
      setPaused(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteShader(id);
    await refreshShaderIndex();
    if (currentShader?.id === id) {
      const index = await getShaderIndex();
      if (index.shaders.length > 0) {
        await handleLoad(index.shaders[0].id);
      } else {
        await handleNew();
      }
    }
  };

  const handleRename = async (newName: string) => {
    if (currentShader) {
      await renameShader(currentShader.id, newName);
      setCurrentShaderState({ ...currentShader, name: newName });
      await refreshShaderIndex();
    }
  };

  const handleExampleSelect = async (example: ShaderExample) => {
    const shader = await createNewShader(example.name, example.code);
    shader.meta.isExample = true;
    shader.meta.exampleId = example.id;
    await saveShader(shader);
    await setCurrentShader(shader.id);
    setCurrentShaderState(shader);
    resetHistory(shader.code);
    setPaused(false);
    await refreshShaderIndex();
  };

  const handleToggleInput = (key: string) => {
    if (!currentShader) return;
    const inputs = currentShader.settings.inputsEnabled;
    const newInputs = inputs.includes(key)
      ? inputs.filter(i => i !== key)
      : [...inputs, key];
    const updatedShader = {
      ...currentShader,
      settings: { ...currentShader.settings, inputsEnabled: newInputs },
    };
    setCurrentShaderState(updatedShader);
    saveShader(updatedShader);
  };

  const handleShare = async () => {
    if (!currentShader) return;

    const fileName = `${currentShader.name.replace(/[^a-zA-Z0-9]/g, '_')}.glsl`;

    if (Platform.OS === 'web') {
      const blob = new Blob([code], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      try {
        // @ts-ignore - FileSystem.documentDirectory exists at runtime on native
        const docDir = FileSystem.documentDirectory as string | null;
        if (docDir) {
          const fileUri = docDir + fileName;
          await FileSystem.writeAsStringAsync(fileUri, code);
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/plain',
            dialogTitle: 'Share Shader',
          });
        }
      } catch (error) {
        console.error('Share failed:', error);
      }
    }
  };

  const handleFontSizeChange = (size: number) => {
    if (!currentShader) return;
    const updatedShader = {
      ...currentShader,
      settings: { ...currentShader.settings, fontSize: size },
    };
    setCurrentShaderState(updatedShader);
    saveShader(updatedShader);
  };

  const handlePlayPause = () => {
    setPaused(prev => {
      const newPaused = !prev;
      if (currentShader) {
        const updatedShader = {
          ...currentShader,
          settings: { ...currentShader.settings, paused: newPaused },
        };
        saveShader(updatedShader);
      }
      return newPaused;
    });
  };

  const fontSize = currentShader?.settings.fontSize ?? 14;

  return (
    <View
      style={styles.container}
      {...(Platform.OS === 'web' ? {
        onMouseMove: handleTouchMove,
      } : {})}
    >
      <WebGLCanvas
        ref={canvasRef}
        shaderCode={debouncedCode}
        paused={paused}
        touch={touch}
        onCompileError={setCompileError}
        onFpsUpdate={setFps}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <TopBar
          shaderName={currentShader?.name ?? 'Untitled'}
          fps={fps}
          paused={paused}
          onMenuPress={() => setMenuVisible(true)}
          onPlayPausePress={handlePlayPause}
          onFullscreenPress={handleToggleFullscreen}
          visible={editMode}
        />

        {!editMode && (
          <TouchableOpacity
            style={styles.exitFullscreenButton}
            onPress={handleToggleFullscreen}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
        )}

        <ErrorBanner error={compileError} />

        <View style={styles.editorWrapper} pointerEvents="box-none">
          <CodeEditor
            value={code}
            onChange={setCode}
            fontSize={fontSize}
            visible={editMode}
          />
        </View>
      </SafeAreaView>

      <Menu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onNew={handleNew}
        onSave={handleSave}
        onLoad={() => {
          refreshShaderIndex();
          setLoadModalVisible(true);
        }}
        onRename={() => setRenameModalVisible(true)}
        onExamples={() => setExamplesModalVisible(true)}
        onInputs={() => setInputsModalVisible(true)}
        onShare={handleShare}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        fontSize={fontSize}
        onFontSizeChange={handleFontSizeChange}
      />

      <LoadModal
        visible={loadModalVisible}
        onClose={() => setLoadModalVisible(false)}
        shaders={shaderIndex.shaders}
        onSelect={handleLoad}
        onDelete={handleDelete}
      />

      <RenameModal
        visible={renameModalVisible}
        onClose={() => setRenameModalVisible(false)}
        currentName={currentShader?.name ?? ''}
        onRename={handleRename}
      />

      <ExamplesModal
        visible={examplesModalVisible}
        onClose={() => setExamplesModalVisible(false)}
        onSelect={handleExampleSelect}
      />

      <InputsModal
        visible={inputsModalVisible}
        onClose={() => setInputsModalVisible(false)}
        enabledInputs={currentShader?.settings.inputsEnabled ?? []}
        onToggleInput={handleToggleInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  editorWrapper: {
    flex: 1,
  },
  exitFullscreenButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 20,
    right: 20,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 24,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
