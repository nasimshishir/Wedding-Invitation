/** Depth-image reprojection. The image frame stays fixed; each pixel follows its depth. */
const vertexSource = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() { v_uv = a_position * 0.5 + 0.5; gl_Position = vec4(a_position, 0.0, 1.0); }
`;
const fragmentSource = `
precision highp float;
uniform sampler2D u_photo;
uniform sampler2D u_depth;
uniform vec2 u_cover;
uniform vec2 u_motion;
varying vec2 v_uv;
float depthAt(vec2 uv) {
  return clamp((texture2D(u_depth, uv).r - 0.10) / 0.80, 0.0, 1.0);
}
void main() {
  // Shared UVs keep the supplied map registered to the original photograph.
  // Overscan leaves enough source image beyond the stationary viewport edges.
  vec2 base = vec2(0.5) + (v_uv - vec2(0.5)) * u_cover / 1.09;
  vec2 ray = u_motion * vec2(0.022, 0.016);
  // Trace front-to-back so the nearest visible surface wins at silhouettes.
  float nearLayer = 1.0;
  float farLayer = 0.0;
  bool hit = false;
  for (int i = 0; i <= 28; i++) {
    float layer = 1.0 - float(i) / 28.0;
    vec2 uv = base + ray * (layer - 0.16);
    if (!hit && depthAt(uv) >= layer) {
      nearLayer = min(1.0, layer + 1.0 / 28.0);
      farLayer = layer;
      hit = true;
    }
  }
  // Refine the intersection to avoid discrete strips on soft gradients.
  for (int i = 0; i < 5; i++) {
    float layer = (nearLayer + farLayer) * 0.5;
    vec2 uv = base + ray * (layer - 0.16);
    if (depthAt(uv) >= layer) farLayer = layer;
    else nearLayer = layer;
  }
  vec2 uv = base + ray * ((nearLayer + farLayer) * 0.5 - 0.16);
  gl_FragColor = vec4(texture2D(u_photo, clamp(uv, vec2(0.001), vec2(0.999))).rgb, 1.0);
}
`;

export interface DepthFrame { x: number; y: number; width: number; height: number }
export function createDepthRenderer(canvas: HTMLCanvasElement, photo: HTMLImageElement, depth: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
  if (!gl) throw new Error("WebGL unavailable");
  const shaders: WebGLShader[] = [], textures: WebGLTexture[] = [];
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  function dispose() {
    textures.forEach(texture => gl!.deleteTexture(texture));
    shaders.forEach(shader => gl!.deleteShader(shader));
    if (buffer) gl!.deleteBuffer(buffer);
    if (program) gl!.deleteProgram(program);
  }
  try {
    if (!program || !buffer) throw new Error("Unable to allocate depth renderer");
    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) throw new Error("Unable to allocate shader");
      shaders.push(shader); gl!.shaderSource(shader, source); gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(shader) || "Depth shader failed");
      return shader;
    }
    const highPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, highPrecision ? fragmentSource : fragmentSource.replace("highp", "mediump")));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Depth shader link failed");
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    [photo, depth].forEach((image, index) => {
      const texture = gl.createTexture();
      if (!texture) throw new Error("Unable to allocate texture");
      textures.push(texture); gl.activeTexture(gl.TEXTURE0 + index); gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(gl.getUniformLocation(program, index ? "u_depth" : "u_photo"), index);
    });
    const cover = gl.getUniformLocation(program, "u_cover");
    const motion = gl.getUniformLocation(program, "u_motion");
    return {
      render({ x, y, width, height }: DepthFrame) {
        if (gl.isContextLost() || !width || !height) return;
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        gl.viewport(0, 0, width, height); gl.useProgram(program);
        const imageAspect = photo.naturalWidth / photo.naturalHeight;
        const frameAspect = width / height;
        gl.uniform2f(cover, Math.min(1, frameAspect / imageAspect), Math.min(1, imageAspect / frameAspect));
        gl.uniform2f(motion, Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      dispose,
    };
  } catch (error) { dispose(); throw error; }
}
