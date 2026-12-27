// A path tracer on the graphics card. Each frame adds one more sample per pixel, so the picture cleans itself up.
const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D prev; uniform vec2 res; uniform vec3 eye, right, up, fwd, sun; uniform float frame, warm; uniform int mat_; uniform vec2 shift;
out vec4 o; uint s;
float rnd(){ s=s*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return float((w>>22u)^w)/4294967296.; }
vec3 dir(){ float z=rnd()*2.-1., a=rnd()*6.2831853, r=sqrt(max(0.,1.-z*z)); return vec3(r*cos(a),r*sin(a),z); }
vec3 sky(vec3 d, bool direct){ float h=max(d.y,0.); vec3 c=mix(mix(vec3(.62,.8,1.),vec3(1.,.55,.28),warm),mix(vec3(.1,.3,.78),vec3(.13,.16,.42),warm),pow(h,.55));
  float k=max(dot(d,sun),0.); c+=mix(vec3(1.,.8,.6),vec3(1.,.45,.15),warm)*pow(k,24.)*.35; if(direct) c+=vec3(1.,.85,.65)*smoothstep(.9994,.9997,k)*18.; return c; }
struct H{ float t; vec3 n; vec3 c; int m; bool in_; };
void ball(vec3 o_, vec3 d, vec3 c, float r, int m, vec3 col, inout H h){ vec3 p=o_-c; float b=dot(p,d), q=b*b-dot(p,p)+r*r; if(q<0.) return; q=sqrt(q); float t=-b-q; bool i=false; if(t<1e-3){ t=-b+q; i=true; } if(t<1e-3||t>h.t) return; h.t=t; h.n=(p+d*t)/r; if(i) h.n=-h.n; h.c=col; h.m=m; h.in_=i; }
vec3 face(vec3 n){ if(n.x>.5) return vec3(.02,.36,.1); if(n.x<-.5) return vec3(.02,.1,.55); if(n.y>.5) return vec3(.9); if(n.y<-.5) return vec3(.95,.72,.02); if(n.z>.5) return vec3(.68,.02,.03); return vec3(.95,.24,.01); }
H hit(vec3 o_, vec3 d){
  H h; h.t=1e9; h.m=-1; h.in_=false; h.n=vec3(0.); h.c=vec3(0.);
  if(d.y<0.){ float t=(-1.-o_.y)/d.y; if(t>1e-3){ h.t=t; h.n=vec3(0,1,0); vec3 p=o_+d*t; float k=mod(floor(p.x*.8)+floor(p.z*.8),2.); h.c=mix(vec3(.045,.06,.19),vec3(.74,.76,.78),k); h.m=0; } }
  vec3 iv=1./d, a=(-1.-o_)*iv, b=(1.-o_)*iv, lo=min(a,b), hi=max(a,b); float n=max(max(lo.x,lo.y),lo.z), f=min(min(hi.x,hi.y),hi.z);
  if(n<f&&f>1e-3){ bool i=n<1e-3; float t=i?f:n; if(t<h.t){ h.t=t; vec3 p=o_+d*t, q=abs(p); vec3 g=q.x>q.y&&q.x>q.z?vec3(sign(p.x),0,0):q.y>q.z?vec3(0,sign(p.y),0):vec3(0,0,sign(p.z));
    h.n=i?-g:g; h.in_=i; vec2 u=abs(g.x)>.5?p.yz:abs(g.y)>.5?p.xz:p.xy; vec2 e=abs(fract((u+1.)*1.5)-.5); float st=1.-smoothstep(.415,.43,length(max(e-.33,0.))+.33);
    h.c=mix(vec3(.012),face(g),st); h.m=mat_==1?2:mat_==2?3:1; } }
  ball(o_,d,vec3(-2.15,-.25,.75),.75,2,vec3(.96,.72,.36),h); ball(o_,d,vec3(1.85,-.55,1.55),.45,3,vec3(1.),h); ball(o_,d,vec3(-.95,-.72,2.),.28,1,vec3(.75,.02,.04),h); ball(o_,d,vec3(2.7,-.2,-1.1),.8,1,vec3(.8),h);
  return h; }
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy); s=uint(px.x)*1973u+uint(px.y)*9277u+uint(frame)*26699u+1u; rnd(); rnd();
  vec2 uv=((gl_FragCoord.xy+vec2(rnd(),rnd())-.5)/res-.5+shift)*vec2(res.x/res.y,1.)*.78;
  vec3 d=normalize(fwd+right*uv.x+up*uv.y), p=eye, focus=p+d*length(eye)*.86; float a=rnd()*6.283, r=sqrt(rnd())*.035; p+=right*cos(a)*r+up*sin(a)*r; d=normalize(focus-p);
  vec3 L=vec3(0.), T=vec3(1.); bool spec=true;
  for(int i=0;i<7;i++){
    H h=hit(p,d); if(h.m<0){ L+=T*min(sky(d,spec),vec3(20.)); break; }
    p+=d*h.t;
    if(h.m==3){ float c=min(-dot(d,h.n),1.), e=h.in_?1.5:1./1.5, f=.04+.96*pow(1.-c,5.); vec3 q=refract(d,h.n,e); if(h.in_) T*=exp(-h.t*vec3(.12,.05,.03)); if(dot(q,q)<.01||rnd()<f){ d=reflect(d,h.n); p+=h.n*2e-3; } else { d=q; p-=h.n*2e-3; } spec=true; continue; }
    if(h.m==2){ vec3 col=h.c.r>.9&&h.c.g>.5?h.c:vec3(.93); if(mat_==1&&length(h.c)<.03) col=vec3(.05); d=normalize(reflect(d,h.n)+dir()*.015); T*=col; p+=h.n*2e-3; spec=true; continue; }
    float f=(h.m==1?.04:.025)+.96*pow(1.-max(-dot(d,h.n),0.),5.)*(h.m==1?.9:.5); p+=h.n*2e-3;
    if(rnd()<f){ d=normalize(reflect(d,h.n)+dir()*(h.m==1?.04:.12)); spec=true; continue; }
    T*=h.c; vec3 l=normalize(sun+dir()*.045); float k=dot(l,h.n); if(k>0.&&sun.y>0.&&hit(p,l).m<0) L+=T*k*mix(vec3(1.,.93,.82),vec3(1.,.5,.2),warm)*2.3;
    d=normalize(h.n+dir()*.999); spec=false;
    if(i>2){ float q=max(T.r,max(T.g,T.b)); if(rnd()>q) break; T/=q; }
  }
  if(any(isnan(L))||any(isinf(L))) L=vec3(0.);
  o=vec4(frame<1.?vec3(0.):texelFetch(prev,px,0).rgb,1.)+vec4(min(L,vec3(12.)),0.);
}`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D prev; uniform float n; out vec4 o;
void main(){ vec3 c=texelFetch(prev,ivec2(gl_FragCoord.xy),0).rgb/n; c*=.78; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

export function tracer(canvas, { note, mats, sun }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return false;
  const prog = (f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.); }'], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
  const A = prog(FRAG), B = prog(SHOW), U = (p, n) => gl.getUniformLocation(p, n), MAX = 1200;
  gl.bindVertexArray(gl.createVertexArray());
  let W = 0, H = 0, tex = [], fb = [], frame = 0, yaw = 0.62, pitch = 0.2, mat = 0, drag = null, pace = 0, scale = 1;
  const size = () => {
    const w = Math.max(2, Math.round(canvas.clientWidth * scale)), h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h; tex.forEach((t) => gl.deleteTexture(t));
    tex = [0, 1].map((i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, W, H, 0, gl.RGBA, gl.FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      fb[i] ||= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return t; });
    frame = 0;
  };
  const buttons = ['Stickers', 'Mirror', 'Glass'].map((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = t; b.setAttribute('aria-pressed', i === 0); b.onclick = () => { mat = i; frame = 0; buttons.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); }; mats.append(b); return b; });
  sun.oninput = () => { frame = 0; };
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw -= (e.clientX - drag[0]) * 0.006; pitch = Math.min(1.3, Math.max(-0.02, pitch + (e.clientY - drag[1]) * 0.005)); drag = [e.clientX, e.clientY]; frame = 0; });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });
  let last = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!canvas.seen) { last = 0; return; }
    // Slow machine: trace fewer pixels rather than stutter
    if (last) { pace = pace * 0.9 + (now - last) * 0.1; if (pace > 48 && scale > 0.4 && frame > 6) { scale *= 0.75; pace = 20; } } last = now;
    size(); if (frame >= MAX) return;
    const cp = Math.cos(pitch), wide = W > H, dist = wide ? 6.6 : 9.5, E = [Math.sin(yaw) * cp * dist, Math.sin(pitch) * dist + 0.05, Math.cos(yaw) * cp * dist], T = [0, -0.1, 0], f = E.map((v, i) => T[i] - v), fl = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / fl; });
    const rl = Math.hypot(f[2], f[0]), r = [-f[2] / rl, 0, f[0] / rl], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const h = 1 - sun.value / 100, el = 0.07 + h * 1.05, s = [Math.cos(el) * -0.62, Math.sin(el), Math.cos(el) * 0.78], a = frame & 1;
    gl.viewport(0, 0, W, H); gl.useProgram(A); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[a]); gl.bindTexture(gl.TEXTURE_2D, tex[1 - a]);
    gl.uniform2f(U(A, 'res'), W, H); gl.uniform3f(U(A, 'eye'), ...E); gl.uniform3f(U(A, 'right'), ...r); gl.uniform3f(U(A, 'up'), ...u); gl.uniform3f(U(A, 'fwd'), ...f); gl.uniform3f(U(A, 'sun'), ...s);
    gl.uniform1f(U(A, 'frame'), frame); gl.uniform1f(U(A, 'warm'), Math.pow(1 - h, 1.6)); gl.uniform1i(U(A, 'mat_'), mat); gl.uniform2f(U(A, 'shift'), wide ? 0.13 : 0, wide ? 0 : -0.16);
    gl.drawArrays(gl.TRIANGLES, 0, 3); frame++;
    gl.useProgram(B); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tex[a]); gl.uniform1f(U(B, 'n'), frame); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (frame % 10 === 0 || frame < 3) note.textContent = `${frame} samples per pixel`;
  };
  requestAnimationFrame(tick);
  return true;
}
