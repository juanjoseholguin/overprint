// Personajes: malla con huesos, traje dibujado en el shader y capa con física de tela.
import * as T from 'three';
export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'sL', 'eL', 'hL', 'sR', 'eR', 'hR', 'tL', 'kL', 'fL', 'tR', 'kR', 'fR'], PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
const KIND = { hero: 0, blank: 1, carton: 2, tachon: 3, moire: 4, guillotina: 5, editor: 6, civil: 7, carmen: 7, lia: 7 }, G = {};
export async function load(name) {
  if (G[name]) return G[name]; const rs = await fetch(`/m/${name}.gz.bin`), b = await new Response(rs.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; const take = (C, k) => { const a = new C(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  const g = new T.BufferGeometry(), p = take(Int16Array, h.n * 3), nn = take(Int8Array, h.n * 3), w = take(Uint8Array, h.n * 2), bi = take(Uint8Array, h.n * 2), t = take(Uint8Array, h.n * 4), ix = take(h.n > 65535 ? Uint32Array : Uint16Array, h.i);
  const f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 10000; g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3, true)); g.setAttribute('sw', new T.BufferAttribute(w, 2, true)); g.setAttribute('si', new T.BufferAttribute(bi, 2)); g.setAttribute('tg', new T.BufferAttribute(t, 4, true)); g.setIndex(new T.BufferAttribute(ix, 1));
  const J = h.J.map((v) => new T.Vector3(...v)), off = J.map((v, i) => { if (PAR[i] < 0) return v.clone(); const d = v.clone().sub(J[PAR[i]]); return d.applyAxisAngle(new T.Vector3(0, 0, 1), -h.A[PAR[i]]); }), inv = J.map((v, i) => new T.Matrix4().compose(v, new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), h.A[i]), new T.Vector3(1, 1, 1)).invert());
  return (G[name] = { name, g, J, off, inv, cape: h.cape });
}
const NOISE = `float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float dots(vec2 p,float s,float r){vec2 q=fract(mat2(.8,-.6,.6,.8)*p*s)-.5;return smoothstep(r+.06,r-.06,length(q));}
float ln(float x,float w){return smoothstep(w,w*.35,abs(x));}`;
const SKIN = [
// héroe: índigo tejido, un brazo cian y otro magenta, marca de registro en el pecho
`float ax=abs(p.x),side=sign(p.x);vec2 d2=vec2(ax-.19,p.y-1.465);float al=dot(d2,vec2(.8305,-.557)),ac=dot(d2,vec2(.557,.8305));bool arm=ax>.2&&al>.02&&p.y>.95;
vec3 cy=vec3(0.,.72,.95),mg=vec3(1.,.13,.46),ye=vec3(1.,.78,.08),nv=vec3(.13,.14,.47),bk=vec3(.055,.04,.17);
vec2 q=arm?vec2(al,atan(p.z+.02,ac)*.05):vec2(atan(p.x,p.z)*.14,p.y);float we=sin(q.x*900.)*sin(q.y*900.);hh+=we*.00016;k=nv*(1.+.1*we);
if(!arm&&p.y>.9){float sp=smoothstep(.004,-.004,abs(ax-.118-.05*sin((p.y-1.05)*6.))-.03);k=mix(k,bk,sp);hh-=ln(ax-.088-.05*sin((p.y-1.05)*6.),.004)*.0015;hh-=ln(p.x,.003)*.0012*step(0.,p.z);
 vec2 e=vec2(p.x,p.y-1.4);if(p.z>.02){vec2 e1=e-vec2(.0065,.004),e2=e+vec2(.0065,.004);
#define RG(v) max(max(ln(length(v)-.047,.0065),ln(length(v)-.022,.004)),max(ln(v.x,.0048)*step(abs(v.y),.078),ln(v.y,.0048)*step(abs(v.x),.078)))
  k=mix(k,cy,RG(e1));k=mix(k,mg,RG(e2));float w=RG(e);k=mix(k,vec3(1.),w);em=max(em,w*.75);}
 else{float y=p.y-1.3;k=mix(k,mg*.8,ln(abs(ax-.02)-y*.25,.01)*step(0.,y));}
 float dt=dots(vec2(p.x,p.y),95.,.42*smoothstep(1.32,1.06,p.y));k=mix(k,mix(cy,mg,smoothstep(-.1,.1,p.x))*.75,dt*step(1.02,p.y)*(1.-sp));}
if(arm){vec3 a=side>0.?cy:mg;float s1=smoothstep(.035,.045,al-ac*.4),s2=smoothstep(.2,.205,al);k=mix(k,a*(.9+.1*we),s1*(1.-s2));float dt=dots(vec2(al,q.y),110.,.5*smoothstep(.1,.24,al));k=mix(k,bk,dt*s1);k=mix(k,vec3(1.),ln(al-.045-ac*.4,.005));k=mix(k,bk,smoothstep(.5,.51,al));}
if(p.y<.9&&!arm){float th=p.y-.47,sd=ln(ax-.145-.02*sin(p.y*9.),.012)*step(.5,p.y);k=mix(k,side>0.?cy:mg,sd);hh-=sd*.001;k=mix(k,bk,smoothstep(.006,-.006,ax-.075+abs(p.z)*.2)*step(.55,p.y));float dt=dots(vec2(atan(p.x-side*.12,p.z)*.07,p.y),100.,.45*smoothstep(.78,.5,p.y));k=mix(k,bk,dt);k=mix(k,bk,step(p.y,.13)*.8);if(p.y<.045)k=vec3(.92);}
if(p.y>1.53&&!arm){k=bk*(1.+.3*we);hh-=ln(p.x,.0025)*.001;float ch=ln(p.y-1.655+ax*.5,.004)*step(0.,p.z);hh-=ch*.0018;}
{float mt=T.x;vec3 m=bk*1.5;if(arm){m=mix(bk,side>0.?cy*.55:mg*.55,.55);hh-=ln(fract(al*14.)-.5,.12)*.0012;m=mix(m,vec3(1.),ln(al-.385,.0035)+ln(al-.53,.0035));}else if(p.y>.95&&p.y<1.2){m=ye;hh-=ln(fract(atan(p.x,p.z)*4.)-.5,.06)*.001;if(p.z>.09&&ax<.04){m=vec3(.95);vec2 b=vec2(p.x,p.y-1.082);m=mix(m,bk,ln(length(b)-.014,.004)+ln(b.x,.0025)+ln(b.y,.0025));}}else if(ax>.2){m=mg*.85;m=mix(m,ye,ln(fract((p.y-1.46+ax*.4)*24.)-.08,.1));}
 else{m=side>0.?cy*.62:mg*.62;float s=ln(fract(p.y*20.)-.5,.1)*step(.1,p.y)*step(p.y,.42);hh-=s*.0016;m=mix(m,bk,step(.03,p.z)*step(abs(ax-.13),.016)*step(.16,p.y));if(p.y<.05)m=vec3(.93);}
 float sc=N(p.xy*vec2(40.,160.)+p.z*70.);m*=.86+.2*sc;k=mix(k,m,mt);sp0=mix(sp0,.55,mt);}
{vec3 h=ye*(.86+.22*N(q*vec2(60.,90.)));float st=sin((p.x+p.y*1.2+p.z)*700.);hh+=st*.00014*T.y;h*=1.+.05*st;h=mix(h,vec3(1.,.42,.05),dots(vec2(atan(p.x,p.z)*.13,p.y),85.,.5*smoothstep(1.72,1.5,p.y)));if(p.y>1.56){float rim=length(vec2(p.x/.074,(p.y-1.706)/.112));h=mix(h,bk,smoothstep(1.32,1.28,rim)*step(0.,p.z));h=mix(h,vec3(1.),ln(rim-1.33,.03)*step(0.,p.z));h=mix(h,bk,ln(p.x,.007)*step(p.z,0.));}k=mix(k,h,T.y);}
if(p.y>1.6&&p.z>.03&&ax<.09){float u=ax-.04,w=p.y-1.722-u*.42;float ey=max(abs(u)-.031,max(w-.0165-u*.12,-w-.0125+u*.1));if(ey<.0055)k=bk*.5;if(ey<0.){k=vec3(1.);em=1.;}}if(T.w>.5){if(p.y>1.5){}else{float c=mod(floor(atan(p.x,p.z)*2.6+9.),3.);k=c<1.?cy:c<2.?mg:ye;em=.35;}}`,
// oficinista en blanco
`float n=N(p.xy*70.)*.6+N(p.yz*160.)*.4;float ax=abs(p.x);k=vec3(.9,.87,.8)*(.9+.12*n);hh+=n*.0007;vec3 c=vec3(.965,.945,.9);float fo=N(vec2(p.x*9.+p.z*7.,p.y*3.));hh+=smoothstep(.45,.55,fo)*.0025;c*=.86+.18*fo;c=mix(c,vec3(.55,.62,.78),ln(fract(p.y*27.)-.5,.055)*.65);c=mix(c,vec3(.95,.3,.38),ln(p.x-.092,.0025)*step(0.,p.z)*step(.8,p.y));if(p.y<.95){c=vec3(.42,.42,.52)*(.8+.3*fo);c=mix(c,vec3(.6,.6,.72),ln(fract((ax+p.z*.3)*36.)-.5,.08));}k=mix(k,c,T.y);k=mix(k,vec3(.93,.12,.2)*(.8+.3*step(.5,fract((p.y+p.x)*26.))),T.x);
if(p.y>1.5&&T.x<.5){float a=atan(p.x,p.z)*.1,y=p.y-1.63;k=vec3(.96,.94,.89)*(.93+.1*n);if(p.z>0.){float s=0.;vec2 v=vec2(p.x,y);float r=length(v),an=atan(v.y,v.x);s=ln(fract(r*42.-an*.159+tk*.31)-.5,.16)*step(r,.052+.012*N(vec2(an*2.,tk)));k=mix(k,vec3(.06,.04,.14),s);}}if(p.y<.1)k=vec3(.1,.08,.16);`,
// cartón corrugado
`float n=N(p.xy*60.)*.5+N(p.zy*130.)*.5,ax=abs(p.x);k=vec3(.77,.52,.29)*(.82+.25*n);float fl=sin((abs(No.x)>.6?p.z:p.x)*420.);hh+=fl*.0005+n*.0008;k*=1.+.06*fl;k=mix(k,k*.45,smoothstep(.62,.8,N(p.xy*7.+p.z*5.))*.5);float e=N(p.xy*20.+3.);
if(p.z>.1){vec2 v=p.xy-vec2(-.15,1.52);if(abs(v.x)<.1&&abs(v.y)<.085){float a=max(ln(v.x-.045,.012),ln(v.x+.045,.012))*step(abs(v.y),.05);float hd=step(abs(abs(v.x)-.045),.03*(1.-smoothstep(.03,.062,v.y)))*step(.028,v.y)*step(v.y,.066);k=mix(k,vec3(.85,.08,.13),max(max(a,hd),ln(v.y+.066,.009)*step(abs(v.x),.085))*step(.3,e));}}
float tp=max(ln(p.x-.02,.045)*step(1.1,p.y)*step(p.y,2.),ln(p.y-1.21,.035));k=mix(k,vec3(.94,.83,.52)*(.9+.2*N(p.xy*vec2(9.,90.))),step(.5,tp)*.9);k=mix(k,vec3(.95,.93,.88)*(.8+.3*n),T.z);k=mix(k,vec3(.14,.1,.22),T.x);if(T.w>.5){k=vec3(1.,.16,.3);em=1.;}`,
// tachón: rayones de tinta que nunca se quedan quietos
`float a=N(vec2(p.x*34.+p.y*21.,p.y*13.-p.z*30.)+tk*1.7),b=N(vec2(p.x*60.-p.y*55.,p.z*60.)+tk*3.1);k=mix(vec3(.05,.03,.1),vec3(.3,.12,.42),step(.6,a));k=mix(k,vec3(.95,.1,.26),step(.72,b)*step(.5,a));hh+=a*.004+b*.002;k=mix(k,vec3(.88,.9,1.),T.x*step(.35,b));k=mix(k,vec3(1.,.08,.2),T.x*step(.94,abs(p.x)*1.02));if(T.w>.5){k=vec3(1.,.85,.1);em=1.;}`,
// moiré: seda de líneas que se cruzan
`float ax=abs(p.x),r1=length(p.xy-vec2(.06,1.25)),r2=length(p.xy-vec2(-.07+.03*sin(ti*.7),1.32+.03*cos(ti*.9)));float m=step(.5,fract(r1*48.))+step(.5,fract(r2*50.));vec3 vi=vec3(.42,.08,.78),li=vec3(.2,1.,.72);k=vec3(.88,.86,.96);float we=sin(p.x*800.)*sin(p.y*800.);hh+=we*.00015;vec3 c=m>1.5?vec3(.07,.02,.16):m>.5?vi:mix(vi,li,.72);c=mix(c,vec3(.09,.03,.2),step(p.y,.95)*step(ax,.0));k=mix(k,c,T.y);
if(p.y<1.06&&T.y<.4&&!(ax>.35)){k=vec3(.12,.06,.24)*(1.+.2*we);k=mix(k,li*.6,ln(ax-.15,.006));}if(T.y<.4&&p.z>0.&&p.y>1.1&&p.y<1.62&&ax<.1){k=vec3(.95);float bt=smoothstep(.009,.006,length(vec2(p.x,mod(p.y,.07)-.035)));k=mix(k,vi*.5,bt);if(p.y>1.5){k=li;}}
if(p.y>1.66&&T.y<.4){k=vec3(.93,.91,.98);float h=step(.62,fract((p.x*.7+p.y)*62.));k=mix(k,vec3(.66,.6,.86),h*step(ax,.2)*smoothstep(.02,-.05,p.x));k=mix(k,vec3(.1,.02,.2),smoothstep(.034,.026,length(vec2((ax-.038)*.9,p.y-1.808)))*step(0.,p.z));}
if(ax>.6&&T.x<.4)k=vec3(.97,.96,1.);{vec3 h=vec3(.1,.04,.2);if(p.y>1.75){h=mix(h,vi,step(.5,fract(length(p.xz)*60.))*.7);}else if(p.y>.5)h=li;k=mix(k,h,T.x);sp0=mix(sp0,.5,T.x);}if(p.y<.1)k=vec3(.08,.03,.16);if(T.w>.5){k=li;em=1.;}`,
// guillotina: hierro viejo con pintura saltada
`float ax=abs(p.x),n=N(p.xy*24.+p.z*17.),n2=N(p.xy*90.+p.z*60.);vec3 ir=vec3(.36,.37,.46)*(.75+.4*n2),pa=vec3(.86,.1,.13);k=vec3(.2,.15,.24)*(.8+.4*n);hh+=n*.002+n2*.0008;vec3 m=mix(pa*(.8+.25*n2),ir,smoothstep(.5,.56,n));m=mix(m,vec3(.6,.29,.1),smoothstep(.72,.85,N(p.xy*13.+9.))*.8);
if(p.y>1.2&&p.y<1.78&&ax<.4&&p.z>.1){float hz=step(.5,fract((p.x+p.y)*11.));m=mix(m,hz>.5?vec3(1.,.77,.08):vec3(.08,.06,.14),step(p.y,1.42)*step(1.33,p.y)*step(.35,n));}
vec2 rv=vec2(atan(p.x,p.z)*.25,p.y);vec2 rq=vec2(fract(rv.x*13.)-.5,fract(rv.y*8.)-.5);float bo=smoothstep(.17,.12,length(rq*vec2(1.,1.6)));hh+=bo*.007*T.x;m=mix(m,vec3(.62,.6,.68),bo*.7);hh-=ln(fract(rv.y*4.)-.5,.03)*.004*T.x;
if(p.x<-.95){float gr=N(vec2(p.y*160.,p.x*5.));m=mix(vec3(.72,.76,.86),vec3(.95,.97,1.),gr);sp0=.9;if(p.z>.28)m=vec3(1.);m=mix(m,vec3(.9,.07,.16),smoothstep(.55,.6,N(p.xy*9.+2.))*step(.1,p.z)*.85);}k=mix(k,m,T.x);sp0=max(sp0,.5*T.x);k=mix(k,vec3(.33,.12,.14)*(.7+.5*n),T.y);if(T.w>.5){k=vec3(1.,.55,.1);em=1.;}`,
// el editor: blanco perfecto, manos rojas, correcciones en el abrigo
`float ax=abs(p.x),we=sin((p.x+p.y)*750.);k=vec3(.97,.96,.95);hh+=we*.0001;float fo=N(vec2(atan(p.x,p.z)*3.,p.y*2.));vec3 c=vec3(.97,.965,.955)*(.9+.12*fo);c=mix(c,vec3(.75,.76,.82),ln(fract(p.y*17.)-.5,.03)*.7*step(p.y,1.3));vec2 g=vec2(atan(p.x,p.z)*.3,p.y);float r=step(.72,H(floor(g*vec2(7.,17.))))*ln(fract(g.y*17.)-.5+.14*sin(g.x*150.),.13)*step(p.y,1.25);c=mix(c,vec3(.93,.07,.16),r);c=mix(c,vec3(.93,.07,.16),step(p.y,.42)*step(.5-.9*(.42-p.y)*2.4,N(vec2(p.x*30.+p.z*20.,p.y*9.))));k=mix(k,c,T.y);if(ax>.68)k=vec3(.93,.05,.14);k=mix(k,vec3(.93,.05,.14),T.x);if(p.y>1.75&&T.y<.4){k=vec3(1.);em=max(em,.18);}if(p.y<.2&&T.y<.4)k=vec3(.93,.05,.14);if(p.y>1.96&&p.z>0.){float y=p.y-2.054;float li=step(ax,.088)*smoothstep(.0075,.005,abs(y+.004*sin(p.x*60.+tk*3.)));float dr=step(abs(p.x-.052),.0035)*step(y,0.)*step(-.07,y);k=mix(k,vec3(.95,.04,.14),max(li,dr));em=max(em,li);}`,
// vecinos
`float ax=abs(p.x),n=N(p.xy*80.),n3=N(p.xy*9.+p.z*7.);vec3 sk=mix(vec3(.47,.27,.18),vec3(.96,.72,.56),v1);k=sk*(.95+.08*n);if(p.y>1.5&&p.z>0.){k=mix(k,sk*vec3(1.12,.62,.6),smoothstep(.03,.0,length(vec2(ax-.05,p.y-1.63)))*.55);}
float fold=sin(p.y*38.+n3*9.+p.x*14.);bool arm=ax<.585,tr=p.y<1.42;
vec3 c=tint;if(WHO==0){c=mix(c,vec3(1.,.95,.85),step(.62,fract(p.y*9.))*step(.5,v2)*step(ax,.3));}else if(WHO==1){vec2 d=fract(vec2(atan(p.x,p.z)*4.,p.y*22.))-.5;c=mix(c,vec3(1.,.93,.8),smoothstep(.2,.15,length(d)));}
if(tr&&arm&&p.y>.93){k=(WHO==2?vec3(1.,.83,.15):c);hh+=fold*.0008;}if(p.y<.95&&ax<.36){k=WHO==1?vec3(.2,.16,.42):WHO==2?vec3(.13,.1,.28):mix(vec3(.16,.2,.46),vec3(.36,.22,.36),v2);k*=.9+.2*N(p.xy*vec2(120.,14.));hh+=fold*.0008;}
k=mix(k,c*(.93+.12*n),T.x);hh+=fold*.0007*T.x+n*.0006*T.x;
vec3 h=WHO==1?mix(vec3(.62,.6,.7),vec3(.93,.92,.97),step(.45,N(vec2(p.x*70.,p.y*9.+p.z*22.)))):WHO==2?mix(vec3(.08,.04,.17),vec3(1.,.13,.46),smoothstep(1.62,1.52,p.y+.02*N(vec2(p.x*80.,1.)))):mix(vec3(.1,.05,.13),vec3(.55,.24,.08),step(.6,fract(v1*7.)));h*=.85+.3*N(vec2(p.x*130.+p.z*60.,p.y*12.));k=mix(k,h,T.y);sp0=mix(sp0,.45,T.y);
if(WHO==1){vec3 a=vec3(1.,.95,.86);float s1=N(p.xy*13.),s2=N(p.xy*13.+9.),s3=N(p.xy*12.+31.);a=mix(a,vec3(0.,.7,.92),smoothstep(.7,.73,s1));a=mix(a,vec3(1.,.13,.46),smoothstep(.7,.73,s2));a=mix(a,vec3(1.,.78,.05),smoothstep(.72,.75,s3));k=mix(k,a,T.z);if(p.y>1.7)k=mix(k,vec3(1.,.25,.2),T.z);}else k=mix(k,WHO==2?vec3(.32,.14,.12)*(.8+.4*n):vec3(1.,.96,.9),T.z);
if(p.y<.12)k=mix(WHO==1?vec3(.5,.1,.25):WHO==2?vec3(1.,.25,.3):vec3(.95),vec3(1.,.97,.9),T.z);
if(T.w>.5){k=WHO==1?vec3(.1,.05,.16):vec3(0.,.8,1.);if(WHO==2&&p.y>1.){float r=length(p.yz-vec2(1.51,.03));em=.5*step(r,.016);}sp0=.6;}
if(p.y>1.5&&p.z>.045&&T.y<.5&&T.w<.5){vec2 e=vec2(ax-.039,p.y-1.678);float w=length(e*vec2(1.,1.35));k=mix(k,vec3(1.),smoothstep(.0215,.0195,w));vec2 q=vec2(p.x-(p.x>0.?.037:-.037),p.y-1.677);k=mix(k,WHO==2?vec3(.05,.3,.35):vec3(.2,.09,.06),smoothstep(.0135,.0115,length(q))*step(w,.021));k=mix(k,vec3(.02,.01,.05),smoothstep(.008,.006,length(q)));k=mix(k,vec3(1.),smoothstep(.004,.003,length(q-vec2(.004,.005))));k=mix(k,vec3(.07,.02,.09),ln(e.y-.0135+e.x*e.x*16.,.0035)*step(abs(e.x),.023));float bw=e.y-.036+abs(e.x+.004)*.28;k=mix(k,h*.7,ln(bw,.0062)*step(abs(e.x),.024));
float mo=p.y-1.6-p.x*p.x*9.;k=mix(k,WHO==0?vec3(.45,.1,.12):vec3(.86,.1,.28),ln(mo+.003,.006)*step(ax,.027));k=mix(k,vec3(.2,.02,.08),ln(mo,.0028)*step(ax,.03));}`];
export const PAL = { hero: 0.95 };
export function charMat(L, name, id = 0.6) {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...L.U, B: { value: BONES.map(() => new T.Matrix4()) }, id: { value: id }, flash: { value: 0 }, warn: { value: 0 }, fade: { value: 0 }, ghost: { value: 0 }, tint: { value: new T.Color('#ff7a2e') }, v1: { value: 0.5 }, v2: { value: 0.5 }, tk: { value: 0 } },
    vertexShader: `in vec2 sw;in vec2 si;in vec4 tg;uniform mat4 B[17];out vec3 p,wn,vn,vp,No;out vec4 T;void main(){p=position;T=tg;No=normal;mat4 m=B[int(si.x+.5)]*sw.x+B[int(si.y+.5)]*sw.y;vec4 w=m*vec4(position,1.);wn=mat3(m)*normal;vec4 v=viewMatrix*w;vp=v.xyz;vn=mat3(viewMatrix)*wn;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `layout(location=0) out vec4 A;layout(location=1) out vec4 BB;in vec3 p,wn,vn,vp,No;in vec4 T;uniform vec3 sun,tint;uniform float id,flash,warn,fade,ghost,v1,v2,time,tk;${NOISE}
