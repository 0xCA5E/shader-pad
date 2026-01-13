import { InputDefinition } from '../types/shader';
import { Platform } from 'react-native';

export const AVAILABLE_INPUTS: InputDefinition[] = [
  {
    key: 'time',
    name: 'Time',
    description: 'Elapsed time in seconds (u_time)',
    uniformCode: 'uniform float u_time;',
    supported: true,
    requiresPermission: false,
  },
  {
    key: 'resolution',
    name: 'Resolution',
    description: 'Canvas size in pixels (u_resolution)',
    uniformCode: 'uniform vec2 u_resolution;',
    supported: true,
    requiresPermission: false,
  },
  {
    key: 'touch',
    name: 'Touch',
    description: 'Touch position normalized 0-1 (u_touch)',
    uniformCode: 'uniform vec2 u_touch;',
    supported: true,
    requiresPermission: false,
  },
  {
    key: 'multitouch',
    name: 'Multi-touch',
    description: 'Up to 10 touch points (u_touches)',
    uniformCode: 'uniform vec2 u_touches[10];',
    supported: Platform.OS !== 'web',
    requiresPermission: false,
  },
  {
    key: 'audio',
    name: 'Audio Spectrum',
    description: 'Audio frequency data (u_audio)',
    uniformCode: 'uniform float u_audio[256];',
    supported: false,
    requiresPermission: true,
  },
  {
    key: 'audioLevel',
    name: 'Audio Level',
    description: 'Overall audio level (u_audioLevel)',
    uniformCode: 'uniform float u_audioLevel;',
    supported: false,
    requiresPermission: true,
  },
  {
    key: 'camera',
    name: 'Camera Feed',
    description: 'Camera texture (u_camera)',
    uniformCode: 'uniform sampler2D u_camera;',
    supported: false,
    requiresPermission: true,
  },
  {
    key: 'gyro',
    name: 'Gyroscope',
    description: 'Device orientation (u_gyro)',
    uniformCode: 'uniform vec3 u_gyro;',
    supported: Platform.OS !== 'web',
    requiresPermission: true,
  },
];
