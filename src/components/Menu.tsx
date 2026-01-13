import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  TextInput,
  FlatList,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ShaderExample, SHADER_EXAMPLES } from '../data/examples';
import { AVAILABLE_INPUTS } from '../data/inputs';
import { Shader } from '../types/shader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MENU_WIDTH = Math.min(300, SCREEN_WIDTH * 0.8);

interface MenuProps {
  visible: boolean;
  onClose: () => void;
  onNew: () => void;
  onSave: () => void;
  onLoad: () => void;
  onRename: () => void;
  onExamples: () => void;
  onInputs: () => void;
  onShare: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

export function Menu({
  visible,
  onClose,
  onNew,
  onSave,
  onLoad,
  onRename,
  onExamples,
  onInputs,
  onShare,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  fontSize,
  onFontSizeChange,
}: MenuProps) {
  const menuItems = [
    { icon: 'add-circle-outline', label: 'New', onPress: onNew },
    { icon: 'save-outline', label: 'Save', onPress: onSave },
    { icon: 'folder-open-outline', label: 'Load', onPress: onLoad },
    { icon: 'pencil-outline', label: 'Rename', onPress: onRename },
    { icon: 'library-outline', label: 'Examples', onPress: onExamples },
    { icon: 'options-outline', label: 'Inputs', onPress: onInputs },
    { icon: 'share-outline', label: 'Share', onPress: onShare },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.menuContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.menu}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Menu</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={styles.undoRedoRow}>
                <TouchableOpacity
                  style={[styles.undoRedoButton, !canUndo && styles.disabledButton]}
                  onPress={onUndo}
                  disabled={!canUndo}
                >
                  <Ionicons name="arrow-undo" size={20} color={canUndo ? '#fff' : '#666'} />
                  <Text style={[styles.undoRedoText, !canUndo && styles.disabledText]}>Undo</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.undoRedoButton, !canRedo && styles.disabledButton]}
                  onPress={onRedo}
                  disabled={!canRedo}
                >
                  <Ionicons name="arrow-redo" size={20} color={canRedo ? '#fff' : '#666'} />
                  <Text style={[styles.undoRedoText, !canRedo && styles.disabledText]}>Redo</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.fontSizeRow}>
                <Text style={styles.fontSizeLabel}>Font Size</Text>
                <View style={styles.fontSizeControls}>
                  <TouchableOpacity
                    style={styles.fontSizeButton}
                    onPress={() => onFontSizeChange(Math.max(10, fontSize - 2))}
                  >
                    <Ionicons name="remove" size={20} color="#fff" />
                  </TouchableOpacity>
                  <Text style={styles.fontSizeValue}>{fontSize}</Text>
                  <TouchableOpacity
                    style={styles.fontSizeButton}
                    onPress={() => onFontSizeChange(Math.min(24, fontSize + 2))}
                  >
                    <Ionicons name="add" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>

              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={() => {
                    item.onPress();
                    onClose();
                  }}
                >
                  <Ionicons name={item.icon as any} size={22} color="#fff" />
                  <Text style={styles.menuItemText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

interface LoadModalProps {
  visible: boolean;
  onClose: () => void;
  shaders: Array<{ id: string; name: string; updatedAt: number }>;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export function LoadModal({ visible, onClose, shaders, onSelect, onDelete }: LoadModalProps) {
  const confirmDelete = (id: string, name: string) => {
    if (Platform.OS === 'web') {
      if (confirm(`Delete "${name}"?`)) {
        onDelete(id);
      }
    } else {
      Alert.alert('Delete Shader', `Delete "${name}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(id) },
      ]);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modal}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Load Shader</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={shaders}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={styles.listItem}>
                    <TouchableOpacity
                      style={styles.listItemContent}
                      onPress={() => {
                        onSelect(item.id);
                        onClose();
                      }}
                    >
                      <Text style={styles.listItemText}>{item.name}</Text>
                      <Text style={styles.listItemDate}>
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => confirmDelete(item.id, item.name)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                )}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No saved shaders</Text>
                }
                style={styles.list}
              />
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

interface RenameModalProps {
  visible: boolean;
  onClose: () => void;
  currentName: string;
  onRename: (name: string) => void;
}

export function RenameModal({ visible, onClose, currentName, onRename }: RenameModalProps) {
  const [name, setName] = React.useState(currentName);

  React.useEffect(() => {
    setName(currentName);
  }, [currentName, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modal}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Rename Shader</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
                placeholder="Shader name"
                placeholderTextColor="#666"
                autoFocus
              />
              <TouchableOpacity
                style={styles.submitButton}
                onPress={() => {
                  if (name.trim()) {
                    onRename(name.trim());
                    onClose();
                  }
                }}
              >
                <Text style={styles.submitButtonText}>Rename</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

interface ExamplesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (example: ShaderExample) => void;
}

export function ExamplesModal({ visible, onClose, onSelect }: ExamplesModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modal}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Examples</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={SHADER_EXAMPLES}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.exampleItem}
                    onPress={() => {
                      onSelect(item);
                      onClose();
                    }}
                  >
                    <Text style={styles.exampleName}>{item.name}</Text>
                    <Text style={styles.exampleDescription}>{item.description}</Text>
                  </TouchableOpacity>
                )}
                style={styles.list}
              />
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

interface InputsModalProps {
  visible: boolean;
  onClose: () => void;
  enabledInputs: string[];
  onToggleInput: (key: string) => void;
}

export function InputsModal({ visible, onClose, enabledInputs, onToggleInput }: InputsModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modal}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Inputs</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              <FlatList
                data={AVAILABLE_INPUTS}
                keyExtractor={(item) => item.key}
                renderItem={({ item }) => {
                  const enabled = enabledInputs.includes(item.key);
                  return (
                    <TouchableOpacity
                      style={[
                        styles.inputItem,
                        !item.supported && styles.inputItemDisabled,
                      ]}
                      onPress={() => item.supported && onToggleInput(item.key)}
                      disabled={!item.supported}
                    >
                      <View style={styles.inputItemContent}>
                        <Text style={[
                          styles.inputName,
                          !item.supported && styles.inputNameDisabled,
                        ]}>
                          {item.name}
                        </Text>
                        <Text style={styles.inputDescription}>{item.description}</Text>
                        {!item.supported && (
                          <Text style={styles.inputUnsupported}>Not available</Text>
                        )}
                      </View>
                      {item.supported && (
                        <View style={[
                          styles.inputToggle,
                          enabled && styles.inputToggleEnabled,
                        ]}>
                          <View style={[
                            styles.inputToggleKnob,
                            enabled && styles.inputToggleKnobEnabled,
                          ]} />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                }}
                style={styles.list}
              />
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  menuContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  menu: {
    width: MENU_WIDTH,
    height: '100%',
    backgroundColor: '#1a1a2e',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  undoRedoRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  undoRedoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  undoRedoText: {
    color: '#fff',
    fontSize: 14,
  },
  disabledText: {
    color: '#666',
  },
  fontSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 8,
  },
  fontSizeLabel: {
    color: '#fff',
    fontSize: 16,
  },
  fontSizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fontSizeButton: {
    width: 36,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuItemText: {
    color: '#fff',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: Math.min(400, SCREEN_WIDTH - 40),
    maxHeight: '80%',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 16,
  },
  list: {
    maxHeight: 400,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  listItemContent: {
    flex: 1,
  },
  listItemText: {
    color: '#fff',
    fontSize: 16,
  },
  listItemDate: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    paddingVertical: 20,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#4c1d95',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  exampleItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  exampleName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  exampleDescription: {
    color: '#999',
    fontSize: 14,
    marginTop: 4,
  },
  inputItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputItemDisabled: {
    opacity: 0.5,
  },
  inputItemContent: {
    flex: 1,
  },
  inputName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  inputNameDisabled: {
    color: '#666',
  },
  inputDescription: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  inputUnsupported: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
  inputToggle: {
    width: 48,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    padding: 2,
  },
  inputToggleEnabled: {
    backgroundColor: '#4c1d95',
  },
  inputToggleKnob: {
    width: 24,
    height: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  inputToggleKnobEnabled: {
    marginLeft: 20,
  },
});
