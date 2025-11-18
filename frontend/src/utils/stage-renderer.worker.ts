/* eslint-disable no-restricted-globals */
// src/workers/stage-renderer.worker.ts

interface DrawItem {
  id: string;
  bitmap: ImageBitmap;
  x: number;
  y: number;
  w: number;
  h: number;
  isShare: boolean;
}

interface WorkerMessage {
  type: 'INIT' | 'RESIZE' | 'DRAW';
  canvas?: OffscreenCanvas;
  width?: number;
  height?: number;
  items?: DrawItem[];
}

let gl: WebGL2RenderingContext | null = null;
let program: WebGLProgram | null = null;
let positionBuffer: WebGLBuffer | null = null;
let texCoordBuffer: WebGLBuffer | null = null;
const textureMap: Map<string, WebGLTexture> = new Map();

// Vertex Shader: HTML 좌표계(Top-Left 0,0)에 맞게 Y축 반전 처리
const vertexShaderSource = `#version 300 es
in vec2 a_position;
in vec2 a_texCoord;
uniform vec2 u_resolution;
out vec2 v_texCoord;
void main() {
  // 픽셀 좌표를 0.0 ~ 1.0 사이 값으로 변환
  vec2 zeroToOne = a_position / u_resolution;
  // 0.0 ~ 2.0 -> -1.0 ~ 1.0 (ClipSpace)
  vec2 zeroToTwo = zeroToOne * 2.0;
  vec2 clipSpace = zeroToTwo - 1.0;
  
  // WebGL은 좌하단이 (-1, -1)이지만, HTML/Canvas는 좌상단이 (0, 0)
  // Y축을 뒤집어서 HTML 레이아웃과 일치시킴 (x: 1, y: -1)
  gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
  
  v_texCoord = a_texCoord;
}`;

const fragmentShaderSource = `#version 300 es
precision mediump float;
uniform sampler2D u_image;
in vec2 v_texCoord;
out vec4 outColor;
void main() {
  outColor = texture(u_image, v_texCoord);
}`;

function createShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader creation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vs);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fs);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function initWebGL(canvas: OffscreenCanvas) {
  // alpha: false로 배경 투명도 제거 (성능 향상)
  gl = canvas.getContext('webgl2', { alpha: false, desynchronized: true });
  if (!gl) return;

  program = createProgram(gl, vertexShaderSource, fragmentShaderSource);
  if (!program) return;

  const positionAttributeLocation = gl.getAttribLocation(program, 'a_position');
  const texCoordAttributeLocation = gl.getAttribLocation(program, 'a_texCoord');

  positionBuffer = gl.createBuffer();
  texCoordBuffer = gl.createBuffer();

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  gl.enableVertexAttribArray(positionAttributeLocation);
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

  gl.enableVertexAttribArray(texCoordAttributeLocation);
  gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
  gl.vertexAttribPointer(texCoordAttributeLocation, 2, gl.FLOAT, false, 0, 0);

  gl.useProgram(program);

  // 블렌딩 활성화 (안전장치)
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}

function updateTexture(id: string, bitmap: ImageBitmap) {
  if (!gl) return null;

  let tex = textureMap.get(id);
  if (!tex) {
    tex = gl.createTexture()!;
    textureMap.set(id, tex);
  }

  gl.bindTexture(gl.TEXTURE_2D, tex);

  // 텍스처 파라미터 설정
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
  return tex;
}

// 그리기 영역(Vertex) 설정
function setRectangle(
  gl: WebGL2RenderingContext,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const x1 = x;
  const x2 = x + width;
  const y1 = y;
  const y2 = y + height;

  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([x1, y1, x2, y1, x1, y2, x1, y2, x2, y1, x2, y2]),
    gl.STATIC_DRAW
  );
}

// 텍스처 좌표(UV) 설정
function setTexCoords(
  gl: WebGL2RenderingContext,
  cropU: { min: number; max: number },
  cropV: { min: number; max: number }
) {
  const u0 = cropU.min;
  const u1 = cropU.max;
  const v0 = cropV.min;
  const v1 = cropV.max;

  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([u0, v0, u1, v0, u0, v1, u0, v1, u1, v0, u1, v1]),
    gl.STATIC_DRAW
  );
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { type, canvas, width, height, items } = e.data;

  if (type === 'INIT' && canvas) {
    initWebGL(canvas);
  } else if (type === 'RESIZE' && width && height && gl) {
    gl.canvas.width = width;
    gl.canvas.height = height;
    gl.viewport(0, 0, width, height);
  } else if (type === 'DRAW' && items && gl && program) {
    // 배경색: bg-gray-900 (#1f2937)
    gl.clearColor(0.122, 0.161, 0.216, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    gl.uniform2f(resolutionLocation, gl.canvas.width, gl.canvas.height);

    // [최적화] 현재 프레임에 존재하는 ID 추적을 위한 Set
    const currentFrameIds = new Set<string>();

    items.forEach((item) => {
      currentFrameIds.add(item.id);
      const tex = updateTexture(item.id, item.bitmap);
      if (!tex) {
        item.bitmap.close();
        return;
      }

      // ---------------------------------------------------------
      // 비율 계산 로직 (기존 유지)
      // ---------------------------------------------------------
      let drawX = item.x;
      let drawY = item.y;
      let drawW = item.w;
      let drawH = item.h;

      let uMin = 0,
        uMax = 1;
      let vMin = 0,
        vMax = 1;

      const videoRatio = item.bitmap.width / item.bitmap.height;
      const gridRatio = item.w / item.h;

      if (item.isShare) {
        // CONTAIN (Screen Share)
        if (gridRatio > videoRatio) {
          const fitWidth = item.h * videoRatio;
          const offsetX = (item.w - fitWidth) / 2;
          drawX = item.x + offsetX;
          drawW = fitWidth;
        } else {
          const fitHeight = item.w / videoRatio;
          const offsetY = (item.h - fitHeight) / 2;
          drawY = item.y + offsetY;
          drawH = fitHeight;
        }
        // ScreenShare는 Mirror 없음
      } else {
        // COVER (Camera)
        if (gridRatio > videoRatio) {
          const scale = videoRatio / gridRatio;
          const offset = (1 - scale) / 2;
          vMin = offset;
          vMax = 1 - offset;
        } else {
          const scale = gridRatio / videoRatio;
          const offset = (1 - scale) / 2;
          uMin = offset;
          uMax = 1 - offset;
        }
        // Camera는 Mirror 적용
        const temp = uMin;
        uMin = uMax;
        uMax = temp;
      }

      // 그리기
      gl!.bindBuffer(gl!.ARRAY_BUFFER, positionBuffer);
      setRectangle(gl!, drawX, drawY, drawW, drawH);

      gl!.bindBuffer(gl!.ARRAY_BUFFER, texCoordBuffer);
      setTexCoords(gl!, { min: uMin, max: uMax }, { min: vMin, max: vMax });

      gl!.drawArrays(gl!.TRIANGLES, 0, 6);

      // 비트맵 해제 (메모리 누수 방지)
      item.bitmap.close();
    });

    // [최적화] 화면에서 사라진 참가자의 텍스처 제거 (GC)
    for (const [id, tex] of textureMap) {
      if (!currentFrameIds.has(id)) {
        gl.deleteTexture(tex);
        textureMap.delete(id);
      }
    }
  }
};

export {};
