#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform float u_cell; // cell size in pixels
in vec2 v_uv;
out vec4 fragColor;

// Simple 4-level mapping to fake ASCII density using block patterns
float density(float g) {
  if (g < 0.25) return 0.0;
  if (g < 0.5) return 0.33;
  if (g < 0.75) return 0.66;
  return 1.0;
}

void main() {
  vec2 px = v_uv * u_resolution;
  vec2 cell = floor(px / u_cell);
  vec2 center = (cell + 0.5) * u_cell;
  vec3 c = texture(u_image, center / u_resolution).rgb;
  float g = dot(c, vec3(0.299,0.587,0.114));
  float d = density(g);
  vec2 local = fract(px / u_cell);
  float pat = step(local.x, d); // simple vertical fill
  fragColor = vec4(vec3(pat),1.0);
}


