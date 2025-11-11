#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
in vec2 v_uv;
out vec4 fragColor;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
void main() {
  vec3 c = texture(u_image, v_uv).rgb;
  float g = dot(c, vec3(0.299,0.587,0.114));
  vec2 xy = floor(v_uv * u_resolution);
  float n = hash(xy);
  float o = g > n ? 1.0 : 0.0;
  fragColor = vec4(vec3(o),1.0);
}


