import React, { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { frameStore } from '../utils/frameStore';

gsap.registerPlugin(ScrollTrigger);

export const ForegroundSubjectCanvas = () => {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const glRef = useRef(null);
  const programRef = useRef(null);
  const textureRef = useRef(null);
  const offscreenCanvasRef = useRef(null);
  const offscreenCtxRef = useRef(null);

  // Initialize WebGL context and shaders
  const initWebGL = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) {
      console.warn('WebGL not supported for foreground subject canvas');
      return;
    }
    glRef.current = gl;

    // Create offscreen 2D canvas for pixel-perfect identical drawImage
    const offscreen = document.createElement('canvas');
    offscreenCanvasRef.current = offscreen;
    offscreenCtxRef.current = offscreen.getContext('2d', { alpha: false });

    const vsSource = `
      attribute vec2 a_position;
      attribute vec2 a_texCoord;
      varying vec2 v_texCoord;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
        v_texCoord = a_texCoord;
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform sampler2D u_image;
      varying vec2 v_texCoord;

      float smoothstepVal(float edge0, float edge1, float x) {
        float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
        return t * t * (3.0 - 2.0 * t);
      }

      void main() {
        // Texture from offscreen canvas (WebGL Y inversion)
        vec4 color = texture2D(u_image, vec2(v_texCoord.x, 1.0 - v_texCoord.y));
        
        float r = color.r;
        float g = color.g;
        float b = color.b;
        float diff = g - b;

        // Accurate studio yellow background key
        // Studio yellow: R > 0.70, G > 0.55, B < 0.38, and (G - B) > 0.32
        // Never keys out skin, hair, sunglasses or clothing
        float yellowScore = smoothstepVal(0.68, 0.80, r) *
                            smoothstepVal(0.52, 0.65, g) *
                            (1.0 - smoothstepVal(0.35, 0.48, b)) *
                            smoothstepVal(0.32, 0.45, diff);

        float alpha = 1.0 - yellowScore;

        gl_FragColor = vec4(color.rgb, color.a * alpha);
      }
    `;

    const createShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = createShader(gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl.FRAGMENT_SHADER, fsSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }
    programRef.current = program;

    // Standard full-screen quad [-1, 1]
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    );

    const aPositionLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(aPositionLoc);
    gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 0, 0);

    const texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        0.0, 0.0,
        1.0, 0.0,
        0.0, 1.0,
        0.0, 1.0,
        1.0, 0.0,
        1.0, 1.0,
      ]),
      gl.STATIC_DRAW
    );

    const aTexCoordLoc = gl.getAttribLocation(program, 'a_texCoord');
    gl.enableVertexAttribArray(aTexCoordLoc);
    gl.vertexAttribPointer(aTexCoordLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    textureRef.current = texture;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }, []);

  // Synchronous render using EXACT SAME drawImage math as BackgroundVideoCanvas
  const renderFrame = useCallback((frameObj) => {
    const gl = glRef.current;
    const canvas = canvasRef.current;
    const program = programRef.current;
    const offscreen = offscreenCanvasRef.current;
    const offscreenCtx = offscreenCtxRef.current;

    if (!gl || !canvas || !program || !frameObj || !offscreen || !offscreenCtx) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Keep offscreen canvas dimensions aligned with WebGL canvas
    if (offscreen.width !== canvasWidth || offscreen.height !== canvasHeight) {
      offscreen.width = canvasWidth;
      offscreen.height = canvasHeight;
    }

    // Exact same aspect-ratio cover math as BackgroundVideoCanvas
    const imgWidth = frameObj.width;
    const imgHeight = frameObj.height;
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let renderWidth, renderHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderWidth = canvasWidth;
      renderHeight = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - renderHeight) / 2;
    } else {
      renderWidth = canvasHeight * imgRatio;
      renderHeight = canvasHeight;
      offsetX = (canvasWidth - renderWidth) / 2;
      offsetY = 0;
    }

    // Draw identical pixel buffer on offscreen 2D canvas
    offscreenCtx.drawImage(frameObj, offsetX, offsetY, renderWidth, renderHeight);

    // Upload to WebGL and execute chroma-key shader
    gl.viewport(0, 0, canvasWidth, canvasHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);

    gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }, []);

  // Handle Resize strictly to viewport pixel dimensions
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    if (frameStore.currentFrame) {
      renderFrame(frameStore.currentFrame);
    }
  }, [renderFrame]);

  useEffect(() => {
    initWebGL();
    handleResize();

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Subscribe to frame updates
    const unsubscribe = frameStore.subscribe((frameObj) => {
      renderFrame(frameObj);
    });

    // Fade out foreground canvas when scrolling past Hero section
    const st = ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        if (wrapperRef.current) {
          wrapperRef.current.style.opacity = String(Math.max(0, 1 - self.progress * 1.4));
        }
      },
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      unsubscribe();
      st.kill();
    };
  }, [initWebGL, handleResize, renderFrame]);

  return (
    <div
      ref={wrapperRef}
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-[15] will-change-[opacity]"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover block"
        style={{
          filter: 'contrast(1.06) saturate(1.08) brightness(0.94)',
        }}
      />
    </div>
  );
};
