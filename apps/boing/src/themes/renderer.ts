import { type View } from './view.ts'

export type Blend = 'normal' | 'additive'

export interface Tint {
  readonly towards: readonly [red: number, green: number, blue: number]
  readonly amount: number
  readonly opacity: number
}

export interface PixelGrid {
  readonly perStep: number
  readonly turns: number
}

const NO_TINT: Tint = { towards: [0, 0, 0], amount: 0, opacity: 1 }

export interface SpriteFrame {
  readonly u0: number
  readonly v0: number
  readonly u1: number
  readonly v1: number
}

export interface Sheet {
  readonly width: number
  readonly height: number
  frame(x: number, y: number, width: number, height: number): SpriteFrame
}

const FLOATS_PER_SPRITE = 9

const VERTEX_SHADER = `#version 300 es
layout(location = 0) in vec2 a_centre;
layout(location = 1) in vec2 a_size;
layout(location = 2) in float a_angle;
layout(location = 3) in vec4 a_frame;
uniform vec4 u_view;
uniform vec2 u_grid;
out vec2 v_uv;
const vec2 CORNERS[6] = vec2[6](
  vec2(-0.5, -0.5), vec2(0.5, -0.5), vec2(-0.5, 0.5),
  vec2(-0.5, 0.5), vec2(0.5, -0.5), vec2(0.5, 0.5)
);
void main() {
  vec2 corner = CORNERS[gl_VertexID];
  vec2 local = corner * a_size;
  vec2 centre = a_centre;
  float angle = a_angle;
  if (u_grid.x > 0.0) {
    centre = floor((a_centre - a_size * 0.5) * u_grid.x + 0.5) / u_grid.x + a_size * 0.5;
    float turn = 6.283185307179586 / u_grid.y;
    angle = floor(a_angle / turn + 0.5) * turn;
  }
  float c = cos(angle);
  float s = sin(angle);
  vec2 world = centre + vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 unit = (world - u_view.xy) / u_view.zw;
  gl_Position = vec4(unit.x * 2.0 - 1.0, 1.0 - unit.y * 2.0, 0.0, 1.0);
  v_uv = mix(a_frame.xy, a_frame.zw, corner + 0.5);
}`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_sheet;
uniform vec4 u_tint;
uniform float u_opacity;
out vec4 colour;
void main() {
  vec4 texel = texture(u_sheet, v_uv);
  texel.rgb = mix(texel.rgb, u_tint.rgb * texel.a, u_tint.a);
  colour = texel * u_opacity;
}`

export class SpriteBatch {
  #data: Float32Array
  #count = 0

  constructor(capacity = 64) {
    this.#data = new Float32Array(capacity * FLOATS_PER_SPRITE)
  }

  get count(): number {
    return this.#count
  }

  get data(): Float32Array {
    return this.#data.subarray(0, this.#count * FLOATS_PER_SPRITE)
  }

  add(frame: SpriteFrame, x: number, y: number, width: number, height: number, angle = 0): void {
    if ((this.#count + 1) * FLOATS_PER_SPRITE > this.#data.length) {
      const grown = new Float32Array(this.#data.length * 2)
      grown.set(this.#data)
      this.#data = grown
    }
    this.#data.set(
      [x, y, width, height, angle, frame.u0, frame.v0, frame.u1, frame.v1],
      this.#count * FLOATS_PER_SPRITE,
    )
    this.#count++
  }

  clear(): void {
    this.#count = 0
  }
}

class GlSheet implements Sheet {
  constructor(
    readonly texture: WebGLTexture,
    readonly width: number,
    readonly height: number,
  ) {}

  frame(x: number, y: number, width: number, height: number): SpriteFrame {
    return {
      u0: x / this.width,
      v0: y / this.height,
      u1: (x + width) / this.width,
      v1: (y + height) / this.height,
    }
  }
}

export class Renderer {
  readonly #canvas: HTMLCanvasElement
  readonly #gl: WebGL2RenderingContext
  readonly #program: WebGLProgram
  readonly #vertexArray: WebGLVertexArrayObject
  readonly #instances: WebGLBuffer
  readonly #viewUniform: WebGLUniformLocation | null
  readonly #gridUniform: WebGLUniformLocation | null
  readonly #tintUniform: WebGLUniformLocation | null
  readonly #opacityUniform: WebGLUniformLocation | null
  readonly #sheets: GlSheet[] = []
  readonly #smoothSampler: WebGLSampler
  readonly #hardSampler: WebGLSampler
  #grid: PixelGrid | null = null

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.#canvas = canvas
    this.#gl = gl
    this.#program = linkProgram(gl)
    this.#viewUniform = gl.getUniformLocation(this.#program, 'u_view')
    this.#gridUniform = gl.getUniformLocation(this.#program, 'u_grid')
    this.#tintUniform = gl.getUniformLocation(this.#program, 'u_tint')
    this.#opacityUniform = gl.getUniformLocation(this.#program, 'u_opacity')
    this.#instances = gl.createBuffer()
    this.#vertexArray = gl.createVertexArray()
    gl.bindVertexArray(this.#vertexArray)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#instances)
    const stride = FLOATS_PER_SPRITE * 4
    const attributes: [location: number, size: number, offset: number][] = [
      [0, 2, 0],
      [1, 2, 2],
      [2, 1, 4],
      [3, 4, 5],
    ]
    for (const [location, size, offset] of attributes) {
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset * 4)
      gl.vertexAttribDivisor(location, 1)
    }
    gl.bindVertexArray(null)
    gl.enable(gl.BLEND)
    this.#smoothSampler = createSampler(gl, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR)
    this.#hardSampler = createSampler(gl, gl.NEAREST, gl.NEAREST)
  }

  static create(canvas: HTMLCanvasElement): Renderer {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true })
    if (!gl) throw new Error('boing needs WebGL2')
    return new Renderer(canvas, gl)
  }

  useGrid(grid: PixelGrid | null): void {
    this.#grid = grid
  }

  loadSheet(image: TexImageSource & { width: number; height: number }): Sheet {
    const gl = this.#gl
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    const sheet = new GlSheet(texture, image.width, image.height)
    this.#sheets.push(sheet)
    return sheet
  }

  unloadSheet(sheet: Sheet): void {
    const index = this.#sheets.findIndex((loaded) => loaded === sheet)
    if (index < 0) return
    this.#gl.deleteTexture(this.#sheets[index]!.texture)
    this.#sheets.splice(index, 1)
  }

  begin(view: View): void {
    const gl = this.#gl
    const canvas = this.#canvas
    const ratio = window.devicePixelRatio || 1
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio))
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(this.#program)
    gl.uniform4f(this.#viewUniform, view.x, view.y, view.width, view.height)
    gl.uniform2f(this.#gridUniform, this.#grid?.perStep ?? 0, this.#grid?.turns ?? 1)
    gl.bindSampler(0, this.#grid ? this.#hardSampler : this.#smoothSampler)
  }

  draw(sheet: Sheet, batch: SpriteBatch, blend: Blend = 'normal', tint: Tint = NO_TINT): void {
    if (batch.count === 0) return
    const gl = this.#gl
    const loaded = this.#sheets.find((candidate) => candidate === sheet)
    if (!loaded) throw new Error('that sheet is not loaded in this renderer')
    gl.blendFunc(gl.ONE, blend === 'additive' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform4f(this.#tintUniform, ...tint.towards, tint.amount)
    gl.uniform1f(this.#opacityUniform, tint.opacity)
    gl.bindTexture(gl.TEXTURE_2D, loaded.texture)
    gl.bindVertexArray(this.#vertexArray)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#instances)
    gl.bufferData(gl.ARRAY_BUFFER, batch.data, gl.DYNAMIC_DRAW)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, batch.count)
    gl.bindVertexArray(null)
  }

  destroy(): void {
    const gl = this.#gl
    for (const sheet of this.#sheets) gl.deleteTexture(sheet.texture)
    this.#sheets.length = 0
    gl.deleteSampler(this.#smoothSampler)
    gl.deleteSampler(this.#hardSampler)
    gl.deleteBuffer(this.#instances)
    gl.deleteVertexArray(this.#vertexArray)
    gl.deleteProgram(this.#program)
  }
}

function createSampler(gl: WebGL2RenderingContext, min: GLenum, mag: GLenum): WebGLSampler {
  const sampler = gl.createSampler()
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, min)
  gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, mag)
  return sampler
}

function linkProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('could not create a shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? 'a shader did not compile')
    }
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'the sprite program did not link')
  }
  return program
}
