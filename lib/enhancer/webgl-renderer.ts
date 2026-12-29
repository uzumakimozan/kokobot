import type { RenderParams } from "./types";

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uSourceSize;
uniform float uBlack;
uniform float uWhite;
uniform float uLevelsAmount;
uniform float uSharpen;
uniform float uSaturation;

vec4 cubicWeights(float t) {
  float t2 = t * t;
  float t3 = t2 * t;
  return vec4(
    -0.5 * t3 + t2 - 0.5 * t,
     1.5 * t3 - 2.5 * t2 + 1.0,
    -1.5 * t3 + 2.0 * t2 + 0.5 * t,
     0.5 * t3 - 0.5 * t2
  );
}

// Catmull-Rom reconstruction evaluated as four bilinear taps.
vec4 sampleSource(vec2 uv) {
  vec2 pos = uv * uSourceSize - 0.5;
  vec2 cell = floor(pos);
  vec2 f = pos - cell;

  vec4 wx = cubicWeights(f.x);
  vec4 wy = cubicWeights(f.y);

  float wLeft = wx.x + wx.y;
  float wRight = wx.z + wx.w;
  float wTop = wy.x + wy.y;
  float wBottom = wy.z + wy.w;

  float fracLeft = wLeft > 1e-4 ? wx.y / wLeft : 0.0;
  float fracRight = wRight > 1e-4 ? wx.w / wRight : 0.0;
  float fracTop = wTop > 1e-4 ? wy.y / wTop : 0.0;
  float fracBottom = wBottom > 1e-4 ? wy.w / wBottom : 0.0;

  float xA = (cell.x - 1.0 + fracLeft + 0.5) / uSourceSize.x;
  float xB = (cell.x + 1.0 + fracRight + 0.5) / uSourceSize.x;
  float yA = (cell.y - 1.0 + fracTop + 0.5) / uSourceSize.y;
  float yB = (cell.y + 1.0 + fracBottom + 0.5) / uSourceSize.y;

  vec4 cAA = texture2D(uImage, vec2(xA, yA));
  vec4 cBA = texture2D(uImage, vec2(xB, yA));
  vec4 cAB = texture2D(uImage, vec2(xA, yB));
  vec4 cBB = texture2D(uImage, vec2(xB, yB));

  vec4 rowA = wLeft * cAA + wRight * cBA;
  vec4 rowB = wLeft * cAB + wRight * cBB;
  return wTop * rowA + wBottom * rowB;
}

vec3 grade(vec3 color) {
  vec3 leveled = clamp(
    (color - vec3(uBlack)) / max(uWhite - uBlack, 1e-3),
    0.0,
    1.0
  );
  vec3 balanced = mix(color, leveled, uLevelsAmount);
  float luma = dot(balanced, vec3(0.2126, 0.7152, 0.0722));
  return clamp(mix(vec3(luma), balanced, uSaturation), 0.0, 1.0);
}

void main() {
  vec4 base = sampleSource(vUv);
  vec3 color = grade(base.rgb);

  vec2 texel = 1.0 / uSourceSize;
  vec3 blur = grade(texture2D(uImage, vUv + vec2(texel.x, 0.0)).rgb)
            + grade(texture2D(uImage, vUv - vec2(texel.x, 0.0)).rgb)
            + grade(texture2D(uImage, vUv + vec2(0.0, texel.y)).rgb)
            + grade(texture2D(uImage, vUv - vec2(0.0, texel.y)).rgb);
  blur *= 0.25;

  vec3 sharpened = clamp(color + (color - blur) * uSharpen, 0.0, 1.0);
  vec3 flattened = mix(vec3(1.0), sharpened, clamp(base.a, 0.0, 1.0));
  gl_FragColor = vec4(flattened, 1.0);
}
`;

type UniformName =
  | "uImage"
  | "uSourceSize"
  | "uBlack"
  | "uWhite"
  | "uLevelsAmount"
  | "uSharpen"
  | "uSaturation";

export class WebGLEnhancer {
  readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGLRenderingContext;
  private readonly program: WebGLProgram;
  private readonly texture: WebGLTexture;
  private readonly buffer: WebGLBuffer;
  private readonly uniforms: Record<UniformName, WebGLUniformLocation | null>;

  static create(): WebGLEnhancer | null {
    try {
      return new WebGLEnhancer();
    } catch {
      return null;
    }
  }

  private constructor() {
    this.canvas = document.createElement("canvas");
    const attributes: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    };
    const context =
      this.canvas.getContext("webgl", attributes) ??
      this.canvas.getContext("experimental-webgl", attributes);
    if (!context) throw new Error("webgl-unavailable");
    const gl = context as WebGLRenderingContext;
    this.gl = gl;

    this.program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    gl.useProgram(this.program);

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("webgl-buffer-failed");
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(this.program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    if (!texture) throw new Error("webgl-texture-failed");
    this.texture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);

    const names: UniformName[] = [
      "uImage",
      "uSourceSize",
      "uBlack",
      "uWhite",
      "uLevelsAmount",
      "uSharpen",
      "uSaturation",
    ];
    this.uniforms = names.reduce(
      (map, name) => {
        map[name] = gl.getUniformLocation(this.program, name);
        return map;
      },
      {} as Record<UniformName, WebGLUniformLocation | null>,
    );
    gl.uniform1i(this.uniforms.uImage, 0);
  }

  get maxTextureSize(): number {
    return this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) as number;
  }

  get isLost(): boolean {
    return this.gl.isContextLost();
  }

  render(
    source: CanvasImageSource,
    sourceWidth: number,
    sourceHeight: number,
    outputWidth: number,
    outputHeight: number,
    params: RenderParams,
  ): HTMLCanvasElement {
    const gl = this.gl;
    if (gl.isContextLost()) throw new Error("webgl-context-lost");

    this.canvas.width = outputWidth;
    this.canvas.height = outputHeight;
    gl.viewport(0, 0, outputWidth, outputHeight);
    gl.useProgram(this.program);

    gl.uniform2f(this.uniforms.uSourceSize, sourceWidth, sourceHeight);
    gl.uniform1f(this.uniforms.uBlack, params.levels.black);
    gl.uniform1f(this.uniforms.uWhite, params.levels.white);
    gl.uniform1f(this.uniforms.uLevelsAmount, 0.85 * params.strength);
    gl.uniform1f(this.uniforms.uSharpen, 0.9 * params.strength);
    gl.uniform1f(this.uniforms.uSaturation, 1 + 0.14 * params.strength);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source as TexImageSource,
    );

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.flush();

    return this.canvas;
  }
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("webgl-shader-failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`webgl-shader-compile: ${log ?? "unknown"}`);
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error("webgl-program-failed");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`webgl-program-link: ${log ?? "unknown"}`);
  }
  return program;
}

let cachedEnhancer: WebGLEnhancer | null | undefined;

export function getWebGLEnhancer(): WebGLEnhancer | null {
  if (cachedEnhancer === undefined) {
    cachedEnhancer = WebGLEnhancer.create();
    if (cachedEnhancer) {
      const enhancer = cachedEnhancer;
      enhancer.canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        cachedEnhancer = null;
      });
    }
  }
  if (cachedEnhancer?.isLost) cachedEnhancer = null;
  return cachedEnhancer;
}
