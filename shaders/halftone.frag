#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform float u_dotSize; // in pixels
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec2 px = v_uv * u_resolution;
  vec2 cell = floor(px / u_dotSize);
  vec2 center = (cell + 0.5) * u_dotSize;
  float dist = length(px - center);
  vec3 c = texture(u_image, (center / u_resolution)).rgb;
  float g = dot(c, vec3(0.299,0.587,0.114));
  float radius = u_dotSize * 0.5 * (1.0 - g);
  float o = dist < radius ? 0.0 : 1.0;
  fragColor = vec4(vec3(o), 1.0);
}


