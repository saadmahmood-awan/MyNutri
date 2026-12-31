/* ---- 3D figure: MakeHuman base mesh (CC0), own WebGL renderer ---- */
const Fig=(()=>{
let gl,cv,P,PG,buf={},M,A={},ready=false,idx,N,shape={},cur=null,anim={yaw:0,tyaw:0,zoom:0,cy:.5,tcy:.5,z:1,tz:1,tired:0,ttired:0,glow:[.45,.75,1],tglow:[.45,.75,1],ring:0,tring:0,hh:0,thh:0,hs:0,ths:0,clay:[.33,.34,.37],tclay:[.33,.34,.37],ox:0,tox:0,w0:0,av:16,q:2,qt:0,form:1,tform:1,hot:[1,.45,.3],thot:[1,.45,.3]};
const DEF=`attribute vec4 bi,bw;uniform mat3 BR[11];uniform vec3 BJ[11],BN[11];uniform float skn;
void skin(inout vec3 q,inout vec3 m){if(skn<.5)return;vec3 o=vec3(0.),k=vec3(0.);for(int i=0;i<4;i++){int b=int((i==0?bi.x:i==1?bi.y:i==2?bi.z:bi.w)+.5);float w=i==0?bw.x:i==1?bw.y:i==2?bw.z:bw.w;o+=w*(BR[b]*(q-BJ[b])+BN[b]);k+=w*(BR[b]*m);}q=o;m=k;}
uniform float H,yaw,tired,t,form;
void deform(inout vec3 q,inout vec3 m,float y,float arm){float cb,sb,py,pz,b;
float ch=smoothstep(.55,.68,y)*(1.-smoothstep(.76,.86,y))*(1.-arm);float br=sin(t*1.5)*.5+.5;q+=m*br*.0011*H*ch*.6;q.y+=br*.0007*H*smoothstep(.6,.8,y);
b=mix(tired*.17*smoothstep(.52,.82,y),tired*.13,smoothstep(.05,.6,arm));cb=cos(b);sb=sin(b);py=.55*H;q.y-=py;q.yz=vec2(cb*q.y-sb*q.z,sb*q.y+cb*q.z);q.y+=py;m.yz=vec2(cb*m.y-sb*m.z,sb*m.y+cb*m.z);
b=tired*.30*smoothstep(.835,.90,y);cb=cos(b);sb=sin(b);py=.85*H;pz=tired*.03*H;q.y-=py;q.z-=pz;q.yz=vec2(cb*q.y-sb*q.z,sb*q.y+cb*q.z);q.y+=py;q.z+=pz;m.yz=vec2(cb*m.y-sb*m.z,sb*m.y+cb*m.z);
skin(q,m);float c=cos(yaw),s=sin(yaw);q.xz=vec2(c*q.x+s*q.z,-s*q.x+c*q.z);m.xz=vec2(c*m.x+s*m.z,-s*m.x+c*m.z);}`;
const LIT=vec=>[-.50,.70,.62];
const VS=`attribute vec3 p,n,r;attribute vec4 a;uniform mat4 V,L;`+DEF+`varying vec3 N,R,W;varying vec4 A,Q;
void main(){vec3 q=p,m=n;deform(q,m,r.y,a.y);N=m;R=r;W=q;A=a;Q=L*vec4(q+normalize(m)*.10,1.);gl_Position=V*vec4(q,1.);}`;
const VD=`attribute vec3 p,n,r;attribute vec4 a;uniform mat4 L;`+DEF+`varying float d;void main(){vec3 q=p,m=n;deform(q,m,r.y,a.y);gl_Position=L*vec4(q,1.);d=gl_Position.z*.5+.5;}`;
const FD=`precision highp float;varying float d;void main(){vec4 e=fract(d*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
const SHD=`uniform sampler2D sm;float dp(vec2 u){return dot(texture2D(sm,u),vec4(1.,1./255.,1./65025.,1./16581375.));}
float shade(vec4 Q,float bias,float rad){float jt=6.28*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=Q.xyz/Q.w*.5+.5;if(s.x<.0||s.y<.0||s.x>1.||s.y>1.)return 1.;float o=0.;for(int i=0;i<16;i++){float f=float(i);float r=sqrt((f+.5)/16.)*rad;vec2 u=s.xy+r*vec2(cos(f*2.39996+jt),sin(f*2.39996+jt));o+=smoothstep(-.0012,.0006,dp(u)-s.z+bias);}return o/16.;}`;
const FS=`precision highp float;varying vec3 N,R,W;varying vec4 A,Q;uniform vec3 glow,clay,hot,eye;uniform float sex,hh,hs,t,yaw,def;`+SHD+`
float gr(float d,float w){return exp(-d*d/(w*w));}
float bm(vec2 p,vec2 c,vec2 s,float a){p-=c;float q=cos(a),k=sin(a);p=vec2(q*p.x-k*p.y,k*p.x+q*p.y)/s;return exp(-dot(p,p));}
/* anatomical relief, in fractions of body height */
float hgt(vec3 r){float x=abs(r.x),y=r.y,h=0.;float fr=smoothstep(-.005,.03,r.z);
/* abdominals: soft paired bellies, a little uneven like real ones */
float sx=r.x<0.?-1.:1.,oy=sx*.0016;vec2 q=vec2(x,y-oy);float ab=bm(q,vec2(.0195,.690),vec2(.0165,.0125),.18)+bm(q,vec2(.0190,.6635),vec2(.0160,.0120),.10)+.95*bm(q,vec2(.0180,.6375),vec2(.0150,.0120),.04)+.75*bm(q,vec2(.0160,.6000),vec2(.0140,.0250),0.);
h+=.0030*ab*fr;h-=.0010*gr(x-.040,.009)*smoothstep(.59,.62,y)*(1.-smoothstep(.69,.71,y))*fr;
/* chest edge, breastbone */
float pb=.7150+3.0*(x-.042)*(x-.042);h+=mix(.0026,.0,sex)*smoothstep(pb-.010,pb+.022,y)*(1.-smoothstep(.77,.835,y))*smoothstep(-.004,.024,x)*(1.-smoothstep(.078,.102,x))*fr;
/* serratus fingers and flank */
float se=bm(vec2(x,y),vec2(.0800,.7030),vec2(.0120,.0060),-.55)+bm(vec2(x,y),vec2(.0770,.6840),vec2(.0120,.0060),-.55)+.8*bm(vec2(x,y),vec2(.0740,.6650),vec2(.0115,.0060),-.55);h+=.0013*se*smoothstep(-.02,.02,r.z)*(1.-.6*sex);
h+=.0018*bm(vec2(x,y),vec2(.068,.612),vec2(.018,.026),-.2);h-=.0011*gr((y-.562)-.60*(x-.030),.0085)*smoothstep(.026,.050,x)*(1.-smoothstep(.066,.090,x))*smoothstep(-.02,.02,r.z);
/* collarbone and neck */
float cb=.8365+.13*x-1.1*(x-.045)*(x-.045);h+=.0014*gr(y-cb,.0060)*smoothstep(.006,.026,x)*(1.-smoothstep(.070,.098,x))*fr;h-=.0010*gr(y-cb-.013,.009)*smoothstep(.02,.04,x)*(1.-smoothstep(.055,.08,x))*fr;
h+=.0010*gr(x-(.010+.42*(y-.838)),.0065)*smoothstep(.836,.850,y)*(1.-smoothstep(.870,.89,y))*fr;
/* thighs, knees, shins */
float lc=mix(.078,.056,smoothstep(.277,.45,y)),lf=smoothstep(.0,.03,r.z+.014),u=x-lc;
h+=.0026*bm(vec2(u,y),vec2(-.018,.322),vec2(.0125,.028),-.25)*lf+.0022*bm(vec2(u,y),vec2(.018,.345),vec2(.0125,.042),.12)*lf+.0018*bm(vec2(u,y),vec2(.001,.385),vec2(.014,.062),.05)*lf;
h+=.0022*bm(vec2(u,y),vec2(.0,.2835),vec2(.0125,.0145),0.)*lf-.0010*bm(vec2(u,y),vec2(.0,.304),vec2(.018,.008),0.)*lf+.0010*bm(vec2(u,y),vec2(.0,.258),vec2(.008,.012),0.)*lf;
/* back: spine, shoulder blades */
float bk=smoothstep(.0,-.03,r.z);h-=.0026*gr(x,.0095)*smoothstep(.57,.62,y)*(1.-smoothstep(.79,.84,y))*bk;h+=.0020*bm(vec2(x,y),vec2(.019,.62),vec2(.012,.05),0.)*bk;
h+=.0022*bm(vec2(x,y),vec2(.050,.775),vec2(.022,.032),.35)*bk-.0012*bm(vec2(x,y),vec2(.058,.742),vec2(.024,.010),.5)*bk;
return h;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float am=smoothstep(.02,.22,A.y);vec3 n=normalize(N);float q0=hgt(R);vec2 ep=vec2(.0016,0.);vec3 gd=vec3(hgt(R+ep.xyy)-hgt(R-ep.xyy),hgt(R+ep.yxy)-hgt(R-ep.yxy),0.)/(2.*ep.x);gd*=def*(1.-am);float cy=cos(yaw),sy=sin(yaw);gd=vec3(cy*gd.x+sy*gd.z,gd.y,-sy*gd.x+cy*gd.z);
float shc=smoothstep(.40,.42,R.y)*(1.-smoothstep(.565,.575,R.y));gd*=1.-.72*shc;n=normalize(n-(gd-n*dot(gd,n)));
vec3 v=normalize(eye-W),l=normalize(vec3(-.50,.70,.62));float ax=abs(R.x),fw=fwidth(R.y)+.0002;
float fa=fwidth(A.y)+.002,arm=smoothstep(.36-fa,.36+fa,A.y);
/* trunks and top, with darker bands like stitched elastic */
float wst=mix(.565,.578,sex)+.010*smoothstep(.0,.10,ax),hem=.418+.012*smoothstep(.0,.10,ax);
float sh=smoothstep(hem-fw,hem+fw,R.y)*(1.-smoothstep(wst-fw,wst+fw,R.y));
float shb=sh*max(smoothstep(wst-.0115-fw,wst-.0115+fw,R.y),1.-smoothstep(hem+.0085-fw,hem+.0085+fw,R.y));
float lo=mix(9.,.672,sex),tx=ax/.047,fn=(R.y-.768-.10*tx*tx*tx*tx)/sqrt(1.+72.*pow(tx,6.)),armh=(ax-.079)*step(.742,R.y)-.03*(1.-smoothstep(.742,.775,R.y));
float top=smoothstep(lo-fw,lo+fw,R.y)*(1.-smoothstep(-fw,fw,fn))*(1.-smoothstep(-fw,fw,armh))*(1.-smoothstep(.87,.875,R.y))*step(.5,sex);
float tpb=top*max(1.-smoothstep(lo+.0085-fw,lo+.0085+fw,R.y),max(smoothstep(-.0060-fw,-.0060+fw,armh),smoothstep(-.0060-fw,-.0060+fw,fn)));
float cl=max(sh,top)*(1.-arm),bd=max(shb,tpb)*(1.-arm);
float ao=A.x,cv=clamp(A.w,-1.,1.);ao=mix(ao,1.,.06);float occ=pow(ao,1.6);
float crease=1.+cv*mix(.42,.16,cl);
vec3 base=mix(mix(clay,vec3(.070,.074,.086),cl),vec3(.018,.019,.022),bd);
float nl=dot(n,l),s=shade(Q,.0022+.004*(1.-max(nl,0.)),.0042);float dif=smoothstep(-.10,.95,nl)*(.25+.75*max(nl,0.))*s*mix(.72,1.,ao);
float fill=pow(max(0.,dot(n,normalize(vec3(.85,.25,.55)))),1.3);float sky=.5+.5*n.y;float back=max(0.,dot(n,normalize(vec3(.6,.35,-.7))));
vec3 c=base*(dif*vec3(1.30,1.255,1.18)+(fill*vec3(.15,.18,.26)+sky*vec3(.095,.118,.172)+(1.-sky)*vec3(.045,.047,.06)+back*vec3(.07,.09,.14))*occ)*crease;
/* light softly bleeding through thin edges of skin */
c+=clay*vec3(.30,.13,.09)*(1.-cl)*(smoothstep(-.35,.10,nl)*(1.-smoothstep(.10,.45,nl)))*.28*occ;
vec3 h=normalize(v+l);float nh=max(0.,dot(n,h)),gn=0.,nv=max(0.,dot(normalize(N),v)),f5=pow(1.-max(0.,dot(h,v)),5.);
float sp=(pow(nh,26.)*.16+pow(nh,90.)*.10)*mix(1.,.22,cl);c+=vec3(1.,.98,.95)*sp*s*step(0.,nl)*(1.+2.*f5);
float fr=pow(1.-nv,3.2);float sd=smoothstep(-.2,.7,abs(n.x)+.4*n.y);c+=glow*(fr*sd*1.05+pow(1.-nv,8.)*.55)*mix(.10,1.,occ);
float hd=length((R-vec3(.022,.738,.07))*vec3(1.,1.,.55));float bt=.75+.25*pow(max(0.,sin(t*3.6)),8.);
c+=hot*(exp(-hd*hd/.0011)*.85+exp(-hd*hd/.0060)*.34)*hh*bt*(1.-arm)*smoothstep(-.1,.4,R.z+.15)*crease;
c+=hot*smoothstep(.862,.985,R.y)*hs*(.30+.08*sin(t*1.2))*crease*mix(.6,1.,occ);
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.05));gl_FragColor=vec4(c,1.);}`;
const VG=`attribute vec2 p;uniform mat4 V,L;uniform float S;varying vec2 u;varying vec4 Q;void main(){u=p;vec4 q=vec4(p.x*S,0.,p.y*S,1.);Q=L*q;gl_Position=V*q;}`;
const FG=`precision highp float;varying vec2 u;varying vec4 Q;uniform vec3 glow;uniform float ring;uniform vec2 foot;`+SHD+`
void main(){float r=length(u),a=atan(u.x,u.y)/6.28318+.5,e=fwidth(r);vec3 d=mix(vec3(.30,.32,.37),vec3(.145,.155,.185),smoothstep(.0,.9,r));float in_=1.-smoothstep(.865-e,.865+e,r);
float s=shade(Q,.0016,.0085);vec2 fu=vec2(cos(foot.y)*u.x-sin(foot.y)*u.y,sin(foot.y)*u.x+cos(foot.y)*u.y);float k=exp(-(pow((abs(fu.x)-foot.x)/.085,2.)+pow((fu.y-.08)/.20,2.)));
d*=mix(.26,1.,s)*(1.-.55*k);vec4 c=vec4(d,1.)*in_;
float w=smoothstep(.888-e,.888+e,r)*(1.-smoothstep(.948-e,.948+e,r)),on=step(a,ring);c=mix(c,vec4(mix(vec3(.24,.25,.29),glow,on),1.),w);
float gl=exp(-pow((r-.918)/.07,2.))*.35*on*(1.-w);c.rgb+=glow*gl;c.a=max(c.a,gl);gl_FragColor=vec4(c.rgb*min(1.,c.a),c.a);}`;
let sfb,stx,PD;const SR=2048;
function prog(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,(s=>s.includes('fwidth')?'#extension GL_OES_standard_derivatives : enable\n'+s:s)(f)]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['p','n','r','a','bi','bw'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
/* one Catmull-Clark subdivision: smooth surface, four times the detail */
let SUB=null;
function subdiv(q,n){const E=new Map(),ea=[],eb=[],f1=[],f2=[],nq=q.length/4,qe=new Uint32Array(q.length);for(let f=0;f<nq;f++)for(let k=0;k<4;k++){const a=q[f*4+k],b=q[f*4+(k+1)%4],key=a<b?a*65536+b:b*65536+a;let e=E.get(key);if(e===undefined){e=ea.length;E.set(key,e);ea.push(Math.min(a,b));eb.push(Math.max(a,b));f1.push(f);f2.push(-1)}else f2[e]=f;qe[f*4+k]=e}
 const m=ea.length,val=new Float32Array(n),bdc=new Uint8Array(n),vf=new Float32Array(n);for(let e=0;e<m;e++){val[ea[e]]++;val[eb[e]]++;if(f2[e]<0){bdc[ea[e]]++;bdc[eb[e]]++}}for(let i=0;i<q.length;i++)vf[q[i]]++;
 const tri=new Uint16Array(nq*24);let o=0;for(let f=0;f<nq;f++)for(let k=0;k<4;k++){const a=q[f*4+k],b=n+qe[f*4+k],c=n+m+f,d=n+qe[f*4+(k+3)%4];tri[o++]=a;tri[o++]=b;tri[o++]=c;tri[o++]=a;tri[o++]=c;tri[o++]=d}
 const M=n+m+nq;return {M,tri,run(s,c){const d=new Float32Array(M*c),F=(n+m)*c;for(let f=0;f<nq;f++)for(let j=0;j<c;j++)d[F+f*c+j]=(s[q[f*4]*c+j]+s[q[f*4+1]*c+j]+s[q[f*4+2]*c+j]+s[q[f*4+3]*c+j])*.25;
  const Fs=new Float32Array(n*c),Es=new Float32Array(n*c),Bs=new Float32Array(n*c);for(let f=0;f<nq;f++)for(let k=0;k<4;k++)for(let j=0;j<c;j++)Fs[q[f*4+k]*c+j]+=d[F+f*c+j];
  for(let e=0;e<m;e++){const a=ea[e],b=eb[e],B=f2[e]<0;for(let j=0;j<c;j++){const h=(s[a*c+j]+s[b*c+j])*.5;d[(n+e)*c+j]=B?h:h*.5+(d[F+f1[e]*c+j]+d[F+f2[e]*c+j])*.25;Es[a*c+j]+=h;Es[b*c+j]+=h;if(B){Bs[a*c+j]+=h;Bs[b*c+j]+=h}}}
  for(let i=0;i<n;i++)for(let j=0;j<c;j++){const x=i*c+j;d[x]=bdc[i]?s[x]*.5+Bs[x]/bdc[i]*.5:(Fs[x]/vf[i]+2*Es[x]/val[i]+(val[i]-3)*s[x])/val[i]}return d}}}
async function init(canvas,meta,b64){cv=canvas;M=meta;N=meta.n;gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return false;gl.getExtension('OES_standard_derivatives');
 const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const raw=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
 const quad=new Uint16Array(raw,M.quad,M.nq*4);SUB=subdiv(quad,N);idx=SUB.tri;const K=SUB.M;
 for(const s of ['male','female']){const f=M.figs[s],q=new Uint16Array(raw,f.base,N*3),b=new Float32Array(N*3);for(let i=0;i<N;i++)for(let j=0;j<3;j++)b[i*3+j]=f.lo[j]+q[j*N+i]/65535*f.sc[j];f.b=b;f.mor.forEach(m=>{const d=new Int16Array(raw,m.o,N*3);m.d=new Float32Array(N*3);const k=m.mx/2000;for(let i=0;i<N;i++)for(let j=0;j<3;j++)m.d[i*3+j]=d[j*N+i]*k});f.A=new Uint8Array(raw,f.ao,K);const rp=SUB.run(b,3),h=f.H/10;for(let i=0;i<rp.length;i++)rp[i]/=h;f.R=rp}
 const g=(o)=>Float32Array.from(new Uint8Array(raw,o,N),x=>x/255);A.arm=SUB.run(g(M.aw),1);A.head=SUB.run(g(M.hw),1);
 P=prog(VS,FS);PG=prog(VG,FG);PD=prog(VD,FD);for(const k of ['p','n','r','a','g','bi','bw'])buf[k]=gl.createBuffer();buf.i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf.g);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 stx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,stx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SR,SR,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);sfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,stx,0);const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SR,SR);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 /* skeleton: ten limb bones, everything else is the torso */
 {const src=new Uint8Array(raw,M.bw,N*10),c=new Float32Array(N*10);for(let b=0;b<10;b++)for(let i=0;i<N;i++)c[i*10+b]=src[b*N+i]/255;const f=SUB.run(c,10),I4=new Float32Array(K*4),W4=new Float32Array(K*4);for(let i=0;i<K;i++){const l=[];let s=0;for(let b=0;b<10;b++){const w=f[i*10+b];if(w>.004){l.push([b+1,w]);s+=w}}l.push([0,Math.max(0,1-s)]);l.sort((x,y)=>y[1]-x[1]);let z=0;for(let j=0;j<4;j++)z+=l[j]?l[j][1]:0;for(let j=0;j<4;j++){I4[i*4+j]=l[j]?l[j][0]:0;W4[i*4+j]=l[j]?l[j][1]/z:0}}
 for(const [k,d] of [['bi',I4],['bw',W4]]){gl.bindBuffer(gl.ARRAY_BUFFER,buf[k]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)}
 TP=[8,9].map(b=>{const o=[];for(let i=0;i<N;i++)if(c[i*10+b]>.95)o.push(i);return o});const tor=i=>{let s=0;for(let b=0;b<10;b++)s+=c[i*10+b];return Math.max(0,1-s)};JW=[[-1,0],[-1,1],[0,2],[1,3],[2,4],[3,5],[-1,6],[-1,7],[6,8],[7,9]].map(([a,b])=>{const o=[];let s=0;for(let i=0;i<N;i++){const w=(a<0?tor(i):c[i*10+a])*c[i*10+b];if(w>.02){o.push([i,w]);s+=w}}return o.map(x=>[x[0],x[1]/s])})}
 ready=true;return true}
let JW=null,TP=null,PV=new Float32Array(13),pt=0;
/* pose = angles in degrees: torso, thighs, shins, upper arms (forward), arms (sideways), forearms */
const mul=(a,b)=>[0,1,2].map(i=>[0,1,2].map(j=>a[i][0]*b[0][j]+a[i][1]*b[1][j]+a[i][2]*b[2][j])),ap=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),rx=d=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [[1,0,0],[0,c,-s],[0,s,c]]},rz=d=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [[c,-s,0],[s,c,0],[0,0,1]]},sb=(a,b)=>a.map((x,i)=>x-b[i]),ad=(a,b)=>a.map((x,i)=>x+b[i]);
const EXF={squat:u=>{const d=u;return [34*d,-72*d,-72*d,24*d,24*d,-74*d,-74*d,0,0,-62*d,-62*d,0,0]},raise:u=>[0,0,0,0,0,0,0,78*u,78*u,0,0,80*u,80*u],march:(u,n)=>{const l=n%2?0:u,r=n%2?u:0;return [2,-78*l,-78*r,8*l,8*r,-30*r+12*l,-30*l+12*r,0,0,-85*r-10,-85*l-10,0,0]},hinge:u=>[50*u,-12*u,-12*u,4*u,4*u,-6*u,-6*u,0,0,-6*u,-6*u,0,0]};
function poseNow(dt){let g=new Float32Array(13);if(anim.rst){pt=0;anim.rst=0}if(anim.ex){if(!anim.hold)pt+=dt;const P=anim.ex==='march'?1.5:2.6,n=Math.floor(pt/P),f=pt/P-n;anim.rep=n;anim.ph=f;const u=(.5-.5*Math.cos(f*6.28318))*(anim.depth||1);g=EXF[anim.ex](u,n)}else{pt=0;anim.rep=0}let any=0;for(let i=0;i<13;i++){PV[i]+=(g[i]-PV[i])*Math.min(1,dt*(anim.ex?16:7));any=Math.max(any,Math.abs(PV[i]))}return any>.15}
let SK=null;
function skel(){const J=cur.J,[hl,hr,kl,kr,al,ar,sl,sr,el,er]=J,p=PV,R=[rx(p[0]),rx(p[1]),rx(p[2]),rx(p[3]),rx(p[4]),rx(0),rx(0),mul(rx(p[5]),rz(p[7])),mul(rx(p[6]),rz(-p[8])),mul(rx(p[9]),rz(p[11])),mul(rx(p[10]),rz(-p[12]))];
 const L=Math.abs(p[1])<=Math.abs(p[2]),h=L?hl:hr,k=L?kl:kr,a=L?al:ar,Rt=L?R[1]:R[2],Rs=L?R[3]:R[4];const k2=sb(a,ap(Rs,sb(a,k))),h2=sb(k2,ap(Rt,sb(k,h))),mv=sb(h2,h),C=[0,(hl[1]+hr[1])/2,(hl[2]+hr[2])/2],C2=ad(C,mv);
 const hl2=ad(hl,mv),hr2=ad(hr,mv),kl2=ad(hl2,ap(R[1],sb(kl,hl))),kr2=ad(hr2,ap(R[2],sb(kr,hr))),al2=ad(kl2,ap(R[3],sb(al,kl))),ar2=ad(kr2,ap(R[4],sb(ar,kr))),sl2=ad(C2,ap(R[0],sb(sl,C))),sr2=ad(C2,ap(R[0],sb(sr,C))),el2=ad(sl2,ap(R[7],sb(el,sl))),er2=ad(sr2,ap(R[8],sb(er,sr)));
 const wl=ad(el2,ap(R[9],cur.tip[0])),wr=ad(er2,ap(R[10],cur.tip[1])),hd=ad(C2,ap(R[0],sb([0,cur.H*.93,.2],C)));
 SK={R,J:[C,hl,hr,kl,kr,al,ar,sl,sr,el,er],N:[C2,hl2,hr2,kl2,kr2,al2,ar2,sl2,sr2,el2,er2],P:{hd,sl:sl2,sr:sr2,el:el2,er:er2,wl,wr,hl:hl2,hr:hr2,kl:kl2,kr:kr2,al:al2,ar:ar2}}}
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
/* measurements in cm -> morph weights. mu: -1 soft, 0 average, 1 athletic */
function solve(sex,o){const f=M.figs[sex],s=o.h/f.H,D=f.mor.map(m=>m.dm),k=new Float32Array(11),mu=o.mu||0;k[mu<0?8:9]=mu<0?-mu:mu*1.7;const t=[o.sh/s,o.wa/s,o.hi/s].map((x,j)=>x-f.m[j]-D[8][j]*k[8]-D[9][j]*k[9]);
 let w=.5*((t[1]<0?-t[1]/D[0][1]:t[1]/D[1][1])+(t[2]<0?-t[2]/D[0][2]:t[2]/D[1][2]));w=cl(w,-2.2,5.5);const Wd=w<0?D[0]:D[1],aw=Math.abs(w),rs=t.map((x,j)=>x-Wd[j]*aw);k[w<0?0:1]=aw;[[2,0],[4,1],[6,2]].forEach(([i,j])=>{const x=rs[j];if(x<0)k[i]=cl(x/D[i][j],0,3.2);else k[i+1]=cl(x/D[i+1][j],0,3.2)});k[10]=o.face===false?1:0;
 const got=[0,1,2].map(j=>(f.m[j]+D.reduce((a,d,i)=>a+d[j]*k[i],0))*s);return {k,s,got}}
function set(sex,o,fast){if(!ready)return;fast=fast&&cur&&cur.sex===sex;const f=M.figs[sex],{k,s}=solve(sex,o),p0=new Float32Array(f.b);for(let m=0;m<11;m++)if(k[m]>.001){const d=f.mor[m].d,q=k[m];for(let i=0;i<N*3;i++)p0[i]+=d[i]*q}for(let i=0;i<N*3;i++)p0[i]*=s;
 const p=SUB.run(p0,3),K=SUB.M,n=new Float32Array(K*3);for(let i=0;i<idx.length;i+=6){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,d=idx[i+5]*3;const x1=p[c]-p[a],y1=p[c+1]-p[a+1],z1=p[c+2]-p[a+2],x2=p[d]-p[b],y2=p[d+1]-p[b+1],z2=p[d+2]-p[b+2];const X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;for(const j of [a,b,c,d]){n[j]+=X;n[j+1]+=Y;n[j+2]+=Z}}
 const fl=k[10]>0,hc=f.hc.map(x=>x*s),hr=f.hr.map(x=>x*s),av=new Float32Array(K*4),cv1=new Float32Array(K);if(!fast)for(let i=0;i<idx.length;i+=6)for(const [e,g] of [[0,1],[1,2],[2,5],[5,0]]){const a=idx[i+e],b=idx[i+g];for(let j=0;j<3;j++){av[a*4+j]+=p[b*3+j];av[b*4+j]+=p[a*3+j]}av[a*4+3]++;av[b*4+3]++}
 for(let i=0;i<K;i++){let l=Math.hypot(n[i*3],n[i*3+1],n[i*3+2])||1;for(let j=0;j<3;j++)n[i*3+j]/=l;const h=A.head[i];if(fl&&h>.55){const e=[0,1,2].map(j=>(p[i*3+j]-hc[j])/(hr[j]*hr[j])),g=Math.hypot(...e)||1,t=cl((h-.55)/.3,0,1);for(let j=0;j<3;j++)n[i*3+j]=n[i*3+j]*(1-t)+e[j]/g*t;l=Math.hypot(n[i*3],n[i*3+1],n[i*3+2])||1;for(let j=0;j<3;j++)n[i*3+j]/=l}
  if(fast)continue;let c=0;for(let j=0;j<3;j++)c+=(p[i*3+j]-av[i*4+j]/(av[i*4+3]||1))*n[i*3+j];cv1[i]=fl&&h>.02?0:c}
 if(!fast)for(let r=0;r<6;r++){const s2=new Float32Array(K),ct=new Float32Array(K);for(let i=0;i<idx.length;i+=6)for(const [e,g] of [[0,1],[1,2],[2,5],[5,0]]){const a=idx[i+e],b=idx[i+g];s2[a]+=cv1[b];s2[b]+=cv1[a];ct[a]++;ct[b]++}for(let i=0;i<K;i++)cv1[i]=cv1[i]*.45+.55*s2[i]/(ct[i]||1)}
 const at=new Float32Array(K*4);if(!fast)for(let i=0;i<K;i++){const h=A.head[i];at[i*4]=fl&&h>.3?Math.max(f.A[i]/255,cl((h-.3)*1.6,0,.95)):f.A[i]/255;at[i*4+1]=A.arm[i];at[i*4+2]=h;at[i*4+3]=cl(cv1[i]*130,-1,1)}
 for(const [k2,d] of fast?[['p',p],['n',n]]:[['p',p],['n',n],['r',f.R],['a',at]]){gl.bindBuffer(gl.ARRAY_BUFFER,buf[k2]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)}
 const mu=o.mu||0,lean=cl(1.55-(o.wa/o.h)*(sex==='female'?2.05:1.95)*.9-.0,0,1);cur={sex,H:f.H/10*s,o:{...o},k,J:JW.map(l=>{const v=[0,0,0];for(const [i,w] of l)for(let j=0;j<3;j++)v[j]+=p0[i*3+j]*w;return v}),tip:TP.map((l,q)=>{let b=0,o=null;const J=JW[8+q],E0=[0,0,0];for(const [i,w] of J)for(let j=0;j<3;j++)E0[j]+=p0[i*3+j]*w;for(const i of l){const d=[0,1,2].map(j=>p0[i*3+j]-E0[j]),m=Math.hypot(...d);if(m>b){b=m;o=d}}return o.map(x=>x*.6)}),def:cl((mu<0?.12*(1+mu):.12+.98*mu)*(.15+1.1*cl((.58-o.wa/o.h)/.10,0,1)),0,1.25)*(sex==='female'?.72:1)}}
/* light camera for the shadow */
function lmat(){const H=17.5,l=[-.50,.70,.62],q=Math.hypot(...l),z=l.map(x=>x/q),x=[z[2],0,-z[0]],a=Math.hypot(...x);for(let i=0;i<3;i++)x[i]/=a;const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],c=[0,H*.47,0],w=8.6,h=10.4,d=17,dt=v=>v[0]*c[0]+v[1]*c[1]+v[2]*c[2];return new Float32Array([x[0]/w,y[0]/h,-z[0]/d,0,x[1]/w,y[1]/h,-z[1]/d,0,x[2]/w,y[2]/h,-z[2]/d,0,-dt(x)/w,-dt(y)/h,dt(z)/d,1])}
function mat(asp){const H=17.5,fov=.36,dist=(H*.5*1.18)/Math.tan(fov/2)/anim.z,cy=anim.cy*H,e=[0,cy+dist*.10,dist],n=dist*.3,f=dist*2.5,t=1/Math.tan(fov/2);const fw=[0,cy-e[1],-e[2]],l=Math.hypot(...fw);const F=fw.map(x=>x/l),U=[0,-F[2],F[1]];
 const V=[1,0,0,0, 0,U[1],-F[1],0, 0,U[2],-F[2],0, 0,-(U[1]*e[1]+U[2]*e[2]),(F[1]*e[1]+F[2]*e[2]),1];const Pm=[t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=Pm[k*4+r]*V[c*4+k];o[c*4+r]=s}for(let c=0;c<4;c++)o[c*4]+=anim.ox*o[c*4+3];return {m:o,e}}
const E=['yaw','cy','z','tired','ring','hh','hs','ox','form'];let last=0,VM=null;
function frame(ms){if(!ready||!cur)return;const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;const q=1-Math.pow(.0025,dt);for(const k of E)anim[k]+=(anim['t'+k]-anim[k])*q;for(const k of ['glow','clay','hot'])anim[k]=anim[k].map((x,i)=>x+(anim['t'+k][i]-x)*q);
 if(!anim.res&&anim.w0++>40){anim.av=anim.av*.95+(ms-(anim.pm||ms))*.05;if(anim.av>30&&anim.q>1.2&&ms-anim.qt>1500){anim.q-=.3;anim.qt=ms;anim.av=16}}anim.pm=ms;const d=anim.res||Math.min(3,Math.max(2,window.devicePixelRatio||1))*anim.q/2,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const L=lmat(),bind=()=>{for(const [i,k,s] of [[0,'p',3],[1,'n',3],[2,'r',3],[3,'a',4],[4,'bi',4],[5,'bw',4]]){gl.bindBuffer(gl.ARRAY_BUFFER,buf[k]);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,0,0)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf.i)},on=poseNow(dt),flat=on?(skel(),{R:new Float32Array(SK.R.flatMap(m=>[m[0][0],m[1][0],m[2][0],m[0][1],m[1][1],m[2][1],m[0][2],m[1][2],m[2][2]])),J:new Float32Array(SK.J.flat()),N:new Float32Array(SK.N.flat())}):null,pose=u=>{gl.uniform1f(u.skn,on?1:0);if(on){gl.uniformMatrix3fv(u['BR[0]'],false,flat.R);gl.uniform3fv(u['BJ[0]'],flat.J);gl.uniform3fv(u['BN[0]'],flat.N)}gl.uniform1f(u.H,cur.H);for(const k of ['yaw','tired'])gl.uniform1f(u[k],anim[k]);gl.uniform1f(u.t,anim.still?0:ms/1000)};
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.viewport(0,0,SR,SR);gl.clearColor(1,1,1,1);gl.clear(16640);gl.useProgram(PD.p);bind();gl.uniformMatrix4fv(PD.u.L,false,L);pose(PD.u);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(16640);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindTexture(gl.TEXTURE_2D,stx);const {m,e}=mat(w/h);VM=m;
 gl.useProgram(PG.p);for(let i=1;i<6;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,buf.g);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(PG.u.V,false,m);gl.uniformMatrix4fv(PG.u.L,false,L);gl.uniform1f(PG.u.S,5.6);gl.uniform3fv(PG.u.glow,anim.glow);gl.uniform1f(PG.u.ring,anim.ring);gl.uniform2f(PG.u.foot,.27,anim.yaw);gl.uniform1i(PG.u.sm,0);gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
 gl.useProgram(P.p);bind();const u=P.u;gl.uniformMatrix4fv(u.V,false,m);gl.uniformMatrix4fv(u.L,false,L);pose(u);gl.uniform1i(u.sm,0);for(const k of ['hh','hs'])gl.uniform1f(u[k],anim[k]);for(const k of ['glow','clay','hot'])gl.uniform3fv(u[k],anim[k]);gl.uniform3fv(u.eye,e);gl.uniform1f(u.sex,cur.sex==='female'?1:0);gl.uniform1f(u.def,cur.def);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
/* screen position (0..1) of a point given in body fractions */
function at2(x,y,z){if(!VM||!cur)return null;const H=cur.H,c=Math.cos(anim.yaw),s=Math.sin(anim.yaw),X=(c*x+s*z)*H,Z=(-s*x+c*z)*H,Y=y*H,m=VM,w=m[3]*X+m[7]*Y+m[11]*Z+m[15];return [((m[0]*X+m[4]*Y+m[8]*Z+m[12])/w+1)/2,1-((m[1]*X+m[5]*Y+m[9]*Z+m[13])/w+1)/2]}
/* moving joints on screen, for the camera coach */
function joints(){if(!VM||!cur||!SK)return null;const c=Math.cos(anim.yaw),s=Math.sin(anim.yaw),m=VM,o={};for(const k in SK.P){const [x,y,z]=SK.P[k],X=c*x+s*z,Z=-s*x+c*z,w=m[3]*X+m[7]*y+m[11]*Z+m[15];o[k]=[((m[0]*X+m[4]*y+m[8]*Z+m[12])/w+1)/2,1-((m[1]*X+m[5]*y+m[9]*Z+m[13])/w+1)/2]}return o}
return {init,set,frame,anim,at:at2,joints,solve,get cur(){return cur},get ok(){return ready}}})();
