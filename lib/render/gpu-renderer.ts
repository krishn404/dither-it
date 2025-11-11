export type ShaderUniform =
  | { name: string; type: "1f"; value: number }
  | { name: string; type: "2f"; value: [number, number] }
  | { name: string; type: "3f"; value: [number, number, number] }
  | { name: string; type: "4f"; value: [number, number, number, number] }
  | { name: string; type: "1i"; value: number }
  | { name: string; type: "sampler2D"; value: WebGLTexture }

export interface GPUPresetProgram {
  fragmentSource: string
  uniforms: ShaderUniform[]
}

export class GPURenderer {
  private gl: WebGL2RenderingContext
  private program: WebGLProgram | null = null
  private positionBuffer: WebGLBuffer | null = null
  private vao: WebGLVertexArrayObject | null = null
  private imageTexture: WebGLTexture | null = null
  private width = 0
  private height = 0

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: false })
    if (!gl) throw new Error("WebGL2 not supported")
    this.gl = gl
    this.initQuad()
  }

  private initQuad(): void {
    const gl = this.gl
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    this.vao = vao

    // Fullscreen quad
    const positions = new Float32Array([
      -1, -1, 1, -1, -1, 1, //
      -1, 1, 1, -1, 1, 1,
    ])
    const positionBuffer = gl.createBuffer()
    if (!positionBuffer) throw new Error("Failed to create buffer")
    this.positionBuffer = positionBuffer
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
  }

  private compile(type: number, source: string): WebGLShader {
    const gl = this.gl
    const shader = gl.createShader(type)
    if (!shader) throw new Error("Failed to create shader")
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw new Error(`Shader compile error: ${log || ""}`)
    }
    return shader
  }

  private link(vertex: WebGLShader, fragment: WebGLShader): WebGLProgram {
    const gl = this.gl
    const program = gl.createProgram()
    if (!program) throw new Error("Failed to create program")
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program)
      gl.deleteProgram(program)
      throw new Error(`Program link error: ${log || ""}`)
    }
    return program
  }

  loadImageData(imageData: ImageData): void {
    const gl = this.gl
    this.width = imageData.width
    this.height = imageData.height
    if (!this.imageTexture) {
      this.imageTexture = gl.createTexture()
    }
    gl.bindTexture(gl.TEXTURE_2D, this.imageTexture)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      imageData.width,
      imageData.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      imageData.data,
    )
  }

  setProgramFromFragment(fragmentSource: string): void {
    const gl = this.gl
    const vs = `#version 300 es
      precision highp float;
      in vec2 a_position;
      out vec2 v_uv;
      void main() {
        v_uv = (a_position + 1.0) * 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `
    const vsh = this.compile(gl.VERTEX_SHADER, vs)
    const fsh = this.compile(gl.FRAGMENT_SHADER, fragmentSource)
    if (this.program) gl.deleteProgram(this.program)
    this.program = this.link(vsh, fsh)
    gl.deleteShader(vsh)
    gl.deleteShader(fsh)

    gl.useProgram(this.program)
    const posLoc = gl.getAttribLocation(this.program, "a_position")
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer)
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)
  }

  render(uniforms: ShaderUniform[] = []): void {
    const gl = this.gl
    if (!this.program || !this.imageTexture) return
    this.canvas.width = this.width
    this.canvas.height = this.height
    gl.viewport(0, 0, this.width, this.height)
    gl.useProgram(this.program)
    gl.bindVertexArray(this.vao)

    // Bind base texture
    const uImage = gl.getUniformLocation(this.program, "u_image")
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.imageTexture)
    gl.uniform1i(uImage, 0)

    const uRes = gl.getUniformLocation(this.program, "u_resolution")
    if (uRes) gl.uniform2f(uRes, this.width, this.height)

    uniforms.forEach((u) => {
      const loc = gl.getUniformLocation(this.program!, u.name)
      if (!loc) return
      switch (u.type) {
        case "1f":
          gl.uniform1f(loc, u.value)
          break
        case "2f":
          gl.uniform2f(loc, u.value[0], u.value[1])
          break
        case "3f":
          gl.uniform3f(loc, u.value[0], u.value[1], u.value[2])
          break
        case "4f":
          gl.uniform4f(loc, u.value[0], u.value[1], u.value[2], u.value[3])
          break
        case "1i":
          gl.uniform1i(loc, u.value)
          break
        case "sampler2D":
          // Expect caller to bind texture unit as needed if more than base
          break
      }
    })

    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
}


