#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec3 c = texture(u_image, v_uv).rgb;
  float g = dot(c, vec3(0.299,0.587,0.114));
  vec2 p = floor(v_uv * u_resolution);
  float bias = fract((p.x * 0.37 + p.y * 0.61)) * 0.3 - 0.15;
  float o = g + bias > 0.5 ? 1.0 : 0.0;
  fragColor = vec4(vec3(o),1.0);
}


