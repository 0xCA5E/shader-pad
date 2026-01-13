export interface ShaderExample {
  id: string;
  name: string;
  description: string;
  code: string;
}

export const SHADER_EXAMPLES: ShaderExample[] = [
  {
    id: 'gradient-wave',
    name: 'Gradient Wave',
    description: 'Colorful animated gradient waves',
    code: `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    
    float wave = sin(uv.x * 10.0 + u_time * 2.0) * 0.1;
    uv.y += wave;
    
    vec3 col = vec3(
        sin(uv.x * 3.14159 + u_time) * 0.5 + 0.5,
        sin(uv.y * 3.14159 + u_time * 0.7) * 0.5 + 0.5,
        sin((uv.x + uv.y) * 3.14159 + u_time * 1.3) * 0.5 + 0.5
    );
    
    gl_FragColor = vec4(col, 1.0);
}`
  },
  {
    id: 'plasma',
    name: 'Plasma',
    description: 'Classic plasma effect with vibrant colors',
    code: `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = uv * 8.0 - 4.0;
    
    float t = u_time * 0.5;
    
    float v1 = sin(p.x + t);
    float v2 = sin(p.y + t);
    float v3 = sin(p.x + p.y + t);
    float v4 = sin(sqrt(p.x * p.x + p.y * p.y) + t);
    
    float v = v1 + v2 + v3 + v4;
    
    vec3 col = vec3(
        sin(v * 3.14159) * 0.5 + 0.5,
        sin(v * 3.14159 + 2.094) * 0.5 + 0.5,
        sin(v * 3.14159 + 4.188) * 0.5 + 0.5
    );
    
    gl_FragColor = vec4(col, 1.0);
}`
  },
  {
    id: 'ripple',
    name: 'Circle Ripple',
    description: 'Touch-reactive expanding ripples',
    code: `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_touch;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 center = u_touch.x > 0.0 ? u_touch : vec2(0.5);
    
    float dist = distance(uv, center);
    float ripple = sin(dist * 30.0 - u_time * 5.0) * 0.5 + 0.5;
    ripple *= smoothstep(1.0, 0.0, dist);
    
    vec3 col = mix(
        vec3(0.1, 0.2, 0.4),
        vec3(0.4, 0.8, 1.0),
        ripple
    );
    
    gl_FragColor = vec4(col, 1.0);
}`
  },
  {
    id: 'tunnel',
    name: 'Tunnel',
    description: 'Raymarching tunnel intro',
    code: `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
    
    float angle = atan(uv.y, uv.x);
    float radius = length(uv);
    
    float tunnel = 0.5 / radius + u_time;
    
    vec3 col = vec3(
        sin(tunnel * 2.0 + angle * 4.0) * 0.5 + 0.5,
        sin(tunnel * 3.0 + angle * 3.0) * 0.5 + 0.5,
        sin(tunnel * 4.0 + angle * 2.0) * 0.5 + 0.5
    );
    
    col *= smoothstep(0.0, 0.3, radius);
    
    gl_FragColor = vec4(col, 1.0);
}`
  },
  {
    id: 'noise',
    name: 'Noise Pattern',
    description: 'Animated noise texture utility',
    code: `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    
    vec2 u = f * f * (3.0 - 2.0 * f);
    
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    
    float n = noise(uv * 8.0 + u_time);
    n += noise(uv * 16.0 + u_time * 0.5) * 0.5;
    n += noise(uv * 32.0 + u_time * 0.25) * 0.25;
    n /= 1.75;
    
    vec3 col = vec3(n);
    
    gl_FragColor = vec4(col, 1.0);
}`
  }
];

export const DEFAULT_SHADER_CODE = `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    
    vec3 col = vec3(uv.x, uv.y, sin(u_time) * 0.5 + 0.5);
    
    gl_FragColor = vec4(col, 1.0);
}`;
