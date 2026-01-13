import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, View, Platform } from 'react-native';

interface WebGLCanvasProps {
  shaderCode: string;
  paused: boolean;
  touch: { x: number; y: number };
  onCompileError: (error: string | null) => void;
  onFpsUpdate: (fps: number) => void;
}

export interface WebGLCanvasRef {
  reload: () => void;
}

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
}`;

export const WebGLCanvas = forwardRef<WebGLCanvasRef, WebGLCanvasProps>(({
  shaderCode,
  paused,
  touch,
  onCompileError,
  onFpsUpdate,
}, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const pausedTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const shaderCodeRef = useRef<string>(shaderCode);
  const pausedRef = useRef<boolean>(paused);
  const touchRef = useRef<{ x: number; y: number }>(touch);
  const lastCompiledCodeRef = useRef<string>('');

  shaderCodeRef.current = shaderCode;
  pausedRef.current = paused;
  touchRef.current = touch;

  useImperativeHandle(ref, () => ({
    reload: () => {
      if (glRef.current) {
        tryCompileShader(glRef.current, shaderCodeRef.current);
      }
    },
  }));

  const compileShader = (gl: WebGLRenderingContext, type: number, source: string): WebGLShader | { error: string } | null => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader) || 'Unknown shader error';
      gl.deleteShader(shader);
      return { error };
    }
    
    return shader;
  };

  const createProgram = (gl: WebGLRenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram | { error: string } => {
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    if (!vertexShader) {
      return { error: 'Failed to create vertex shader' };
    }
    if ('error' in vertexShader) {
      return { error: 'Vertex shader error: ' + vertexShader.error };
    }

    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    if (!fragmentShader) {
      gl.deleteShader(vertexShader);
      return { error: 'Failed to create fragment shader' };
    }
    if ('error' in fragmentShader) {
      gl.deleteShader(vertexShader);
      return { error: fragmentShader.error };
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return { error: 'Failed to create program' };
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program) || 'Unknown link error';
      gl.deleteProgram(program);
      return { error: 'Link error: ' + error };
    }

    return program;
  };

  const tryCompileShader = (gl: WebGLRenderingContext, code: string) => {
    const result = createProgram(gl, VERTEX_SHADER, code);
    
    if ('error' in result) {
      onCompileError(result.error);
    } else {
      if (programRef.current) {
        gl.deleteProgram(programRef.current);
      }
      programRef.current = result;
      onCompileError(null);
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);
    canvasRef.current = canvas;

    const gl = canvas.getContext('webgl', { 
      antialias: true,
      preserveDrawingBuffer: true 
    }) || canvas.getContext('experimental-webgl', {
      antialias: true,
      preserveDrawingBuffer: true
    }) as WebGLRenderingContext | null;

    if (!gl) {
      onCompileError('WebGL unavailable in preview. Deploy or open in new tab to see shaders.');
      return;
    }
    glRef.current = gl;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ]), gl.STATIC_DRAW);

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    tryCompileShader(gl, shaderCodeRef.current);
    lastCompiledCodeRef.current = shaderCodeRef.current;

    fpsIntervalRef.current = setInterval(() => {
      onFpsUpdate(frameCountRef.current);
      frameCountRef.current = 0;
    }, 1000);

    let lastPauseTime = 0;

    const render = () => {
      if (!glRef.current || !canvasRef.current) return;

      const glContext = glRef.current;

      if (lastCompiledCodeRef.current !== shaderCodeRef.current) {
        tryCompileShader(glContext, shaderCodeRef.current);
        lastCompiledCodeRef.current = shaderCodeRef.current;
      }

      if (!programRef.current) {
        animationRef.current = requestAnimationFrame(render);
        return;
      }

      const now = Date.now();
      frameCountRef.current++;

      let time: number;
      if (pausedRef.current) {
        if (lastPauseTime === 0) {
          lastPauseTime = now;
          pausedTimeRef.current = (now - startTimeRef.current) / 1000;
        }
        time = pausedTimeRef.current;
      } else {
        if (lastPauseTime !== 0) {
          startTimeRef.current += now - lastPauseTime;
          lastPauseTime = 0;
        }
        time = (now - startTimeRef.current) / 1000;
      }

      glContext.clearColor(0, 0, 0, 1);
      glContext.clear(glContext.COLOR_BUFFER_BIT);

      glContext.useProgram(programRef.current);

      const positionLoc = glContext.getAttribLocation(programRef.current, 'a_position');
      glContext.enableVertexAttribArray(positionLoc);
      glContext.bindBuffer(glContext.ARRAY_BUFFER, positionBuffer);
      glContext.vertexAttribPointer(positionLoc, 2, glContext.FLOAT, false, 0, 0);

      const timeLoc = glContext.getUniformLocation(programRef.current, 'u_time');
      if (timeLoc) glContext.uniform1f(timeLoc, time);

      const resolutionLoc = glContext.getUniformLocation(programRef.current, 'u_resolution');
      if (resolutionLoc) {
        glContext.uniform2f(resolutionLoc, canvasRef.current.width, canvasRef.current.height);
      }

      const touchLoc = glContext.getUniformLocation(programRef.current, 'u_touch');
      if (touchLoc) glContext.uniform2f(touchLoc, touchRef.current.x, touchRef.current.y);

      glContext.drawArrays(glContext.TRIANGLE_STRIP, 0, 4);

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      resizeObserver.disconnect();
      if (fpsIntervalRef.current) {
        clearInterval(fpsIntervalRef.current);
      }
      cancelAnimationFrame(animationRef.current);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, [onCompileError, onFpsUpdate]);

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.fallback} />
      </View>
    );
  }

  return (
    <div
      ref={(el) => { containerRef.current = el; }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#000',
        overflow: 'hidden',
      }}
    />
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  fallback: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
