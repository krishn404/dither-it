#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform int u_matrixSize; // 2,4,8
in vec2 v_uv;
out vec4 fragColor;

float bayer2x2(int x, int y) {
  int m[4];
  m[0]=0; m[1]=2; m[2]=3; m[3]=1;
  return float(m[y*2+x]) / 4.0;
}
float bayer4x4(int x, int y) {
  int m[16] = int[16](
    0, 8, 2,10,
    12,4,14,6,
    3,11,1,9,
    15,7,13,5
  );
  return float(m[y*4+x]) / 16.0;
}
float bayer8x8(int x, int y) {
  int m[64] = int[64](
    0,32,8,40,2,34,10,42,
    48,16,56,24,50,18,58,26,
    12,44,4,36,14,46,6,38,
    60,28,52,20,62,30,54,22,
    3,35,11,43,1,33,9,41,
    51,19,59,27,49,17,57,25,
    15,47,7,39,13,45,5,37,
    63,31,55,23,61,29,53,21
  );
  return float(m[y*8+x]) / 64.0;
}

void main() {
  vec2 uv = v_uv;
  vec3 c = texture(u_image, uv).rgb;
  float g = dot(c, vec3(0.299, 0.587, 0.114));
  vec2 xy = floor(uv * u_resolution);
  int mx = int(mod(xy.x, float(u_matrixSize)));
  int my = int(mod(xy.y, float(u_matrixSize)));
  float t = 0.0;
  if (u_matrixSize == 2) t = bayer2x2(mx,my);
  else if (u_matrixSize == 4) t = bayer4x4(mx,my);
  else t = bayer8x8(mx,my);
  float o = g > t ? 1.0 : 0.0;
  fragColor = vec4(vec3(o), 1.0);
}


