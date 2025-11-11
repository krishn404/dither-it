#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform float u_threshold; // 0..1
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec3 c = texture(u_image, v_uv).rgb;
  float g = dot(c, vec3(0.299, 0.587, 0.114));
  float o = g > u_threshold ? 1.0 : 0.0;
  fragColor = vec4(vec3(o), 1.0);
}


