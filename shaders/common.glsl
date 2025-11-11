#version 300 es
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_resolution;
in vec2 v_uv;
out vec4 fragColor;

vec3 rgb2gray(vec3 c) {
  float g = dot(c, vec3(0.299, 0.587, 0.114));
  return vec3(g);
}

float rand(vec2 co) {
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}


