// Dibujo: la escena guarda color, luz, forma y distancia; una sola pasada la convierte en imprenta, lápiz, afiche o tinta.
import * as T from 'three';
const VS = `out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const SKY = `vec3 sky(vec2 p){float h=clamp(p.y,-.2,1.);vec3 c=mix(vec3(1.,.48,.22),vec3(.95,.16,.52),smoothstep(-.05,.22,h));c=mix(c,vec3(.36,.13,.78),smoothstep(.15,.5,h));return mix(c,vec3(.09,.06,.36),smoothstep(.45,.95,h));}`;
export class Look {
  constructor(r) {
    this.r = r; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, 0.1, 420); this.U = { sun: { value: new T.Vector3(-0.5, 0.62, -0.6).normalize() }, time: { value: 0 }, hero: { value: new T.Vector3() }, blank: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) } };
    const o = { type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter };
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
 vec4 A=texture(a,p),B=texture(b,p);vec3 al=vec3(texture(a,p+of).r,A.g,texture(a,p-of).b);float L=B.z;vec3 sh=al*vec3(.34,.22,.62)+vec3(.03,.0,.09),md=al*vec3(.82,.68,.95),li=al*vec3(1.16,1.06,.98)+vec3(.05,.03,0.);float ch=step(.38,B.w)*step(A.a,.88);L=mix(L,L*.8+.2,ch);sh=mix(sh,al*vec3(.5,.42,.78)+vec3(.05,.02,.12),ch);float s=5.2*dpr,k=dots(f,s,.62);
 vec3 c=mix(sh,md,smoothstep(.0,.16,L*1.55-k*.62));c=mix(c,li,smoothstep(.0,.16,(L-.52)*2.6-k*.75));
 vec3 n=vec3(B.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float rim=pow(1.-n.z,2.2)*step(d,60.)*max(ch,1.-smoothstep(.45,.8,n.y));c+=(n.x>0.?vec3(1.,.16,.5):vec3(0.,.75,1.))*smoothstep(mix(.22,.15,ch),mix(.3,.24,ch),rim)*mix(.7,1.05,ch);
 float hat=step(.72,fract((f.x+f.y)/(4.4*dpr)))*step(L,.13)*smoothstep(60.,20.,d);c=mix(c,vec3(.05,.03,.2),hat*.6);c=mix(c,al*1.12,smoothstep(.2,.8,A.a));
 vec3 S=sky(vec2(0.,pitch+(p.y-.5)*1.05));float sk=step(far*.96,d);vec2 mo=vec2((p.x-.5)*asp+sin(yaw)*1.7+.42,p.y-.76+pitch);if(sk>.5){c=S;float hd=dots(f,11.*dpr,.4);c+=vec3(.16,.05,.12)*step(hd,.75-p.y*.75+pitch);float m=length(mo);if(cos(yaw)>-.1){c=mix(c,vec3(1.,.93,.7),step(m,.115));c=mix(c,vec3(1.,.74,.42),step(m,.115)*step(hd,.9-(mo.x+.115)*5.));}
 }else{float fg=smoothstep(35.,190.,d);c=mix(c,S*.9+.05,fg*.86);}
 return mix(c,vec3(.045,.02,.16),e*(1.-sk)*step(A.a,.88));}
vec3 pencil(vec2 p,vec2 f){vec2 w=(vec2(N(f*.05/dpr+tick),N(f*.05/dpr+9.+tick))-.5)*px*3.5;float d,d2;float e=max(edge(p+w,1.,d),edge(p-w*1.6+px*1.5,1.,d2)*.6);vec4 A=texture(a,p),B=texture(b,p);float sk=step(far*.96,d);float l=dot(A.rgb,vec3(.3,.59,.11));float t=mix(clamp(mix(B.z*.8+l*.35,l*1.25,step(.3,A.a)),0.,1.),1.,sk);t=min(1.,t+.24*step(.38,B.w)*step(B.w,.62));t=mix(t,1.,smoothstep(50.,190.,d)*.75);vec2 h=f/dpr+w/px;float g=N(f*.7/dpr);
 float q=0.;q=max(q,step(t,.74)*smoothstep(.55,.8,sin((h.x+h.y)*.95)*.5+.5));q=max(q,step(t,.46)*smoothstep(.5,.8,sin((h.x-h.y*1.2)*.95)*.5+.5));q=max(q,step(t,.24)*smoothstep(.4,.7,sin((h.x*.2+h.y)*1.25)*.5+.5));vec3 pa=vec3(.955,.935,.88)-N(f*.35/dpr)*.05;vec3 c=mix(pa,vec3(.2,.19,.25),q*(.35+.5*g));c=mix(c,pa*mix(vec3(1.),A.rgb*1.15,.85),step(.9,B.w)*.6);if(B.w>.78&&B.w<.86)c=mix(vec3(l),A.rgb,.35);return mix(c,vec3(.12,.11,.17),e*(.6+.4*g)*(1.-sk));}
vec3 poster(vec2 p,vec2 f){float d;float e=edge(p,1.6,d);vec4 A=texture(a,p),B=texture(b,p);float ch=step(.38,B.w)*step(A.a,.88)*step(d,60.),l=dot(A.rgb,vec3(.3,.5,.2)),t=B.z*.65+l*.45+(N(f*.35/dpr)-.5)*.05;vec3 nv=vec3(.07,.05,.24),c=t>.62?vec3(1.,.85,.16):t>.3?vec3(1.,.27,.34):t>.15?vec3(.1,.35,.95):nv;
 if(d>far*.96){float r=length(vec2((p.x-.5)*asp,p.y-.34+pitch));c=step(.5,fract(r*7.-time*.12))>.5?vec3(1.,.93,.78):vec3(1.,.78,.45);}else{if(A.a>.3&&ch<.5)c=l>.62?vec3(1.,.93,.78):l>.4?vec3(1.,.85,.16):l>.22?vec3(1.,.27,.34):nv;c=mix(c,vec3(1.,.6,.5),step(75.,d)*.45);}
 if(ch>.5){float k=B.z*.75+l*.35;c=B.w>.9?(k>.5?vec3(1.):k>.26?vec3(0.,.8,.95):nv):(k>.62?vec3(1.,.93,.78):k>.3?vec3(.1,.35,.95):nv);}float wd=step(.78,B.w)*step(B.w,.86);c=mix(c,vec3(1.),step(.88,A.a)*.7*(1.-wd));if(wd>.5)return A.rgb;return mix(c,nv,step(.35,e)*step(d,55.));}
vec3 ink(vec2 p,vec2 f){float d;float e=edge(p,1.5,d);vec4 A=texture(a,p),B=texture(b,p);float n=N(f*.09/dpr)*.22+N(f*.6/dpr)*.1,l=dot(A.rgb,vec3(.3,.5,.2));float t=step(.4,B.z*.85+l*.28+n-.1);vec3 c=mix(vec3(.03,.02,.05),vec3(.96),t);if(d>far*.96)c=vec3(.03,.02,.05)+step(.93,N(vec2(f.x*.45+f.y*.1,f.y*.02+tick*40.)/dpr))*.35;else c=mix(c,vec3(.5),smoothstep(60.,170.,d)*.6);c=mix(c,vec3(1.)*(1.-t),e*.9);if(B.w>.9)c=mix(vec3(.03,.02,.05),vec3(.96),step(.8,t*B.z+n*.6));vec3 al=A.rgb;float red=step(.45,al.r-al.g)*step(.2,al.r-al.b);c=mix(c,vec3(.95,.05,.16),max(red,step(.5,A.a)*step(.4,al.r-al.b)));return c;}
vec3 St(float s,vec2 p,vec2 f){return s<.5?print(p,f):s<1.5?pencil(p,f):s<2.5?poster(p,f):ink(p,f);}
void main(){vec2 p=u;float ti=floor(time*12.);float gs=0.;if(glitch>.001){float y=floor(p.y*mix(10.,34.,H(vec2(ti,3.)))),r=H(vec2(y,ti));if(r<glitch*.75){p.x+=(H(vec2(ti,y))-.5)*.16*glitch;gs=r;}}
 if(hit>.01){vec2 q=p-hitP;p-=q*hit*.05;}
 vec2 f=p*vw;float s=style;if(wipe<1.){float w=dot(p-.5,vec2(.85,.5))+.5+(N(vec2(p.y*9.,ti))-.5)*.16;s=w<wipe*1.4-.2?style:prev;}
 if(glitch>.5&&gs>.0&&H(vec2(gs,ti))<.4)s=mod(s+1.+floor(H(vec2(gs*7.,ti))*3.),4.);
 vec3 c=St(s,p,f);if(s<.5)c+=texture(gl,p).rgb*vec3(.8,.7,.95)*.55;
 if(hit>.01){vec2 q=(u-hitP)*vec2(asp,1.);float an=atan(q.y,q.x),r=length(q);float k=step(.66,H(vec2(floor(an*26.),ti)))*step(.42+.4*H(vec2(floor(an*26.),ti+4.)),r)*step(abs(fract(an*26.)-.5),clamp((r-.35)*.9,0.,.5));c=mix(c,s<.5||s>2.5?vec3(1.,.95,.6):vec3(.07,.05,.24),k*min(1.,hit*1.1)*.6);}
 c+=(H(f+fract(ti*.137)*91.)-.5)*.085;c*=1.-dot(u-.5,u-.5)*.45;o=vec4(c,1.);}`,
      { a: V(null), b: V(null), z: V(null), gl: V(null), px: V(new T.Vector2()), vw: V(new T.Vector2()), near: V(0.1), far: V(420), time: V(0), tick: V(0), glitch: V(0), style: V(0), prev: V(0), wipe: V(1), hit: V(0), asp: V(1), pitch: V(0), yaw: V(0), dpr: V(1), hitP: V(new T.Vector2(0.5, 0.5)) });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.fx); this.q.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.Camera(); r.autoClear = false; this.scale = 1;
  }
  // primero solo la profundidad de la ciudad: así cada píxel se pinta una vez
  draw() { const r = this.r; r.setRenderTarget(this.g); r.setClearColor(0, 0); r.clear(); if (this.pre && !this.noPre) r.render(this.pre, this.cam); r.render(this.scene, this.cam); }
  prepass(meshes) { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: `void main(){vec4 q=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*(viewMatrix*q);}`, fragmentShader: `layout(location=0) out vec4 A;layout(location=1) out vec4 B;void main(){A=B=vec4(0.);}`, colorWrite: false }); this.pre = new T.Scene(); for (const c of meshes) { const g = new T.BufferGeometry(); g.setAttribute('position', c.geometry.attributes.position); g.boundingSphere = c.geometry.boundingSphere; this.pre.add(new T.Mesh(g, m)); } }
  async warm() {
    const r = this.r, jobs = []; r.setRenderTarget(this.g); jobs.push(r.compileAsync(this.scene, this.cam)); for (const m of [this.blur, this.fx]) { this.q.material = m; r.setRenderTarget(m === this.fx ? null : this.b[0]); jobs.push(r.compileAsync(this.qs, this.qc)); } r.setRenderTarget(null); await Promise.all(jobs);
  }
  // tinte: silueta de una sola tinta para los rastros del héroe
  mat(id, { map, tint, em = 0, alpha, decal } = {}) {
    return new T.ShaderMaterial({ glslVersion: T.GLSL3, side: map ? T.DoubleSide : T.FrontSide, defines: { ...(map && { MAP: 1 }), ...(decal && { DECAL: 1 }), ...(tint && { TINT: 1 }) }, uniforms: { ...this.U, id: { value: id }, map: { value: map || null }, tint: { value: new T.Color(tint || '#fff') }, al: { value: alpha ?? 1 }, emi: { value: em }, flash: { value: 0 } },
      vertexShader: `in vec3 color;in vec2 em;out vec3 c,n,w,wn,v;out vec2 e,t;void main(){c=color;e=em;t=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;wn=mat3(modelMatrix)*normal;n=normalMatrix*normal;vec4 vv=viewMatrix*q;v=vv.xyz;gl_Position=projectionMatrix*(viewMatrix*q);}`,
      fragmentShader: `layout(location=0) out vec4 A;layout(location=1) out vec4 B;in vec3 c,n,w,wn,v;in vec2 e,t;uniform vec3 sun,tint,hero;uniform vec4 blank[6];uniform float id,time,al,emi,flash;uniform sampler2D map;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){return smoothstep(w,w*.4,abs(x));}
void main(){vec3 N=normalize(wn),V=normalize(n);vec3 k=c;float em=max(e.x,emi),l=dot(N,sun)*.5+.5,hh=0.,d=-v.z,near=smoothstep(55.,12.,d);l=l*l*1.15;
#ifdef MAP
vec4 mp=texture(map,t);if(mp.a<.5)discard;k=mp.rgb;em=emi>0.?emi:.85;l=.8;
#ifndef DECAL
if(!gl_FrontFacing){k=vec3(.2,.13,.42);em=0.;l=.4;}
#endif
#else
float kd=floor(e.y+.5);
if(kd==1.&&abs(N.y)<.5){em=0.;float sd=e.x,s1=fract(sd*7.31),s2=fract(sd*13.7);vec2 g=abs(N.x)>.5?w.zy:w.xy;float fh=3.3;vec2 ce=vec2(s1<.33?1.8:s1<.66?2.6:3.6,fh),i=floor(g/ce),q=fract(g/ce);float mar=s1<.66?.2:.08;
 vec2 br=g/vec2(.62,.24);br.x+=step(.5,fract(br.y*.5))*.5;vec2 bf=fract(br);float mo=max(smoothstep(.08,.02,min(bf.x,1.-bf.x)*.62/.24),smoothstep(.13,.04,min(bf.y,1.-bf.y)));float bk=s2>.45?1.:0.;float br1=H(floor(br));k*=mix(1.,(.8+.35*br1)*(1.-.45*mo),near*bk);hh-=mo*.02*bk*near;if(bk<.5){float pn=max(ln(fract(g.x/3.6)-.5,.012),ln(fract(g.y/fh)-.5,.012));k*=1.-.35*pn*near;hh-=pn*.02*near;}
 float gr=N2(g*vec2(.9,.16)+sd*40.);k*=.72+.42*gr;k=mix(k,k*.35,smoothstep(.6,.95,N2(vec2(g.x*2.6,g.y*.11)+sd*9.))*.55);
 if(w.y>4.6){bool wi=q.x>mar&&q.x<1.-mar&&q.y>.2&&q.y<.8;vec2 ei=vec2(min(q.x-mar,1.-mar-q.x)*ce.x,min(q.y-.2,.8-q.y)*fh);float ed=min(ei.x,ei.y);float r=H(i+floor(N.x*3.+N.z*7.)+floor(sd*97.));if(wi){bool on=r>.5;vec2 z=(q-vec2(mar,.2))/vec2(1.-2.*mar,.6);float fr=max(step(ed,.07),step(abs(z.x-.5)*ce.x,.035));vec3 lc=r>.86?vec3(.25,.95,1.):r>.74?vec3(1.,.5,.75):vec3(1.,.84,.38);
   if(on){k=lc*(.66+.4*z.y);if(near>0.){float f=H(i*3.1);float fu=f>.7?step(length((z-vec2(.3+f*.4,.42))*vec2(ce.x/2.,1.)),.13)+step(abs(z.x-.3-f*.4),.12)*step(z.y,.3):f>.4?step(z.y,.22+.1*step(.5,z.x)):step(.6+f*.5,abs(fract(z.x*7.)-.5)*2.)*step(.5,abs(z.x-.5)*2.);k=mix(k,lc*vec3(.35,.22,.42),min(1.,fu)*near);}em=.62;}else{k=c*.26+vec3(.02,.02,.12);float rf=N2(z*2.+i+v.xy*.05);k+=vec3(.35,.1,.45)*smoothstep(.5,.8,rf)*.5+step(abs(fract((z.x+z.y)*.9+r)-.5),.07)*.12;}
   k=mix(k,c*.45+vec3(.1,.08,.2),fr);em*=1.-fr;}else{float sl=step(.12,q.y)*step(q.y,.2)*step(mar-.05,q.x)*step(q.x,1.05-mar);k=mix(k,k*1.35+.08,sl);hh+=sl*.05*near;l*=1.-.4*step(q.y,.12)*step(.05,q.y)*step(mar,q.x)*step(q.x,1.-mar);}
  if(s2>.7){float co=ln(fract(g.y/(fh*5.))-.5,.03);k=mix(k,vec3(1.,.85,.69)*.9,co);hh+=co*.06;}}
 else{float bx=g.x/5.2,si=floor(bx),x=fract(bx),sh=H(vec2(si,sd*31.));vec3 sc=sh<.25?vec3(1.,.17,.5):sh<.5?vec3(0.,.78,.95):sh<.75?vec3(1.,.82,.12):vec3(1.,.48,.18);k=c*.4;if(x>.06&&x<.94){if(w.y>3.05&&w.y<4.2){float st=step(.5,fract(g.x*1.5));k=sh>.5?mix(sc,vec3(1.,.96,.9),st):sc;em=sh>.5?0.:.55;if(sh<=.5){float ty=step(.3,H(floor(vec2(g.x*3.2,w.y))+si))*step(abs(w.y-3.62),.26)*step(.25,fract(g.x*3.2))*step(.14,x)*step(x,.86);k=mix(k,vec3(.08,.03,.2),ty);}}else if(w.y<3.05&&w.y>.55){if(sh>.86||sh<.1){k=vec3(.5,.45,.62)*(.75+.35*step(.5,fract(w.y*4.)));float gt=step(.52,N2(g*1.5+sd*50.))*step(N2(g*1.5+sd*50.),.6);k=mix(k,sc,gt);}else{float fr=step(abs(fract(x*2.)-.5),.47);k=mix(c*.3,sc*.35+vec3(.75,.6,.4),fr);em=.42*fr;float o=step(w.y,1.2+.7*H(vec2(floor(g.x*2.3),si)))*step(.18,fract(g.x*2.3));k=mix(k,sc*vec3(.4,.3,.5),o*fr);}}}
  vec2 pg=vec2(floor(g.x/1.1),floor(w.y/1.5));float pr=H(pg+sd*20.);vec2 pf=fract(vec2(g.x/1.1,w.y/1.5));if(pr>.88&&x<.06){k=vec3(.95);}}
 l*=mix(.5,1.,smoothstep(0.,20.,w.y));}
else if((kd==2.||kd==1.)&&N.y>.5){em=0.;l*=.7;vec2 g=w.xz;float gv=H(floor(g*22.)),p1=N2(g*.55),p2=N2(g*2.2+7.);k=mix(vec3(.21,.18,.4),k*.62,.3);k*=mix(1.,.7+.5*gv,near)*(.62+.6*p1)*(.85+.3*p2);vec2 q=abs(fract(g/vec2(3.,1.5)+vec2(step(.5,fract(g.y/3.))*.5,0.))-.5);float se=smoothstep(.478,.492,max(q.x,q.y*1.0));k*=1.-.45*se*near;k+=vec3(.1,.07,.16)*smoothstep(.44,.475,max(q.x,q.y))*(1.-se)*near;float ps=H(floor(g/vec2(3.,1.5)+vec2(step(.5,fract(g.y/3.))*.5,0.)));k*=.86+.28*ps;hh-=se*.02*near;float cr=smoothstep(.035,.0,abs(N2(g*.9+3.)-.5))*smoothstep(.45,.6,p1);k*=1.-.5*cr*near;
 float pq0=N2(g*.33+21.)+.07*p2,pu=smoothstep(.63,.655,pq0);{vec3 vd=normalize(w-cameraPosition);vec2 rp=vec2(N2(g*1.7+time*.5),N2(g*1.7+9.-time*.4))-.5;float ry=clamp(-vd.y+rp.x*.16,0.,1.),fr=pow(1.-ry,3.);vec3 S=mix(vec3(1.,.5,.3),vec3(.93,.2,.55),smoothstep(0.,.2,ry));S=mix(S,vec3(.32,.14,.75),smoothstep(.14,.5,ry));k=mix(k,S*.6,(1.-pu)*fr*.12);float wn=step(.55,H(floor(vec2(atan(vd.x,vd.z)*26.+rp.y*2.,ry*34.))))*step(ry,.3)*step(.3,N2(vec2(atan(vd.x,vd.z)*5.,2.)));S=mix(S,vec3(.12,.07,.35)+wn*vec3(1.,.8,.35),smoothstep(.34,.12,ry)*step(.35,N2(vec2(atan(vd.x,vd.z)*7.,5.)))*.85);k=mix(k,S*.8,pu*(.35+.55*fr));l=mix(l,.62,pu*.85);k+=vec3(.5,.4,.6)*smoothstep(.018,.0,abs(pq0-.645))*near*.5;}
 float pt=step(.93,H(floor(g/7.)+3.));vec2 pq=fract(g/7.)*7.-3.5;float sp=smoothstep(.1,.0,length(pq)-1.2-.5*N2(vec2(atan(pq.y,pq.x)*2.6,3.)));k=mix(k,H(floor(g/7.))>.5?vec3(1.,.17,.5):vec3(0.,.78,.95),pt*sp*.8);}
else if(kd==3.&&N.y>.5){vec2 g=w.xz+7.,b=mod(g,46.);bool sx=b.x<14.,sz=b.y<14.;float gv=H(floor(w.xz*18.)),p1=N2(w.xz*.4);k=vec3(.17,.12,.34)*(.8+.25*gv*near)*(.75+.4*p1);bool sw=(!sx&&!sz);vec2 r=abs(b-7.);
 if(sw){k=vec3(.42,.32,.6)*(.8+.25*p1);vec2 q=abs(fract(w.xz/1.6)-.5);k*=1.-.35*smoothstep(.47,.49,max(q.x,q.y));}else if(sx!=sz){float a=sx?r.x:r.y,al=sx?b.y:b.x;if(a>4.6){k=vec3(.42,.32,.6)*(.8+.25*p1);vec2 q=abs(fract(w.xz/1.6)-.5);k*=1.-.35*smoothstep(.47,.49,max(q.x,q.y));}else{k=mix(k,vec3(1.,.85,.2),step(a,.11)*step(.45,fract(al/4.)));if(al<18.||al>42.)k=mix(k,vec3(.95),step(.5,fract((sx?b.x:b.y)/1.1))*(al>14.5&&al<17.5||al>42.5&&al<45.5?1.:0.));}if(abs(a-4.6)<.1)k=vec3(1.,.85,.69);}
 float pu=smoothstep(.55,.62,N2(w.xz*.22+5.));k=mix(k,vec3(.95,.28,.55)*.7+vec3(.1,.3,.4)*N2(w.xz*vec2(.3,2.5)+time*.4),pu*.55);l=mix(l,.62,.6);}
else if(kd==4.){float n1=N2(w.xy*3.+w.z*2.),n2=N2(vec2(w.x+w.z,w.y)*vec2(9.,1.2));k*=.78+.35*n1;k=mix(k,vec3(.55,.24,.12),smoothstep(.66,.85,n2)*.7);hh+=ln(fract((abs(N.y)>.5?w.x:w.y)*1.3)-.5,.08)*.015*near;}
else if(kd==5.){float pl=(abs(N.x)>.5?w.z:w.x)*3.;k*=.7+.35*H(vec2(floor(pl),3.))+.1*N2(vec2(pl*3.,w.y*2.));hh-=ln(fract(pl)-.5,.06)*.02*near;}
if(N.y>.5&&hero.y>w.y-.3){float s=length(w.xz-hero.xz);l*=mix(.25,1.,smoothstep(.28,.42,s+max(0.,hero.y-w.y)*.02));}
for(int i=0;i<6;i++){vec4 z=blank[i];if(z.z>0.){float r=length(w.xz-z.xy)+(N2(w.xz*.35)-.5)*5.+(N2(vec2(w.x+w.z,w.y)*.5)-.5)*3.;float a=smoothstep(z.z,z.z-1.2,r)*z.w;float lu=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(.97,.955,.93)*(.86+.22*smoothstep(.15,.7,lu)),a);em*=1.-a*.92;l=mix(l,l*.35+.62,a);k=mix(k,vec3(1.,.1,.35),smoothstep(1.3,.2,abs(r-z.z))*z.w);}}
#endif
#ifdef TINT
k=tint;em=.9;if(fract((gl_FragCoord.x+gl_FragCoord.y)/9.)>al)discard;
#endif
if(near>0.&&hh!=0.){vec3 dx=dFdx(v),dy=dFdy(v);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,V),r2=cross(V,dx);float dt=dot(dx,r1);V=normalize(abs(dt)*V-clamp(sign(dt)*(hx*r1+hy*r2),-abs(dt)*.5,abs(dt)*.5));float l2=dot((vec4(V,0.)*viewMatrix).xyz,sun)*.5+.5;l=mix(l,l*(.45+l2*.9),.7);}
k=mix(k,vec3(1.),flash);A=vec4(k,max(em,flash));B=vec4(V.xy*.5+.5,clamp(l,0.,1.),id);}` });
  }
  size(w, h, fk) { const d = Math.min(devicePixelRatio, 1.5), k = fk || Math.min(1, Math.sqrt(1.5e6 / (w * h * d * d))) * d * this.scale; this.r.setPixelRatio(k); this.r.setSize(w, h, false); const W = Math.floor(w * k), Hh = Math.floor(h * k); this.g.setSize(W, Hh); this.b.forEach((t) => t.setSize(W >> 2, Hh >> 2)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const u = this.fx.uniforms; u.px.value.set(1 / W, 1 / Hh); u.vw.value.set(W, Hh); u.asp.value = w / h; u.dpr.value = Math.max(0.8, Hh / 900); }
  style(n) { const u = this.fx.uniforms; if (u.style.value === n) return; u.prev.value = u.style.value; u.style.value = n; u.wipe.value = 0; u.glitch.value = Math.max(u.glitch.value, 0.7); }
  render(t, dt) {
    const u = this.fx.uniforms, r = this.r, d = new T.Vector3(); u.time.value = t; u.tick.value = Math.floor(t * 8) % 7; u.wipe.value = Math.min(1, u.wipe.value + dt * 2.6); u.glitch.value *= Math.exp(-dt * 5); u.hit.value *= Math.exp(-dt * 8); this.cam.getWorldDirection(d); u.pitch.value = d.y * 0.95; u.yaw.value = Math.atan2(d.x, d.z);
    this.draw();
    if (u.style.value < 0.5 || u.wipe.value < 1) { const b = this.blur.uniforms; this.q.material = this.blur; [[this.g.textures[0], 1, 1, 0], [this.b[0].texture, 0, 0, 1]].forEach(([tx, f, x, y], i) => { b.t.value = tx; b.first.value = f; b.d.value.set(x * 1.6 / this.b[0].width, y * 1.6 / this.b[0].height); r.setRenderTarget(this.b[i]); r.render(this.qs, this.qc); }); }
    this.q.material = this.fx; u.a.value = this.g.textures[0]; u.b.value = this.g.textures[1]; u.z.value = this.g.depthTexture; u.gl.value = this.b[1].texture; r.setRenderTarget(null); r.render(this.qs, this.qc);
  }
}
