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
bool clear(vec3 c, float r, vec3 o_, vec3 d){ vec3 p=o_-c; float b=dot(p,d), q=b*b-dot(p,p)+r*r; return q<0.||sqrt(q)-b<1e-3; }
// Is the sun visible from here? Cheaper than a full hit
bool lit(vec3 o_, vec3 d){ vec3 iv=1./d, a=(-1.-o_)*iv, b=(1.-o_)*iv, lo=min(a,b), hi=max(a,b); float n=max(max(lo.x,lo.y),lo.z), f=min(min(hi.x,hi.y),hi.z);
  return !(n<f&&f>1e-3)&&clear(vec3(-2.15,-.25,.75),.75,o_,d)&&clear(vec3(1.85,-.55,1.55),.45,o_,d)&&clear(vec3(-.95,-.72,2.),.28,o_,d)&&clear(vec3(2.7,-.2,-1.1),.8,o_,d); }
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
  vec3 L=vec3(0.), T=vec3(1.); bool spec=true; float mark=0.;
  for(int i=0;i<7;i++){
    H h=hit(p,d); if(i==0) mark=h.m<0?0.:1.+dot(h.c,vec3(3.,5.,7.))+dot(h.n,vec3(2.,3.,4.))+float(h.m)*2.+h.t*.25; if(h.m<0){ L+=T*min(sky(d,spec),vec3(20.)); break; }
    p+=d*h.t;
    if(h.m==3){ float c=min(-dot(d,h.n),1.), e=h.in_?1.5:1./1.5, f=.04+.96*pow(1.-c,5.); vec3 q=refract(d,h.n,e); if(h.in_) T*=exp(-h.t*vec3(.12,.05,.03)); if(dot(q,q)<.01||rnd()<f){ d=reflect(d,h.n); p+=h.n*2e-3; } else { d=q; p-=h.n*2e-3; } spec=true; continue; }
    if(h.m==2){ vec3 col=h.c.r>.9&&h.c.g>.5?h.c:vec3(.93); if(mat_==1&&length(h.c)<.03) col=vec3(.05); d=normalize(reflect(d,h.n)+dir()*.015); T*=col; p+=h.n*2e-3; spec=true; continue; }
    float f=(h.m==1?.04:.025)+.96*pow(1.-max(-dot(d,h.n),0.),5.)*(h.m==1?.9:.5); p+=h.n*2e-3;
    if(rnd()<f){ d=normalize(reflect(d,h.n)+dir()*(h.m==1?.04:.12)); spec=true; continue; }
    T*=h.c; vec3 l=normalize(sun+dir()*.045); float k=dot(l,h.n); if(k>0.&&sun.y>0.&&lit(p,l)) L+=T*k*mix(vec3(1.,.93,.82),vec3(1.,.5,.2),warm)*2.3;
    d=normalize(h.n+dir()*.999); spec=false;
    if(i>2){ float q=max(T.r,max(T.g,T.b)); if(rnd()>q) break; T/=q; }
  }
  if(any(isnan(L))||any(isinf(L))) L=vec3(0.);
  o=(frame<1.?vec4(0.):texelFetch(prev,px,0))+vec4(min(L,vec3(12.)),mark);
}`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D prev; uniform float n; out vec4 o;
// While there are few samples, borrow from neighbours that belong to the same surface
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), top=textureSize(prev,0)-1; vec4 m=texelFetch(prev,p,0)/n; vec3 c=m.rgb; float k=clamp(1.-n/32.,0.,1.);
  if(k>0.){ vec3 a=c/(1.+c); float w=1.; c=a; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; vec4 q=texelFetch(prev,clamp(p+ivec2(x,y),ivec2(0),top),0)/n; float g=k*exp(-float(x*x+y*y)*.14)*exp(-abs(q.a-m.a)*6.); c+=q.rgb/(1.+q.rgb)*g; w+=g; } c/=w; c=c/max(vec3(1.)-c,vec3(.02)); } c*=.78; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;

export function tracer(canvas, { note, mats, sun }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return false;
  // Compiling can take seconds on some machines. Start both, let the driver work in its own thread, and ask only when it is done
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const prog = (f) => { const p = gl.createProgram(); p.s = [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.); }'], [gl.FRAGMENT_SHADER, f]].map(([t, c]) => { const h = gl.createShader(t); gl.shaderSource(h, c); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return p; };
  const A = prog(FRAG), B = prog(SHOW), at = new Map(), U = (p, n) => { const k = (p === A ? 'a' : 'b') + n; if (!at.has(k)) at.set(k, gl.getUniformLocation(p, n)); return at.get(k); }, MAX = 1200;
  let ready = false;
  const check = () => {
    if (par && !(gl.getProgramParameter(A, par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(B, par.COMPLETION_STATUS_KHR))) return false;
    for (const p of [A, B]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(p.s.map((h) => gl.getShaderInfoLog(h)).join('')); note.textContent = 'This graphics card said no'; ready = null; return false; }
    return ready = true;
  };
  gl.bindVertexArray(gl.createVertexArray());
  let W = 0, H = 0, tex = [], fb = [], frame = 0, yaw = 0.62, pitch = 0.2, mat = 0, drag = null, passes = 1, fence = null, sent = 0, scale = Math.min(1, Math.sqrt(9e5 / (innerWidth * innerHeight)));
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
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (ready === null) return; if (!ready && !check()) return;
    if (!canvas.seen) return;
    // Wait for the card to finish the last batch, and see how long it took: fast card, more samples each time; slow card, fewer pixels
    if (fence) {
      const st = gl.getSyncParameter(fence, gl.SYNC_STATUS); if (st !== gl.SIGNALED && now - sent < 1500) return;
      const cost = now - sent; gl.deleteSync(fence); fence = null;
      if (cost < 22) passes = Math.min(16, passes * 2); else if (cost > 36 && passes > 1) passes >>= 1; else if (cost > 70 && passes === 1 && scale > 0.45 && frame < 16 && !drag) scale *= 0.75;
    }
    size(); if (frame >= MAX) return;
    const cp = Math.cos(pitch), wide = W > H, dist = wide ? 6.6 : 9.5, E = [Math.sin(yaw) * cp * dist, Math.sin(pitch) * dist + 0.05, Math.cos(yaw) * cp * dist], T = [0, -0.1, 0], f = E.map((v, i) => T[i] - v), fl = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / fl; });
    const rl = Math.hypot(f[2], f[0]), r = [-f[2] / rl, 0, f[0] / rl], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const h = 1 - sun.value / 100, el = 0.07 + h * 1.05, s = [Math.cos(el) * -0.62, Math.sin(el), Math.cos(el) * 0.78], go = Math.min(passes, MAX - frame);
    gl.viewport(0, 0, W, H); gl.useProgram(A);
    gl.uniform2f(U(A, 'res'), W, H); gl.uniform3f(U(A, 'eye'), ...E); gl.uniform3f(U(A, 'right'), ...r); gl.uniform3f(U(A, 'up'), ...u); gl.uniform3f(U(A, 'fwd'), ...f); gl.uniform3f(U(A, 'sun'), ...s);
    gl.uniform1f(U(A, 'warm'), Math.pow(1 - h, 1.6)); gl.uniform1i(U(A, 'mat_'), mat); gl.uniform2f(U(A, 'shift'), wide ? 0.13 : 0, wide ? 0 : -0.16);
    let a = 0; for (let k = 0; k < go; k++) { a = frame & 1; gl.bindFramebuffer(gl.FRAMEBUFFER, fb[a]); gl.bindTexture(gl.TEXTURE_2D, tex[1 - a]); gl.uniform1f(U(A, 'frame'), frame); gl.drawArrays(gl.TRIANGLES, 0, 3); frame++; }
    gl.useProgram(B); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tex[a]); gl.uniform1f(U(B, 'n'), frame); gl.drawArrays(gl.TRIANGLES, 0, 3);
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); sent = now;
    note.textContent = `${frame} samples per pixel`;
  };
  requestAnimationFrame(tick);
  return true;
}
