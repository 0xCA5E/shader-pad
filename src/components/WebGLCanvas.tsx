import React, { useRef, useEffect, forwardRef, useImperativeHandle, useState } from 'react';
import { StyleSheet, View, Platform, Dimensions } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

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
  const glRef = useRef<ExpoWebGLRenderingContext | null>(null);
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
  const positionBufferRef = useRef<WebGLBuffer | null>(null);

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

  const compileShader = (gl: ExpoWebGLRenderingContext, type: number, source: string): WebGLShader | { error: string } | null => {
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

  const createProgram = (gl: ExpoWebGLRenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram | { error: string } => {
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    if (!vertexShader) return { error: 'Failed to create vertex shader' };
    if ('error' in vertexShader) return { error: 'Vertex shader error: ' + vertexShader.error };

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

  const tryCompileShader = (gl: ExpoWebGLRenderingContext, code: string) => {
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

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    glRef.current = gl;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ]), gl.STATIC_DRAW);
    positionBufferRef.current = positionBuffer;

    tryCompileShader(gl, shaderCodeRef.current);
    lastCompiledCodeRef.current = shaderCodeRef.current;

    fpsIntervalRef.current = setInterval(() => {
      onFpsUpdate(frameCountRef.current);
      frameCountRef.current = 0;
    }, 1000);

    let lastPauseTime = 0;

    const render = () => {
      if (!glRef.current) return;

      const glContext = glRef.current;

      if (lastCompiledCodeRef.current !== shaderCodeRef.current) {
        tryCompileShader(glContext, shaderCodeRef.current);
        lastCompiledCodeRef.current = shaderCodeRef.current;
      }

      if (!programRef.current) {
        animationRef.current = requestAnimationFrame(render);
        glContext.endFrameEXP();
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
      glContext.bindBuffer(glContext.ARRAY_BUFFER, positionBufferRef.current);
      glContext.vertexAttribPointer(positionLoc, 2, glContext.FLOAT, false, 0, 0);

      const timeLoc = glContext.getUniformLocation(programRef.current, 'u_time');
      if (timeLoc) glContext.uniform1f(timeLoc, time);

      const resolutionLoc = glContext.getUniformLocation(programRef.current, 'u_resolution');
      if (resolutionLoc) {
        glContext.uniform2f(resolutionLoc, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }

      const touchLoc = glContext.getUniformLocation(programRef.current, 'u_touch');
      if (touchLoc) glContext.uniform2f(touchLoc, touchRef.current.x, touchRef.current.y);

      glContext.drawArrays(glContext.TRIANGLE_STRIP, 0, 4);

      glContext.endFrameEXP();
      animationRef.current = requestAnimationFrame(render);
    };

    render();
  };

  useEffect(() => {
    return () => {
      if (fpsIntervalRef.current) {
        clearInterval(fpsIntervalRef.current);
      }
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <View style={styles.container}>
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={onContextCreate}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
});
