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
  const uniformLocsRef = useRef({ imgRatio: null, canvasRatio: null });
  const contextLostRef = useRef(false);

  // Initialize WebGL context and shaders (uploads ImageBitmap directly to GPU — zero ReadPixels stall)
  const initWebGL = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      console.warn('WebGL not supported for foreground subject canvas');
      return;
    }
    glRef.current = gl;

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
      uniform float u_imgRatio;
      uniform float u_canvasRatio;
      varying vec2 v_texCoord;

      float smoothstepVal(float edge0, float edge1, float x) {
        float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
        return t * t * (3.0 - 2.0 * t);
      }

      void main() {
        // Exact aspect-ratio cover math on GPU (matches BackgroundVideoCanvas)
        vec2 uv = vec2(v_texCoord.x, 1.0 - v_texCoord.y);
        if (u_canvasRatio > u_imgRatio) {
          float scaleY = u_imgRatio / u_canvasRatio;
          uv.y = (uv.y - 0.5) * scaleY + 0.5;
        } else {
          float scaleX = u_canvasRatio / u_imgRatio;
          uv.x = (uv.x - 0.5) * scaleX + 0.5;
        }

        vec4 color = texture2D(u_image, uv);

        float r = color.r;
        float g = color.g;
        float b = color.b;
        float diff = g - b;

        // Accurate studio yellow background key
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
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return;
    }
    programRef.current = program;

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

    uniformLocsRef.current = {
      imgRatio: gl.getUniformLocation(program, 'u_imgRatio'),
      canvasRatio: gl.getUniformLocation(program, 'u_canvasRatio'),
    };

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

  // Direct GPU upload of ImageBitmap/HTMLImageElement (no offscreen 2D canvas, no ReadPixels)
  const renderFrame = useCallback((frameObj) => {
    const gl = glRef.current;
    const canvas = canvasRef.current;
    const program = programRef.current;

    if (!gl || !canvas || !program || !frameObj || contextLostRef.current) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = frameObj.width;
    const imgHeight = frameObj.height;

    if (!canvasWidth || !canvasHeight || !imgWidth || !imgHeight) return;

    gl.viewport(0, 0, canvasWidth, canvasHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.uniform1f(uniformLocsRef.current.imgRatio, imgWidth / imgHeight);
    gl.uniform1f(uniformLocsRef.current.canvasRatio, canvasWidth / canvasHeight);

    gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frameObj);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }, []);

  // Handle Resize strictly to viewport pixel dimensions
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));

    if (frameStore.currentFrame) {
      renderFrame(frameStore.currentFrame);
    }
  }, [renderFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    initWebGL();
    handleResize();

    const onContextLost = (e) => {
      e.preventDefault();
      contextLostRef.current = true;
    };
    const onContextRestored = () => {
      contextLostRef.current = false;
      initWebGL();
      handleResize();
    };

    if (canvas) {
      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    const unsubscribe = frameStore.subscribe((frameObj) => {
      renderFrame(frameObj);
    });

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
      if (canvas) {
        canvas.removeEventListener('webglcontextlost', onContextLost);
        canvas.removeEventListener('webglcontextrestored', onContextRestored);
      }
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
