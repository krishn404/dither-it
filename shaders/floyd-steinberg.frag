#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
in vec2 v_uv;
out vec4 fragColor;
// Screen-space FS is non-trivial; provide a simple ordered-like approximation to keep realtime
void main() {
  vec3 c = texture(u_image, v_uv).rgb;
  float g = dot(c, vec3(0.299,0.587,0.114));
  // Simple threshold with a tiny spatial bias to emulate diffusion feel
  vec2 p = floor(v_uv * u_resolution);
  float bias = fract((p.x + 2.0*p.y) * 0.125) * 0.2 - 0.1;
  float o = g + bias > 0.5 ? 1.0 : 0.0;
  fragColor = vec4(vec3(o),1.0);
}