#define WHO ${name === 'carmen' ? 1 : name === 'lia' ? 2 : 0}
void main(){vec3 k=vec3(1.);float em=0.,hh=0.,sp0=.12,ti=time;if(fade>0.&&N(p.xy*26.+p.z*19.)<fade*1.1)discard;
if(ghost>0.){if(H(floor(gl_FragCoord.xy/3.))>ghost)discard;A=vec4(tint,.9);BB=vec4(normalize(vn).xy*.5+.5,.8,.5);return;}
{${SKIN[KIND[name]]}}
vec3 N0=normalize(wn),V=normalize(vn);vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,V),r2=cross(V,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);float sc=smoothstep(14.,4.,-vp.z);V=normalize(abs(dt)*V-clamp(gr*sc,-abs(dt)*.75,abs(dt)*.75));N0=normalize((vec4(V,0.)*viewMatrix).xyz);
float l=dot(N0,sun)*.5+.5;l=l*l*1.12;float fl=max(0.,dot(V,normalize(vec3(-.45,.55,.7))));l=max(l,fl*fl*.78+.05);float ao=smoothstep(-.9,.5,N0.y)*.28+.72;l*=ao;vec3 hv=normalize(normalize((viewMatrix*vec4(sun,0.)).xyz)+normalize(-vp));float sp=pow(max(dot(V,hv),0.),mix(18.,70.,sp0))*sp0;k+=sp*1.1;l+=sp*.6;
k=mix(k,vec3(1.,.95,.35),warn*.55*step(.5,fract(gl_FragCoord.x*.11+gl_FragCoord.y*.11)));k=mix(k,vec3(1.),flash);if(fade>0.&&N(p.xy*26.+p.z*19.)<fade*1.1+.09){k=vec3(1.);em=1.;}
A=vec4(k,max(em,max(flash,warn*.35)));BB=vec4(V.xy*.5+.5,clamp(l,0.,1.),id);}` });
}
const Z = [0, 0, 0], BASE = { y: 0, hips: Z, spine: Z, chest: Z, neck: Z, head: Z, sL: [0, 0, 0.16], sR: [0, 0, -0.16], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], hL: Z, hR: Z, tL: Z, tR: Z, kL: Z, kR: Z, fL: Z, fR: Z }, S1 = new T.Vector3(1, 1, 1), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), M = new T.Matrix4();
export class Char {
  constructor(L, m, { id = 0.6, scale = 1, cape = true, capeColors } = {}) {
    this.m = m; this.mat = charMat(L, m.name, id); this.mesh = new T.Mesh(m.g, this.mat); this.mesh.frustumCulled = false; this.root = new T.Group(); this.root.add(this.mesh); L.scene.add(this.root); this.p = new T.Vector3(); this.yaw = 0; this.tilt = 0; this.roll = 0; this.scale = scale; this.W = BONES.map(() => new T.Matrix4()); this.r = BONES.map((n) => (BASE[n] || Z).slice()); this.y = 0; this.u = this.mat.uniforms; if (cape && m.cape) this.cape = new Cape(L, m, capeColors, id); this.apply();
  }
  pose(po, k = 1) { BONES.forEach((n, i) => { const g = po[n] || BASE[n], o = this.r[i]; for (let j = 0; j < 3; j++) o[j] += (g[j] - o[j]) * k; }); this.y += ((po.y || 0) - this.y) * k; }
  copy(o) { this.p.copy(o.p); this.yaw = o.yaw; this.tilt = o.tilt; this.roll = o.roll; this.y = o.y; this.r = o.r.map((a) => a.slice()); this.apply(); }
  apply() {
    const s = this.scale, m = this.m; M.compose(this.p, q.setFromEuler(e.set(this.tilt, this.yaw, this.roll, 'YXZ')), v.set(s, s, s)); const base = M.clone(), l = new T.Matrix4();
    BONES.forEach((n, i) => { const r = this.r[i]; q.setFromEuler(e.set(r[0], r[1], r[2], 'YXZ')); v.copy(m.off[i]); if (i === 0) v.y += this.y; l.compose(v, q, S1); this.W[i].multiplyMatrices(i ? this.W[PAR[i]] : base, l); this.u.B.value[i].multiplyMatrices(this.W[i], m.inv[i]); });
  }
  at(b, x = 0, y = 0, z = 0, o = new T.Vector3()) { return o.set(x, y, z).applyMatrix4(this.W[BONES.indexOf(b)]); }
  show(on) { this.root.visible = on; if (this.cape) this.cape.mesh.visible = on; }
  dispose() { this.root.removeFromParent(); this.mat.dispose(); if (this.cape) { this.cape.mesh.removeFromParent(); this.cape.mesh.geometry.dispose(); this.cape.mesh.material.dispose(); } }
}
const CX = 13, CY = 15;
export class Cape {
  constructor(L, m, col, id) {
    const n = CX * CY; this.m = m; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.len = 1.18; this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(this.p, 3)); this.nn = new Float32Array(n * 3); this.g.setAttribute('normal', new T.BufferAttribute(this.nn, 3)); const uv = new Float32Array(n * 2), ix = []; for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { uv.set([i / (CX - 1), j / (CY - 1)], (j * CX + i) * 2); if (i < CX - 1 && j < CY - 1) { const a = j * CX + i; ix.push(a, a + CX, a + 1, a + 1, a + CX, a + CX + 1); } } this.g.setAttribute('uv', new T.BufferAttribute(uv, 2)); this.g.setIndex(ix); this.t = 0; this.new = true;
    const kind = KIND[m.name]; const mat = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { ...L.U, id: { value: id - 0.12 }, flash: { value: 0 }, fade: { value: 0 } }, vertexShader: `out vec2 t;out vec3 wn,vn,vp;void main(){t=uv;wn=normal;vn=mat3(viewMatrix)*normal;vec4 v=viewMatrix*vec4(position,1.);vp=v.xyz;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `layout(location=0) out vec4 A;layout(location=1) out vec4 B;in vec2 t;in vec3 wn,vn,vp;uniform vec3 sun;uniform float id,time,flash,fade;${NOISE}
void main(){float s=gl_FrontFacing?-1.:1.;vec3 N0=normalize(wn)*s,V=normalize(vn)*s;vec2 c=vec2((t.x-.5)*.66,t.y);if(fade>0.&&N(t*20.)<fade*1.1)discard;float x=t.x*6.;vec3 k;float em=0.;float we=sin(t.x*900.)*sin(t.y*900.);
#if ${kind} == 0
float hem=.9+.1*pow(abs(cos(x*3.1416)),.6)-.05*N(vec2(t.x*40.,1.));if(t.y>hem)discard;if(!gl_FrontFacing){k=vec3(.1,.08,.33);float g=smoothstep(.3,1.,t.y);k=mix(k,vec3(1.,.13,.46),dots(c,26.,g*.72));k=mix(k,vec3(1.,.72,.08),dots(c+.013,26.,smoothstep(.72,1.05,t.y)*.6));vec2 q=vec2(c.x,t.y-.3);float r=length(q);float mk=max(ln(r-.13,.016),max(ln(q.x,.013),ln(q.y,.013))*step(r,.2));vec2 q1=q-vec2(.018,.01);float m1=max(ln(length(q1)-.13,.016),max(ln(q1.x,.013),ln(q1.y,.013))*step(length(q1),.2));k=mix(k,vec3(0.,.72,.95),m1);k=mix(k,vec3(1.),mk);em=mk*.4;}else{k=mix(vec3(0.,.62,.86),vec3(.02,.2,.55),dots(c,30.,.1+t.y*.5));}
k=mix(k,vec3(1.,.78,.08),ln(t.y-hem+.014,.012));k*=1.+.07*we;
#elif ${kind} == 4
if(t.y>.97-.12*abs(t.x-.5))discard;float m=step(.5,fract(length(c-vec2(.1,.2))*17.))+step(.5,fract(length(c-vec2(-.12+.05*sin(time*.6),.34))*18.));vec3 vi=vec3(.42,.08,.78),li=vec3(.2,1.,.72);k=!gl_FrontFacing?(m>1.5?vec3(.07,.02,.16):m>.5?vi:mix(vi,li,.72)):li*.75;
#else
float hem=.82+.16*N(vec2(t.x*13.,3.))+.05*N(vec2(t.x*50.,1.));if(t.y>hem)discard;k=!gl_FrontFacing?vec3(.96,.955,.95):vec3(.93,.05,.14);k=mix(k,vec3(.93,.05,.14),smoothstep(hem-.2,hem,t.y)*step(.42,N(vec2(t.x*46.,t.y*5.))));float r=step(.6,H(floor(vec2(t.x*3.,t.y*22.))))*ln(fract(t.y*22.)-.5,.06);k=mix(k,vec3(.3,.3,.38),r*.6);
#endif
float l=dot(N0,sun)*.5+.5;l=l*l*1.1;l=max(l,pow(max(0.,dot(V,normalize(vec3(-.45,.55,.7)))),2.)*.7+.06);k=mix(k,vec3(1.),flash);A=vec4(k,max(em,flash));B=vec4(V.xy*.5+.5,clamp(l,0.,1.),id);}` });
    this.mesh = new T.Mesh(this.g, mat); this.mesh.frustumCulled = false; L.scene.add(this.mesh);
  }
  // wind: viento en mundo; spread: 0 cuelga, 1 planeo con la tela en las manos
  step(ch, dt, wind, spread = 0) {
    const P = this.p, O = this.o, s = ch.scale, c = this.m.cape, a = new T.Vector3(), b = new T.Vector3(); this.t += dt; const w0 = c.w * s, pin = []; for (let i = 0; i < CX; i++) { const u = (i / (CX - 1)) * 2 - 1; ch.at('chest', u * c.w, c.y + 0.035 - Math.abs(u) * 0.035, c.z + 0.075 * u * u, a); if (spread > 0) { ch.at(u < 0 ? 'hR' : 'hL', 0, -0.05, 0, b); a.lerp(b, spread * Math.max(0, (Math.abs(u) - 0.25) / 0.75) ** 1.4); } pin.push(a.x, a.y, a.z); }
    const L = this.len * s, dy = L / (CY - 1), fx = Math.sin(ch.yaw), fz = Math.cos(ch.yaw), rx = fz, rz = -fx; const wid = (j) => ((w0 * 2 + (0.5 + spread * 0.7) * s * (j / (CY - 1))) / (CX - 1));
    const dist = Math.hypot(P[0] - pin[0], P[1] - pin[1], P[2] - pin[2]); if (this.new || dist > 2.5) { this.new = false; for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { const k = (j * CX + i) * 3; P[k] = O[k] = pin[i * 3] - fx * 0.02 * j; P[k + 1] = O[k + 1] = pin[i * 3 + 1] - dy * j; P[k + 2] = O[k + 2] = pin[i * 3 + 2] - fz * 0.02 * j; } }
    const sub = Math.min(3, Math.max(1, Math.round(dt * 60))), h = dt / sub, hp = ch.at('hips'), ch0 = ch.at('chest', 0, 0.05), kl = ch.at('kL'), kr = ch.at('kR'), fl = ch.at('fL'), fr = ch.at('fR'), tl = ch.at('tL'), tr = ch.at('tR'); const caps = [[ch0, hp, 0.165 * s], [tl, kl, 0.1 * s], [tr, kr, 0.1 * s], [kl, fl, 0.085 * s], [kr, fr, 0.085 * s]];
    for (let n = 0; n < sub; n++) {
      for (let j = 1; j < CY; j++) for (let i = 0; i < CX; i++) { const k = (j * CX + i) * 3, f = Math.sin(this.t * 5.2 + i * 0.75 + j * 0.42) * 1.9 + Math.sin(this.t * 8.7 - i * 0.5) * 1.1, ax = wind.x + rx * f, ay = wind.y - 9.5, az = wind.z + rz * f; for (let d = 0; d < 3; d++) { const x = P[k + d]; P[k + d] += (x - O[k + d]) * 0.965 + (d === 0 ? ax : d === 1 ? ay : az) * h * h; O[k + d] = x; } }
      for (let it = 0; it < 5; it++) {
        for (let i = 0; i < CX * 3; i++) P[i] = pin[i]; const link = (k, m, r, st) => { const x = P[m] - P[k], y = P[m + 1] - P[k + 1], z = P[m + 2] - P[k + 2], d = Math.hypot(x, y, z) || 1e-6, g = ((d - r) / d) * st, wk = k < CX * 3 ? 0 : m < CX * 3 ? 1 : 0.5, wm = m < CX * 3 ? 0 : 1 - wk; P[k] += x * g * wk; P[k + 1] += y * g * wk; P[k + 2] += z * g * wk; P[m] -= x * g * wm; P[m + 1] -= y * g * wm; P[m + 2] -= z * g * wm; };
        for (let j = 0; j < CY; j++) { const w = wid(j); for (let i = 0; i < CX; i++) { const k = (j * CX + i) * 3; if (j < CY - 1) link(k, k + CX * 3, dy, 1); if (i < CX - 1 && j) link(k, k + 3, w, 0.8); if (j < CY - 2) link(k, k + CX * 6, dy * 2, 0.12); } }
        if (it > 2) for (let k = CX * 3; k < P.length; k += 3) for (const [A, B, R] of caps) { const x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, px = P[k] - A.x, py = P[k + 1] - A.y, pz = P[k + 2] - A.z, u = Math.max(0, Math.min(1, (px * x + py * y + pz * z) / (x * x + y * y + z * z))), qx = px - x * u, qy = py - y * u, qz = pz - z * u, d = Math.hypot(qx, qy, qz); if (d < R) { const back = -(qx * fx + qz * fz), g = (R - d) / (d || 1e-5); P[k] += qx * g - (back < 0 ? fx * 0.02 : 0); P[k + 1] += qy * g; P[k + 2] += qz * g - (back < 0 ? fz * 0.02 : 0); } }
      }
      if (this.floor !== undefined) for (let k = 1; k < P.length; k += 3) if (P[k] < this.floor + 0.03) P[k] = this.floor + 0.03;
    }
    this.finish();
  }
  finish() { const P = this.p, N = this.nn; for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { const k = (j * CX + i) * 3, l = (j * CX + Math.max(0, i - 1)) * 3, r = (j * CX + Math.min(CX - 1, i + 1)) * 3, u = (Math.max(0, j - 1) * CX + i) * 3, d = (Math.min(CY - 1, j + 1) * CX + i) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by = P[d + 1] - P[u + 1], bz = P[d + 2] - P[u + 2]; let x = bz * ay - by * az, y = bx * az - bz * ax, z = by * ax - bx * ay; const q = Math.hypot(x, y, z) || 1; N[k] = x / q; N[k + 1] = y / q; N[k + 2] = z / q; } this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}
