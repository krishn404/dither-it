#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform float u_dotSize;
uniform float u_angleC;
uniform float u_angleM;
uniform float u_angleY;
uniform float u_angleK;
in vec2 v_uv;
out vec4 fragColor;

mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }

float dotShape(vec2 p, float g, float size) {
  vec2 cell = floor(p / size);
  vec2 center = (cell + 0.5) * size;
  float radius = size * 0.5 * (1.0 - g);
  return step(length(p - center), radius);
}

void main() {
  vec3 rgb = texture(u_image, v_uv).rgb;
  float k = 1.0 - max(max(rgb.r, rgb.g), rgb.b);
  float c = (1.0 - rgb.r - k) / (1.0 - k + 1e-5);
  float m = (1.0 - rgb.g - k) / (1.0 - k + 1e-5);
  float y = (1.0 - rgb.b - k) / (1.0 - k + 1e-5);
  vec2 px = v_uv * u_resolution;
  float sc = dotShape(rot(u_angleC) * px, c, u_dotSize);
  float sm = dotShape(rot(u_angleM) * px, m, u_dotSize);
  float sy = dotShape(rot(u_angleY) * px, y, u_dotSize);
  float sk = dotShape(rot(u_angleK) * px, k, u_dotSize);
  // Simple overprint blending
  float outK = sk;
  float outC = max(sc * (1.0 - outK), 0.0);
  float outM = max(sm * (1.0 - outK), 0.0);
  float outY = max(sy * (1.0 - outK), 0.0);
  // Convert CMYK ink coverage back to RGB (naive)
  float R = 1.0 - min(1.0, outC + outK);
  float G = 1.0 - min(1.0, outM + outK);
  float B = 1.0 - min(1.0, outY + outK);
  fragColor = vec4(R,G,B,1.0);
}


