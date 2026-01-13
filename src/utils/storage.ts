import AsyncStorage from '@react-native-async-storage/async-storage';
import { Shader, ShaderIndex } from '../types/shader';
import { generateUUID } from './uuid';
import { DEFAULT_SHADER_CODE } from '../data/examples';

const STORAGE_KEYS = {
  INDEX: 'shaders:index',
  SHADER_PREFIX: 'shaders:',
};

export async function getShaderIndex(): Promise<ShaderIndex> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.INDEX);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load shader index:', error);
  }
  return { shaders: [] };
}

export async function saveShaderIndex(index: ShaderIndex): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.INDEX, JSON.stringify(index));
  } catch (error) {
    console.error('Failed to save shader index:', error);
  }
}

export async function getShader(id: string): Promise<Shader | null> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SHADER_PREFIX + id);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load shader:', error);
  }
  return null;
}

export async function saveShader(shader: Shader): Promise<void> {
  try {
    shader.updatedAt = Date.now();
    await AsyncStorage.setItem(
      STORAGE_KEYS.SHADER_PREFIX + shader.id,
      JSON.stringify(shader)
    );
    
    const index = await getShaderIndex();
    const existingIndex = index.shaders.findIndex(s => s.id === shader.id);
    
    if (existingIndex >= 0) {
      index.shaders[existingIndex] = {
        id: shader.id,
        name: shader.name,
        updatedAt: shader.updatedAt,
      };
    } else {
      index.shaders.unshift({
        id: shader.id,
        name: shader.name,
        updatedAt: shader.updatedAt,
      });
    }
    
    await saveShaderIndex(index);
  } catch (error) {
    console.error('Failed to save shader:', error);
  }
}

export async function deleteShader(id: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.SHADER_PREFIX + id);
    
    const index = await getShaderIndex();
    index.shaders = index.shaders.filter(s => s.id !== id);
    await saveShaderIndex(index);
  } catch (error) {
    console.error('Failed to delete shader:', error);
  }
}

export async function createNewShader(name?: string, code?: string): Promise<Shader> {
  const shader: Shader = {
    id: generateUUID(),
    name: name || 'Untitled Shader',
    code: code || DEFAULT_SHADER_CODE,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    settings: {
      fontSize: 14,
      inputsEnabled: ['time', 'resolution', 'touch'],
      paused: false,
    },
    meta: {
      isExample: false,
    },
  };
  
  await saveShader(shader);
  return shader;
}

export async function renameShader(id: string, newName: string): Promise<void> {
  const shader = await getShader(id);
  if (shader) {
    shader.name = newName;
    await saveShader(shader);
  }
}

export async function setCurrentShader(id: string): Promise<void> {
  const index = await getShaderIndex();
  index.currentShaderId = id;
  await saveShaderIndex(index);
}

export async function getCurrentShader(): Promise<Shader | null> {
  const index = await getShaderIndex();
  if (index.currentShaderId) {
    return getShader(index.currentShaderId);
  }
  if (index.shaders.length > 0) {
    return getShader(index.shaders[0].id);
  }
  return null;
}
