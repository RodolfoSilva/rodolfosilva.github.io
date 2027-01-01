export function createSculpture(gl: WebGL2RenderingContext) {
  const { min, max } = Math;
  const prog = gl.createProgram();
  if (!prog) throw Error('WebGL program unavailable');
  const shader = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) throw Error('WebGL shader unavailable');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh) ?? 'Shader failed');
    gl.attachShader(prog, sh);
    gl.deleteShader(sh);
  };
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
precision highp float;
uniform vec3 weights;
uniform vec4 phase;
out vec3 norm;
out vec3 coords;
vec3 shape(float u,float v){
float time=phase.y,t=phase.x+.32*sin(time*.38);
float v0=v+u*.5;
float a=.60*cos(v0),b=.21*sin(v0);
float w=u*1.5+t*.6+.1*sin(u*2.+time*.4);
float r=.9+.06*cos(u*3.+t)+a*cos(w)-b*sin(w);
vec3 ribbon=vec3(r*cos(u),r*sin(u),a*sin(w)+b*cos(w)+.45*sin(u*2.+t));
r=.85+.27*cos(3.*u)+.36*cos(v);
vec3 knot=vec3(r*cos(2.*u),r*sin(2.*u),.44*sin(3.*u)+.36*sin(v));
r=.82+.14*sin(4.*u+t-phase.x)+.36*cos(v);
vec3 wave=vec3(r*cos(u),r*sin(u),.46*sin(v)+.53*cos(4.*u+t-phase.x));
vec3 p=ribbon*weights.x+knot*weights.y+wave*weights.z;
float ax=-.82+.25*sin(t)+phase.w*.41+.08*sin(time*.47);
float ay=.38+.18*cos(t*.6)+phase.z*.57+.14*sin(time*.27);
float az=-.58+.18*cos(t*.4);
p.yz=mat2(cos(ax),sin(ax),-sin(ax),cos(ax))*p.yz;
p.xz=mat2(cos(ay),sin(ay),-sin(ay),cos(ay))*p.xz;
p.xy=mat2(cos(az),sin(az),-sin(az),cos(az))*p.xy;
return p;}
void main(){
float u=float(gl_VertexID/93)*6.2831853/328.,v=float(gl_VertexID%93)*6.2831853/92.;
vec3 p=shape(u,v);
norm=normalize(cross(shape(u+.002,v)-p,shape(u,v+.002)-p));
coords=vec3(u,v,p.z);
gl_Position=vec4(p.x*.59,-p.y*.59,-p.z*.26,1.-p.z*.12);
}`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
precision highp float;
uniform vec4 phase;
uniform vec3 weights;
in vec3 norm;
in vec3 coords;
out vec4 col;
float bell(float x){return exp(-x*x);}
void main(){
float u=coords.x,t=phase.x,z=coords.z;
vec3 n=normalize(norm);
float rib=sin(u*258.)*(1.-smoothstep(.001,.054,fwidth(u)));n.xy+=.012*rib*vec2(cos(u),sin(u));
vec3 r=2.*n.z*n-vec3(0.,0.,1.);
float a=dot(r,vec3(.53,.8,.15))+.15*sin(3.*u+t)+.084*sin(phase.y*.69)+.25*phase.z;
float b=dot(r,vec3(.78,-.6,.24))+.10*sin(.48*phase.y)+.27*phase.w;
float F=pow(max(0.,1.-abs(n.z)),2.);
vec3 k=vec3(6,9,22)+bell((a+.42)*4.9)*vec3(53,114,222)+bell((a+.58)*25.)*vec3(130,133,82)+bell((b-.46)*3.4)*vec3(8,35,202)+bell((b+.7)*7.)*vec3(96,76,143)+F*(.63+.37*cos(5.*u))*vec3(246,198,205)+bell((a-.49)*10.)*vec3(119,163,234)+bell((b+.83)*18.)*vec3(102,95,62)+bell((a+.59)*7.)*vec3(78,83,87)+F*bell((b-.24)*3.)*vec3(90,43,30);
vec3 pink=vec3(k.b*1.11,k.r*.86+k.g*.18,k.g*1.1+k.b*.16);
vec3 mint=vec3(k.r*.83+k.g*.064+k.b*.014,k.b*.91,k.g*1.07+k.b*.24);
k=k*weights.x+pink*weights.y+mint*weights.z;
col=vec4(k*(.79+.21*z)*(.974+.045*rib)/255.,1.);
}`,
  );
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog) ?? 'WebGL linking failed');
  gl.useProgram(prog);
  // Each quad uses two triangles. The vertex shader recovers its (u, v) from gl_VertexID.
  const ix = new Uint16Array(328 * 92 * 6);
  let j = 0;
  for (let u = 0; u < 328; u++)
    for (let v = 0; v < 92; v++) {
      let i = u * 93 + v;
      ix[j++] = i;
      ix[j++] = i + 93;
      ix[j++] = i + 94;
      ix[j++] = i;
      ix[j++] = i + 94;
      ix[j++] = i + 1;
    }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const weights = gl.getUniformLocation(prog, 'weights'),
    phase = gl.getUniformLocation(prog, 'phase');
  gl.enable(gl.DEPTH_TEST);
  return {
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(prog);
    },
    draw(tm: number, x: number, y: number) {
      // Spend 37% of each seven-second phase on the pose, then ease into the next.
      const step = tm / 7,
        idx = Math.floor(step) % 3,
        u = max(0, min(1, ((step % 1) - 0.37) / 0.63)),
        p = u * u * (3 - 2 * u),
        w = [0, 0, 0];
      w[idx] = 1 - p;
      w[(idx + 1) % 3] = p;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(weights, w);
      gl.uniform4f(phase, w[0] * 2 + w[1] * 4.6 + w[2] * 1.5, tm, x, y);
      gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      return w[1] * 90 - w[2] * 74;
    },
  };
}
