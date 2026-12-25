// Dibujo: la escena guarda color, luz, forma y distancia; una sola pasada la convierte en imprenta, lápiz, afiche o tinta.
import * as T from 'three';
const VS = `out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const SKY = `vec3 sky(vec2 p){float h=clamp(p.y,-.2,1.);vec3 c=mix(vec3(1.,.48,.22),vec3(.95,.16,.52),smoothstep(-.05,.22,h));c=mix(c,vec3(.36,.13,.78),smoothstep(.15,.5,h));return mix(c,vec3(.09,.06,.36),smoothstep(.45,.95,h));}`;
export class Look {
  constructor(r) {
    this.r = r; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, 0.1, 420); this.U = { sun: { value: new T.Vector3(-0.5, 0.62, -0.6).normalize() }, time: { value: 0 }, hero: { value: new T.Vector3() } };
    const o = { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter };
    this.g = new T.WebGLRenderTarget(4, 4, { count: 2, ...o, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }); this.b = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }));
    const fs = (fragmentShader, uniforms) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false }); const V = (v) => ({ value: v });
    this.blur = fs(`in vec2 u;uniform sampler2D t;uniform vec2 d;uniform float first;out vec4 o;void main(){vec3 s=vec3(0.);for(int i=-4;i<=4;i++){vec4 c=texture(t,u+d*float(i));s+=(first>.5?c.rgb*step(.5,c.a):c.rgb)*exp(-float(i*i)/8.);}o=vec4(s/5.,1.);}`, { t: V(null), d: V(new T.Vector2()), first: V(1) });
    this.fx = fs(`in vec2 u;out vec4 o;uniform sampler2D a,b,z,gl;uniform vec2 px,vw;uniform float near,far,time,tick,glitch,style,prev,wipe,hit,asp,pitch,yaw,dpr;uniform vec2 hitP;${SKY}
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float D(vec2 p){float d=texture(z,p).r;return near*far/(far-d*(far-near));}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float dots(vec2 f,float s,float a){vec2 q=fract(R(a)*f/s)-.5;return length(q)*1.41;}
float edge(vec2 p,float w,out float d0){vec2 e=px*w;vec4 c=texture(b,p);d0=D(p);float g=0.;for(int i=0;i<4;i++){vec2 k=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec4 q=texture(b,p+k*e);float dd=D(p+k*e)-d0;g=max(g,smoothstep(.05,.13,dd/d0));g=max(g,smoothstep(.45,.8,distance(q.xy,c.xy)*2.)*.85);g=max(g,step(.08,abs(q.w-c.w)));}return g*smoothstep(150.,40.,d0);}
vec3 print(vec2 p,vec2 f){float d;float e=edge(p,1.1,d);float far01=smoothstep(14.,90.,d);vec2 of=vec2(2.4,-.9)*px*mix(.25,1.9,far01)*(1.+hit*4.+glitch*5.);
 vec4 A=texture(a,p),B=texture(b,p);vec3 al=vec3(texture(a,p+of).r,A.g,texture(a,p-of).b);float L=B.z;vec3 sh=al*vec3(.34,.22,.62)+vec3(.03,.0,.09),md=al*vec3(.82,.68,.95),li=al*vec3(1.16,1.06,.98)+vec3(.05,.03,0.);float s=5.2*dpr,k=dots(f,s,.62);
 vec3 c=mix(sh,md,smoothstep(.0,.16,L*1.55-k*.62));c=mix(c,li,smoothstep(.0,.16,(L-.52)*2.6-k*.75));
 vec3 n=vec3(B.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float rim=pow(1.-n.z,2.2)*step(d,60.);c+=(n.x>0.?vec3(1.,.16,.5):vec3(0.,.75,1.))*smoothstep(.22,.3,rim)*.75;
 float hat=step(.72,fract((f.x+f.y)/(4.4*dpr)))*step(L,.13)*smoothstep(60.,20.,d);c=mix(c,vec3(.05,.03,.2),hat*.6);c=mix(c,al*1.12,smoothstep(.2,.8,A.a));
 vec3 S=sky(vec2(0.,pitch+(p.y-.5)*1.05));float sk=step(far*.96,d);vec2 mo=vec2((p.x-.5)*asp+sin(yaw)*1.7+.42,p.y-.76+pitch);if(sk>.5){c=S;float hd=dots(f,11.*dpr,.4);c+=vec3(.16,.05,.12)*step(hd,.75-p.y*.75+pitch);float m=length(mo);if(cos(yaw)>-.1){c=mix(c,vec3(1.,.93,.7),step(m,.115));c=mix(c,vec3(1.,.74,.42),step(m,.115)*step(hd,.9-(mo.x+.115)*5.));}
 }else{float fg=smoothstep(35.,190.,d);c=mix(c,S*.9+.05,fg*.86);}
 return mix(c,vec3(.045,.02,.16),e*(1.-sk));}
vec3 pencil(vec2 p,vec2 f){vec2 w=(vec2(N(f*.05/dpr+tick),N(f*.05/dpr+9.+tick))-.5)*px*3.5;float d,d2;float e=max(edge(p+w,1.,d),edge(p-w*1.6+px*1.5,1.,d2)*.6);vec4 A=texture(a,p),B=texture(b,p);float sk=step(far*.96,d);float l=dot(A.rgb,vec3(.3,.59,.11));float t=mix(clamp(B.z*.8+l*.35,0.,1.),1.,sk);t=mix(t,1.,smoothstep(50.,190.,d)*.75);vec2 h=f/dpr+w/px;float g=N(f*.7/dpr);
 float q=0.;q=max(q,step(t,.74)*smoothstep(.55,.8,sin((h.x+h.y)*.95)*.5+.5));q=max(q,step(t,.46)*smoothstep(.5,.8,sin((h.x-h.y*1.2)*.95)*.5+.5));q=max(q,step(t,.24)*smoothstep(.4,.7,sin((h.x*.2+h.y)*1.25)*.5+.5));vec3 pa=vec3(.955,.935,.88)-N(f*.35/dpr)*.05;vec3 c=mix(pa,vec3(.2,.19,.25),q*(.35+.5*g));c=mix(c,pa*mix(vec3(1.),A.rgb*1.15,.85),step(.9,B.w)*.6);return mix(c,vec3(.12,.11,.17),e*(.6+.4*g)*(1.-sk));}
vec3 poster(vec2 p,vec2 f){float d;vec2 q=(floor(f/(2.*dpr))+.5)*2.*dpr/vw;edge(q,1.,d);vec4 A=texture(a,q),B=texture(b,q);float l=dot(A.rgb,vec3(.3,.5,.2)),t=B.z*.65+l*.45;vec3 c=t>.62?vec3(1.,.85,.16):t>.36?vec3(1.,.27,.34):t>.17?vec3(.1,.35,.95):vec3(.07,.05,.24);if(d>far*.96){float r=length(vec2((p.x-.5)*asp,p.y-.34+pitch));c=step(.5,fract(r*7.-time*.12))>.5?vec3(1.,.93,.78):vec3(1.,.78,.45);}else c=mix(c,vec3(1.,.6,.5),step(75.,d)*.45);if(B.w>.9)c=t>.4?vec3(1.):t>.16?vec3(0.,.8,.95):vec3(.07,.05,.24);return mix(c,vec3(1.),step(.5,A.a)*.6);}
vec3 ink(vec2 p,vec2 f){float d;float e=edge(p,1.5,d);vec4 A=texture(a,p),B=texture(b,p);float n=N(f*.09/dpr)*.22+N(f*.6/dpr)*.1,l=dot(A.rgb,vec3(.3,.5,.2));float t=step(.4,B.z*.85+l*.28+n-.1);vec3 c=mix(vec3(.03,.02,.05),vec3(.96),t);if(d>far*.96)c=vec3(.03,.02,.05)+step(.93,N(vec2(f.x*.45+f.y*.1,f.y*.02+tick*40.)/dpr))*.35;else c=mix(c,vec3(.5),smoothstep(60.,170.,d)*.6);c=mix(c,vec3(1.)*(1.-t),e*.9);vec3 al=A.rgb;float red=step(.45,al.r-al.g)*step(.2,al.r-al.b);c=mix(c,vec3(.95,.05,.16),max(red,step(.5,A.a)*step(.4,al.r-al.b)));return c;}
vec3 St(float s,vec2 p,vec2 f){return s<.5?print(p,f):s<1.5?pencil(p,f):s<2.5?poster(p,f):ink(p,f);}
void main(){vec2 p=u;float ti=floor(time*12.);float gs=0.;if(glitch>.001){float y=floor(p.y*mix(10.,34.,H(vec2(ti,3.)))),r=H(vec2(y,ti));if(r<glitch*.75){p.x+=(H(vec2(ti,y))-.5)*.16*glitch;gs=r;}}
 if(hit>.01){vec2 q=p-hitP;p-=q*hit*.05;}
 vec2 f=p*vw;float s=style;if(wipe<1.){float w=dot(p-.5,vec2(.85,.5))+.5+(N(vec2(p.y*9.,ti))-.5)*.16;s=w<wipe*1.4-.2?style:prev;}
 if(glitch>.25&&gs>.0&&H(vec2(gs,ti))<.4)s=mod(s+1.+floor(H(vec2(gs*7.,ti))*3.),4.);
 vec3 c=St(s,p,f);if(s<.5)c+=texture(gl,p).rgb*vec3(.8,.7,.95)*.55;
 if(hit>.01){vec2 q=(u-hitP)*vec2(asp,1.);float an=atan(q.y,q.x),r=length(q);float k=step(.62,H(vec2(floor(an*18.),ti)))*step(.3+.35*H(vec2(floor(an*18.),ti+4.)),r);c=mix(c,s<.5||s>2.5?vec3(1.,.95,.6):vec3(.07,.05,.24),k*hit*.85);}
 c+=(H(f+fract(ti*.137)*91.)-.5)*.085;c*=1.-dot(u-.5,u-.5)*.45;o=vec4(c,1.);}`,
      { a: V(null), b: V(null), z: V(null), gl: V(null), px: V(new T.Vector2()), vw: V(new T.Vector2()), near: V(0.1), far: V(420), time: V(0), tick: V(0), glitch: V(0), style: V(0), prev: V(0), wipe: V(1), hit: V(0), asp: V(1), pitch: V(0), yaw: V(0), dpr: V(1), hitP: V(new T.Vector2(0.5, 0.5)) });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.fx); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.Camera(); r.autoClear = false; this.scale = 1;
  }
  // tinte: silueta de una sola tinta para los rastros del héroe
  mat(id, { map, tint, em = 0, alpha } = {}) {
    return new T.ShaderMaterial({ glslVersion: T.GLSL3, side: map ? T.DoubleSide : T.FrontSide, defines: { ...(map && { MAP: 1 }), ...(tint && { TINT: 1 }) }, uniforms: { ...this.U, id: { value: id }, map: { value: map || null }, tint: { value: new T.Color(tint || '#fff') }, al: { value: alpha ?? 1 }, emi: { value: em }, flash: { value: 0 } },
      vertexShader: `in vec3 color;in vec2 em;out vec3 c,n,w,wn;out vec2 e,t;void main(){c=color;e=em;t=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;wn=mat3(modelMatrix)*normal;n=normalMatrix*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader: `layout(location=0) out vec4 A;layout(location=1) out vec4 B;in vec3 c,n,w,wn;in vec2 e,t;uniform vec3 sun,tint,hero;uniform float id,time,al,emi,flash;uniform sampler2D map;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 N=normalize(wn),V=normalize(n);vec3 k=c;float em=max(e.x,emi),l=dot(N,sun)*.5+.5;l=l*l*1.15;
#ifdef MAP
k=texture(map,t).rgb;em=.85;l=.8;if(!gl_FrontFacing){k=vec3(.2,.13,.42);em=0.;l=.4;}
#else
if(e.y>.5&&e.y<1.5&&abs(N.y)<.5){vec2 g=abs(N.x)>.5?w.zy:w.xy;vec2 ce=vec2(1.7,2.5),i=floor(g/ce),q=fract(g/ce);float wi=step(.2,q.x)*step(q.x,.8)*step(.2,q.y)*step(q.y,.82);float r=H(i+floor(N.x*3.)+floor(w.x*.02)*7.);if(wi>.5){bool on=r>.52;k=on?(r>.86?vec3(.25,.95,1.):r>.74?vec3(1.,.5,.75):vec3(1.,.84,.38)):c*.3+vec3(.02,.02,.12);em=on?.62:0.;if(on&&q.y<.36&&H(i*3.1)>.6)k*=.55;}else{l*=1.-.45*step(q.y,.06);l*=mix(.55,1.,smoothstep(0.,26.,w.y));}}
if(e.y>1.5&&N.y>.5){vec2 q=abs(fract(w.xz/2.4)-.5);k*=1.-.22*step(.47,max(q.x,q.y));float s=length((w.xz-hero.xz)*vec2(1.,1.));if(hero.y>w.y-.3)l*=mix(.25,1.,smoothstep(.28,.42,s+max(0.,hero.y-w.y)*.02));}
#endif
#ifdef TINT
k=tint;em=.9;if(H(floor(gl_FragCoord.xy/3.))>al)discard;
#endif
k=mix(k,vec3(1.),flash);A=vec4(k,max(em,flash));B=vec4(V.xy*.5+.5,clamp(l,0.,1.),id);}` });
  }
  size(w, h) { const d = Math.min(devicePixelRatio, 1.5), k = Math.min(1, Math.sqrt(1.5e6 / (w * h * d * d))) * d * this.scale; this.r.setPixelRatio(k); this.r.setSize(w, h, false); const W = Math.floor(w * k), Hh = Math.floor(h * k); this.g.setSize(W, Hh); this.b.forEach((t) => t.setSize(W >> 2, Hh >> 2)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const u = this.fx.uniforms; u.px.value.set(1 / W, 1 / Hh); u.vw.value.set(W, Hh); u.asp.value = w / h; u.dpr.value = Math.max(0.8, Hh / 900); }
  style(n) { const u = this.fx.uniforms; if (u.style.value === n) return; u.prev.value = u.style.value; u.style.value = n; u.wipe.value = 0; u.glitch.value = Math.max(u.glitch.value, 0.7); }
  render(t, dt) {
    const u = this.fx.uniforms, r = this.r, d = new T.Vector3(); u.time.value = t; u.tick.value = Math.floor(t * 8) % 7; u.wipe.value = Math.min(1, u.wipe.value + dt * 2.6); u.glitch.value *= Math.exp(-dt * 5); u.hit.value *= Math.exp(-dt * 8); this.cam.getWorldDirection(d); u.pitch.value = d.y * 0.95; u.yaw.value = Math.atan2(d.x, d.z);
    r.setRenderTarget(this.g); r.setClearColor(0, 0); r.clear(); r.render(this.scene, this.cam);
    if (u.style.value < 0.5 || u.wipe.value < 1) { const b = this.blur.uniforms; this.q.material = this.blur; [[this.g.textures[0], 1, 1, 0], [this.b[0].texture, 0, 0, 1]].forEach(([tx, f, x, y], i) => { b.t.value = tx; b.first.value = f; b.d.value.set(x * 1.6 / this.b[0].width, y * 1.6 / this.b[0].height); r.setRenderTarget(this.b[i]); r.render(this.qs, this.qc); }); }
    this.q.material = this.fx; u.a.value = this.g.textures[0]; u.b.value = this.g.textures[1]; u.z.value = this.g.depthTexture; u.gl.value = this.b[1].texture; r.setRenderTarget(null); r.render(this.qs, this.qc);
  }
}
