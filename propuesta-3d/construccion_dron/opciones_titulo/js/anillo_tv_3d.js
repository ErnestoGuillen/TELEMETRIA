'use strict';

(function () {
  const canvas = document.getElementById('scene');

  const mvWallMode = new URLSearchParams(location.search).get('videowall') || '0';
  const mvWall = ['1', '2x2', '3x3'].includes(mvWallMode);
  let mvWallGrid = mvWall ? Number(mvWallMode[0]) : 1;
  const mvWallWide = () => mvWall && innerWidth >= 1001 && innerHeight >= 560;
  if (mvWall) document.documentElement.dataset.wallGrid = String(mvWallGrid);
  const mvSkyPhoto = /[?&]cielo=foto/i.test(location.search);
  let mvMotionScale = 1, mvMotionTimer = 0, mvMotionResize = null, mvStrained = false, mvHalfUntil = 0;
  function mvMotionStart() {
    clearTimeout(mvMotionTimer);
    const target = mvStrained ? .84 : 1;
    if (mvMotionScale !== target) {
      mvMotionScale = target;
      if (mvMotionResize) mvMotionResize();
    }
    mvMotionTimer = setTimeout(() => {
      if (mvMotionScale !== 1) {
        mvMotionScale = 1;
        if (mvMotionResize) mvMotionResize();
      }
    }, 260);
  }
  const mvQualityPref = (() => {
    try {
      return localStorage.getItem('mvCalidad');
    } catch (error) {
      return null;
    }
  })();
  const mvOpt = new URLSearchParams(location.search);
  const mvScreen4K = Math.max(screen.width, innerWidth) * (devicePixelRatio || 1) >= 3800;
  const mvUltra = mvOpt.get('calidad') === 'ultra' || mvOpt.has('4k') || (mvOpt.get('calidad') !== 'std' && (mvQualityPref === 'ultra' || !mvQualityPref && mvScreen4K));
  const mvQualityFloor = mvUltra ? .55 : .72;
  const mvFrameNative = window.requestAnimationFrame.bind(window);
  let mvInputAt = performance.now(), mvFrameAt = 0, mvPaced = false;
  for (const type of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) window.addEventListener(type, () => {
    mvInputAt = performance.now();
  }, { passive: true, capture: true });
  function mvSceneBusy() {
    try {
      return !!(state.auto || presentation.active || aroundOrbit.active || guidedTour.active);
    } catch (error) {
      return true;
    }
  }
  function mvNextFrame(callback) {
    mvFrameNative(function mvPace(now) {
      const idle = now - mvInputAt > 4000 && (mvWall || !mvSceneBusy());
      if ((idle || now < mvHalfUntil) && now - mvFrameAt < 30) return mvFrameNative(mvPace);
      mvPaced = idle;
      mvFrameAt = now;
      callback(now);
    });
  }

  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  }) || canvas.getContext('webgl', {
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  if (!gl) {
    const notice = document.getElementById('notice');
    notice.querySelector('.notice-title').textContent = 'No se pudo iniciar WebGL';
    notice.querySelector('.notice-text').textContent = 'El navegador no pudo crear un contexto WebGL. Verifica la aceleración por hardware y chrome://gpu. Si la versión anterior abre, revisa la consola con F12.';
    notice.style.display = 'block';
    document.documentElement.classList.add('mv-scene-ready');
    return;
  }
  let graphicsContextLost = false;
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    graphicsContextLost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    window.location.reload();
  });
  const vert = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute vec4 aData; attribute vec3 aBuild;
uniform mat4 uVP; uniform float uTime; uniform float uAnimate; uniform float uLevels[36]; uniform float uBuild;
varying float vBuildT; varying float vBuildM;
uniform mat4 uLightVP; varying vec4 vShadowPos;
varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos; varying vec4 vData;
varying float vTankFill;
float getLevel(float id){
  if(id < 0.5) return uLevels[0];
  if(id < 1.5) return uLevels[1];
  if(id < 2.5) return uLevels[2];
  if(id < 3.5) return uLevels[3];
  if(id < 4.5) return uLevels[4];
  if(id < 5.5) return uLevels[5];
  if(id < 6.5) return uLevels[6];
  if(id < 7.5) return uLevels[7];
  if(id < 8.5) return uLevels[8];
  if(id < 9.5) return uLevels[9];
  if(id < 10.5) return uLevels[10];
  if(id < 11.5) return uLevels[11];
  if(id < 12.5) return uLevels[12];
  if(id < 13.5) return uLevels[13];
  if(id < 14.5) return uLevels[14];
  if(id < 15.5) return uLevels[15];
  if(id < 16.5) return uLevels[16];
  if(id < 17.5) return uLevels[17];
  if(id < 18.5) return uLevels[18];
  if(id < 19.5) return uLevels[19];
  if(id < 20.5) return uLevels[20];
  if(id < 21.5) return uLevels[21];
  if(id < 22.5) return uLevels[22];
  if(id < 23.5) return uLevels[23];
  if(id < 24.5) return uLevels[24];
  if(id < 25.5) return uLevels[25];
  if(id < 26.5) return uLevels[26];
  if(id < 27.5) return uLevels[27];
  if(id < 28.5) return uLevels[28];
  if(id < 29.5) return uLevels[29];
  if(id < 30.5) return uLevels[30];
  if(id < 31.5) return uLevels[31];
  if(id < 32.5) return uLevels[32];
  if(id < 33.5) return uLevels[33];
  if(id < 34.5) return uLevels[34];
  return uLevels[35];
}
uniform float uRelief;
void main(){
  vec3 p=aPos;
  bool isGround=aData.z>10.5 && aData.z<11.5;
  if(isGround) p.y=mix(-.048,p.y,uRelief);
  vTankFill=1.0;
  if((aData.z>4.5 && aData.z<6.5) || (aData.z>8.5 && aData.z<10.5)){

    float level=clamp(getLevel(aData.y),.0,.94);
    vTankFill=level;
    p.y=.52+(p.y-.52)*level;
    if(aData.z>8.5 && aData.z<9.5){
      vec2 impact=aColor.xy;
      float r=length(aPos.xz-impact);
      float fade=exp(-r*1.9);
      float wave=sin(r*18.0-uTime*4.4)*.024*fade;
      float secondary=sin(r*32.0-uTime*6.2)*.008*fade;
      float surfaceWave=sin(aPos.x*2.4+aPos.z*1.7-uTime*1.65)*.085+sin(aPos.x*4.1-aPos.z*2.8+uTime*1.8)*.035;
      p.y+=(wave+secondary+surfaceWave)*smoothstep(.025,.20,level)*uAnimate;
    }else if(aData.z>9.5 && aData.z<10.5){
      vec2 impact=aColor.xy;
      vec2 radial=aPos.xz-impact;
      float originalR=length(radial);
      float newR=mod(originalR+uTime*.34*uAnimate,.78);
      p.xz=impact+normalize(radial+vec2(.00001))*(newR+.02);
      p.y+=(.028+.009*sin(newR*17.0-uTime*2.0))*level;
    }else if(aData.z>5.5){
      p.y+=(.020*sin(aPos.x*3.1+uTime*.95)+.017*sin(aPos.z*4.1-uTime*.65))*level*uAnimate;
    }
  }
  vBuildT=uBuild-aBuild.x; vBuildM=aBuild.z;
  if(uBuild<900.0){
    if(aBuild.z>.5&&aBuild.z<1.5){
      float k=clamp(vBuildT/.85,0.0,1.0)-1.0;
      float e=max(0.0,1.0+2.70158*k*k*k+1.70158*k*k);
      p.y=aBuild.y+(p.y-aBuild.y)*e;
    }else if(aBuild.z>1.5){
      float k=1.0-clamp(vBuildT/.75,0.0,1.0);
      p.y+=k*k*7.5;
    }
  }
  vPos=p;vNormal=isGround?mix(vec3(0.,1.,0.),aNormal,uRelief):aNormal;vColor=aColor;vData=aData;gl_Position=uVP*vec4(p,1.0);
  vShadowPos=uLightVP*vec4(p,1.0);
}`;
  const frag = `
precision highp float;
varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos; varying vec4 vData;
varying float vTankFill;
uniform vec3 uCamera; uniform float uTime; uniform float uAnimate; uniform float uTerrainDetail; uniform float uEvening;
uniform sampler2D uTurfTex; uniform sampler2D uForestTex;

uniform sampler2D uShadowMap; uniform float uShadowOn; uniform vec2 uShadowTexel; varying vec4 vShadowPos;
uniform vec4 uTankAO[1]; uniform float uAOOn;
uniform sampler2D uSkyRefl; uniform float uSkyReflReady; uniform float uProGrade;
uniform float uBuild; varying float vBuildT; varying float vBuildM;
float mvShadow(vec3 N, vec3 L){
  if(uShadowOn<.5) return 1.0;
  vec3 s=vShadowPos.xyz/vShadowPos.w*.5+.5;
  if(s.x<=.001||s.x>=.999||s.y<=.001||s.y>=.999||s.z>=1.0) return 1.0;
  float ndl=clamp(dot(N,L),0.0,1.0);
  float bias=.00045+.0016*(1.0-ndl);
  vec2 t=uShadowTexel*1.35;
  float sum=step(s.z-bias,texture2D(uShadowMap,s.xy+vec2(-.5,-1.5)*t).r)
           +step(s.z-bias,texture2D(uShadowMap,s.xy+vec2(1.5,-.5)*t).r)
           +step(s.z-bias,texture2D(uShadowMap,s.xy+vec2(.5,1.5)*t).r)
           +step(s.z-bias,texture2D(uShadowMap,s.xy+vec2(-1.5,.5)*t).r);
  float edge=smoothstep(.0,.04,min(min(s.x,1.0-s.x),min(s.y,1.0-s.y)));
  return mix(1.0,sum*.25,edge);
}
float mvContactAO(){
  float ao=1.0;
  for(int i=0;i<1;i++){
    vec4 t=uTankAO[i];
    if(t.z<.001) continue;
    float dd=max(length(vPos.xz-t.xy)-t.z,0.0);
    ao*=1.0-.34*exp(-dd*1.45);
  }
  return ao;
}
vec3 mvSky(vec3 dir){
  dir=normalize(vec3(dir.x,max(dir.y,.03),dir.z));
  float az=atan(dir.z,dir.x);
  float el=asin(clamp(dir.y,-1.0,1.0));
  vec3 sky=mix(vec3(.78,.86,.93),vec3(.24,.48,.82),pow(clamp(dir.y,0.0,1.0),.55));
  sky+=vec3(.25,.22,.16)*pow(max(dot(dir,normalize(vec3(-.42,.95,.56))),0.0),12.0);
  return sky*mix(vec3(1.0),vec3(.45,.52,.66),uEvening);
}
vec3 mvGrade(vec3 c){
  c=max(c,vec3(0.0));
  float l=dot(c,vec3(.2126,.7152,.0722));
  vec3 g=mix(vec3(l),c,.92);
  g+=vec3(.020,.010,-.012)*smoothstep(.38,.92,l)+vec3(-.008,-.002,.012)*(1.0-smoothstep(.04,.36,l));
  g=(g-.5)*1.07+.5+.004;
  g=g*(1.0+.06*g)/(1.0+.06*g*g);
  return mix(c,clamp(g,0.0,1.0),uProGrade);
}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),
    mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.,1.)),f.x),f.y);
}
float waterNoise(vec2 p){
  float a=0.0;
  a+=0.54*noise2(p);
  a+=0.29*noise2(p*2.04+vec2(11.1,-7.2));
  a+=0.17*noise2(p*4.15+vec2(-3.2,8.4));
  return a;
}
float mvHillH(vec2 p){return noise2(p*.17)+noise2(p*.55+vec2(3.1,1.7))*.42+noise2(p*1.9-vec2(2.3,4.1))*.14;}
vec3 mvUnifiedGrass(vec2 uv, vec3 N, vec3 L, vec3 V, float d, float d2){
  if (uTerrainDetail < .5) {
    float broad=noise2(uv*.065);
    float medium=noise2(uv*.42+vec2(-14.2,9.3));
    float fine=noise2(uv*2.4+vec2(4.3,17.9));
    float layout=clamp(broad*.56+medium*.33+fine*.11,0.,1.);
    vec3 dark=vec3(.075,.18,.08);
    vec3 base=vec3(.135,.31,.12);
    vec3 mid=vec3(.205,.42,.17);
    vec3 soft=vec3(.295,.54,.23);
    vec3 shade=mix(dark,base,smoothstep(.08,.52,layout));
    shade=mix(shade,mid,smoothstep(.42,.78,layout));
    shade=mix(shade,soft,smoothstep(.78,.97,layout)*.55);
    float brush=abs(sin(uv.x*7.+uv.y*3.+medium*2.4));
    shade+=vec3(.03,.045,.018)*smoothstep(.76,.96,brush)*.18;
    shade-=vec3(.018,.014,.008)*fine*.035;
    float sun=.84+.16*d+.06*d2;
    return shade*sun;
  }
  vec2 drift=vec2(
    noise2(uv*.045+vec2(8.7,-4.3))-.5,
    noise2(uv*.045+vec2(-6.2,11.5))-.5
  );
  uv += drift*2.4;
  float broad=noise2(uv*.065);
  float broad2=noise2(uv*.14+vec2(22.4,-7.6));
  float medium=noise2(uv*.42+vec2(-14.2,9.3));
  float fine=noise2(uv*2.4+vec2(4.3,17.9));
  float grain=noise2(uv*8.8+vec2(-8.6,5.4));
  float brushA=pow(abs(sin(uv.x*7.0+uv.y*3.0+medium*2.4)),8.0)*.35;
  float brushB=pow(abs(sin(uv.x*3.6-uv.y*6.4+fine*1.8)),10.0)*.18;
  float brush=clamp(brushA+brushB,0.,1.);
  float layout=clamp(broad*.46+broad2*.28+medium*.18+fine*.08,0.,1.);
  vec3 dark=vec3(.075,.18,.08);
  vec3 base=vec3(.135,.31,.12);
  vec3 mid=vec3(.205,.42,.17);
  vec3 soft=vec3(.295,.54,.23);
  vec3 shade=mix(dark,base,smoothstep(.08,.52,layout));
  shade=mix(shade,mid,smoothstep(.42,.78,layout));
  shade=mix(shade,soft,smoothstep(.78,.97,layout)*.55);
  shade += vec3(.030,.045,.018)*brush;
  float speck=pow(grain,2.6)*.06;
  shade -= vec3(.018,.014,.008)*speck;
  float wear=smoothstep(.70,.95,noise2(uv*.18+vec2(30.0,-18.0)))*.10;
  shade=mix(shade,shade*vec3(.96,.94,.88)+vec3(.01,.01,.005),wear);
  float sheen=pow(max(dot(normalize(reflect(-L,N)),V),0.0),6.0)*.05;
  float sun=.84+.16*d+.06*d2;
  return shade*sun + vec3(.03,.045,.02)*sheen;
}

uniform float uRelief;
void main(){
if(uBuild<900.0&&vBuildT<0.0) discard;
vec3 N=normalize(vNormal);vec3 L=normalize(vec3(-.42,.95,.56));vec3 L2=normalize(vec3(.7,.8,-.4));
float d=max(dot(N,L),0.0), d2=max(dot(N,L2),0.0);
float mvSh=mix(1.0,mvShadow(N,L),1.0-.55*uEvening); d*=mvSh; d2*=mix(1.0,mvSh,.30);
vec3 V=normalize(uCamera-vPos), H=normalize(L+V);
float spec=pow(max(dot(N,H),0.0),29.0)*mvSh;
float fres=pow(1.0-max(dot(N,V),0.0),2.0);
float shine=vData.x, kind=vData.z;
if(((kind>4.5&&kind<6.5)||(kind>8.5&&kind<10.5)) && vTankFill<.018) discard;
vec3 c=vColor*(0.36+0.55*d+0.22*d2)+vec3(.65,.86,1.0)*spec*.35;
float outAlpha=vData.w;
if(kind>.5&&kind<1.5){

  float travel=vData.y-uTime*2.05*uAnimate;
  float circumference=atan(N.z,N.y+.001);
  float broad=waterNoise(vec2(travel*.45,circumference*.72+sin(travel*.28)));
  float eddy=waterNoise(vec2(travel*1.32+broad*1.4,circumference*1.53-uTime*.20*uAnimate));
  float micro=waterNoise(vec2(travel*3.9+eddy*2.0,circumference*2.6+broad));
  float pigment=clamp(.16+.70*eddy+.24*micro,0.,1.);
  vec3 deep=vec3(.01,.21,.42);
  vec3 blue=vec3(.01,.42,.78);
  vec3 highlight=vec3(.28,.71,.84);
  c=mix(deep,blue,pigment);
  c+=highlight*pow(smoothstep(.56,.93,micro+eddy*.13),2.2)*.46;
  c+=vec3(.23,.61,.93)*pow(smoothstep(.59,.83,broad),3.0)*.18;
  c+=vec3(.62,.88,1.)*(pow(max(dot(N,H),0.),33.)*.42+fres*.21);
  c+=vec3(1.0)*pow(max(dot(N,H),0.),140.)*.9;
} else if(kind>8.5&&kind<9.5){

  vec2 impact=vColor.xy;
  float rr=length(vPos.xz-impact);
  float t=uTime*uAnimate;
  float crest=sin(rr*18.-t*4.4);
  float crest2=sin(rr*31.-t*6.2+1.3);
  float energy=exp(-rr*2.5)*smoothstep(.025,.22,vTankFill);
  float churn=waterNoise(vPos.xz*3.0+vec2(t*.37,-t*.31));
  float ripples=.5+.5*sin(vPos.x*3.8+vPos.z*2.7-t*1.3+churn*2.0);
  c=mix(vec3(.008,.28,.56),vec3(.00,.58,.87),.25+.45*churn);
  c+=vec3(.20,.42,.52)*pow(ripples,7.0)*.38;
  c+=vec3(.12,.35,.50)*max(0.,crest)*energy;
  c+=vec3(.52,.84,.96)*pow(max(0.,crest2),6.)*energy*.30;
  float foam=exp(-rr*rr*13.)*(.3+.7*waterNoise(vPos.xz*14.+vec2(t*.9,-t*.8)));
  c=mix(c,vec3(.77,.93,1.),clamp(foam*.49,0.,.50));
  c+=vec3(.35,.62,.85)*(spec*.85+fres*.28);
  c+=vec3(1.0)*pow(max(dot(N,H),0.0),180.0)*1.1;
} else if(kind>9.5&&kind<10.5){

  float rr=length(vPos.xz-vColor.xy);
  float fade=smoothstep(.02,.13,rr)*(1.0-smoothstep(.60,.80,rr));
  float flicker=.76+.24*sin(uTime*3.1*uAnimate+rr*29.0);
  c=vec3(.39,.78,.96)*(.68+.24*d+spec*.34)*flicker;
  outAlpha*=fade*smoothstep(.02,.18,vTankFill);
} else if((kind>1.5&&kind<2.5)||(kind>4.5&&kind<6.5)){
  vec2 uv=vPos.xz;
  float t=uTime*uAnimate;
  float wave=waterNoise(uv*1.5+vec2(t*.41,-t*.29));
  float caust=waterNoise(vec2(vPos.y*2.9-t*.85,vPos.x+vPos.z*.64));
  c=mix(vec3(.01,.17,.31),vec3(.01,.44,.68),clamp(.05+.70*wave+.28*caust,0.,1.));
  c+=vec3(.20,.62,1.0)*pow(max(0.,caust-.51)*2.,2.)*.30;
  c+=vec3(.0,.18,.45)*fres*.20;
  if(kind>5.5){
    c+=vec3(.23,.60,.87)*(.12+wave*.23);
    c+=vec3(.61,.87,1.)*pow(max(dot(N,L),0.),3.)*.12;
  }
} else if(kind>2.5&&kind<3.5){
  float pulse=.88+.12*sin(uTime*1.7*uAnimate+vPos.x*.55+vPos.z*.35);
  c=vColor*(1.05+.30*pulse)+vec3(.05,.15,.08)*pulse;
} else if(kind>3.5&&kind<4.5){

  c=vec3(.16,.40,.49)*(.53+.18*d)+vec3(.55,.88,.98)*(fres*.92+spec*.45);
  c+=vec3(.08,.36,.44)*.15;
} else if(kind>6.5&&kind<7.5){
  vec2 turfUV=vPos.xz*.073;
  vec3 lawn=texture2D(uTurfTex,turfUV,-.5).rgb;
  c=lawn*vec3(.76,.94,.99)*(.71+.18*d+.08*d2);
} else if(kind>7.5&&kind<8.5){

  float rim=pow(1.0-abs(dot(N,V)),2.3);
  float glint=pow(abs(dot(reflect(-V,N),normalize(vec3(.82,.08,-.56)))),22.0);
  c=vec3(.39,.72,.93)*(.75+.12*d)+vec3(.26,.30,.35)*rim+.35*spec*vec3(1.0)+vec3(.78,.86,.95)*glint;
  outAlpha=min(.28,outAlpha*(.075+.78*rim+.65*glint)+pow(max(dot(N,H),0.0),90.0)*.5);
} else if(kind>10.5&&kind<11.5){
  vec2 pos=vPos.xz;
  vec2 ringQ=pos*vec2(.89,1.256)*.01; ringQ*=ringQ;
  float radius=pow(dot(ringQ,ringQ),.25)*100.0;
  float woodland=uRelief*smoothstep(50.0,74.0,radius);
  vec3 closeGrass=texture2D(uTurfTex,pos*.073).rgb;
  vec3 grassWide=texture2D(uTurfTex,pos*.024+vec2(.21,.57)).rgb;
  vec3 grass= mix(closeGrass,grassWide,smoothstep(27.0,100.0,radius)*.45);
  if(woodland<.0001){
    float lum=dot(grass,vec3(.23,.65,.12));
    grass=mix(vec3(lum),grass,.62)*vec3(.76,.94,.99)+vec3(.004,.013,.025);
    grass*=.95+.08*noise2(pos*.05+vec2(17.1,8.2))+.055*noise2(pos*.17+vec2(-6.8,4.3));
    c=grass*(.53+.46*d+.07*d2);
    c=mix(c,c*vec3(.46,.56,.76),uEvening*.81);
  } else {
  float hgt=vPos.y;
  float n1=noise2(pos*.05+vec2(17.1,8.2));
  float n2=noise2(pos*.17+vec2(-6.8,4.3));
  float n3=noise2(pos*.55+vec2(3.3,-9.1));
  float ex=.35;
  vec2 gr=vec2(mvHillH(pos+vec2(ex,0.0))-mvHillH(pos-vec2(ex,0.0)),mvHillH(pos+vec2(0.0,ex))-mvHillH(pos-vec2(0.0,ex)))/(2.0*ex);
  vec3 Nh=normalize(N+vec3(-gr.x,0.0,-gr.y)*1.25*woodland);
  float slope=1.0-clamp(Nh.y,0.0,1.0);
  float dm=max(dot(Nh,normalize(vec3(-.62,.58,.52))),0.0);
  float fb=n1*.55+n2*.3+n3*.15;
  vec3 hillside=mix(vec3(.10,.15,.07),vec3(.17,.22,.10),smoothstep(.3,.75,fb));
  hillside=mix(hillside,vec3(.33,.32,.22),clamp(smoothstep(.55,.9,n2*.6+n3*.4)*.35+smoothstep(18.0,42.0,hgt)*.25,0.0,.6));
  float strata=.5+.5*sin(hgt*2.1+n2*3.0);
  vec3 rock=mix(vec3(.30,.30,.27),vec3(.47,.45,.40),strata*.5+n3*.5);
  float rockMask=smoothstep(.42,.62,slope+(n2-.5)*.25+smoothstep(22.0,44.0,hgt)*.12);
  hillside=mix(hillside,rock,rockMask);
  float lum = dot(grass,vec3(.23,.65,.12));
  grass=mix(vec3(lum),grass,.62)*vec3(.76,.94,.99)+vec3(.004,.013,.025);
  grass*=.83+.23*n1+.092*n2;
  c=mix(grass*(.53+.46*d+.07*d2),hillside*(.52+.78*dm),woodland);
  c=mix(c,c*vec3(.46,.56,.76),uEvening*.81);
  float haze=1.0-exp(-max(0.0,length(vPos-uCamera)-90.0)/320.0);
  float grove = texture2D(uForestTex,pos*.048).g;
  c *= 1.0 + (grove-.30)*.83*woodland*(1.0-rockMask);
  c=mix(c,mix(vec3(.62,.70,.79),vec3(.22,.37,.53),uEvening),(.14+haze*.56)*woodland);
  }
  float grassGlint=pow(max(dot(normalize(reflect(-L,N)),V),0.0),8.0)*.018;
  c+=vec3(.018,.028,.012)*grassGlint;
} else if(kind>11.5&&kind<12.5){
  float cycle=mod(uTime+vData.y*3.35,8.4);
  float lit=1.0-smoothstep(4.0,4.38,cycle)+smoothstep(8.05,8.4,cycle);
  float glass=0.975+0.025*sin(uTime*3.2+vPos.x*7.8);
  c=mix(vec3(.027,.054,.071),vec3(1.0,.78,.38)*glass,lit);
  c+=vec3(.23,.16,.035)*lit;
} else if(kind>12.5&&kind<13.5){
  float cycle=mod(uTime+vData.y*3.35,8.4);
  float lit=1.0-smoothstep(4.0,4.38,cycle)+smoothstep(8.05,8.4,cycle);
  c=vec3(1.0,.65,.20);
  outAlpha*=lit;
}
if((kind>3.5&&kind<4.5)||(kind>7.5&&kind<8.5)) c+=vec3(.08,.12,.14)*fres*(.60+.40*d);
{
  vec3 R=reflect(-V,N);
  if(kind>3.5&&kind<4.5){
    c=mix(c,mvSky(R)*.92,clamp(.04+fres*.30,0.0,.26)*(.35+.65*max(N.y,0.0)+.35*(1.0-abs(N.y))*(1.0-fres)));
    c+=vec3(1.0,.97,.90)*pow(max(dot(N,H),0.0),220.0)*1.15*mvSh;
  } else if((kind>1.5&&kind<2.5)||(kind>4.5&&kind<6.5)){
    c=mix(c,mvSky(R)*vec3(.55,.75,1.0),clamp(fres*.12,0.0,.085));
    c+=vec3(1.0,.98,.94)*pow(max(dot(N,H),0.0),160.0)*1.15*mvSh;
  } else if(kind>7.5&&kind<8.5){
    c+=mvSky(R)*pow(1.0-abs(dot(N,V)),2.0)*.08;
    c+=vec3(1.0)*pow(max(dot(N,H),0.0),160.0)*.9*mvSh;
  }
  if(!((kind>.5&&kind<2.5)||(kind>2.5&&kind<3.5)||(kind>4.5&&kind<6.5)||(kind>7.5&&kind<10.5)||kind>11.5)) c*=mix(vec3(1.0),vec3(.51,.58,.69),(1.0-mvSh)*.96);
  if(uAOOn>.5 && N.y>.55 && vPos.y<.62 && (kind<.5||(kind>6.5&&kind<7.5)||(kind>10.5&&kind<11.5))) c*=mix(1.0,mvContactAO(),uBuild<900.0?smoothstep(1.2,3.4,uBuild):1.0);
}
if(kind<.5 && vPos.y>.2 && vColor.b>.34 && abs(vColor.r-vColor.b)<.25){
  vec3 metalR=reflect(-V,N);
  float specBand=pow(max(0.0,1.0-abs(metalR.y-.13)),11.0);
  float warm=pow(max(dot(metalR,normalize(vec3(.64,-.23,.75))),0.0),14.);
  c*=.91+.11*smoothstep(-.15,.55,metalR.y);
  c+=vec3(.58,.76,.96)*(.22*specBand+.114*min(fres,1.))+vec3(1.0,.68,.29)*warm*(.22+.86*uEvening);
}
c*=mix(vec3(1.0),vec3(.48,.56,.74),uEvening);
if(kind>14.5&&kind<15.5){
  c=vec3(.028,.047,.033);
}
if(kind>13.5&&kind<14.5){
  c=vec3(.98,.77,.46);
  outAlpha=min(1.0,outAlpha*(.04+3.9*uEvening));
}
if(kind>21.5&&kind<22.5){
  float lit = clamp(.43 + .53*d + .16*d2 + .07*N.y,.24,1.13);
  vec3 acero = vColor*lit;
  float barniz = smoothstep(.2,.77,vColor.b);
  float metal = 1.0-smoothstep(.08,.35,abs(vColor.b-vColor.r));
  vec3 refl = reflect(-V,N);
  float linea = pow(max(0.,1.0-abs(refl.y-.19)),9.);
  acero+=vec3(.78,.88,.95)*(.12*linea+.082*fres+.20*spec)*barniz*(.53+.47*metal);
  c=mix(acero,acero*vec3(.57,.72,.89)+vColor*(.09+.22*max(dot(N,vec3(-.41,.86,.30)),0.0))*vec3(.95,.77,.53),uEvening);
}
if(kind>22.5&&kind<23.5)c=mix(vColor*(.73+.19*d),vec3(1.,.85,.53),uEvening);
if(kind>23.5&&kind<24.5){
  float trans=max(0.0,dot(-N,L));
  float leaves=texture2D(uTurfTex,vPos.xz*.24+vPos.y*.127).g;
  c=vColor*(.47+.48*d+.21*d2+.18*N.y+.19*trans)*(.68+.88*leaves);
  c=mix(c,c*vec3(.36,.51,.62),uEvening);
}
if(kind>.5&&kind<1.5){
  float vis=.5+.5*dot(N,V);
  c=c*vec3(.78,.97,1.02)+vec3(.018,.094,.117)*vis;
  c+=uEvening*vec3(.02,.062,.072);
}
if((kind>4.5&&kind<6.5)||(kind>8.5&&kind<9.5)){
  float costado=smoothstep(.0,.8,abs(N.y));
  c=mix(c,c*vec3(.66,.92,.95)+vec3(.012,.068,.072),.82);
  c+=vec3(.018,.073,.072)*costado;
}
c+=vColor*shine*.28*(1.0+uEvening*.71);
float dist=length(vPos-uCamera);
c=mix(c,mix(vec3(.59,.69,.74),vec3(.16,.23,.31),uEvening),max(clamp((dist-118.0)/185.0,0.,.085),clamp((dist-length(uCamera)-18.0)/210.0,0.,.34)*(1.0-.3*clamp(vPos.y/60.0,0.,1.))));
if(uBuild<900.0){
  float g=vBuildM<.5?1.0-smoothstep(0.0,.55,vBuildT):1.0-smoothstep(0.0,1.0,vBuildT);
  c=mix(c,vec3(.57,.72,.82),g*.14);
  c+=vec3(.03,.05,.06)*g*g*.50;
}
if((kind>1.5&&kind<2.5)||(kind>4.5&&kind<6.5)||(kind>8.5&&kind<9.5)){float wl=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(wl),c,1.07),vec3(0.0));}
c=mvGrade(c);
if(kind>10.5&&kind<11.5)c+=vec3(.004,.009,.013)*uEvening;

if(kind>10.5 && kind<11.5 && uRelief<1.0){
  float air=smoothstep(85.0,250.0,length(vPos.xz))*(1.0-uRelief);
  c=mix(c,mix(vec3(.684,.785,.865),vec3(.232,.322,.46),uEvening),air);
}
gl_FragColor=vec4(c,outAlpha);
}`;
  const fallbackVert = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute vec4 aData;
uniform mat4 uVP; uniform float uTime; uniform float uLevels[36];
varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos; varying vec4 vData;
float getLevel(float id){
  if(id < 0.5) return uLevels[0];
  if(id < 1.5) return uLevels[1];
  if(id < 2.5) return uLevels[2];
  if(id < 3.5) return uLevels[3];
  if(id < 4.5) return uLevels[4];
  if(id < 5.5) return uLevels[5];
  if(id < 6.5) return uLevels[6];
  if(id < 7.5) return uLevels[7];
  if(id < 8.5) return uLevels[8];
  if(id < 9.5) return uLevels[9];
  if(id < 10.5) return uLevels[10];
  if(id < 11.5) return uLevels[11];
  if(id < 12.5) return uLevels[12];
  if(id < 13.5) return uLevels[13];
  if(id < 14.5) return uLevels[14];
  if(id < 15.5) return uLevels[15];
  if(id < 16.5) return uLevels[16];
  if(id < 17.5) return uLevels[17];
  if(id < 18.5) return uLevels[18];
  if(id < 19.5) return uLevels[19];
  if(id < 20.5) return uLevels[20];
  if(id < 21.5) return uLevels[21];
  if(id < 22.5) return uLevels[22];
  if(id < 23.5) return uLevels[23];
  if(id < 24.5) return uLevels[24];
  if(id < 25.5) return uLevels[25];
  if(id < 26.5) return uLevels[26];
  if(id < 27.5) return uLevels[27];
  if(id < 28.5) return uLevels[28];
  if(id < 29.5) return uLevels[29];
  if(id < 30.5) return uLevels[30];
  if(id < 31.5) return uLevels[31];
  if(id < 32.5) return uLevels[32];
  if(id < 33.5) return uLevels[33];
  if(id < 34.5) return uLevels[34];
  return uLevels[35];
}
uniform float uRelief;
void main(){
  vec3 p=aPos;
  bool isGround=aData.z>10.5 && aData.z<11.5;
  if(isGround) p.y=mix(-.048,p.y,uRelief);
  if(aData.z>4.5 && aData.z<6.5){

    float level=clamp(getLevel(aData.y),.0,.94);
    p.y=.52+(p.y-.52)*level;
    if(aData.z>5.5){
      p.y+=(.025*sin(aPos.x*3.0+uTime*.87)+.019*sin(aPos.z*3.9-uTime*.72))*level;
    }
  }
  vPos=p;vNormal=isGround?mix(vec3(0.,1.,0.),aNormal,uRelief):aNormal;vColor=aColor;vData=aData;gl_Position=uVP*vec4(p,1.0);
}`;
  const fallbackFrag = `
precision highp float;
varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos; varying vec4 vData;
uniform vec3 uCamera; uniform float uTime; uniform float uAnimate; uniform float uTerrainDetail; uniform float uEvening;
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),
    mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.,1.)),f.x),f.y);
}
float waterNoise(vec2 p){
  float a=0.0;
  a+=0.54*noise2(p);
  a+=0.29*noise2(p*2.04+vec2(11.1,-7.2));
  a+=0.17*noise2(p*4.15+vec2(-3.2,8.4));
  return a;
}
float mvHillH(vec2 p){return noise2(p*.17)+noise2(p*.55+vec2(3.1,1.7))*.42+noise2(p*1.9-vec2(2.3,4.1))*.14;}
vec3 mvUnifiedGrass(vec2 uv, vec3 N, vec3 L, vec3 V, float d, float d2){
  if (uTerrainDetail < .5) {
    float broad=noise2(uv*.065);
    float medium=noise2(uv*.42+vec2(-14.2,9.3));
    float fine=noise2(uv*2.4+vec2(4.3,17.9));
    float layout=clamp(broad*.56+medium*.33+fine*.11,0.,1.);
    vec3 dark=vec3(.075,.18,.08);
    vec3 base=vec3(.135,.31,.12);
    vec3 mid=vec3(.205,.42,.17);
    vec3 soft=vec3(.295,.54,.23);
    vec3 shade=mix(dark,base,smoothstep(.08,.52,layout));
    shade=mix(shade,mid,smoothstep(.42,.78,layout));
    shade=mix(shade,soft,smoothstep(.78,.97,layout)*.55);
    float brush=abs(sin(uv.x*7.+uv.y*3.+medium*2.4));
    shade+=vec3(.03,.045,.018)*smoothstep(.76,.96,brush)*.18;
    shade-=vec3(.018,.014,.008)*fine*.035;
    float sun=.84+.16*d+.06*d2;
    return shade*sun;
  }
  vec2 drift=vec2(
    noise2(uv*.045+vec2(8.7,-4.3))-.5,
    noise2(uv*.045+vec2(-6.2,11.5))-.5
  );
  uv += drift*2.4;
  float broad=noise2(uv*.065);
  float broad2=noise2(uv*.14+vec2(22.4,-7.6));
  float medium=noise2(uv*.42+vec2(-14.2,9.3));
  float fine=noise2(uv*2.4+vec2(4.3,17.9));
  float grain=noise2(uv*8.8+vec2(-8.6,5.4));
  float brushA=pow(abs(sin(uv.x*7.0+uv.y*3.0+medium*2.4)),8.0)*.35;
  float brushB=pow(abs(sin(uv.x*3.6-uv.y*6.4+fine*1.8)),10.0)*.18;
  float brush=clamp(brushA+brushB,0.,1.);
  float layout=clamp(broad*.46+broad2*.28+medium*.18+fine*.08,0.,1.);
  vec3 dark=vec3(.075,.18,.08);
  vec3 base=vec3(.135,.31,.12);
  vec3 mid=vec3(.205,.42,.17);
  vec3 soft=vec3(.295,.54,.23);
  vec3 shade=mix(dark,base,smoothstep(.08,.52,layout));
  shade=mix(shade,mid,smoothstep(.42,.78,layout));
  shade=mix(shade,soft,smoothstep(.78,.97,layout)*.55);
  shade += vec3(.030,.045,.018)*brush;
  float speck=pow(grain,2.6)*.06;
  shade -= vec3(.018,.014,.008)*speck;
  float wear=smoothstep(.70,.95,noise2(uv*.18+vec2(30.0,-18.0)))*.10;
  shade=mix(shade,shade*vec3(.96,.94,.88)+vec3(.01,.01,.005),wear);
  float sheen=pow(max(dot(normalize(reflect(-L,N)),V),0.0),6.0)*.05;
  float sun=.84+.16*d+.06*d2;
  return shade*sun + vec3(.03,.045,.02)*sheen;
}

void main(){
vec3 N=normalize(vNormal);vec3 L=normalize(vec3(-.42,.95,.56));vec3 L2=normalize(vec3(.7,.8,-.4));
float d=max(dot(N,L),0.0), d2=max(dot(N,L2),0.0);
vec3 V=normalize(uCamera-vPos), H=normalize(L+V);
float spec=pow(max(dot(N,H),0.0),29.0);
float fres=pow(1.0-max(dot(N,V),0.0),2.0);
float shine=vData.x, kind=vData.z;
float outAlpha=vData.w;
vec3 c=vColor*(0.36+0.55*d+0.22*d2)+vec3(.65,.86,1.0)*spec*.35;
if(kind>.5&&kind<1.5){

  float s=vData.y;
  float circumference=atan(N.z,N.y+.0001);
  float travel=s-uTime*2.25*uAnimate;
  float drift=waterNoise(vec2(travel*.58,circumference*.75+sin(travel*.21)));
  float eddy=waterNoise(vec2(travel*1.30+drift*2.2,circumference*1.3-uTime*.26*uAnimate));
  float fine=waterNoise(vec2(travel*3.55+eddy*1.6,circumference*2.0+drift*.8));
  float luma=clamp(.18+eddy*.83+fine*.25,0.,1.);
  vec3 deep=vec3(.012,.16,.41), aqua=vec3(.018,.43,.79), glassy=vec3(.45,.79,1.0);
  c=mix(deep,aqua,luma);
  c+=glassy*pow(smoothstep(.52,.91,fine+eddy*.17),2.4)*.44;
  c+=vec3(.34,.83,.98)*pow(smoothstep(.56,.83,drift),3.)*.21;
  float sheen=pow(max(dot(N,H),0.0),21.0);
  c+=vec3(.68,.94,1.)*(sheen*.27+fres*.22);
} else if((kind>1.5&&kind<2.5)||(kind>4.5&&kind<6.5)){

  vec2 p=vPos.xz;
  float wave=waterNoise(p*1.6+vec2(uTime*.65,-uTime*.42)*uAnimate);
  float caust=waterNoise(vec2(vPos.y*3.0-uTime*1.4*uAnimate,vPos.x+vPos.z*.7));
  c=mix(vec3(.008,.14,.38),vec3(.023,.46,.81),clamp(.22+.9*wave+.35*caust,0.,1.));
  c+=vec3(.45,.95,1.)*pow(max(0.,caust-.48)*2.0,2.)*.35;
  c+=vec3(.33,.74,.94)*fres*.18;
  if(kind>5.5){c+=vec3(.21,.57,.89)*(.28+wave*.23);c+=vec3(.64,.98,1.0)*pow(max(dot(N,L),0.0),3.0)*.20;}
} else if(kind>2.5&&kind<3.5){
  float pulse=.88+.12*sin(uTime*1.7*uAnimate+vPos.x*.55+vPos.z*.35);
  c=vColor*(1.22+.58*pulse)+vec3(.08,.23,.10)*pulse;
} else if(kind>3.5&&kind<4.5){

  c=vec3(.12,.45,.56)*(.53+.18*d)+vec3(.55,.88,.98)*(fres*.92+spec*.45);
  c+=vec3(.08,.36,.44)*.15;
} else if(kind>6.5&&kind<7.5){
  c=mvUnifiedGrass(vPos.xz,N,L,V,d,d2);
} else if(kind>7.5&&kind<8.5){

  float rim=pow(1.0-max(dot(N,V),0.0),2.3);
  c=vColor*(.77+.19*d+.08*d2)+vec3(.15,.15,.16)*rim+.12*spec*vec3(1.0);
} else if(kind>10.5&&kind<11.5){
  vec2 pos=vPos.xz;
  float wooded=smoothstep(68.0,104.0,length(pos));
  vec3 meadow=mvUnifiedGrass(pos,N,L,V,d,d2);
  float shade=noise2(pos*.063+vec2(3.8,6.4));
  float leaves=noise2(pos*.21+vec2(11.2,-9.5));
  vec3 canopy=mix(vec3(.11,.24,.095),vec3(.21,.39,.15),shade*.65+leaves*.35);
  c=mix(meadow,canopy*(.68+.34*d+.08*d2),wooded);
} else if(kind>11.5&&kind<12.5){
  float cycle=mod(uTime+vData.y*3.35,8.4);
  float lit=1.0-smoothstep(4.0,4.38,cycle)+smoothstep(8.05,8.4,cycle);
  float glass=0.975+0.025*sin(uTime*3.2+vPos.x*7.8);
  c=mix(vec3(.027,.054,.071),vec3(1.0,.78,.38)*glass,lit);
  c+=vec3(.23,.16,.035)*lit;
} else if(kind>12.5&&kind<13.5){
  float cycle=mod(uTime+vData.y*3.35,8.4);
  float lit=1.0-smoothstep(4.0,4.38,cycle)+smoothstep(8.05,8.4,cycle);
  c=vec3(1.0,.65,.20);
  outAlpha*=lit;
}
if((kind>3.5&&kind<4.5)||(kind>7.5&&kind<8.5)) c+=vec3(.08,.12,.14)*fres*(.60+.40*d);
c*=mix(vec3(1.0),vec3(.48,.56,.74),uEvening);
if(kind>14.5&&kind<15.5){
  c=vec3(.028,.047,.033);
}
if(kind>13.5&&kind<14.5){
  c=vec3(.98,.77,.46);
  outAlpha=min(1.0,outAlpha*(.04+3.9*uEvening));
}
c+=vColor*shine*.28*(1.0+uEvening*.71);
float dist=length(vPos-uCamera);
c=mix(c,mix(vec3(.64,.72,.79),vec3(.20,.26,.32),uEvening),max(clamp((dist-105.0)/155.0,0.,.10),clamp((dist-length(uCamera)-18.0)/210.0,0.,.34)*(1.0-.3*clamp(vPos.y/60.0,0.,1.))));
gl_FragColor=vec4(c,outAlpha);
}`;
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let program;
  let enhancedWaterShader = true;
  function createProgram(vertexSource, fragmentSource) {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Error al enlazar shaders');
    return p;
  }
  try {
    program = createProgram(vert, frag);
  } catch (e) {
    console.error('Error del shader de agua mejorada:', e);
    try {
      enhancedWaterShader = false;
      program = createProgram(fallbackVert, fallbackFrag);
      console.warn('Renderizador de agua de compatibilidad activado. El modelo 3D seguirá funcionando.');
    } catch (fallbackError) {
      console.error('Error del renderizador de compatibilidad:', fallbackError);
      const notice = document.getElementById('notice');
      notice.querySelector('.notice-title').textContent = 'Error del motor gráfico';
      notice.querySelector('.notice-text').textContent = 'El navegador no puede iniciar los shaders del modelo. Abre F12 > Consola para ver el error específico.';
      notice.style.display = 'block';
      document.documentElement.classList.add('mv-scene-ready');
      return;
    }
  }
  gl.useProgram(program);
  const loc = {
    pos: gl.getAttribLocation(program, 'aPos'),
    normal: gl.getAttribLocation(program, 'aNormal'),
    color: gl.getAttribLocation(program, 'aColor'),
    data: gl.getAttribLocation(program, 'aData'),
    build: gl.getAttribLocation(program, 'aBuild'),
    buildT: gl.getUniformLocation(program, 'uBuild'),
    relief: gl.getUniformLocation(program, 'uRelief'),
    vp: gl.getUniformLocation(program, 'uVP'),
    cam: gl.getUniformLocation(program, 'uCamera'),
    time: gl.getUniformLocation(program, 'uTime'),
    levels: gl.getUniformLocation(program, 'uLevels[0]'),
    anim: gl.getUniformLocation(program, 'uAnimate'),
    terrainDetail: gl.getUniformLocation(program, 'uTerrainDetail'),
    turf: gl.getUniformLocation(program, 'uTurfTex'),
    forest: gl.getUniformLocation(program, 'uForestTex'),
    evening: gl.getUniformLocation(program, 'uEvening')
  };
  function terrainRand(seed) {
    let value = seed >>> 0;
    return () => {
      value = Math.imul(value, 1664525) + 1013904223 >>> 0;
      return value / 4294967296;
    };
  }
  function terrainTextureCanvas(type) {
    const size = 512;
    const textureLimit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const deviceMemory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : 6;
    const viewportPixels = Math.max(1, canvas.clientWidth * canvas.clientHeight);
    const terrainTextureScale = textureLimit >= 2048 && deviceMemory >= 8 && viewportPixels >= 3e6 ? 4 : textureLimit >= 1024 && deviceMemory >= 4 ? 2 : 1;
    const cv = document.createElement('canvas');
    cv.width = size * terrainTextureScale;
    cv.height = size * terrainTextureScale;
    const ctx = cv.getContext('2d', {
      alpha: false
    });
    ctx.scale(terrainTextureScale, terrainTextureScale);
    const rand = terrainRand(type === 'turf' ? 380144 : 709123);
    if (type === 'turf') {
      ctx.fillStyle = '#456c33';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 3200; i++) {
        const x = rand() * size, y = rand() * size;
        const r = 2 + rand() * 21;
        ctx.fillStyle = ['rgba(29,64,24,.13)', 'rgba(109,137,61,.11)', 'rgba(80,119,46,.16)', 'rgba(35,74,27,.10)'][Math.floor(rand() * 4)];
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (.35 + rand() * .5), rand() * 6.283, 0, 6.283);
        ctx.fill();
      }
      const colors = ['#355b28', '#6b9148', '#749b4b', '#294e22', '#89a453', '#4e752f', '#587d39', '#a2a36a'];
      ctx.lineCap = 'round';
      for (let i = 0; i < 37e3; i++) {
        const x = rand() * size, y = rand() * size;
        const len = .8 + rand() * 2.7;
        const angle = -.9 + rand() * 1.8;
        ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
        ctx.globalAlpha = .17 + rand() * .34;
        ctx.lineWidth = .35 + rand() * .8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * len, y - Math.sin(angle) * len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#1c381b';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 1550; i++) {
        const x = rand() * size, y = rand() * size;
        const radius = 3.8 + rand() * 10.7;
        const dark = ['#142e19', '#20391d', '#294925', '#183923'][Math.floor(rand() * 4)];
        const crown = ['#2c5126', '#3e652d', '#355d2c', '#476d36', '#426936', '#254925', '#587942'][Math.floor(rand() * 7)];
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.ellipse(x + radius * .25, y + radius * .32, radius * 1.2, radius * .8, rand() * 3.14, 0, 6.283);
        ctx.fill();
        ctx.fillStyle = crown;
        ctx.beginPath();
        ctx.ellipse(x, y, radius * (.68 + rand() * .47), radius * (.66 + rand() * .42), rand() * 3.14, 0, 6.283);
        ctx.fill();
        ctx.fillStyle = 'rgba(132,170,87,.17)';
        ctx.beginPath();
        ctx.ellipse(x - radius * .24, y - radius * .31, radius * .45, radius * .33, 0, 0, 6.283);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(12,38,17,.24)';
      for (let i = 0; i < 3e3; i++) {
        const x = rand() * size, y = rand() * size;
        ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 3);
      }
    }
    return cv;
  }
  const terrainAnisotropy = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') || gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
  function mvSeamlessCanvas(source) {
    const size = source.width, half = size / 2, feather = .14;
    for (const vertical of [false, true]) {
      const layer = document.createElement('canvas');
      layer.width = layer.height = size;
      const pen = layer.getContext('2d');
      for (const offset of [-half, half]) pen.drawImage(source, vertical ? 0 : offset, vertical ? offset : 0);
      const mask = pen.createLinearGradient(0, 0, vertical ? 0 : size, vertical ? size : 0);
      mask.addColorStop(0, '#000');
      mask.addColorStop(.02, '#000');
      mask.addColorStop(feather, 'rgba(0,0,0,0)');
      mask.addColorStop(1 - feather, 'rgba(0,0,0,0)');
      mask.addColorStop(.98, '#000');
      mask.addColorStop(1, '#000');
      pen.globalCompositeOperation = 'destination-in';
      pen.fillStyle = mask;
      pen.fillRect(0, 0, size, size);
      const target = source.getContext('2d');
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.drawImage(layer, 0, 0);
    }
    return source;
  }
  function makeTerrainTexture(canvas, unit) {
    const tex = gl.createTexture();
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (terrainAnisotropy) gl.texParameterf(gl.TEXTURE_2D, terrainAnisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(terrainAnisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }
  const turfTexture = makeTerrainTexture(mvSeamlessCanvas(terrainTextureCanvas('turf')), gl.TEXTURE1);
  const forestTexture = makeTerrainTexture(mvSeamlessCanvas(terrainTextureCanvas('forest')), gl.TEXTURE2);
  gl.useProgram(program);
  if (loc.turf !== null) gl.uniform1i(loc.turf, 1);
  if (loc.forest !== null) gl.uniform1i(loc.forest, 2);
  const mvLoc = {
    lightVP: gl.getUniformLocation(program, 'uLightVP'),
    shadowMap: gl.getUniformLocation(program, 'uShadowMap'),
    shadowOn: gl.getUniformLocation(program, 'uShadowOn'),
    shadowTexel: gl.getUniformLocation(program, 'uShadowTexel'),
    tankAO: gl.getUniformLocation(program, 'uTankAO[0]'),
    aoOn: gl.getUniformLocation(program, 'uAOOn'),
    skyRefl: gl.getUniformLocation(program, 'uSkyRefl'),
    skyReflReady: gl.getUniformLocation(program, 'uSkyReflReady'),
    grade: gl.getUniformLocation(program, 'uProGrade')
  };
  if (mvLoc.shadowMap) gl.uniform1i(mvLoc.shadowMap, 3);
  if (mvLoc.skyRefl) gl.uniform1i(mvLoc.skyRefl, 4);
  if (mvLoc.grade) gl.uniform1f(mvLoc.grade, 1);
  let mvRelief = 0;
  let mvShadowBuildAt = 0, mvBuildNow = 0, mvLabelFade = -1;
  let mvShadowDirty = true, mvShadowNext = 0, mvShadowTopView = null, mvAOReady = true;
  const mvShadow = (() => {
    if (!enhancedWaterShader || !mvLoc.lightVP || /[?&]sombras=0/i.test(location.search)) return null;
    const isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const depthExt = isGL2 ? null : gl.getExtension('WEBGL_depth_texture');
    if (!isGL2 && !depthExt) return null;
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const size = Math.min(maxTex, mvUltra ? 4096 : 2048);
    try {
      const depth = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (isGL2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      const color = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, color);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA4, size, size);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, null);
      if (!ok) return null;
      const sp = gl.createProgram();
      gl.attachShader(sp, shader(gl.VERTEX_SHADER, vert));
      gl.attachShader(sp, shader(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 vData;varying float vTankFill;varying float vBuildT;uniform float uBuild;void main(){if(uBuild<900.0&&vBuildT<0.0)discard;float k=vData.z;if(vData.w<.10||(k>8.5&&k<10.5)||(k>.5&&k<1.5)||(k>2.5&&k<3.5)||(k>11.5&&k<13.5))discard;if(((k>4.5&&k<6.5))&&vTankFill<.018)discard;gl_FragColor=vec4(1.0);}'));
      for (const [name, index] of [['aPos', loc.pos], ['aNormal', loc.normal], ['aColor', loc.color], ['aData', loc.data], ['aBuild', loc.build]]) if (index >= 0) gl.bindAttribLocation(sp, index, name);
      gl.linkProgram(sp);
      if (!gl.getProgramParameter(sp, gl.LINK_STATUS)) return null;
      const Ll = Math.hypot(-.42, .95, .56), L = [-.42 / Ll, .95 / Ll, .56 / Ll], center = [0, 0, 0], half = 58;
      const eye = [center[0] + L[0] * 160, center[1] + L[1] * 160, center[2] + L[2] * 160];
      const ortho = [1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, -2 / 319, 0, 0, 0, -321 / 319, 1];
      return {
        fbo: fbo,
        depth: depth,
        size: size,
        lightVP: null,
        makeLightVP: () => new Float32Array(matMul(ortho, lookAt(eye, center, [0, 1, 0]))),
        program: sp,
        relief: gl.getUniformLocation(sp, 'uRelief'),
        vp: gl.getUniformLocation(sp, 'uVP'),
        time: gl.getUniformLocation(sp, 'uTime'),
        levels: gl.getUniformLocation(sp, 'uLevels[0]'),
        anim: gl.getUniformLocation(sp, 'uAnimate'),
        lvp: gl.getUniformLocation(sp, 'uLightVP'),
        build: gl.getUniformLocation(sp, 'uBuild')
      };
    } catch (error) {
      console.warn('MTYV 3D: sombras no disponibles en este equipo:', error && error.message);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return null;
    }
  })();
  function mvRenderShadowMap(now, drawShadowCasters) {
    if (!mvShadow) return;
    if (!mvShadow.lightVP) mvShadow.lightVP = mvShadow.makeLightVP();
    const top = isTopViewMode();
    if (top !== mvShadowTopView) {
      mvShadowTopView = top;
      mvShadowDirty = true;
    }
    let levelKey = 0;
    for (let i = 0; i < levelsUniform.length; i++) levelKey += levelsUniform[i] * (i + 1);
    if (Math.abs(levelKey - mvShadowNext) > 5e-4) {
      mvShadowNext = levelKey;
      mvShadowDirty = true;
    }
    if (mvBuildNow < 900 && now - mvShadowBuildAt > 140) {
      mvShadowBuildAt = now;
      mvShadowDirty = true;
    }
    if (!mvShadowDirty) return;
    mvShadowDirty = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, mvShadow.fbo);
    gl.viewport(0, 0, mvShadow.size, mvShadow.size);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.6, 3);
    gl.useProgram(mvShadow.program);
    gl.uniformMatrix4fv(mvShadow.vp, false, mvShadow.lightVP);
    gl.uniformMatrix4fv(mvShadow.lvp, false, mvShadow.lightVP);
    gl.uniform1f(mvShadow.relief, mvRelief);
    gl.uniform1f(mvShadow.time, elapsed);
    gl.uniform1fv(mvShadow.levels, levelsUniform);
    gl.uniform1f(mvShadow.anim, 0);
    if (mvShadow.build) gl.uniform1f(mvShadow.build, mvBuildNow);
    drawShadowCasters();
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function mvBindProUniforms() {
    if (!enhancedWaterShader) return;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, mvShadow ? mvShadow.depth : null);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, skyTexture);
    gl.activeTexture(gl.TEXTURE0);
    if (mvLoc.shadowOn) gl.uniform1f(mvLoc.shadowOn, mvShadow ? 1 : 0);
    if (mvShadow && mvShadow.lightVP) {
      gl.uniformMatrix4fv(mvLoc.lightVP, false, mvShadow.lightVP);
      gl.uniform2f(mvLoc.shadowTexel, 1 / mvShadow.size, 1 / mvShadow.size);
    }
    if (mvLoc.skyReflReady) gl.uniform1f(mvLoc.skyReflReady, skyReady ? 1 : 0);
    if (!mvAOReady && mvLoc.tankAO && tankLabels.length) {
      const ao = new Float32Array(56);
      tankLabels.slice(0, 14).forEach((p, i) => {
        ao[i * 4] = p.x;
        ao[i * 4 + 1] = p.z;
        ao[i * 4 + 2] = (p.radius || 1) * 1.04;
      });
      gl.uniform4fv(mvLoc.tankAO, ao);
      gl.uniform1f(mvLoc.aoOn, 1);
      mvAOReady = true;
    }
  }
  gl.activeTexture(gl.TEXTURE0);
  const skyVertex = `\nattribute vec2 aSkyPosition;\nvarying vec2 vSkyNdc;\nvoid main(){vSkyNdc=aSkyPosition;gl_Position=vec4(aSkyPosition,1.0,1.0);}`;
  const skyFragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vSkyNdc;
uniform sampler2D uSkyMap;
uniform vec3 uSkyForward;
uniform vec3 uSkyRight;
uniform vec3 uSkyUp;
uniform float uSkyAspect;
uniform float uSkySeconds;
uniform float uSkyReady;
uniform float uEvening;
uniform float uSkyProcedural;
float mvH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float mvN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mvH(i),mvH(i+vec2(1,0)),f.x),mix(mvH(i+vec2(0,1)),mvH(i+vec2(1,1)),f.x),f.y);}
float mvFbm(vec2 p){float a=.5,s=0.0;for(int i=0;i<5;i++){s+=a*mvN(p);p=p*2.03+vec2(17.3,-9.1);a*=.5;}return s;}
vec3 mvProceduralSky(vec3 d,float t,float ev){
  vec3 sunDir=normalize(vec3(-.42,.95,.56));
  vec3 sunEve=normalize(vec3(-.80,.10,.58));
  vec3 S=normalize(mix(sunDir,sunEve,ev));
  float y=max(d.y,0.0);
  float mu=max(dot(d,S),0.0);
  vec3 zen=mix(vec3(.16,.40,.80),vec3(.043,.088,.19),ev);
  vec3 hor=mix(vec3(.72,.83,.93),vec3(.29,.42,.59),ev);
  vec3 sky=mix(hor,zen,pow(y,.48));
  sky=mix(sky,hor*1.05,exp(-y*14.0)*.55);
  sky+=mix(vec3(1.0,.93,.80),vec3(.34,.33,.42),ev)*(pow(mu,6.0)*.22+pow(mu,48.0)*.35);
  sky+=vec3(1.0,.96,.88)*smoothstep(.9994,.9998,mu)*3.0*(1.0-ev);
  vec2 uv=d.xz/(y+.085)*.55+vec2(t*.010,t*.004);
  float base=mvFbm(uv*1.15);
  float detail=mvFbm(uv*3.4+vec2(base*1.6,-t*.006));
  float cov=smoothstep(.50,.80,base*.78+detail*.32);
  float shade=mvFbm(uv*1.15+S.xz*.18)-base;
  vec3 lit=mix(vec3(1.0,.99,.97),vec3(.27,.33,.42),ev);
  vec3 dark=mix(vec3(.58,.64,.74),vec3(.12,.18,.29),ev);
  vec3 cloud=mix(lit,dark,clamp(.45+shade*2.4+(1.0-detail)*.35,0.0,1.0));
  cloud+=lit*pow(mu,10.0)*.25;
  float fade=smoothstep(.0,.16,d.y);
  sky=mix(sky,cloud,cov*fade*.92);
  sky=mix(sky,hor*vec3(.94,.96,.98),exp(-max(d.y,0.0)*22.0)*.45);
  if(d.y<.025) sky=mix(mix(vec3(.684,.785,.865),vec3(.232,.322,.46),ev),sky,smoothstep(0.0,.025,d.y));
  return sky;
}
void main(){
  vec3 direction=normalize(uSkyForward+uSkyRight*(vSkyNdc.x*uSkyAspect*.404026)+uSkyUp*(vSkyNdc.y*.404026));
  if(uSkyProcedural>.5){gl_FragColor=vec4(mvProceduralSky(direction,uSkySeconds,uEvening),1.0);return;}
  float azimuth=atan(direction.z,direction.x);
  float elevation=asin(clamp(direction.y,-1.0,1.0));
  vec2 uv=vec2(fract(azimuth*.1591549431+uSkySeconds*.00120),clamp(.27+elevation*.68,.008,.992));
  vec3 clearSky=mix(vec3(.76,.88,.95),vec3(.27,.56,.79),smoothstep(-.24,.82,direction.y));
  vec3 photoSky=texture2D(uSkyMap,uv).rgb;
  vec3 outputSky=mix(clearSky,photoSky,uSkyReady);
  vec3 duskSky=mix(outputSky*vec3(.53,.62,.77),mix(vec3(.35,.40,.48),vec3(.18,.30,.46),smoothstep(-.15,.70,direction.y)),.26);
  outputSky=mix(outputSky,duskSky,uEvening);
  gl_FragColor=vec4(outputSky,1.0);
}`;
  let skyProgram = null, skyTexture = null, skyBuffer = null, skyReady = false, skyAssetSettled = false, skyLoc = null;
  try {
    skyProgram = createProgram(skyVertex, skyFragment);
    skyLoc = {
      pos: gl.getAttribLocation(skyProgram, 'aSkyPosition'),
      map: gl.getUniformLocation(skyProgram, 'uSkyMap'),
      forward: gl.getUniformLocation(skyProgram, 'uSkyForward'),
      right: gl.getUniformLocation(skyProgram, 'uSkyRight'),
      up: gl.getUniformLocation(skyProgram, 'uSkyUp'),
      aspect: gl.getUniformLocation(skyProgram, 'uSkyAspect'),
      seconds: gl.getUniformLocation(skyProgram, 'uSkySeconds'),
      ready: gl.getUniformLocation(skyProgram, 'uSkyReady'),
      evening: gl.getUniformLocation(skyProgram, 'uEvening'),
      procedural: gl.getUniformLocation(skyProgram, 'uSkyProcedural')
    };
    skyBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    skyTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, skyTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([170, 211, 238, 255]));
    const skyImage = new Image;
    skyImage.onload = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, skyTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      const maximumTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      let skySource = skyImage;
      if (maximumTextureSize < skyImage.width || maximumTextureSize < skyImage.height) {
        const skyWidth = Math.min(skyImage.width, Math.pow(2, Math.floor(Math.log2(maximumTextureSize))));
        const skyHeight = Math.max(1, Math.round(skyWidth * skyImage.height / skyImage.width));
        const skyCanvas = document.createElement('canvas');
        skyCanvas.width = skyWidth;
        skyCanvas.height = skyHeight;
        skyCanvas.getContext('2d', {
          alpha: false
        }).drawImage(skyImage, 0, 0, skyWidth, skyHeight);
        skySource = skyCanvas;
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skySource);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      const skyAnisotropy = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (skyAnisotropy) {
        gl.texParameterf(gl.TEXTURE_2D, skyAnisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(skyAnisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      skyReady = true;
      skyAssetSettled = true;
    };
    skyImage.onerror = () => {
      skyAssetSettled = true;
      console.warn('Cielo de Monterrey no disponible');
    };
    if (mvSkyPhoto) skyImage.src = '/Telemetria/imagenes/cielo_monterrey_4k.jpg?v=90';
    else skyAssetSettled = true;
  } catch (skyError) {
    skyProgram = null;
    console.warn('Cielo dinámico no disponible:', skyError);
  }
  function renderSky(eye, target, seconds, aspect) {
    if (!skyProgram) return;
    const forward = norm(minus(target, eye));
    const right = norm(cross(forward, [0, 1, 0]));
    const up = norm(cross(right, forward));
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.depthMask(false);
    gl.useProgram(skyProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuffer);
    gl.enableVertexAttribArray(skyLoc.pos);
    gl.vertexAttribPointer(skyLoc.pos, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, skyTexture);
    gl.uniform1i(skyLoc.map, 0);
    gl.uniform3fv(skyLoc.forward, new Float32Array(forward));
    gl.uniform3fv(skyLoc.right, new Float32Array(right));
    gl.uniform3fv(skyLoc.up, new Float32Array(up));
    gl.uniform1f(skyLoc.aspect, aspect);
    gl.uniform1f(skyLoc.seconds, seconds);
    gl.uniform1f(skyLoc.ready, skyReady ? 1 : 0);
    if (skyLoc.evening !== null) gl.uniform1f(skyLoc.evening, eveningBlend);
    if (skyLoc.procedural) gl.uniform1f(skyLoc.procedural, mvSkyPhoto && skyReady && mvRelief > .99 ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    gl.enable(gl.DEPTH_TEST);
  }
  const colorCache = {};
  function rgb(h) {
    if (!colorCache[h]) {
      h = h.replace('#', '');
      colorCache[h] = [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
    }
    return colorCache[h];
  }
  let A = [[], [], []];
  const MVS = 16;
  let mvTag = [-10, 0, 0, 0];
  function vec(x, y, z) {
    return [x, y, z];
  }
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => {
    const l = Math.hypot(...a) || 1;
    return mul(a, 1 / l);
  };
  function vertex(v, n, c, e = 0, s = 0, k = 0, a = 1) {
    const col = Array.isArray(c) ? c : rgb(c);
    const m = mvTag[2], delay = m === 3 ? mvTag[0] + Math.abs(s) * mvTag[3] : m === 4 ? mvTag[0] + (v[0] + 46) * mvTag[3] : mvTag[0];
    return [...v, ...n, ...col, e, s, k, a, delay, mvTag[1], m > 2.5 ? 0 : m];
  }
  function tri(group, v1, n1, v2, n2, v3, n3, c, e = 0, s = 0, k = 0, a = 1) {
    const out = A[group];
    out.push(...vertex(v1, n1, c, e, s, k, a), ...vertex(v2, n2, c, e, s, k, a), ...vertex(v3, n3, c, e, s, k, a));
  }
  function quad(g, a, b, c, d, n, col, emit = 0, kind = 0, alpha = 1) {
    tri(g, a, n, b, n, c, n, col, emit, 0, kind, alpha);
    tri(g, a, n, c, n, d, n, col, emit, 0, kind, alpha);
  }
  const acabado3D = window.AyDDetalle3D?.montar(tri, box, bar, cylinder, quad);
  function box(cx, cy, cz, sx, sy, sz, col, g = 0, em = 0, alpha = 1) {
    const x = cx - sx / 2, X = cx + sx / 2, y = cy - sy / 2, Y = cy + sy / 2, z = cz - sz / 2, Z = cz + sz / 2;
    quad(g, [x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z], [0, 1, 0], col, em, 0, alpha);
    quad(g, [x, y, Z], [X, y, Z], [X, y, z], [x, y, z], [0, -1, 0], col, em, 0, alpha);
    quad(g, [x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], [0, 0, 1], col, em, 0, alpha);
    quad(g, [X, y, z], [x, y, z], [x, Y, z], [X, Y, z], [0, 0, -1], col, em, 0, alpha);
    quad(g, [X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], [1, 0, 0], col, em, 0, alpha);
    quad(g, [x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], [-1, 0, 0], col, em, 0, alpha);
  }
  function cylinder(cx, cy, cz, r, h, col, opt = {}) {
    const g = opt.g || 0, n = opt.seg || 24, start = opt.start || 0, end = opt.end === undefined ? Math.PI * 2 : opt.end, em = opt.em || 0, alpha = opt.alpha === undefined ? 1 : opt.alpha, k = opt.kind || 0;
    const steps = Math.max(3, Math.round(n * (end - start) / (Math.PI * 2)));
    const bottom = cy - h / 2, top = cy + h / 2, levelId = opt.levelId === undefined ? cy : opt.levelId;
    for (let i = 0; i < steps; i++) {
      const a = start + (end - start) * i / steps, b = start + (end - start) * (i + 1) / steps;
      const n1 = [Math.cos(a), 0, Math.sin(a)], n2 = [Math.cos(b), 0, Math.sin(b)];
      const p = [cx + r * n1[0], bottom, cz + r * n1[2]], q = [cx + r * n2[0], bottom, cz + r * n2[2]], P = [p[0], top, p[2]], Q = [q[0], top, q[2]];
      tri(g, p, n1, q, n2, Q, n2, col, em, levelId, k, alpha);
      tri(g, p, n1, Q, n2, P, n1, col, em, levelId, k, alpha);
      if (opt.caps !== false) {
        const up = [0, 1, 0], down = [0, -1, 0];
        tri(g, [cx, top, cz], up, P, up, Q, up, col, em, levelId, k, alpha);
        tri(g, [cx, bottom, cz], down, q, down, p, down, col, em, levelId, k, alpha);
      }
    }
  }
  function tube(points, r, col, opt = {}) {
    if (points.length < 2) return;
    const g = opt.g || 0, seg = opt.seg || 9, emit = opt.em || 0, alpha = opt.alpha === undefined ? 1 : opt.alpha, kind = opt.kind || 0, ph = opt.phase || 0;
    let distance = ph;
    let previous = null;
    for (let j = 0; j < points.length; j++) {
      const a = points[Math.max(0, j - 1)], b = points[Math.min(points.length - 1, j + 1)], t = norm(minus(b, a));
      const ref = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm(cross(ref, t)), v = norm(cross(t, u));
      const point = points[j];
      const ring = [];
      for (let i = 0; i <= seg; i++) {
        const theta = i / seg * Math.PI * 2;
        const d = plus(mul(u, Math.cos(theta)), mul(v, Math.sin(theta)));
        ring.push({
          p: plus(point, mul(d, r)),
          n: d
        });
      }
      if (previous) {
        const section = Math.hypot(...minus(points[j], points[j - 1]));
        for (let i = 0; i < seg; i++) {
          const a0 = previous.ring[i], a1 = previous.ring[i + 1], b0 = ring[i], b1 = ring[i + 1];
          const out = A[g], c = rgb(col);
          out.push(...vertex(a0.p, a0.n, c, emit, distance - section, kind, alpha), ...vertex(a1.p, a1.n, c, emit, distance - section, kind, alpha), ...vertex(b1.p, b1.n, c, emit, distance, kind, alpha), ...vertex(a0.p, a0.n, c, emit, distance - section, kind, alpha), ...vertex(b1.p, b1.n, c, emit, distance, kind, alpha), ...vertex(b0.p, b0.n, c, emit, distance, kind, alpha));
        }
      }
      previous = {
        ring: ring
      };
      if (j < points.length - 1) distance += Math.hypot(...minus(points[j + 1], points[j]));
    }
  }
  function tubeVariable(points, radii, col, opt = {}) {
    if (points.length < 2) return;
    const g = opt.g || 0, seg = opt.seg || 9, emit = opt.em || 0, alpha = opt.alpha === undefined ? 1 : opt.alpha, kind = opt.kind || 0, ph = opt.phase || 0;
    let distance = ph;
    let previous = null;
    const radiusAt = (j, t) => Array.isArray(radii) ? radii[Math.min(radii.length - 1, j)] : typeof radii === 'function' ? radii(t, j) : radii;
    for (let j = 0; j < points.length; j++) {
      const a = points[Math.max(0, j - 1)], b = points[Math.min(points.length - 1, j + 1)], tang = norm(minus(b, a));
      const ref = Math.abs(tang[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm(cross(ref, tang)), v = norm(cross(tang, u));
      const point = points[j];
      const ring = [];
      const t = points.length <= 1 ? 0 : j / (points.length - 1);
      const rr = Math.max(.001, radiusAt(j, t));
      for (let i = 0; i <= seg; i++) {
        const theta = i / seg * Math.PI * 2;
        const d = plus(mul(u, Math.cos(theta)), mul(v, Math.sin(theta)));
        ring.push({
          p: plus(point, mul(d, rr)),
          n: d
        });
      }
      if (previous) {
        const section = Math.hypot(...minus(points[j], points[j - 1]));
        for (let i = 0; i < seg; i++) {
          const a0 = previous.ring[i], a1 = previous.ring[i + 1], b0 = ring[i], b1 = ring[i + 1];
          const out = A[g], c = rgb(col), direction = opt.reverseFlow ? -1 : 1;
          out.push(...vertex(a0.p, a0.n, c, emit, (distance - section) * direction, kind, alpha), ...vertex(a1.p, a1.n, c, emit, (distance - section) * direction, kind, alpha), ...vertex(b1.p, b1.n, c, emit, distance * direction, kind, alpha), ...vertex(a0.p, a0.n, c, emit, (distance - section) * direction, kind, alpha), ...vertex(b1.p, b1.n, c, emit, distance * direction, kind, alpha), ...vertex(b0.p, b0.n, c, emit, distance * direction, kind, alpha));
        }
      }
      previous = {
        ring: ring
      };
      if (j < points.length - 1) distance += Math.hypot(...minus(points[j + 1], points[j]));
    }
  }
  function roundPath(points, r = .6) {
    if (points.length <= 2) return points;
    const out = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1], cur = points[i], next = points[i + 1];
      const u = minus(prev, cur), v = minus(next, cur), lu = Math.hypot(...u), lv = Math.hypot(...v);
      if (lu < .02 || lv < .02) continue;
      const len = Math.min(r, lu * .32, lv * .32);
      const entry = plus(cur, mul(norm(u), len)), exit = plus(cur, mul(norm(v), len));
      out.push(entry);
      for (let j = 1; j <= 6; j++) {
        const t = j / 6;
        out.push(plus(plus(mul(entry, (1 - t) * (1 - t)), mul(cur, 2 * (1 - t) * t)), mul(exit, t * t)));
      }
    }
    out.push(points[points.length - 1]);
    return out;
  }
  function bar(a, b, r, c, opt = {}) {
    tube([a, b], r, c, opt);
  }
  function ring(cx, y, cz, r, col, w = .04, opt = {}) {
    const pts = [];
    for (let i = 0; i <= 44; i++) {
      const t = i / 44 * Math.PI * 2;
      pts.push([cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]);
    }
    tube(pts, w, col, {
      seg: 5,
      ...opt
    });
  }
  function tankFractionByName(name) {
    if (!name) return .45;
    const spec = tankSpecs.find(s => s.name === name);
    return spec ? Math.max(0, Math.min(1, Number(spec.fraction) || 0)) : .45;
  }
  function mvSnapPipeToTanks(path, r) {
    if (!Array.isArray(path) || path.length < 2 || !tankLabels.length) return path;
    const out = path.map(p => [p[0], p[1], p[2]]);
    const snap = (endIndex, prevIndex) => {
      const e = out[endIndex];
      let best = null, bestD = Infinity;
      for (const t of tankLabels) {
        const d = Math.hypot(e[0] - t.x, e[2] - t.z);
        if (d < bestD) {
          bestD = d;
          best = t;
        }
      }
      if (!best) return null;
      const R = best.radius || 1.3;
      if (bestD <= R * .97 || bestD > R * 2.15) return null;
      const ux = (e[0] - best.x) / bestD, uz = (e[2] - best.z) / bestD;
      const wall = [best.x + ux * R * .955, e[1], best.z + uz * R * .955];
      return {
        wall: wall,
        ux: ux,
        uz: uz,
        R: R
      };
    };
    const collars = [];
    const tail = snap(out.length - 1, out.length - 2);
    if (tail) {
      out.push(tail.wall);
      collars.push(tail);
    }
    const head = snap(0, 1);
    if (head) {
      out.unshift(head.wall);
      collars.push(head);
    }
    for (const c of collars) {
      const a = [c.wall[0] + c.ux * c.R * .02, c.wall[1], c.wall[2] + c.uz * c.R * .02];
      const b = [c.wall[0] + c.ux * (c.R * .02 + .2), c.wall[1], c.wall[2] + c.uz * (c.R * .02 + .2)];
      orientedCylinder(a, b, r + .17, '#7c8f99', {
        seg: 18,
        em: .05
      });
      const b2 = [b[0] + c.ux * .05, b[1], b[2] + c.uz * .05];
      orientedCylinder(b, b2, r + .21, '#5f707a', {
        seg: 18,
        em: .03
      });
    }
    return out;
  }
  function pipe(path, r = .3, meta = {}) {
    path = mvSnapPipeToTanks(path, r);
    const pts = roundPath(path, .85);
    for (let j=1; j<pts.length; j++) {
      const a=pts[j-1], b=pts[j], d=minus(b,a), span=Math.hypot(...d);
      if (span < 3.1) continue;
      const count = Math.ceil(span / 4.5);
      for (let k=1; k<=count; k++) {
        const m=plus(a,mul(d,k/(count+1)));
        if (pumpGroups.some(g => g.coords.some(([x,z]) => Math.hypot(m[0]-x,m[2]-z)<.72))) continue;
        if (tankLabels.some(q => Math.hypot(m[0]-q.x,m[2]-q.z)<q.radius+.3)) continue;
        const off=mul(d,.038/span);
        tube([minus(m,off),plus(m,off)], r+.141, '#b7c8cf', {seg:18,em:.12});
      }
    }
    const src = tankFractionByName(meta.source);
    const dst = meta.target ? tankFractionByName(meta.target) : src;
    const peak = Math.max(src, dst), low = Math.min(src, dst);
    const innerAt = t => {
      const fill = src + (dst - src) * t;
      return r * (.06 + .88 * Math.max(0, fill));
    };
    tube(pts, r + .105, '#a6b7c2', {
      seg: 18,
      g: 1,
      alpha: .19,
      em: .06,
      kind: 4
    });
    tube(pts, r + .135, '#dfe7eb', {
      seg: 14,
      g: 1,
      alpha: .08,
      em: .05,
      kind: 4
    });
    tube(pts, Math.max(r * .12, .035), '#6c7b84', {
      seg: 12,
      g: 1,
      alpha: peak < .03 ? .12 : .05,
      em: 0,
      kind: 4
    });
    if (peak > .02) {
      tubeVariable(pts, t => innerAt(t), '#1475c4', {
        seg: 20,
        reverseFlow: meta.reverseFlow,
        em: .09 + .11 * peak,
        kind: 1
      });
      tubeVariable(pts, t => innerAt(t) * .72, '#4b9fe6', {
        seg: 15,
        reverseFlow: meta.reverseFlow,
        g: 1,
        alpha: .1,
        em: .07 + .07 * peak,
        kind: 1,
        phase: 2.7
      });
      tubeVariable(pts, t => innerAt(t) * 1.04, '#90cfff', {
        seg: 12,
        g: 2,
        alpha: .028 + .024 * peak,
        em: .04 + .06 * peak,
        kind: 4
      });
    }
  }
  function inletAtTank(x, z, name, r) {
    let bestDistance = 1e9, dx = .73, dz = .25;
    for (const def of pipeDefs) {
      const related = def.source === name || def.target === name;
      for (let i = 0; i < def.nodes.length - 1; i++) {
        const p = def.nodes[i], q = def.nodes[i + 1];
        for (const [near, far] of [[p, q], [q, p]]) {
          const distance = Math.hypot(near[0] - x, near[2] - z) + (related ? -3 : 0);
          if (distance < bestDistance) {
            bestDistance = distance;
            const dirX = far[0] - x, dirZ = far[2] - z;
            const len = Math.hypot(dirX, dirZ) || 1;
            dx = dirX / len;
            dz = dirZ / len;
          }
        }
      }
    }
    return [x + dx * r * .53, z + dz * r * .53];
  }
  function waterSurface(x, z, r, h, id, impact) {
    const spokes = 56, rings = 12, baseY = .52 + h;
    const packed = [impact[0], impact[1], .45];
    const n = [0, 1, 0];
    for (let ringNo = 0; ringNo < rings; ringNo++) {
      const inner = ringNo / rings * r, outer = (ringNo + 1) / rings * r;
      for (let i = 0; i < spokes; i++) {
        const a = i / spokes * Math.PI * 2, b = (i + 1) / spokes * Math.PI * 2;
        const a0 = [x + inner * Math.cos(a), baseY, z + inner * Math.sin(a)];
        const a1 = [x + inner * Math.cos(b), baseY, z + inner * Math.sin(b)];
        const b0 = [x + outer * Math.cos(a), baseY, z + outer * Math.sin(a)];
        const b1 = [x + outer * Math.cos(b), baseY, z + outer * Math.sin(b)];
        tri(0, a0, n, b0, n, b1, n, packed, 0, id, 9, 1);
        tri(0, a0, n, b1, n, a1, n, packed, 0, id, 9, 1);
      }
    }
    const ringCount = 3, steps = 56;
    for (let j = 0; j < ringCount; j++) {
      const rad = .13 + j * .23;
      for (let i = 0; i < steps; i++) {
        const a = i / steps * Math.PI * 2, b = (i + 1) / steps * Math.PI * 2;
        const inner = rad, outer = rad + .018;
        const a0 = [impact[0] + inner * Math.cos(a), baseY, impact[1] + inner * Math.sin(a)];
        const a1 = [impact[0] + inner * Math.cos(b), baseY, impact[1] + inner * Math.sin(b)];
        const b0 = [impact[0] + outer * Math.cos(a), baseY, impact[1] + outer * Math.sin(a)];
        const b1 = [impact[0] + outer * Math.cos(b), baseY, impact[1] + outer * Math.sin(b)];
        tri(1, a0, n, b0, n, b1, n, packed, 0, id, 10, .36);
        tri(1, a0, n, b1, n, a1, n, packed, 0, id, 10, .36);
      }
    }
  }
  function pad(x, z, size = 3.85) {
    box(x, .09, z, size, .17, size, '#29343c');
    box(x, .195, z, size - .18, .055, size - .18, '#3a505f');
    box(x, .035, z, size + .24, .035, size + .24, '#b28d5b', 0, .18);
  }
  function tank(x, z, name, level, scale = 1) {
    const R = 1.32 * scale, H = 3.2 * scale, ty = .28;
    pad(x, z, 3.55 * scale);
    const id = tankSpecs.length - 1, maxWaterHeight = H * .9;
    cylinder(x, .31, z, R * 1.13, .18, '#667c88', {
      seg: 36
    });
    cylinder(x, .43, z, R * .99, .07, '#2f5164', {
      seg: 36
    });
    cylinder(x, .52 + maxWaterHeight / 2, z, R * .93, maxWaterHeight, '#0c4b99', {
      seg: 48,
      kind: 5,
      em: .26,
      caps: false,
      levelId: id
    });
    if (enhancedWaterShader) {
      waterSurface(x, z, R * .93, maxWaterHeight, id, inletAtTank(x, z, name, R));
    } else {
      cylinder(x, .52 + maxWaterHeight, z, R * .94, .045, '#559bde', {
        seg: 48,
        em: 1.15,
        kind: 6,
        levelId: id
      });
    }
    cylinder(x, .52 + H * .46, z, R * .965, H * .92, '#a9c1cc', {
      seg: 48,
      g: 1,
      alpha: .23,
      em: .02,
      kind: 8,
      caps: false
    });
    cylinder(x, .52 + H * .46, z, R * .985, H * .92, '#d2e1e7', {
      seg: 48,
      g: 2,
      alpha: .0,
      em: .0,
      kind: 8,
      caps: false
    });
    const wallRadius = R * 1.32;
    const screenY = .58 + H * .48;
    const displayW = 1.68 * scale, displayH = 1.1 * scale;
    const surfaceGap = .074 * scale;
    const screenSurface = z + wallRadius + surfaceGap;
    const frameR = R * 1.04, yBase = .52, yTop = ty + H + .45;
    ring(x, yBase, z, frameR, '#a9b4b7', .077, {
      seg: 8,
      em: .16
    });
    ring(x, yTop, z, frameR, '#bbc4c5', .08, {
      seg: 8,
      em: .23
    });
    ring(x, yBase + .15, z, frameR, '#536c7b', .038, {
      seg: 7,
      em: .07
    });
    ring(x, yTop - .12, z, frameR, '#698899', .036, {
      seg: 7,
      em: .08
    });

    ring(x, yTop + .28, z, frameR, '#acb9be', .029, {seg: 6, em: .13});
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4, xp = x + Math.cos(ang) * frameR, zp = z + Math.sin(ang) * frameR;
      bar([xp, yTop, zp], [xp, yTop + .28, zp], .026, '#899da5', {seg: 5});
      const material = i % 2 === 0 ? '#d1e2e8' : '#789aab';
      bar([xp, yBase, zp], [xp, yTop, zp], .047, material, {
        seg: 8,
        em: i % 2 === 0 ? .11 : .04
      });
      cylinder(xp, yTop, zp, .09, .11, '#e4eff3', {
        seg: 8
      });
      cylinder(xp, yBase, zp, .083, .09, '#8ca8b7', {
        seg: 8
      });
    }
    ring(x, ty + H * .23, z, frameR, '#a6c3d0', .021, {
      seg: 6,
      em: .07
    });
    ring(x, ty + H * .53, z, frameR, '#597d8b', .025, {
      seg: 6,
      em: .05
    });
    ring(x, ty + H * .77, z, frameR, '#a6c3d0', .021, {
      seg: 6,
      em: .07
    });
    for (let i = 0; i < 8; i++) {
      const ang = i * Math.PI / 4 + Math.PI / 8;
      const cx = x + Math.cos(ang) * frameR, cz = z + Math.sin(ang) * frameR;
      cylinder(cx, ty + H * .23, cz, .036, .054, '#d7e7eb', {
        seg: 7,
        em: .06
      });
      cylinder(cx, ty + H * .77, cz, .036, .054, '#d7e7eb', {
        seg: 7,
        em: .06
      });
    }
    const gold = '#c99b45', zr = z - R - .15, lx = x - R * .62;
    acabado3D?.tanque(x, z, R, yTop, lx, zr, scale);
    bar([lx, .48, zr], [lx, yTop, zr], .049, gold, {
      seg: 8
    });
    bar([lx + .39, .48, zr], [lx + .39, yTop, zr], .049, gold, {
      seg: 8
    });
    for (let y = .65; y < yTop - .13; y += .32) bar([lx, y, zr], [lx + .39, y, zr], .037, gold, {
      seg: 7
    });
    ring(x, .35, z, R * 1.24, '#94b6c2', .045, {
      seg: 6,
      em: .11
    });
    return {
      x: x,
      y: yTop,
      z: z,
      name: name,
      baseY: .52,
      height: H,
      radius: R,
      levelId: id,
      screenY: screenY,
      screenZ: screenSurface,
      screenW: displayW,
      screenH: displayH,
      wallRadius: wallRadius,
      surfaceGap: surfaceGap
    };
  }
  function orientedCylinder(a, b, r, col, opt = {}) {
    const d = minus(b, a), L = Math.hypot(...d);
    const t = norm(d);
    const ref = Math.abs(t[1]) > .93 ? [1, 0, 0] : [0, 1, 0], u = norm(cross(ref, t)), v = norm(cross(t, u)), S = opt.seg || 16;
    const g = opt.g || 0, em = opt.em || 0, alpha = opt.alpha === undefined ? 1 : opt.alpha;
    for (let i = 0; i < S; i++) {
      const theta = i / S * Math.PI * 2, beta = (i + 1) / S * Math.PI * 2;
      let n = plus(mul(u, Math.cos(theta)), mul(v, Math.sin(theta))), N = plus(mul(u, Math.cos(beta)), mul(v, Math.sin(beta)));
      const p = plus(a, mul(n, r)), q = plus(a, mul(N, r)), P = plus(b, mul(n, r)), Q = plus(b, mul(N, r));
      tri(g, p, n, q, N, Q, N, col, em);
      tri(g, p, n, Q, N, P, n, col, em);
      if (opt.caps !== false) {
        tri(g, a, mul(t, -1), q, mul(t, -1), p, mul(t, -1), col, em);
        tri(g, b, t, P, t, Q, t, col, em);
      }
    }
  }
  function pumpUnit(x, z, count = 3) {
    const w = 2.25 + count * .85;
    box(x, .25, z, w, .28, 2.45, '#263c53');
    box(x, .4, z, w - .18, .08, 2.22, '#46657b');
    for (let i = 0; i < count; i++) {
      const xx = x - w / 2 + .92 + i * .98;
      orientedCylinder([xx - .42, .95, z], [xx + .42, .95, z], .39, '#24709a', {
        seg: 18,
        em: .15
      });
      orientedCylinder([xx + .38, .95, z], [xx + .65, .95, z], .26, '#91b3c7');
      for (let d = -.28; d < .3; d += .145) orientedCylinder([xx + d, .95, z], [xx + d + .035, .95, z], .405, '#143f60', {
        seg: 18
      });
      box(xx, .48, z, .32, .15, 1.03, '#8aa7ba');
    }
    bar([x - w / 2 + .4, 1.15, z + 1.12], [x + w / 2 - .4, 1.15, z + 1.12], .115, '#19b9e0', {
      em: .72
    });
    bar([x - w / 2 + .4, 1.15, z - 1.1], [x + w / 2 - .4, 1.15, z - 1.1], .1, '#169abf', {
      em: .65
    });
    for (let i = 0; i < count; i++) {
      const xx = x - w / 2 + .92 + i * .98;
      bar([xx, .92, z + .45], [xx, 1.15, z + 1.12], .095, '#e1e5e8');
      bar([xx, .92, z - .45], [xx, 1.15, z - 1.1], .095, '#a2c2d1');
    }
    box(x, .14, z, w + .2, .035, 2.65, '#0289bc', 0, .7);
  }
  function port(x, y, z, side = 1) {
    orientedCylinder([x - .18, y, z], [x + .18, y, z], .37, '#9fc6d7');
    bar([x, y, z], [x + side * .45, y, z], .22, '#1ac7ea', {
      em: 1
    });
  }
  const grassBorder = [];
  const PLAY_HALF_W = 47.3, PLAY_HALF_D = 29.8;
  let grassSeed = 193710;
  function grassRand() {
    grassSeed = Math.imul(grassSeed, 1664525) + 1013904223 >>> 0;
    return grassSeed / 4294967296;
  }
  const grassPal = ['#355e2c', '#406f32', '#52813a', '#568d3b', '#648e43', '#7a9850', '#2c5627'];
  for (let i = 0; i < 10400; i++) {
    const x = -PLAY_HALF_W + grassRand() * (PLAY_HALF_W * 2);
    const z = -PLAY_HALF_D + grassRand() * (PLAY_HALF_D * 2);
    const a = grassRand() * Math.PI * 2;
    const h = .034 + grassRand() * .08;
    const w = .022 + grassRand() * .032;
    const lean = .024 + grassRand() * .045;
    const p = [x, -.039, z];
    const vx = Math.cos(a), vz = Math.sin(a);
    const n = [vz, .28, -vx];
    const c = grassPal[Math.floor(grassRand() * grassPal.length)];
    tri(0, [x - vx * w, -.038, z - vz * w], n, [x + vx * w, -.038, z + vz * w], n, [x + vx * lean, -.038 + h, z + vz * lean], n, c);
  }
  const terrainNoise = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
    const hash = (a, b) => {
      const n = Math.sin(a * 127.1 + b * 311.7 + 19.7) * 43758.5453;
      return n - Math.floor(n);
    };
    const a = hash(ix, iz) * (1 - sx) + hash(ix + 1, iz) * sx;
    const b = hash(ix, iz + 1) * (1 - sx) + hash(ix + 1, iz + 1) * sx;
    return a * (1 - sz) + b * sz;
  };
  const smoothTerrain = (a, b, value) => {
    const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const mvRing = (x, z) => {
    const a = x * .89 / 100, b = z * 1.256 / 100;
    return Math.pow(a * a * a * a + b * b * b * b, .25) * 100;
  };
  const terrainHeight = (x, z) => {
    const radius = mvRing(x, z);
    const baseY = -.048;
    if (radius <= 49) return baseY;
    const angle = Math.atan2(z, x);
    const gradualSlope = smoothTerrain(49, 118, radius) * (1 - .5 * Math.pow(Math.max(0, z) / Math.max(1, Math.hypot(x, z)), 2));
    const foothillSlope = smoothTerrain(50, 90, radius);
    const broadValley = terrainNoise(x * .012 + 12.7, z * .014 - 3.1);
    const roundedHills = terrainNoise(x * .026 - 6.2, z * .024 + 17.4);
    const subtleGround = terrainNoise(x * .073 + 2.3, z * .065 - 11.8);
    const silhouette = .85 + .13 * Math.sin(angle * 3 + .36) + .08 * Math.sin(angle * 5 - 1.24);
    let crest = 0, amp = 1, freq = .014, total = 0;
    for (let o = 0; o < 4; o++) {
      const n = terrainNoise(x * freq + 31.7 * o + 4.1, z * freq * 1.12 - 17.3 * o + 9.6);
      const r = 1 - Math.abs(2 * n - 1);
      crest += r * r * amp;
      total += amp;
      amp *= .5;
      freq *= 2.07;
    }
    crest /= total;
    const massif = 42 * gradualSlope * silhouette * (.5 + .5 * broadValley) * (.3 + .7 * crest);
    const naturalFolds = 3.2 * foothillSlope * (.3 + .7 * roundedHills);
    const localTexture = 1.6 * gradualSlope * (subtleGround - .5);
    return baseY + massif + naturalFolds + localTexture;
  };
  const terrainNormal = (x, z) => {
    const step = 1.65;
    return norm([terrainHeight(x - step, z) - terrainHeight(x + step, z), 2 * step, terrainHeight(x, z - step) - terrainHeight(x, z + step)]);
  };
  const terrainPoint = (x, z) => [x, terrainHeight(x, z), z];
  const terrainColor = (x, z, height) => {
    const moss = terrainNoise(x * .045 + 11, z * .043 - 4);
    const dry = terrainNoise(x * .11 - 14, z * .1 + 21);
    const altitude = smoothTerrain(15, 38, height);
    return [.13 + .09 * moss + .042 * dry + .032 * altitude, .29 + .12 * moss - .025 * altitude + .018 * dry, .11 + .052 * moss + .004 * altitude];
  };
  const terrainWidth = 520, terrainDepth = 440, terrainStepsX = 160, terrainStepsZ = 136;
  const terrainDX = terrainWidth / terrainStepsX, terrainDZ = terrainDepth / terrainStepsZ;
  const terrainGrid = [];
  for (let iz = 0; iz <= terrainStepsZ; iz++) {
    const z = -terrainDepth * .5 + iz * terrainDZ;
    const row = [];
    for (let ix = 0; ix <= terrainStepsX; ix++) {
      const x = -terrainWidth * .5 + ix * terrainDX;
      const p = terrainPoint(x, z);
      row.push({
        p: p,
        n: terrainNormal(x, z),
        c: terrainColor(x, z, p[1])
      });
    }
    terrainGrid.push(row);
  }
  const terrainTri = (a, b, c) => {
    const out = A[0];
    out.push(...vertex(a.p, a.n, a.c, 0, 0, 11, 1), ...vertex(b.p, b.n, b.c, 0, 0, 11, 1), ...vertex(c.p, c.n, c.c, 0, 0, 11, 1));
  };
  for (let iz = 0; iz < terrainStepsZ; iz++) {
    for (let ix = 0; ix < terrainStepsX; ix++) {
      const x = -terrainWidth * .5 + (ix + .5) * terrainDX;
      const z = -terrainDepth * .5 + (iz + .5) * terrainDZ;
      const a = terrainGrid[iz][ix];
      const b = terrainGrid[iz][ix + 1];
      const c = terrainGrid[iz + 1][ix + 1];
      const d = terrainGrid[iz + 1][ix];
      terrainTri(a, d, c);
      terrainTri(a, c, b);
    }
  }
  let forestSeed = 781353;
  function forestRandom() {
    forestSeed = Math.imul(forestSeed, 1664525) + 1013904223 >>> 0;
    return forestSeed / 4294967296;
  }
  const forestColors = ['#1b3519', '#22401d', '#2a4a22', '#1f3b1b', '#30502a', '#263f1f', '#1a3318'];
  for (let i = 0; i < 0; i++) {
    const angle = forestRandom() * Math.PI * 2;
    const radius = 50 + Math.sqrt(forestRandom()) * 190;
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
    const ground = terrainHeight(x, z);
    if (ground < 1.5 || ground > 16 || terrainNormal(x, z)[1] < .8) continue;
    mvTag = [.25 + (radius - 50) / 190 * 1.3 + i * .618 % 1 * .35, ground, 1, 0];
    const scale = .5 + forestRandom() * .75;
    const crownY = ground + .55 * scale;
    const crownH = (1.2 + forestRandom() * .45) * scale;
    const width = (.68 + forestRandom() * .46) * scale;
    const top = [x, crownY + crownH, z];
    const bottom = [x, crownY - .16 * scale, z];
    const palette = forestColors[Math.floor(forestRandom() * forestColors.length)];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, b = (k + 1) * Math.PI / 3;
      const ra = width * (.82 + .16 * Math.sin(k * 2.3 + i * .7));
      const rb = width * (.82 + .16 * Math.sin((k + 1) * 2.3 + i * .7));
      const pa = [x + Math.cos(a) * ra, crownY, z + Math.sin(a) * ra];
      const pb = [x + Math.cos(b) * rb, crownY, z + Math.sin(b) * rb];
      const normal = norm([Math.cos((a + b) * .5), .45, Math.sin((a + b) * .5)]);
      tri(0, pa, normal, pb, normal, top, normal, palette);
      tri(0, pb, normal, pa, normal, bottom, normal, palette);
    }
  }
  mvTag = [-10, 0, 0, 0];
  const yy = 1.02;
  const ANILLO_LAYOUT_SPREAD = 1.085;
  const mapX = px => (px - 800) / 19 * ANILLO_LAYOUT_SPREAD;
  const mapZ = py => (py - 450) / 19 * ANILLO_LAYOUT_SPREAD;
  function at(px, py) {
    return [mapX(px), yy, mapZ(py)];
  }
  const pipeDefs = [];
  function pipeDiagram(nodes, r = .27, meta = {}) {
    pipeDefs.push({
      nodes: nodes.map(([px, py]) => at(px, py)),
      reverseFlow: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 19, 21, 25, 28, 39, 40, 41, 44, 49, 50, 52, 53, 55, 64].includes(pipeDefs.length),
      r: r,
      ...meta
    });
  }
  pipeDiagram([[26, 140], [26, 219]], .27);
  pipeDiagram([[205, 88], [281, 88]], .27);
  pipeDiagram([[309, 113], [309, 132], [332, 166], [382, 166]], .27);
  pipeDiagram([[436, 174], [436, 282]], .27);
  pipeDiagram([[564, 138], [564, 224]], .27);
  pipeDiagram([[79, 282], [195, 282]], .27);
  pipeDiagram([[253, 282], [311, 282]], .27);
  pipeDiagram([[372, 282], [500, 282]], .27);
  pipeDiagram([[568, 282], [640, 282]], .27);
  pipeDiagram([[702, 282], [765, 282]], .27);
  pipeDiagram([[826, 282], [929, 282]], .27);
  pipeDiagram([[42, 302], [42, 327]], .27);
  pipeDiagram([[196, 302], [196, 340]], .27);
  pipeDiagram([[810, -46], [815, 5], [831, 105], [858, 212], [881, 301], [904, 411]], .27);
  pipeDiagram([[844, -46], [848, 5], [863, 105], [886, 212], [913, 301], [934, 411]], .27);
  pipeDiagram([[928, 282], [958, 244], [958, 221], [978, 203], [1067, 203]], .27);
  pipeDiagram([[1068, 159], [978, 159], [961, 144], [961, 126], [979, 104], [1020, 70]], .27);
  pipeDiagram([[1127, 181], [1155, 162]], .27);
  pipeDiagram([[1215, 144], [1281, 95]], .27);
  pipeDiagram([[1215, 173], [1334, 173]], .27);
  pipeDiagram([[1394, 162], [1484, 129]], .27);
  pipeDiagram([[1393, 209], [1463, 209], [1489, 232], [1491, 270], [1491, 697]], .27);
  pipeDiagram([[1072, 222], [1072, 253]], .27);
  pipeDiagram([[1018, 323], [1060, 323]], .27);
  pipeDiagram([[1009, 389], [1009, 414], [1053, 455]], .27);
  pipeDiagram([[1019, 373], [1120, 373], [1268, 373]], .27);
  pipeDiagram([[1150, 372], [1150, 338]], .27);
  pipeDiagram([[1177, 282], [1233, 282]], .27);
  pipeDiagram([[1271, 413], [1271, 475]], .27);
  pipeDiagram([[1491, 396], [1564, 396]], .27);
  pipeDiagram([[1491, 466], [1435, 466]], .27);
  pipeDiagram([[1389, 476], [1389, 480]], .27);
  pipeDiagram([[1619, 421], [1619, 455]], .27);
  pipeDiagram([[900, 456], [707, 456], [671, 427]], .27);
  pipeDiagram([[625, 417], [625, 424]], .27);
  pipeDiagram([[957, 483], [1050, 483]], .27);
  pipeDiagram([[1052, 509], [1052, 524]], .27);
  pipeDiagram([[1103, 509], [1103, 524]], .27);
  pipeDiagram([[910, 510], [910, 541], [884, 578]], .27);
  pipeDiagram([[423, 533], [829, 533]], .27);
  pipeDiagram([[423, 563], [828, 563]], .27);
  pipeDiagram([[243, 533], [361, 533]], .27);
  pipeDiagram([[181, 552], [181, 581]], .27);
  pipeDiagram([[363, 552], [363, 581]], .27);
  pipeDiagram([[511, 420], [530, 460], [583, 463], [613, 496], [613, 532]], .27);
  pipeDiagram([[463, 418], [463, 432]], .27);
  pipeDiagram([[613, 591], [644, 591], [822, 591]], .27);
  pipeDiagram([[612, 592], [613, 648], [564, 673]], .27);
  pipeDiagram([[1220, 568], [1190, 591], [1190, 688], [1160, 703], [1122, 703]], .27);
  pipeDiagram([[1278, 565], [1329, 565]], .27);
  pipeDiagram([[1274, 568], [1274, 680], [1334, 680]], .27);
  pipeDiagram([[1359, 701], [1359, 713]], .27);
  pipeDiagram([[1533, 723], [1577, 700], [1642, 669]], .27);
  pipeDiagram([[1533, 759], [1580, 810], [1641, 757]], .27);
  pipeDiagram([[1436, 768], [1300, 768], [1273, 738], [1273, 682]], .27);
  pipeDiagram([[94, 611], [177, 706], [206, 735]], .27);
  pipeDiagram([[18, 866], [111, 790], [206, 735]], .27);
  pipeDiagram([[78, 897], [160, 807], [204, 805]], .27);
  pipeDiagram([[205, 736], [235, 674], [504, 674]], .27);
  pipeDiagram([[562, 674], [607, 674], [615, 692], [615, 742]], .27);
  pipeDiagram([[230, 805], [404, 805]], .27);
  pipeDiagram([[459, 805], [607, 805]], .27);
  pipeDiagram([[432, 850], [432, 874], [395, 893], [346, 893]], .27);
  pipeDiagram([[618, 714], [960, 714]], .27);
  pipeDiagram([[641, 714], [641, 748]], .27);
  pipeDiagram([[615, 826], [615, 837]], .27);
  pipeDiagram([[864, 715], [864, 748]], .27);
  pipeDiagram([[841, 824], [841, 838]], .27);
  pipeDiagram([[900, 824], [900, 838]], .27);
  pipeDiagram([[900, 798], [980, 798]], .27);
  pipeDiagram([[986, 730], [986, 782], [980, 798], [980, 826], [988, 843], [1005, 861], [1026, 877]], .27);
  pipeDiagram([[1014, 741], [1014, 776]], .27);
  pipeDiagram([[1020, 707], [1034, 707], [1062, 676]], .27);
  pipeDiagram([[1123, 703], [1155, 703], [1190, 684]], .27);
  pipeDiagram([[1069, 735], [1069, 842]], .27);
  pipeDiagram([[1069, 842], [1130, 842], [1188, 858], [1225, 880], [1336, 879], [1454, 835], [1455, 783]], .27);
  pipeDiagram([[1491, 695], [1491, 697]], .27);
  const tankLabels = [];
  const mvTankDelay = [];
  const tankSpecs = [];
  function tankDiagram(px, py, name, water, scale = 1.1) {
    tankSpecs.push({
      name: name,
      baseFraction: 0,
      fraction: 0,
      meters: null,
      delta: null,
      capacityMeters: 8,
      state: 'sin_datos'
    });
    mvTankDelay.push(1.25 + (mapX(px) + 45) / 90 * 1.7);
    mvTag = [mvTankDelay[mvTankDelay.length - 1], 0, 1, 0];
    tankLabels.push(tank(mapX(px), mapZ(py), name, water, scale));
    mvTag = [-10, 0, 0, 0];
  }
  tankDiagram(45, 101, "LA CRUZ", 0, 1.1);
  tankDiagram(175, 76, "FRAILE 5", 0, 1.1);
  tankDiagram(52, 264, "GARCÍA 2", 0, 1.1);
  tankDiagram(223, 263, "GARCÍA 1", 0, 1.1);
  tankDiagram(341, 262, "FRAILE 2", 0, 1.1);
  tankDiagram(313, 78, "FRAILE 4", 0, 1.1);
  tankDiagram(411, 139, "FRAILE 3", 0, 1.1);
  tankDiagram(539, 263, "FRAILE 1", 0, 1.1);
  tankDiagram(550, 101, "REAL DE MINA", 0, 1.1);
  tankDiagram(671, 263, "ALIANZA REAL", 0, 1.1);
  tankDiagram(796, 264, "NUEVA CASTILLA AMP", 0, 1.1);
  tankDiagram(1096, 183, "NUEVA CASTILLA 3 RECTANGULAR", 0, 1.1);
  tankDiagram(1183, 160, "NUEVA CASTILLA 3 CIRCULAR", 0, 1.1);
  tankDiagram(1365, 186, "SANTA ROSA 2", 0, 1.1);
  tankDiagram(989, 345, "ESCOBEDO", 0, 1.1);
  tankDiagram(1150, 300, "APODACA", 0, 1.1);
  tankDiagram(1300, 383, "MIGUEL ALEMÁN", 0, 1.1);
  tankDiagram(1596, 391, "LA PAZ 2", 0, 1.1);
  tankDiagram(1412, 431, "LA PAZ 1", 0, 1.1);
  tankDiagram(1246, 521, "SAN ROQUE OTE", 0, 1.1);
  tankDiagram(1082, 473, "CAÑADA", 0, 1.1);
  tankDiagram(928, 472, "SAN NICOLÁS", 0, 1.1);
  tankDiagram(852, 564, "PENAL", 0, 1.1);
  tankDiagram(656, 382, "TOPO CHICO", 0, 1.1);
  tankDiagram(498, 383, "SAN MARTÍN 1", 0, 1.1);
  tankDiagram(212, 519, "SAN BERNABÉ RECTANGULAR", 0, 1.1);
  tankDiagram(395, 520, "SAN BERNABÉ CIRCULAR", 0, 1.1);
  tankDiagram(534, 669, "OBISPADO", 0, 1.1);
  tankDiagram(432, 813, "VALLE 2", 0, 1.1);
  tankDiagram(316, 881, "VALLE 4", 0, 1.1);
  tankDiagram(640, 784, "LOMA LARGA", 0, 1.1);
  tankDiagram(866, 784, "SUR", 0, 1.1);
  tankDiagram(986, 695, "ALTAMIRA 2", 0, 1.1);
  tankDiagram(1094, 673, "LA SILLA 1", 0, 1.1);
  tankDiagram(1359, 549, "JUÁREZ", 0, 1.1);
  tankDiagram(1364, 663, "ARBOLEDAS 2", 0, 1.1);
  const pumpGroups = [];
  function siteTankFloorLights(p) {
    const offset = p.radius * 1.07;
    mvTag = [mvTankDelay[tankLabels.indexOf(p)] + .55, 0, 1, 0];
    for (const xSign of [-1, 1]) for (const zSign of [-1, 1]) {
      if (acabado3D && xSign === 1 && zSign === 1) continue;
      const x = p.x + xSign * offset, z = p.z + zSign * offset;
      cylinder(x, .237, z, .095, .022, '#ffe3a3', {
        seg: 10,
        em: 1.2
      });
      cylinder(x, .228, z, .135, .013, '#9d9e91', {
        seg: 10,
        em: .08
      });
    }
  }
  function groundContactShadow(x, z, radius) {
    const radii = [radius * .72, radius * 1.03, radius * 1.3, radius * 1.67];
    const opacity = [.17, .15, .068, 0];
    const normal = [0, 1, 0];
    const y = .042;
    const steps = 28;
    for (let ringIndex = 0; ringIndex < radii.length - 1; ringIndex++) {
      const inner = radii[ringIndex], outer = radii[ringIndex + 1];
      const ai = opacity[ringIndex], ao = opacity[ringIndex + 1];
      const c = [.018, .038, .024];
      for (let i = 0; i < steps; i++) {
        const a = i * 2 * Math.PI / steps;
        const b = (i + 1) * 2 * Math.PI / steps;
        const p = [x + Math.cos(a) * inner, y, z + Math.sin(a) * inner];
        const q = [x + Math.cos(b) * inner, y, z + Math.sin(b) * inner];
        const r = [x + Math.cos(a) * outer, y, z + Math.sin(a) * outer];
        const t = [x + Math.cos(b) * outer, y, z + Math.sin(b) * outer];
        const out = A[1];
        out.push(...vertex(p, normal, c, 0, 0, 15, ai), ...vertex(t, normal, c, 0, 0, 15, ao), ...vertex(q, normal, c, 0, 0, 15, ai));
        out.push(...vertex(p, normal, c, 0, 0, 15, ai), ...vertex(r, normal, c, 0, 0, 15, ao), ...vertex(t, normal, c, 0, 0, 15, ao));
      }
    }
  }
  function buildSiteEnvironment() {
    for (const p of tankLabels) groundContactShadow(p.x, p.z, p.radius * 1.12);
    for (const p of tankLabels) siteTankFloorLights(p);
    mvTag = [-10, 0, 0, 0];
  }
  buildSiteEnvironment();
  const facilityLabels = [];
  function casetaLuz(a, b, c, d, normal, phase, glow = false, opacity = 1) {
    const group = glow ? 1 : 0;
    const kind = glow ? 13 : 12;
    const color = glow ? '#ffc56e' : '#60747e';
    tri(group, a, normal, b, normal, c, normal, color, 0, phase, kind, opacity);
    tri(group, a, normal, c, normal, d, normal, color, 0, phase, kind, opacity);
  }
  function casetaDiagram(px, py, name, scale = 1) {
    const x = mapX(px), z = mapZ(py), w = 5 * scale, d = 2.96 * scale;
    const frontZ = z + d * .5, rearZ = z - d * .5;
    const xL = x - (w * .5 + .21), xR = x + (w * .5 + .21);
    const frontEdge = frontZ + .22, rearEdge = rearZ - .22;
    const roofFrontY = 2.17 * scale, roofRearY = 2.22 * scale, roofThickness = .13 * scale;
    const doorX = x + w * .31, doorW = .72 * scale;
    box(x, .105, z, w + .48, .19, d + .38, '#a7b1b6');
    box(x, .235, z, w + .21, .1, d + .15, '#6d777e');
    box(x, 1.205 * scale, z, w, 1.78 * scale, d, '#c0c9cd');
    box(x - w * .5 + .09, 1.2 * scale, z, .18 * scale, 1.75 * scale, d + .02, '#a4b0b6');
    box(x + w * .5 - .09, 1.2 * scale, z, .18 * scale, 1.75 * scale, d + .02, '#a4b0b6');
    box(x, 1.955 * scale, frontZ + .028, w - .13, .14 * scale, .085 * scale, '#3f5059');
    box(x - .44 * scale, 1.735 * scale, frontZ + .052, w * .61, .25 * scale, .045 * scale, '#283843');
    box(x - .44 * scale, 1.575 * scale, frontZ + .048, w * .61, .045 * scale, .056 * scale, '#8dabb8');
    box(doorX, .805 * scale, frontZ + .057, doorW + .16 * scale, 1.19 * scale, .095 * scale, '#88969d');
    box(doorX, .812 * scale, frontZ + .117, doorW, 1.08 * scale, .065 * scale, '#344651');
    box(doorX + doorW * .31, .83 * scale, frontZ + .163, .045 * scale, .1 * scale, .022 * scale, '#d5d9dc');
    box(doorX, 1.47 * scale, frontZ + .12, doorW + .26 * scale, .09 * scale, .11 * scale, '#c5cbce');
    box(x - .95 * scale, 1.115 * scale, rearZ - .048, 1.5 * scale, .47 * scale, .06 * scale, '#263a47');
    box(x + .95 * scale, 1.115 * scale, rearZ - .048, 1.5 * scale, .47 * scale, .06 * scale, '#263a47');
    box(x + w * .5 + .035, 1.41 * scale, z - .41 * scale, .09 * scale, .49 * scale, .71 * scale, '#253843');
    box(x + w * .5 + .084, 1.41 * scale, z - .41 * scale, .025 * scale, .035 * scale, .7 * scale, '#9bb3bc');
    box(x - w * .5 - .035, 1.41 * scale, z + .39 * scale, .09 * scale, .49 * scale, .71 * scale, '#253843');
    box(x - w * .5 - .084, 1.41 * scale, z + .39 * scale, .025 * scale, .035 * scale, .7 * scale, '#9bb3bc');
    const phase = facilityLabels.length;
    const frontWindowZ = frontZ + .082 * scale;
    const rearWindowZ = rearZ - .086 * scale;
    for (const offset of [-1.42, -.44, .54]) {
      const cx = x + offset * scale, cy = 1.735 * scale;
      const hw = .39 * scale, hh = .084 * scale;
      casetaLuz([cx - hw, cy - hh, frontWindowZ], [cx + hw, cy - hh, frontWindowZ], [cx + hw, cy + hh, frontWindowZ], [cx - hw, cy + hh, frontWindowZ], [0, 0, 1], phase);
    }
    for (const offset of [-.95, .95]) {
      const cx = x + offset * scale, cy = 1.115 * scale;
      const hw = .61 * scale, hh = .16 * scale;
      casetaLuz([cx + hw, cy - hh, rearWindowZ], [cx - hw, cy - hh, rearWindowZ], [cx - hw, cy + hh, rearWindowZ], [cx + hw, cy + hh, rearWindowZ], [0, 0, -1], phase);
    }
    const rightX = x + w * .5 + .086 * scale;
    const leftX = x - w * .5 - .086 * scale;
    const sy0 = 1.245 * scale, sy1 = 1.575 * scale;
    const rz0 = z - .67 * scale, rz1 = z - .15 * scale;
    const lz0 = z + .13 * scale, lz1 = z + .65 * scale;
    casetaLuz([rightX, sy0, rz1], [rightX, sy0, rz0], [rightX, sy1, rz0], [rightX, sy1, rz1], [1, 0, 0], phase);
    casetaLuz([leftX, sy0, lz0], [leftX, sy0, lz1], [leftX, sy1, lz1], [leftX, sy1, lz0], [-1, 0, 0], phase);
    const doorGlassZ = frontZ + .177 * scale;
    const doorGlassX = doorX - .095 * scale;
    casetaLuz([doorGlassX - .16 * scale, 1.18 * scale, doorGlassZ], [doorGlassX + .16 * scale, 1.18 * scale, doorGlassZ], [doorGlassX + .16 * scale, 1.37 * scale, doorGlassZ], [doorGlassX - .16 * scale, 1.37 * scale, doorGlassZ], [0, 0, 1], phase);
    const glowFrontZ = frontZ + .126 * scale;
    casetaLuz([x - 1.92 * scale, 1.61 * scale, glowFrontZ], [x + 1.01 * scale, 1.61 * scale, glowFrontZ], [x + 1.01 * scale, 1.84 * scale, glowFrontZ], [x - 1.92 * scale, 1.84 * scale, glowFrontZ], [0, 0, 1], phase, true, .13);
    const glowRearZ = rearZ - .128 * scale;
    for (const offset of [-.95, .95]) {
      const cx = x + offset * scale;
      casetaLuz([cx + .76 * scale, .88 * scale, glowRearZ], [cx - .76 * scale, .88 * scale, glowRearZ], [cx - .76 * scale, 1.35 * scale, glowRearZ], [cx + .76 * scale, 1.35 * scale, glowRearZ], [0, 0, -1], phase, true, .065);
    }
    const top = [[xL, roofRearY, rearEdge], [xR, roofRearY, rearEdge], [xR, roofFrontY, frontEdge], [xL, roofFrontY, frontEdge]];
    const lower = top.map(p => [p[0], p[1] - roofThickness, p[2]]);
    const roofNormal = norm([0, frontEdge - rearEdge, roofRearY - roofFrontY]);
    quad(0, top[0], top[1], top[2], top[3], roofNormal, '#94a3ad', .06);
    quad(0, lower[3], lower[2], lower[1], lower[0], [0, -1, 0], '#64727b');
    quad(0, lower[3], lower[2], top[2], top[3], [0, 0, 1], '#5f6d77');
    quad(0, lower[1], lower[0], top[0], top[1], [0, 0, -1], '#677680');
    quad(0, lower[0], lower[3], top[3], top[0], [-1, 0, 0], '#71808a');
    quad(0, lower[2], lower[1], top[1], top[2], [1, 0, 0], '#71808a');
    bar(top[3], top[2], .045 * scale, '#d7dee1', {
      seg: 6
    });
    bar(top[0], top[1], .038 * scale, '#bdc8ce', {
      seg: 6
    });
    box(x - w * .27, .2 * scale, frontZ + .32 * scale, 1.8 * scale, .055 * scale, .38 * scale, '#afb5b7');
    facilityLabels.push({
      x: x,
      z: z,
      name: name,
      scale: scale,
      y: 2.6 * scale,
      signY: 1.03 * scale,
      signFrontZ: frontZ + .108 * scale,
      signRearZ: rearZ - .108 * scale,
      signX: x - w * .19,
      signW: 2.65 * scale,
      signH: .8 * scale
    });
  }
  casetaDiagram(1066, 876, 'PP LA BOCA', 1.02);
  casetaDiagram(1481, 734, 'PP SAN ROQUE', 1.04);
  function flowDiagram(name, lps, px, py, dx = 0, dy = 0) {
    return {
      name: name,
      lps: lps,
      x: mapX(px),
      z: mapZ(py),
      dx: dx,
      dy: dy
    };
  }
  const flowReadings = [flowDiagram("ESCOBEDO RED DOWN 2", null, 1033.6, 306.9), flowDiagram("PENAL BOTTOM MANUAL", null, 512, 513), flowDiagram("LL A PENAL", null, 720, 595.8), flowDiagram("SAN BERN RECT ZERO", null, 166.4, 568.8), flowDiagram("LA SILLA1 DOWN MANUAL", null, 1072, 751), flowDiagram("LA PAZ2 DOWN ZERO", null, 1550.4, 433.8), flowDiagram("LA PAZ1 DOWN ZERO", null, 1376, 475.2), flowDiagram("SR A ESCOBEDO", null, 1244.8, 457.2), flowDiagram("PENAL-SANMARTIN", null, 640, 495), flowDiagram("5116", null, 791.2, 43.2), flowDiagram("4176", null, 852.8, 46.8), flowDiagram("267", null, 992, 54), flowDiagram("139", null, 1252.8, 73.8), flowDiagram("211", null, 1467.2, 125.1), flowDiagram("8766", null, 1430, 235), flowDiagram("DERIVACIONES MTYV", null, 1460, 250.7), flowDiagram("3013", null, 1460, 592.2), flowDiagram("167", null, 24, 334.8), flowDiagram("0A", null, 174.4, 342.9), flowDiagram("REDSB CIRCULAR", null, 339.2, 571.5), flowDiagram("RED SANMARTIN", null, 432, 423), flowDiagram("0C", null, 593.6, 423), flowDiagram("0D", null, 399, 306), flowDiagram("SALIDA FRAILE1", null, 441.6, 281.7), flowDiagram("542", null, 605, 245), flowDiagram("SANTA ROSA2 SALIDA", null, 1260, 212), flowDiagram("NVA CAST 3 DOWN", null, 1020.8, 253.8), flowDiagram("908", null, 743, 244), flowDiagram("304A", null, 1208, 263.7), flowDiagram("304B", null, 1039, 347), flowDiagram("304C", null, 1e3, 521.1), flowDiagram("304D", null, 1056, 521.1), flowDiagram("MIGUEL ALEMAN 0", null, 1272, 430.2), flowDiagram("ALIMENTADOR NORTE RED", null, 1164.8, 588.6), flowDiagram("SANTACATARINAQUINTAS", null, 56, 595.8), flowDiagram("ACHUASTECA", null, 118.4, 692.1), flowDiagram("1731", null, 208, 792.9), flowDiagram("560", null, 272, 756.9), flowDiagram("LOMALARGARED", null, 577.6, 832.5), flowDiagram("LOMALARGAOBISPADO", null, 609.6, 655.2), flowDiagram("LOMALARGAVALLE", null, 496, 784.8), flowDiagram("LLEGADAJUAREZ", null, 1293, 543), flowDiagram("SALIDAJUAREZ", null, 1388, 587), flowDiagram("SUR-RED36", null, 792, 819), flowDiagram("SUR-RED24", null, 854.4, 819), flowDiagram("1198B", null, 902.4, 782.1), flowDiagram("SANTIAGO CERO NUEVO", null, 924.8, 835.2), flowDiagram("A ALLTAMIRA3", null, 968, 747), flowDiagram("SANTIAGO2 CERO ARRIBA", null, 1056, 751.5), flowDiagram("304E", null, 1056, 793.8), flowDiagram("791", null, 1124.8, 795.6), flowDiagram("1140", null, 1238.4, 871.2), flowDiagram("MEDIDORBRECHA", null, 1177.6, 656.1), flowDiagram("ARB2-SALIDO-ARB3", null, 1246.4, 632.7), flowDiagram("EXTRACCION DELA BOCA", null, 1232, 810), flowDiagram("4236", null, 1363.2, 837), flowDiagram("4583", null, 1360, 756), flowDiagram("4271", null, 1516.8, 702.9), flowDiagram("2451", null, 1534.4, 782.1)];
  const backendFlowKeys = ["lps_escobedo_red_down_2", "lps_penal_bottom_manual", "lps_LL_A_PENAL", "lps_san_bern_rect_zero", "lps_la_silla1_down_manual", "lps_la_paz2_down_zero", "lps_la_paz1_down_zero", "lps_SR_A_ESCOBEDO", "lps_penal-sanmartin", "lps_5116", "lps_4176", "lps_267", "lps_139", "lps_211", "lps_8766", "lps_derivaciones_mtyv", "lps_3013", "lps_167", "lps_0a", "redSB_circular", "lps_red_SanMartin", "lps_0c", "lps_0d", "lps_salida_fraile1", "lps_542", "lps_santa_rosa2_salida", "lps_nva_cast_3_down", "lps_908", "lps_304a", "lps_304b", "lps_304c", "lps_304d", "lps_miguel_aleman_0", "lps_alimentador_norte_red", "SantaCatarinaQuintas", "ACHuasteca", "lps_1731", "lps_560", "lps_lomalargared", "lps_lomalargaobispado", "lps_lomalargavalle", "lps_llegadajuarez", "lps_salidajuarez", "lps_sur-red36", "lps_sur-red24", "lps_1198b", "lps_santiago_cero_nuevo", "lps_a_alltamira3", "lps_santiago2_cero_arriba", "lps_304e", "lps_791", "lps_1140", "lps_MEDIDORBRECHA", "arb2-salido-arb3", "extraccion_dela_boca", "lps_4236", "lps_4583", "lps_4271", "lps_2451"];
  const flowDisplayNames = {
    lps_escobedo_red_down_2: "Escobedo → Red",
    lps_penal_bottom_manual: "Penal → San Bernabé",
    lps_LL_A_PENAL: "Loma Larga → Penal",
    lps_san_bern_rect_zero: "San Bernabé Rect. → Red",
    lps_la_silla1_down_manual: "La Silla 1 → Red Poniente",
    lps_la_paz2_down_zero: "La Paz 2 → Red",
    lps_la_paz1_down_zero: "La Paz 1 → Red",
    lps_SR_A_ESCOBEDO: "San Roque → Escobedo",
    "lps_penal-sanmartin": "Penal ↔ San Martín",
    lps_5116: "Acueducto Mina II",
    lps_4176: "Acueducto Mina I",
    lps_267: "N. Castilla III → Zuazua",
    lps_139: "N. Castilla III → Ciénega",
    lps_211: "Santa Rosa 2 → Pesquería",
    lps_8766: "Llegada Santa Rosa 2",
    lps_derivaciones_mtyv: "Derivaciones MTYV",
    lps_3013: "Salida Monterrey V",
    lps_167: "García 2 → Red 24″",
    lps_0a: "García 1 → Red",
    redSB_circular: "San Bernabé Circ. → Red",
    lps_red_SanMartin: "San Martín → Red",
    lps_0c: "Topo Chico → Red 20″",
    lps_0d: "Llegada Fraile 2",
    lps_salida_fraile1: "Salida Fraile 1",
    lps_542: "Llegada Alianza Real",
    lps_santa_rosa2_salida: "Santa Rosa 2 → N. Castilla III",
    lps_nva_cast_3_down: "N. Castilla III → N. Castilla AMP",
    lps_908: "Nueva Castilla AMP",
    lps_304a: "Apodaca → Red",
    lps_304b: "Escobedo → Red",
    lps_304c: "Cañada → Red 30″",
    lps_304d: "Cañada → Red 36″",
    lps_miguel_aleman_0: "Miguel Alemán → Red",
    lps_alimentador_norte_red: "Alimentador Norte → Red",
    SantaCatarinaQuintas: "Santa Catarina Las Quintas",
    ACHuasteca: "Acueducto Huasteca",
    lps_1731: "Macromedidor Horcones",
    lps_560: "Valle Poniente",
    lps_lomalargared: "Loma Larga → Red",
    lps_lomalargaobispado: "Loma Larga → Obispado",
    lps_lomalargavalle: "Loma Larga → Valle 2",
    lps_llegadajuarez: "Llegada Juárez",
    lps_salidajuarez: "Juárez → Red",
    "lps_sur-red36": "Sur → Red 36″",
    "lps_sur-red24": "Sur → Red 24″",
    lps_1198b: "Acueducto Santiago 1",
    lps_santiago_cero_nuevo: "Acueducto Santiago 1",
    lps_a_alltamira3: "Altamira 2 → Altamira 3",
    lps_santiago2_cero_arriba: "Acueducto Santiago 2",
    lps_304e: "Acueducto Santiago 2",
    lps_791: "Clarificadores La Boca",
    lps_1140: "Aportación La Boca",
    lps_MEDIDORBRECHA: "Medidor Brecha",
    "arb2-salido-arb3": "Arboledas 2 → Arboledas 3",
    extraccion_dela_boca: "Extracción La Boca",
    lps_4236: "Llegada PB5",
    lps_4583: "Llegada PB1 Linares",
    lps_4271: "PB San Roque → China 1",
    lps_2451: "PB San Roque → China 2"
  };
  flowReadings.forEach((f, i) => {
    f.backendKey = backendFlowKeys[i];
    f.name = flowDisplayNames[f.backendKey] || f.name;
    f.lps = null;
    f.connection = 'sin_datos';
  });
  for (const f of flowReadings) {
    const sx = f.x + (f.dx || 0) / 25, sz = f.z + (f.dy || 0) / 24.5;
    mvTag = [3.3 + (sx + 45) / 90 * .9, 0, 1, 0];
    cylinder(sx, .065, sz, .18, .075, '#3c4c43', {
      seg: 10
    });
    bar([sx, .1, sz], [sx, .34, sz], .035, '#9fb4bb', {
      seg: 8,
      em: .05
    });
    cylinder(sx, .34, sz, .075, .045, '#cedfe2', {
      seg: 10
    });
  }
  box(mapX(90 * 16), .36, mapZ(77 * 9), 4.5, .7, 2.9, '#cbd8dd');
  box(mapX(90 * 16), .76, mapZ(77 * 9), 3.8, .1, 2.5, '#425867');
  box(mapX(65 * 16), .36, mapZ(96 * 9), 4.2, .7, 2.8, '#cbd8dd');
  box(mapX(65 * 16), .76, mapZ(96 * 9), 3.5, .1, 2.3, '#425867');
  mvTag = [-10, 0, 0, 0];
  function pump3D(x, z, active, ordinal) {
    const chrome = '#a8adb0', silver = '#7b8589', edge = '#c3c9ca', steel = '#56646a', dark = '#253137';
    const light = active ? '#4dbd55' : '#8696a5', lightBright = active ? '#7ed484' : '#a8b8c7';
    const core = active ? '#32894a' : '#516477';
    box(x, 1.35, z, .82, .13, .75, '#0b2236');
    box(x, 1.425, z, .76, .065, .68, '#617c8e');
    box(x, 1.47, z, .64, .052, .57, '#152b3d');
    for (const dx of [-.31, .31]) for (const dz of [-.26, .26]) {
      cylinder(x + dx, 1.51, z + dz, .036, .055, '#d3e2e8', {
        seg: 8
      });
    }
    cylinder(x, 1.62, z, .29, .29, '#2f4356', {
      seg: 20
    });
    cylinder(x, 1.7, z, .315, .065, silver, {
      seg: 20
    });
    cylinder(x, 1.92, z, .32, .42, '#6e8798', {
      seg: 24
    });
    cylinder(x, 1.78, z, .337, .055, '#1d2b38', {
      seg: 20
    });
    cylinder(x, 2.06, z, .338, .065, '#253745', {
      seg: 20
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const x1 = x + .325 * Math.cos(a), z1 = z + .325 * Math.sin(a);
      box(x1, 1.94, z1, .044, .2, .042, '#2e4352');
    }
    cylinder(x, 2.21, z, .355, .13, '#9fb6c3', {
      seg: 26
    });
    cylinder(x, 2.27, z, .365, .06, dark, {
      seg: 26
    });
    cylinder(x, 2.59, z, .316, .57, core, {
      seg: 26,
      em: active ? .13 : .03,
      kind: active ? 3 : 0
    });
    cylinder(x, 2.6, z, .323, .565, light, {
      seg: 26,
      g: 1,
      alpha: active ? .26 : .12,
      em: active ? .16 : .04
    });
    cylinder(x, 2.59, z, .365, .62, light, {
      seg: 16,
      g: 2,
      alpha: active ? .085 : .015,
      em: active ? .18 : .04
    });
    for (let i = 0; i < 8; i++) {
      const a = (i + .35) * Math.PI / 4;
      bar([x + Math.cos(a) * .333, 2.35, z + Math.sin(a) * .333], [x + Math.cos(a) * .333, 2.83, z + Math.sin(a) * .333], .023, active ? '#9aff75' : '#9baebb', {
        em: active ? .25 : .08
      });
    }
    cylinder(x, 2.94, z, .365, .095, '#283c4b', {
      seg: 24
    });
    cylinder(x, 3.06, z, .385, .21, chrome, {
      seg: 26
    });
    cylinder(x, 3.185, z, .355, .07, '#243947', {
      seg: 24
    });
    cylinder(x, 3.28, z, .33, .16, '#b6cbd5', {
      seg: 24
    });
    cylinder(x, 3.39, z, .257, .075, edge, {
      seg: 24
    });
    cylinder(x, 3.435, z, .19, .038, '#354c5c', {
      seg: 20
    });
    ring(x, 3.465, z, .213, active ? '#3c9f65' : '#75848e', .03, {
      em: active ? .28 : .04,
      seg: 12
    });
    cylinder(x, 3.468, z, .132, .024, '#99aeb9', {
      seg: 20
    });
    cylinder(x, 3.485, z, .078, .017, '#253d4b', {
      seg: 16
    });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      bar([x + Math.cos(a) * .09, 3.504, z + Math.sin(a) * .09], [x + Math.cos(a) * .135, 3.504, z + Math.sin(a) * .135], .015, '#556b77', {
        seg: 6
      });
    }
    box(x + .3, 2.1, z + .18, .24, .4, .33, '#263646');
    box(x + .39, 2.11, z + .18, .14, .32, .27, '#a2b7c3');
    box(x + .465, 2.11, z + .18, .028, .22, .17, '#475b67');
    box(x + .485, 2.175, z + .18, .025, .055, .095, light, 0, active ? 1.3 : .1);
    box(x, 1.84, z + .336, .18, .24, .035, '#152838');
    for (let i = 0; i < 4; i++) box(x, 1.76 + i * .047, z + .357, .12, .02, .012, active ? '#50e361' : '#6b8293', 0, active ? 1.2 : .05);
    for (const side of [-1, 1]) {
      tube([[x + side * .32, 3.04, z], [x + side * .49, 3.04, z], [x + side * .57, 2.97, z], [x + side * .57, 2.87, z]], .067, '#b3c9d4', {
        seg: 8,
        em: .05
      });
      orientedCylinder([x + side * .28, 3.04, z], [x + side * .34, 3.04, z], .1, '#40596b', {
        seg: 12
      });
    }
    ring(x, 2.27, z, .359, active ? '#62fe6d' : '#a1b3be', .033, {
      em: active ? .25 : .08,
      seg: 5
    });
    ring(x, 2.9, z, .362, active ? '#62ff73' : '#afbdc4', .033, {
      em: active ? .25 : .08,
      seg: 5
    });
    ring(x, 1.495, z, .43, active ? '#34d761' : '#5a8099', .027, {
      em: active ? .18 : .04,
      seg: 5
    });
    if (active) cylinder(x, 2.57, z, .4, .48, '#53fa56', {
      seg: 20,
      g: 2,
      alpha: .03,
      em: 1.1,
      caps: false
    });
  }
  const pumpMeshes = [];
  function pumpTopGeometry(mesh, x, z) {
    return mesh.map(group => {
      const vertices = new Float32Array(group);
      for (let k = 0; k < vertices.length; k += MVS) {
        vertices[k] = x + (vertices[k] - x) * 1.03;
        vertices[k + 1] = 1.35 + (vertices[k + 1] - 1.35) * 1.3;
        vertices[k + 2] = z + (vertices[k + 2] - z) * 1.03;
      }
      return vertices;
    });
  }
  function makePumpMesh(x, z, active, ordinal) {
    const initialLengths = A.map(arr => arr.length);
    mvTag = [3.05 + (x + 45) / 90 * 1.1 + ordinal * .05, 0, 2, 0];
    pump3D(x, z, active, ordinal);
    mvTag = [-10, 0, 0, 0];
    const mesh = [];
    for (let g = 0; g < 3; g++) {
      mesh.push(new Float32Array(A[g].slice(initialLengths[g])));
      A[g].length = initialLengths[g];
    }
    return mesh;
  }
  for (const group of pumpGroups) {
    group.liveStates = group.coords.map(() => null);
    group.coords.forEach(([x, z], i) => {
      const on = makePumpMesh(x, z, true, i), off = makePumpMesh(x, z, false, i);
      pumpMeshes.push({
        group: group.name,
        index: i,
        x: x,
        z: z,
        on: on,
        off: off,
        topOn: pumpTopGeometry(on, x, z),
        topOff: pumpTopGeometry(off, x, z),
        active: null
      });
    });
  }
  const livePumpBuffers = [0, 1, 2].map(() => ({
    buf: gl.createBuffer(),
    count: 0
  }));
  const superiorPumpBuffers = [0, 1, 2].map(() => ({
    buf: gl.createBuffer(),
    count: 0
  }));
  function rebuildPumpBatches() {
    mvShadowDirty = true;
    for (let g = 0; g < 3; g++) {
      let total = 0;
      for (const p of pumpMeshes) total += (p.active === true ? p.on : p.off)[g].length;
      const normal = new Float32Array(total), superior = new Float32Array(total);
      let offset = 0;
      for (const p of pumpMeshes) {
        const current = (p.active === true ? p.on : p.off)[g];
        const top = (p.active === true ? p.topOn : p.topOff)[g];
        normal.set(current, offset);
        superior.set(top, offset);
        offset += current.length;
      }
      for (const [output, arr] of [[livePumpBuffers[g], normal], [superiorPumpBuffers[g], superior]]) {
        gl.bindBuffer(gl.ARRAY_BUFFER, output.buf);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
        output.count = arr.length / MVS;
      }
    }
  }
  rebuildPumpBatches();
  const pipeBuffers = [0, 1, 2].map(() => ({
    buf: gl.createBuffer(),
    count: 0
  }));
  function rebuildPipeBuffers() {
    mvShadowDirty = true;
    const saved = A;
    A = [[], [], []];
    pipeDefs.forEach((def, i) => {
      mvTag = [2.05 + i * Math.min(.055, 1.5 / pipeDefs.length), 0, 3, .034];
      pipe(def.nodes, def.r, def);
    });
    mvTag = [-10, 0, 0, 0];
    for (let group = 0; group < 3; group++) {
      const arr = new Float32Array(A[group]);
      const output = pipeBuffers[group];
      gl.bindBuffer(gl.ARRAY_BUFFER, output.buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
      output.count = arr.length / MVS;
    }
    A = saved;
  }
  rebuildPipeBuffers();
  const buffers = [];
  for (let group = 0; group < 3; group++) {
    const arr = new Float32Array(A[group]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    buffers.push({
      buf: buf,
      count: arr.length / MVS
    });
  }
  A.length = 0;
  function bindBuffer(item) {
    gl.bindBuffer(gl.ARRAY_BUFFER, item.buf);
    const s = MVS * 4;
    gl.enableVertexAttribArray(loc.pos);
    gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, s, 0);
    gl.enableVertexAttribArray(loc.normal);
    gl.vertexAttribPointer(loc.normal, 3, gl.FLOAT, false, s, 12);
    gl.enableVertexAttribArray(loc.color);
    gl.vertexAttribPointer(loc.color, 3, gl.FLOAT, false, s, 24);
    gl.enableVertexAttribArray(loc.data);
    gl.vertexAttribPointer(loc.data, 4, gl.FLOAT, false, s, 36);
    if (loc.build >= 0) {
      gl.enableVertexAttribArray(loc.build);
      gl.vertexAttribPointer(loc.build, 3, gl.FLOAT, false, s, 52);
    }
  }
  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function lookAt(eye, center, up) {
    const z = norm(minus(eye, center)), x = norm(cross(up, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  }
  function matMul(a, b) {
    const o = new Array(16);
    for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) {
      let v = 0;
      for (let k = 0; k < 4; k++) v += a[k * 4 + row] * b[col * 4 + k];
      o[col * 4 + row] = v;
    }
    return o;
  }
  let atvPortrait = innerWidth < innerHeight * .82;
  const focusAnchor = [0, 1.72, 1.05];
  const state = {
    yaw: atvPortrait ? 0 : Math.PI / 2,
    pitch: atvPortrait ? .4 : .72,
    dist: 41,
    zoom: 1.01,
    target: [...focusAnchor],
    auto: false,
    water: true,
    flowSpeed: 1,
    labels: true,
    flowLabels: true,
    levels: true,
    userPanned: false
  };
  const initial = {
    yaw: atvPortrait ? 0 : Math.PI / 2,
    pitch: atvPortrait ? .4 : .72,
    zoom: 1.01,
    target: [...focusAnchor]
  };
  const fitSamples = [];
  for (const p of tankLabels) {
    const extent = (p.radius || 1.6) + 1.15;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      fitSamples.push([p.x + sx * extent, 0, p.z + sz * extent]);
      fitSamples.push([p.x + sx * extent, p.y + .82, p.z + sz * extent]);
    }
  }
  for (const f of flowReadings) {
    const x = f.x + (f.dx || 0) / 25, z = f.z + (f.dy || 0) / 24.5;
    fitSamples.push([x - 2.2, .15, z - .9], [x + 2.2, 1.5, z + .9]);
  }
  for (const item of facilityLabels) fitSamples.push([item.x - 2.6, 0, item.z - 1.7], [item.x + 2.6, 1.9, item.z + 1.7]);
  for (const pipe of pipeDefs) for (const p of pipe.nodes) fitSamples.push([p[0], p[1], p[2]]);
  function frameAxes(yaw, pitch) {
    const sp = Math.sin(pitch), cp = Math.cos(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
    return {
      toward: [sp * cy, cp, sp * sy],
      right: [sy, 0, -cy],
      up: [-cp * cy, sp, -cp * sy]
    };
  }
  function frameParams() {
    const aspect = Math.max(.3, (vw || window.innerWidth) / (vh || window.innerHeight));
    const tanHalf = Math.tan(44 * Math.PI / 360);
    return {
      kx: tanHalf * aspect * .97,
      ky: tanHalf * .754
    };
  }
  let fittedDistanceCache = null;
  function fitDistanceFromTarget(yaw, pitch, target) {
    if (fittedDistanceCache && fittedDistanceCache.yaw === yaw && fittedDistanceCache.pitch === pitch && fittedDistanceCache.w === vw && fittedDistanceCache.h === vh && fittedDistanceCache.x === target[0] && fittedDistanceCache.y === target[1] && fittedDistanceCache.z === target[2]) return fittedDistanceCache.distance;
    const { toward: toward, right: right, up: up } = frameAxes(yaw, pitch);
    const { kx: kx, ky: ky } = frameParams();
    let d = 15.5;
    for (const p of fitSamples) {
      const dx = p[0] - target[0], dy = p[1] - target[1], dz = p[2] - target[2];
      const near = toward[0] * dx + toward[1] * dy + toward[2] * dz;
      const px = right[0] * dx + right[2] * dz;
      const py = up[0] * dx + up[1] * dy + up[2] * dz;
      d = Math.max(d, near + Math.abs(px) / kx, near + Math.abs(py) / ky, near + 2);
    }
    const distance = Math.min(130, d + .18);
    fittedDistanceCache = {
      yaw: yaw,
      pitch: pitch,
      w: vw,
      h: vh,
      x: target[0],
      y: target[1],
      z: target[2],
      distance: distance
    };
    return distance;
  }
  let fittedPoseCache = null;
  function fitPose(yaw, pitch) {
    if (fittedPoseCache && fittedPoseCache.yaw === yaw && fittedPoseCache.pitch === pitch && fittedPoseCache.w === vw && fittedPoseCache.h === vh) return fittedPoseCache.result;
    const { toward: toward, right: right, up: up } = frameAxes(yaw, pitch);
    const { kx: kx, ky: ky } = frameParams();
    let rPlus = -Infinity, rMinus = Infinity, uPlus = -Infinity, uMinus = Infinity, maxNear = -Infinity;
    for (const p of fitSamples) {
      const dx = p[0] - focusAnchor[0], dy = p[1] - focusAnchor[1], dz = p[2] - focusAnchor[2];
      const near = toward[0] * dx + toward[1] * dy + toward[2] * dz;
      const r = right[0] * dx + right[2] * dz;
      const u = up[0] * dx + up[1] * dy + up[2] * dz;
      rPlus = Math.max(rPlus, r + kx * near);
      rMinus = Math.min(rMinus, r - kx * near);
      uPlus = Math.max(uPlus, u + ky * near);
      uMinus = Math.min(uMinus, u - ky * near);
      maxNear = Math.max(maxNear, near);
    }
    const shiftR = (rPlus + rMinus) * .5, shiftU = (uPlus + uMinus) * .5;
    const target = focusAnchor.map((v, i) => v + right[i] * shiftR + up[i] * shiftU);
    const distance = Math.max(15.5, (rPlus - rMinus) / (2 * kx), (uPlus - uMinus) / (2 * ky), maxNear + 1.55) + .18;
    const result = {
      target: target,
      dist: Math.min(140, distance)
    };
    fittedPoseCache = {
      yaw: yaw,
      pitch: pitch,
      w: vw,
      h: vh,
      result: result
    };
    return result;
  }
  function fitDistance(yaw, pitch) {
    return fitPose(yaw, pitch).dist;
  }
  const presentation = {
    active: false,
    paused: false,
    index: 0,
    clock: 0,
    interval: 9,
    rate: 1,
    transition: null,
    saved: null,
    dist: 18,
    sourceTime: '',
    sourceFresh: false,
    uiLast: -1
  };
  const presentationStartTank = tankSpecs.findIndex(tank => tank.name === 'SANTA ROSA 2');
  const presentationEndTank = tankSpecs.findIndex(tank => tank.name === 'LA CRUZ');
  const presentationOrder = presentationStartTank >= 0 && presentationEndTank >= 0 && tankSpecs.length > 2 ? [...Array.from({
    length: tankSpecs.length - presentationStartTank
  }, (_, i) => presentationStartTank + i), ...Array.from({
    length: presentationStartTank
  }, (_, i) => i + 1), presentationEndTank].filter((index, i, all) => all.indexOf(index) === i) : tankSpecs.map((_, i) => i);
  const presentationPosition = () => Math.max(0, presentationOrder.indexOf(presentation.index));
  const presEl = id => document.getElementById(id);
  function mvTrendDirection(delta) {
    if (!Number.isFinite(delta)) return null;
    const n = Number(delta.toFixed(2));
    return n === 0 ? 'flat' : n > 0 ? 'up' : 'down';
  }
  function mvTrendDisplay(delta) {
    const direction = mvTrendDirection(delta);
    if (direction === null) return 'SIN DATOS';
    if (direction === 'flat') return '→ 0.00 m';
    const rounded = Number(delta.toFixed(2));
    return (direction === 'up' ? '▲ +' : rounded < 0 ? '▼ −' : '▼ ') + Math.abs(rounded).toFixed(2) + ' m';
  }
  const presentationUi = {
    visible: true
  };
  const labelsHost = document.getElementById('labels');
  let topViewSelected = false;
  function isTopViewMode() {
    return topViewSelected && !presentation.active;
  }
  function projectPointToScreen(x, y, z) {
    const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    if (w <= .08) return null;
    return {
      x: (.5 + .5 * (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w) * vw,
      y: (.5 - .5 * (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w) * vh,
      w: w
    };
  }
  function setPresentationInfoVisible(visible, animate = true) {
    presentationUi.visible = !!visible;
    presEl('presentationPanel').hidden = !(presentation.active && presentationUi.visible);
    const info = presEl('presentationInfoToggle');
    info.disabled = !presentation.active;
    info.textContent = presentationUi.visible ? 'Ocultar información' : 'Mostrar información';
    info.setAttribute('aria-pressed', String(presentationUi.visible));
    info.setAttribute('title', presentationUi.visible ? 'Ocultar ficha y continuar la presentación' : 'Mostrar ficha del tanque actual');
    mvScheduleFitPresentation();
    if (presentation.active && presentationUi.visible) presentationData();
    if (presentation.active && animate) {
      const next = presentationPose(presentation.index);
      presentation.transition = {
        t0: performance.now(),
        duration: 550,
        from: {
          yaw: state.yaw,
          pitch: state.pitch,
          target: [...state.target],
          dist: presentation.dist || state.dist
        },
        to: next
      };
    }
  }
  presEl('presentationInfoToggle').addEventListener('click', () => {
    if (presentation.active) setPresentationInfoVisible(!presentationUi.visible);
  });
  function setPresentationControlsOpen(isOpen) {
    const extra = presEl('presentationExtraControls'), button = presEl('presentationOptions');
    extra.hidden = !isOpen;
    mvScheduleFitPresentation();
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Ocultar controles de presentación' : 'Mostrar controles de presentación');
  }
  presEl('presentationOptions').addEventListener('click', () => {
    setPresentationControlsOpen(presEl('presentationExtraControls').hidden);
  });
  const pumpGroupsByTank = {
    'FRAILE 1': ['FRAILE 1 → FRAILE 3', 'BOMB. REAL DE MINAS'],
    'FRAILE 2': ['FRAILE 2 → GARCÍA 1'],
    'GARCÍA 1': ['GARCÍA 1 → GARCÍA 2'],
    'ALIANZA REAL': ['ENTRADA ALIANZA REAL', 'BOMB. MITRAS PONIENTE'],
    'NUEVA CASTILLA / AMP': ['ALIANZA REAL → NUEVA CASTILLA AMP'],
    RECTANGULAR: ['NUEVA CASTILLA AMP → RECTANGULAR'],
    'SANTA ROSA 2': ['RECTANGULAR → SANTA ROSA 2']
  };
  function pumpMiniature(state) {
    const icon = document.createElement('div');
    icon.className = 'presentation-pump-model';
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 64" aria-hidden="true" focusable="false">\n <rect x="7" y="56" width="40" height="5" rx="1" fill="#52616a"/>\n <rect x="12" y="53" width="31" height="3" fill="#8d9ba3"/>\n <rect x="13" y="16" width="29" height="37" rx="4" fill="#aab4bb" stroke="#64747f" stroke-width="1.4"/>\n <path d="M16 20h23v6H16zM16 31h23v5H16zM16 41h23v6H16z" fill="#7d8e98"/>\n <path d="M17 18h5v33h-5zM33 18h5v33h-5z" fill="#d9e0e4" opacity=".8"/>\n <path d="M11 24h33v5H11zM11 45h33v5H11z" fill="#4c5d67" stroke="#9fadb6" stroke-width=".6"/>\n <rect x="21" y="8" width="13" height="9" rx="2" fill="#7b8b96" stroke="#4d5e68"/>\n <ellipse cx="27" cy="7" rx="11" ry="4.4" fill="#a9b4bb" stroke="#566772" stroke-width="1.2"/>\n <ellipse cx="27" cy="7" rx="6" ry="2.2" fill="#42525f"/>\n <rect x="41" y="31" width="7" height="15" rx="1.2" fill="#6b7e89" stroke="#4d5b65" stroke-width="1"/>\n <path d="M45 33h2m-2 4h2m-2 4h2" stroke="#bac4c9" stroke-width=".7"/>\n <rect x="13" y="52" width="28" height="2" fill="#43535d"/>\n <rect class="pump-operation-core" x="24.5" y="31" width="5" height="13" rx="1" fill="#84939c"/>\n </svg>`;
    return icon;
  }
  function renderPresentationPumps(name) {
    const area = presEl('presentationPumps'), list = presEl('presentationPumpList'), note = presEl('presentationPumpsNote');
    const associated = pumpGroupsByTank[name] || [];
    list.replaceChildren();
    let found = 0;
    for (const groupName of associated) {
      const group = pumpGroups.find(g => g.name === groupName);
      if (!group) continue;
      found++;
      const block = document.createElement('section');
      block.className = 'presentation-pump-group';
      const title = document.createElement('div');
      title.className = 'presentation-pump-group-title';
      title.textContent = groupName;
      block.appendChild(title);
      const entries = document.createElement('div');
      entries.className = 'presentation-pump-grid mv-pump-count-' + Math.min(group.coords.length, 6);
      for (let i = 0; i < group.coords.length; i++) {
        const pump = pumpMeshes.find(p => p.group === groupName && p.index === i);
        const state = hasReceivedData && presentation.sourceFresh && pump ? pump.active : null;
        const category = state === true ? 'on' : state === false ? 'off' : 'unknown';
        const line = document.createElement('div');
        line.className = 'presentation-pump-item ' + category;
        line.setAttribute('aria-label', 'Equipo ' + (i + 1) + ': ' + (state === true ? 'Encendido' : state === false ? 'Apagado' : 'Sin dato'));
        line.appendChild(pumpMiniature(state));
        const number = document.createElement('span');
        number.className = 'presentation-pump-item-eq';
        number.textContent = 'Equipo ' + String(i + 1).padStart(2, '0');
        const status = document.createElement('span');
        status.className = 'presentation-pump-status ' + category;
        status.textContent = state === true ? 'Operando' : state === false ? 'Apagado' : 'Sin dato';
        line.append(number, status);
        entries.appendChild(line);
      }
      block.appendChild(entries);
      list.appendChild(block);
    }
    area.hidden = found === 0;
    note.hidden = !hasReceivedData || presentation.sourceFresh;
  }
  const presentationFlowMap = {
    "GARCÍA 2": [["LPS 167", "lps_167"]],
    "GARCÍA 1": [["LPS 0A", "lps_0a"]],
    "FRAILE 2": [["LPS 0D", "lps_0d"]],
    "FRAILE 1": [["LPS SALIDA FRAILE1", "lps_salida_fraile1"]],
    "ALIANZA REAL": [["LPS 542", "lps_542"]],
    "NUEVA CASTILLA AMP": [["LPS 908", "lps_908"]],
    "NUEVA CASTILLA 3 RECTANGULAR": [["LPS NVA CAST 3 DOWN", "lps_nva_cast_3_down"], ["LPS 267", "lps_267"]],
    "NUEVA CASTILLA 3 CIRCULAR": [["LPS 139", "lps_139"]],
    "SANTA ROSA 2": [["LPS 8766", "lps_8766"], ["LPS SANTA ROSA2 SALIDA", "lps_santa_rosa2_salida"], ["LPS 211", "lps_211"]],
    ESCOBEDO: [["LPS 304B", "lps_304b"], ["LPS ESCOBEDO RED DOWN 2", "lps_escobedo_red_down_2"]],
    APODACA: [["LPS 304A", "lps_304a"]],
    "MIGUEL ALEMÁN": [["LPS MIGUEL ALEMAN 0", "lps_miguel_aleman_0"]],
    "LA PAZ 2": [["LPS LA PAZ2 DOWN ZERO", "lps_la_paz2_down_zero"]],
    "LA PAZ 1": [["LPS LA PAZ1 DOWN ZERO", "lps_la_paz1_down_zero"]],
    "SAN ROQUE OTE": [["Salida a Escobedo", "lps_SR_A_ESCOBEDO"]],
    "CAÑADA": [["LPS 304C", "lps_304c"], ["LPS 304D", "lps_304d"]],
    PENAL: [["Penal ↔ San Martín", "lps_penal-sanmartin"], ["LPS LL A PENAL", "lps_LL_A_PENAL"], ["LPS PENAL BOTTOM MANUAL", "lps_penal_bottom_manual"]],
    "TOPO CHICO": [["LPS 0C", "lps_0c"]],
    "SAN MARTÍN 1": [["LPS RED SANMARTIN", "lps_red_SanMartin"], ["LPS PENAL-SANMARTIN", "lps_penal-sanmartin"]],
    "SAN BERNABÉ RECTANGULAR": [["LPS SAN BERN RECT ZERO", "lps_san_bern_rect_zero"]],
    "SAN BERNABÉ CIRCULAR": [["REDSB CIRCULAR", "redSB_circular"]],
    "LOMA LARGA": [["LPS LOMALARGAOBISPADO", "lps_lomalargaobispado"], ["LPS LOMALARGAVALLE", "lps_lomalargavalle"], ["LPS LOMALARGARED", "lps_lomalargared"]],
    "ALTAMIRA 2": [["LPS A ALLTAMIRA3", "lps_a_alltamira3"]],
    "LA SILLA 1": [["LPS LA SILLA1 DOWN MANUAL", "lps_la_silla1_down_manual"]],
    "JUÁREZ": [["LPS LLEGADAJUAREZ", "lps_llegadajuarez"], ["LPS SALIDAJUAREZ", "lps_salidajuarez"]],
    "ARBOLEDAS 2": [["ARB2-SALIDO-ARB3", "arb2-salido-arb3"]],
    SUR: [["Sur → Red 36″", "lps_sur-red36"], ["Sur → Red 24″", "lps_sur-red24"]]
  };
  const presentationEligibleIndices = tankSpecs.map((tank, index) => index);
  let presentationFlowRecords = {};
  function renderPresentationFlows(tankName) {
    const host = presEl('presentationFlowReadings');
    host.replaceChildren();
    const refs = presentationFlowMap[tankName] || [];
    const section = host.closest('.presentation-flow');
    if (section) {
      section.hidden = refs.length === 0;
      section.style.display = refs.length ? '' : 'none';
    }
    if (!refs.length) return;
    const formatter = new Intl.NumberFormat('es-MX', {
      maximumFractionDigits: 2
    });
    for (const [name, key] of refs) {
      const record = key ? presentationFlowRecords[key] : null;
      const value = record ? numberOrNull(record.lps) : null;
      const valid = hasReceivedData && value !== null;
      const row = document.createElement('div');
      row.className = 'presentation-flow-row';
      const label = document.createElement('span');
      label.textContent = flowDisplayNames[key] || name;
      const reading = document.createElement('strong');
      reading.textContent = valid ? formatter.format(value) + ' L/s' : '—';
      const stale = valid && (!presentation.sourceFresh || record.estado !== 'actual');
      if (stale) {
        reading.classList.add('stale');
        reading.title = 'Última lectura disponible, comunicación no confirmada';
      }
      row.append(label, reading);
      if (stale) {
        const warning = document.createElement('small');
        warning.textContent = 'Última lectura sin verificar';
        row.appendChild(warning);
      }
      host.appendChild(row);
    }
  }
  const MV_HISTORY_API_PATHS = ['/Telemetria/Php/anillo_tv_3d_historial.php', '/Telemetria/php/anillo_tv_3d_historial.php'];
  const MV_HISTORY_TTL_MS = 3e4;
  const MV_HISTORY_WINDOW_MS = 60 * 6e4;
  const mvHistoryLiveSamples = new Map;
  const mvHistoryLiveVersions = new Map;
  const mvHistoryCache = new Map;
  const mvHistoryClock = new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Monterrey'
  });
  const mvHistoryNumber = new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: 1
  });
  let mvHistoryCurrentTank = '';
  let mvHistoryFlowId = '';
  let mvHistoryRequest = null;
  let mvHistorySignature = '';
  const mvHistoryFormatTime = ms => mvHistoryClock.format(new Date(ms));
  const mvHistorySection = document.createElement('section');
  mvHistorySection.className = 'mv-dual-history';
  mvHistorySection.setAttribute('aria-label', 'Histórico de nivel y flujo del tanque');
  mvHistorySection.innerHTML = `\n    <div class="mv-dh-body">\n      <section class="mv-dh-card mv-dh-level" aria-label="Gráfica de nivel">\n        <div class="mv-dh-card-head"><span class="mv-dh-card-name"><i class="mv-dh-symbol" aria-hidden="true"></i>NIVEL</span><span class="mv-dh-value" id="mvDHLevelLatest">N/D</span></div>\n        <div class="mv-dh-plot" id="mvDHLevelPlot" role="img" aria-label="Evolución reciente del nivel en metros"></div>\n        <div class="mv-dh-foot"><span id="mvDHLevelCount">Consultando lecturas</span><span id="mvDHLevelTime">m</span></div>\n      </section>\n      <section class="mv-dh-card mv-dh-flow" aria-label="Gráfica de flujo">\n        <div class="mv-dh-card-head"><span class="mv-dh-card-name"><i class="mv-dh-symbol" aria-hidden="true"></i>FLUJO</span><span class="mv-dh-value" id="mvDHFlowLatest">N/D</span></div>\n        <select id="mvDHFlowChoice" class="mv-dh-flow-choice" aria-label="Medidor de flujo" hidden></select>\n        <div class="mv-dh-plot" id="mvDHFlowPlot" role="img" aria-label="Evolución reciente del flujo en litros por segundo"></div>\n        <div class="mv-dh-foot"><span id="mvDHFlowCount">Consultando lecturas</span><span id="mvDHFlowTime">L/s</span></div>\n      </section>\n    </div>\n    <div id="mvDHMessage" class="mv-dh-message" hidden></div>`;
  const mvPumpsArea = presEl('presentationPumps');
  mvPumpsArea.parentElement.insertBefore(mvHistorySection, mvPumpsArea);
  const mvHistoryFlowChoice = document.getElementById('mvDHFlowChoice');
  const mvHistoryMessage = document.getElementById('mvDHMessage');
  const mvLevelPlot = document.getElementById('mvDHLevelPlot');
  const mvFlowPlot = document.getElementById('mvDHFlowPlot');
  const mvFlowCard = mvHistorySection.querySelector('.mv-dh-flow');
  const mvLevelLatest = document.getElementById('mvDHLevelLatest');
  const mvFlowLatest = document.getElementById('mvDHFlowLatest');
  const mvLevelCount = document.getElementById('mvDHLevelCount');
  const mvFlowCount = document.getElementById('mvDHFlowCount');
  const mvLevelTime = document.getElementById('mvDHLevelTime');
  const mvFlowTime = document.getElementById('mvDHFlowTime');
  let mvFitFrame = 0;
  function mvFitPresentationPanel() {
    const panel = presEl('presentationPanel');
    if (!panel) return;
    if (panel.hidden || !presentation.active || !presentationUi.visible) return;
    const flowCount = presEl('presentationFlowReadings').children.length;
    panel.classList.toggle('mv-many-flows', flowCount >= 2);
    panel.classList.toggle('mv-two-groups', presEl('presentationPumpList').children.length > 1);
    mvRefreshGraphGeometry();
  }
  function mvPlotBox(plot) {
    const ratio = mvWallWide() ? Math.max(1, Math.min(3, innerWidth / 1660, innerHeight / 932)) : 1;
    return [Math.max(200, Math.round((plot.clientWidth || 380) / ratio)),
      Math.max(128, Math.round((plot.clientHeight || 145) / ratio))];
  }
  function mvRefreshGraphGeometry() {
    if (!presentation.active || !presentationUi.visible || !mvHistoryCurrentTank) return;
    const plots = [mvLevelPlot, mvFlowPlot];
    const stale = plots.some(plot => {
      if (!plot.querySelector('svg') || plot.closest('.mv-dh-card').style.display === 'none') return false;
      const [width, height] = mvPlotBox(plot);
      return plot.dataset.mvChartSize !== width + 'x' + height;
    });
    if (stale) {
      mvHistorySignature = '';
      mvRenderTankHistory(mvHistoryCurrentTank);
    }
  }
  function mvScheduleFitPresentation() {
    if (mvFitFrame) cancelAnimationFrame(mvFitFrame);
    mvFitFrame = requestAnimationFrame(() => {
      mvFitFrame = 0;
      mvFitPresentationPanel();

    });
  }
  window.addEventListener('resize', mvScheduleFitPresentation);
  presEl('presentationOptions').addEventListener('click', mvScheduleFitPresentation);
  const mvHistoryLiveFlowMap = {
    "GARCÍA 2": {
      FL0000001: "lps_167"
    },
    "GARCÍA 1": {
      FL0000001: "lps_0a"
    },
    "FRAILE 2": {
      FL0000001: "lps_0d"
    },
    "FRAILE 1": {
      FL0000001: "lps_salida_fraile1"
    },
    "ALIANZA REAL": {
      FL0000001: "lps_542"
    },
    "NUEVA CASTILLA AMP": {
      FL0000001: "lps_908"
    },
    "SANTA ROSA 2": {
      FL0000001: "lps_8766",
      FL0000002: "lps_santa_rosa2_salida",
      FL0000003: "lps_211"
    },
    ESCOBEDO: {
      FL0000002: "lps_304b"
    },
    APODACA: {
      FL0000001: "lps_304a"
    },
    "MIGUEL ALEMÁN": {
      FL0000001: "lps_miguel_aleman_0"
    },
    "LA PAZ 2": {
      FL0000001: "lps_la_paz2_down_zero"
    },
    "LA PAZ 1": {
      FL0000001: "lps_la_paz1_down_zero"
    },
    "CAÑADA": {
      FL0000001: "lps_304c",
      FL0000002: "lps_304d"
    },
    PENAL: {
      FL0000001: "lps_LL_A_PENAL",
      FL0000003: "lps_penal_bottom_manual"
    },
    "TOPO CHICO": {
      FL0000001: "lps_0c"
    },
    "SAN MARTÍN 1": {
      FL0000001: "lps_red_SanMartin",
      FL0000002: "lps_penal-sanmartin"
    },
    "SAN BERNABÉ RECTANGULAR": {
      FL0000001: "lps_san_bern_rect_zero"
    },
    "LOMA LARGA": {
      FL0000002: "lps_lomalargaobispado",
      FL0000003: "lps_lomalargavalle",
      FL0000001: "lps_lomalargared"
    },
    "ALTAMIRA 2": {
      FL0000001: "lps_a_alltamira3"
    },
    "LA SILLA 1": {
      FL0000001: "lps_la_silla1_down_manual"
    },
    "JUÁREZ": {
      FL0000001: "lps_llegadajuarez",
      FL0000002: "lps_salidajuarez"
    },
    "ARBOLEDAS 2": {
      FL0000001: "arb2-salido-arb3"
    }
  };
  function mvRecordLiveHistory() {
    const now = Date.now();
    for (const spec of tankSpecs) {
      if (spec.state !== 'actual') continue;
      let live = mvHistoryLiveSamples.get(spec.name);
      if (!live) {
        live = {
          nivel: [],
          flujos: new Map
        };
        mvHistoryLiveSamples.set(spec.name, live);
      }
      let changed = false;
      const record = (series, value) => {
        if (!Number.isFinite(value)) return false;
        const last = series[series.length - 1];
        if (last && now - last[0] < 8e3) return false;
        series.push([now, value]);
        const minTime = now - MV_HISTORY_WINDOW_MS - 12e4;
        while (series.length && series[0][0] < minTime) series.shift();
        if (series.length > 520) series.splice(0, series.length - 520);
        return true;
      };
      if (record(live.nivel, spec.meters)) changed = true;
      const mapped = mvHistoryLiveFlowMap[spec.name] || {};
      for (const [id, key] of Object.entries(mapped)) {
        const entry = presentationFlowRecords[key];
        const value = entry ? numberOrNull(entry.lps) : null;
        if (!entry || entry.estado === 'sin_comunicacion' || entry.estado === 'sin_datos') continue;
        if (!live.flujos.has(id)) live.flujos.set(id, []);
        if (record(live.flujos.get(id), value)) changed = true;
      }
      if (changed) mvHistoryLiveVersions.set(spec.name, (mvHistoryLiveVersions.get(spec.name) || 0) + 1);
    }
  }
  function mvHistoryPoints(tank, measure, metric, flowId) {
    const from = Date.now() - MV_HISTORY_WINDOW_MS;
    const csv = measure && Array.isArray(measure.puntos) ? measure.puntos : [];
    const live = mvHistoryLiveSamples.get(tank);
    const current = live ? metric === 'nivel' ? live.nivel : live.flujos.get(flowId) || [] : [];
    const points = csv.concat(current).filter(point => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]) && point[0] >= from);
    points.sort((a, b) => a[0] - b[0]);
    return points;
  }
  function mvHistoryEmpty(plot, message) {
    plot.replaceChildren();
    const el = document.createElement('div');
    el.className = 'mv-dh-empty';
    el.textContent = message;
    plot.appendChild(el);
  }
  function mvHistoryChart(plot, samples, unit, hue) {
    const endTime = Date.now();
    const startTime = endTime - MV_HISTORY_WINDOW_MS;
    const recent = samples.filter(item => Array.isArray(item) && Number.isFinite(item[0]) && Number.isFinite(item[1]) && item[0] >= startTime && item[0] <= endTime + 6e4).sort((a, b) => a[0] - b[0]);
    if (!recent.length) return null;
    if (!document.getElementById('mvChartProStyle')) {
      const chartStyle = document.createElement('style');
      chartStyle.id = 'mvChartProStyle';
      chartStyle.textContent = '#presentationPanel .mv-dh-tooltip{background:#263a48!important;border-radius:3px!important;padding:4px 9px 5px!important;box-shadow:0 2px 6px rgba(0,0,0,.18)!important;text-align:center!important;transform:translate(-50%,calc(-100% - 12px))!important}#presentationPanel .mv-dh-tooltip b{display:block;font-size:12.5px;font-weight:650;letter-spacing:.01em;font-variant-numeric:tabular-nums}#presentationPanel .mv-dh-tooltip span{display:block;margin-top:1px;font-size:10px;font-weight:500;color:rgba(255,255,255,.72)}#presentationPanel .mv-dh-flow .mv-dh-symbol{background:#4a5560!important}#presentationPanel .mv-dh-card:not(.mv-dh-flow) .mv-dh-symbol{background:#1d4f91!important}#presentationPanel .mv-dh-plot svg text{font-family:"Segoe UI",Arial,sans-serif}';
      document.head.appendChild(chartStyle);
    }
    const isFlow = hue === 'flow';
    const fmt = v => unit === 'm' ? v.toFixed(2) : mvHistoryNumber.format(v);
    const color = isFlow ? '#4a5560' : '#1d4f91';
    const values = recent.map(point => point[1]);
    const minValue = Math.min(...values), maxValue = Math.max(...values);
    const spread = Math.max(unit === 'm' ? .06 : 3, (maxValue - minValue) * .18);
    const rawLow = Math.max(0, minValue - spread), rawHigh = maxValue + spread;
    const niceStep = span => {
      const raw = span / 4, magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
      const n = raw / magnitude;
      return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * magnitude;
    };
    const step = niceStep(Math.max(rawHigh - rawLow, unit === 'm' ? .04 : 4));
    const low = Math.max(0, Math.floor(rawLow / step + 1e-9) * step), high = Math.max(low + step, Math.ceil(rawHigh / step - 1e-9) * step);
    const decimals = unit === 'm' ? Math.max(1, Math.min(3, (String(+step.toPrecision(4)).split('.')[1] || '').length)) : 0;
    const tickText = v => unit === 'm' ? v.toFixed(decimals) : mvHistoryNumber.format(Math.round(v));
    const ticks = [];
    for (let v = low; v <= high + step * .001; v += step) ticks.push(v);
    const tagText = fmt(recent[recent.length - 1][1]);
    const tagW = Math.round(tagText.length * 6.6 + 14);
    const [W, H] = mvPlotBox(plot);
    const L = Math.max(30, Math.max(...ticks.map(v => tickText(v).length)) * 5.9 + 10), R = tagW + 20, T = 12, B = 21;
    const pw = W - L - R, ph = H - T - B, base = T + ph;
    const xAt = t => L + (t - startTime) / (endTime - startTime) * pw;
    const yAt = v => T + (high - v) / (high - low) * ph;
    const coords = recent.map(point => [xAt(point[0]), yAt(point[1])]);
    const n2 = v => v.toFixed(2);
    const axisFont = 'font-size="10" fill="#5f6f7a" style="font-variant-numeric:tabular-nums"';
    let grid = '';
    for (const v of ticks) {
      const y = yAt(v);
      grid += `<line x1="${n2(L)}" x2="${n2(L + pw)}" y1="${n2(y)}" y2="${n2(y)}" stroke="${Math.abs(y - base) < .5 ? '#c5d0d8' : '#edf1f4'}" stroke-width="1"/>`;
      grid += `<text x="${n2(L - 8)}" y="${n2(y + 3.5)}" text-anchor="end" ${axisFont}>${tickText(v)}</text>`;
    }
    const minuteOptions = [5, 10, 15, 20, 30, 60, 120];
    const maxLabels = Math.max(2, Math.floor(pw / 64));
    const spanMinutes = (endTime - startTime) / 6e4;
    const stepMinutes = minuteOptions.find(m => spanMinutes / m <= maxLabels) || 120;
    const stepMs = stepMinutes * 6e4;
    for (let t = Math.ceil(startTime / stepMs) * stepMs; t <= endTime; t += stepMs) {
      const x = xAt(t);
      if (x < L + 12 || x > L + pw - 12) continue;
      grid += `<line x1="${n2(x)}" x2="${n2(x)}" y1="${n2(base)}" y2="${n2(base + 4)}" stroke="#c5d0d8" stroke-width="1"/>`;
      grid += `<text x="${n2(x)}" y="${H - 5}" text-anchor="middle" ${axisFont}>${mvHistoryFormatTime(t)}</text>`;
    }
    const smoothPath = pts => {
      if (pts.length < 3) return pts.map((p, i) => (i ? 'L' : 'M') + n2(p[0]) + ',' + n2(p[1])).join(' ');
      const count = pts.length, slopes = [], tangents = [];
      for (let i = 0; i < count - 1; i++) slopes.push((pts[i + 1][1] - pts[i][1]) / Math.max(.001, pts[i + 1][0] - pts[i][0]));
      tangents[0] = slopes[0];
      tangents[count - 1] = slopes[count - 2];
      for (let i = 1; i < count - 1; i++) tangents[i] = slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
      for (let i = 0; i < count - 1; i++) {
        if (slopes[i] === 0) {
          tangents[i] = 0;
          tangents[i + 1] = 0;
          continue;
        }
        const a = tangents[i] / slopes[i], b = tangents[i + 1] / slopes[i], s = a * a + b * b;
        if (s > 9) {
          const k = 3 / Math.sqrt(s);
          tangents[i] = k * a * slopes[i];
          tangents[i + 1] = k * b * slopes[i];
        }
      }
      let d = 'M' + n2(pts[0][0]) + ',' + n2(pts[0][1]);
      for (let i = 0; i < count - 1; i++) {
        const h = pts[i + 1][0] - pts[i][0];
        d += ' C' + n2(pts[i][0] + h / 3) + ',' + n2(pts[i][1] + tangents[i] * h / 3) + ' ' + n2(pts[i + 1][0] - h / 3) + ',' + n2(pts[i + 1][1] - tangents[i + 1] * h / 3) + ' ' + n2(pts[i + 1][0]) + ',' + n2(pts[i + 1][1]);
      }
      return d;
    };
    let areas = '', strokes = '', segment = [];
    const flush = () => {
      if (!segment.length) return;
      if (segment.length > 1) {
        const path = smoothPath(segment);
        areas += `<path d="${path} L${n2(segment[segment.length - 1][0])},${n2(base)} L${n2(segment[0][0])},${n2(base)} Z" fill="${color}" fill-opacity=".08"/>`;
        strokes += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      } else {
        strokes += `<circle cx="${n2(segment[0][0])}" cy="${n2(segment[0][1])}" r="3" fill="${color}"/>`;
      }
      segment = [];
    };
    for (let i = 0; i < coords.length; i++) {
      if (i && recent[i][0] - recent[i - 1][0] > 20 * 6e4) flush();
      segment.push(coords[i]);
    }
    flush();
    const last = coords[coords.length - 1];
    const tagX = L + pw + 8, tagY = Math.min(base - 9, Math.max(T + 9, last[1]));
    const lastDot = `<line x1="${n2(last[0] + 6)}" x2="${n2(tagX)}" y1="${n2(last[1])}" y2="${n2(tagY)}" stroke="${color}" stroke-width="1" stroke-dasharray="3 2"/><circle cx="${n2(last[0])}" cy="${n2(last[1])}" r="4" fill="${color}" stroke="#ffffff" stroke-width="1.5"/><path d="M${n2(tagX)},${n2(tagY)} l6,-8 h${tagW + 3} v16 h-${tagW + 3} z" fill="${color}"/><text x="${n2(tagX + 7 + tagW / 2)}" y="${n2(tagY + 4)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" style="font-variant-numeric:tabular-nums">${tagText}</text>`;
    plot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="presentation">${grid}${areas}${strokes}${lastDot}<g class="mv-dh-cursor" visibility="hidden"><line x1="0" x2="0" y1="${T}" y2="${base}" stroke="#8795a1" stroke-width="1"/><circle cx="0" cy="0" r="4" fill="#ffffff" stroke="${color}" stroke-width="2"/></g></svg><div class="mv-dh-tooltip" hidden><b></b><span></span></div>`;
    plot.dataset.mvChartSize = W + 'x' + H;
    const svg = plot.querySelector('svg');
    const cursor = svg.querySelector('.mv-dh-cursor');
    const guide = cursor.querySelector('line');
    const circle = cursor.querySelector('circle');
    const tooltip = plot.querySelector('.mv-dh-tooltip');
    const tooltipValue = tooltip.querySelector('b');
    const tooltipTime = tooltip.querySelector('span');
    const hide = () => {
      cursor.setAttribute('visibility', 'hidden');
      tooltip.hidden = true;
    };
    svg.addEventListener('pointermove', event => {
      const bounds = svg.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / Math.max(1, bounds.width) * W;
      if (x < L - 6 || x > L + pw + 6) return hide();
      const selectedTime = startTime + (x - L) / pw * (endTime - startTime);
      let left = 0, right = recent.length - 1;
      while (left < right) {
        const middle = left + right >>> 1;
        if (recent[middle][0] < selectedTime) left = middle + 1; else right = middle;
      }
      let index = left;
      if (index > 0 && Math.abs(recent[index - 1][0] - selectedTime) < Math.abs(recent[index][0] - selectedTime)) index--;
      if (Math.abs(recent[index][0] - selectedTime) > 20 * 6e4) return hide();
      const point = coords[index];
      cursor.setAttribute('visibility', 'visible');
      guide.setAttribute('x1', n2(point[0]));
      guide.setAttribute('x2', n2(point[0]));
      circle.setAttribute('cx', n2(point[0]));
      circle.setAttribute('cy', n2(point[1]));
      tooltipValue.textContent = fmt(recent[index][1]) + ' ' + unit;
      tooltipTime.textContent = mvHistoryFormatTime(recent[index][0]);
      const px = point[0] / W * bounds.width;
      tooltip.style.left = Math.min(bounds.width - 44, Math.max(44, px)) + 'px';
      tooltip.style.top = Math.max(36, point[1] / H * bounds.height) + 'px';
      tooltip.hidden = false;
    });
    svg.addEventListener('pointerleave', hide);
    return {
      count: recent.length,
      latest: recent[recent.length - 1][0],
      latestValue: recent[recent.length - 1][1]
    };
  }
  function mvRenderHistoryMeasure(plot, measure, unit, hue, valueEl, countEl, timeEl, fallback, tank, flowId) {
    const samples = mvHistoryPoints(tank, measure, hue === 'flow' ? 'flujo' : 'nivel', flowId);
    const chart = mvHistoryChart(plot, samples, unit, hue);
    if (!chart) {
      mvHistoryEmpty(plot, fallback);
      valueEl.textContent = 'N/D';
      countEl.textContent = 'Esperando lecturas recientes';
      timeEl.textContent = unit;
      return;
    }
    valueEl.replaceChildren();
    valueEl.append(unit === 'm' ? chart.latestValue.toFixed(2) : mvHistoryNumber.format(chart.latestValue));
    const suffix = document.createElement('small');
    suffix.textContent = ' ' + unit;
    valueEl.appendChild(suffix);
    countEl.textContent = chart.count + ' lecturas recientes';
    timeEl.textContent = 'Última ' + mvHistoryFormatTime(chart.latest);
  }
  function mvRenderTankHistory(tank) {
    const stored = mvHistoryCache.get(tank);
    const data = stored && stored.data;
    const flowSeries = data && Array.isArray(data.flujos) ? data.flujos : [];
    const mapped = mvHistoryLiveFlowMap[tank] || {};
    const flowIds = [...new Set([...flowSeries.map(item => item.id), ...Object.keys(mapped)])];
    const hasFlowSamples = id => {
      const measure = flowSeries.find(item => item.id === id);
      return mvHistoryPoints(tank, measure, 'flujo', id).some(point => point[0] <= Date.now() + 6e4);
    };
    const selectedFlowId = flowIds.includes(mvHistoryFlowId) ? mvHistoryFlowId : flowIds[0] || '';
    const availableFlowId = selectedFlowId && hasFlowSamples(selectedFlowId) ? selectedFlowId : flowIds.find(hasFlowSamples) || '';
    const flow = flowSeries.find(item => item.id === availableFlowId) || null;
    const hasFlow = !!availableFlowId;
    mvFlowCard.style.display = hasFlow ? '' : 'none';
    if (flow && flow.id !== mvHistoryFlowId) mvHistoryFlowId = flow.id;
    const options = flowSeries.map(item => item.id).join('|');
    const currentOptions = Array.from(mvHistoryFlowChoice.options).map(option => option.value).join('|');
    if (options !== currentOptions) {
      mvHistoryFlowChoice.replaceChildren();
      for (const item of flowSeries) {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.nombre || item.id;
        mvHistoryFlowChoice.appendChild(option);
      }
    }
    mvHistoryFlowChoice.hidden = flowSeries.length <= 1;
    if (flow) mvHistoryFlowChoice.value = mvHistoryFlowId;
    const signature = [tank, mvHistoryFlowId, availableFlowId, stored ? stored.loadedAt : 0, mvHistoryLiveVersions.get(tank) || 0, Math.floor(Date.now() / 3e4)].join('|');
    if (mvHistorySignature === signature) return;
    mvHistorySignature = signature;
    mvHistoryMessage.hidden = true;
    mvHistoryMessage.textContent = '';
    if (!stored || !data) {
      const msg = !stored ? 'Esperando datos del servidor...' : 'Sin historial disponible';
      const detail = !stored ? '' : stored.errorMessage || 'Sin respuesta del historial.';
      mvRenderHistoryMeasure(mvLevelPlot, null, 'm', 'level', mvLevelLatest, mvLevelCount, mvLevelTime, msg, tank, '');
      if (hasFlow) mvRenderHistoryMeasure(mvFlowPlot, null, 'L/s', 'flow', mvFlowLatest, mvFlowCount, mvFlowTime, msg, tank, availableFlowId);
      mvHistoryMessage.hidden = !detail;
      mvHistoryMessage.textContent = detail;
      mvScheduleFitPresentation();
      return;
    }
    mvRenderHistoryMeasure(mvLevelPlot, data.nivel, 'm', 'level', mvLevelLatest, mvLevelCount, mvLevelTime, 'Esperando nuevas lecturas de nivel', tank, '');
    if (hasFlow) mvRenderHistoryMeasure(mvFlowPlot, flow, 'L/s', 'flow', mvFlowLatest, mvFlowCount, mvFlowTime, 'Esperando nuevas lecturas de flujo', tank, availableFlowId);
    mvScheduleFitPresentation();
  }
  function mvScheduleTankHistory(tank) {
    if (!presentation.active || !presentationUi.visible) return;
    if (mvHistoryCurrentTank !== tank) {
      mvHistoryCurrentTank = tank;
      mvHistoryFlowId = '';
      mvHistorySignature = '';
    }
    mvRenderTankHistory(tank);
    const existing = mvHistoryCache.get(tank);
    const freshness = existing && !existing.data ? 25e3 : MV_HISTORY_TTL_MS;
    if (existing && Date.now() - existing.loadedAt < freshness) return;
    if (mvHistoryRequest && mvHistoryRequest.tank === tank) return;
    if (mvHistoryRequest) mvHistoryRequest.controller.abort();
    const controller = new AbortController;
    const current = {
      tank: tank,
      controller: controller
    };
    mvHistoryRequest = current;
    const timeout = setTimeout(() => controller.abort(), 15e3);
    (async () => {
      let missing = 0;
      for (const endpoint of MV_HISTORY_API_PATHS) {
        let response;
        try {
          response = await fetch(endpoint + '?tanque=' + encodeURIComponent(tank) + '&horas=6&_=' + Date.now(), {
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
            headers: {
              Accept: 'application/json'
            }
          });
        } catch (error) {
          if (error.name === 'AbortError') throw error;
          missing++;
          continue;
        }
        if (response.status === 404) {
          missing++;
          continue;
        }
        if (!response.ok) throw new Error('El servicio de historial respondió HTTP ' + response.status + '.');
        let body;
        try {
          body = await response.json();
        } catch (error) {
          throw new Error('El archivo PHP no devolvió JSON válido. Revisa que se ejecute correctamente en el servidor.');
        }
        if (!body || body.ok !== true || body.tanque !== tank) {
          throw new Error(body && body.error ? String(body.error) : 'El servicio de historial devolvió datos no válidos.');
        }
        return body;
      }
      if (missing === MV_HISTORY_API_PATHS.length) {
        throw new Error('Error 404: no se encuentra anillo_tv_3d_historial.php en Telemetria/Php. Comprueba que esté instalado en el servidor.');
      }
      throw new Error('No se pudo contactar con el servicio de historial.');
    })().then(body => {
      mvHistoryCache.set(tank, {
        data: body,
        loadedAt: Date.now()
      });
      if (presentation.active && presentationUi.visible && mvHistoryCurrentTank === tank) mvRenderTankHistory(tank);
    }).catch(error => {
      if (error.name === 'AbortError' && mvHistoryRequest !== current) return;
      const detail = error.name === 'AbortError' ? 'La consulta superó 15 segundos. Revisa el servidor de históricos.' : error.message || 'Error desconocido en el historial.';
      mvHistoryCache.set(tank, {
        data: null,
        errorMessage: detail,
        loadedAt: Date.now()
      });
      if (presentation.active && presentationUi.visible && mvHistoryCurrentTank === tank) mvRenderTankHistory(tank);
    }).finally(() => {
      clearTimeout(timeout);
      if (mvHistoryRequest === current) mvHistoryRequest = null;
    });
  }
  mvHistoryFlowChoice.addEventListener('change', () => {
    mvHistoryFlowId = mvHistoryFlowChoice.value;
    mvHistorySignature = '';
    mvRenderTankHistory(mvHistoryCurrentTank);
  });
  window.setInterval(() => {
    if (presentation.active && presentationUi.visible && mvHistoryCurrentTank) {
      mvHistorySignature = '';
      mvRenderTankHistory(mvHistoryCurrentTank);
      mvScheduleTankHistory(mvHistoryCurrentTank);
    }
  }, 3e4);
  function presentationData() {
    if (!presentation.active) return;
    const spec = tankSpecs[presentation.index];
    if (!spec) return;
    const fmt = n => Number(n).toLocaleString('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    const stamp = presEl('presentationUpdated');
    stamp.textContent = (mvTankStatus(spec) || 'En línea') + (spec.hora ? '  ·  ' + spec.hora : '');
    stamp.classList.toggle('warn', !!mvTankStatus(spec));
    if (mvWall) {
      const previous = hasReceivedData && Number.isFinite(spec.meters) && !!mvTankStatus(spec);
      const level = presEl('presentationLevel');
      level.previousElementSibling.textContent = previous ? 'Último nivel recibido' : 'Nivel actual';
      level.classList.toggle('warn', previous);
    }
    presEl('presentationCount').textContent = 'TANQUE ' + (presentationPosition() + 1) + ' DE ' + presentationEligibleIndices.length;
    presEl('presentationName').textContent = shortNames[spec.name] || spec.name;
    presEl('presentationLevel').textContent = hasReceivedData && Number.isFinite(spec.meters) ? fmt(spec.meters) + ' m' : 'N/D';
    const delta = spec.delta, direction = mvTrendDirection(delta);
    const dtxt = direction === null ? 'N/D' : mvTrendDisplay(delta);
    const d = presEl('presentationDelta');
    d.textContent = hasReceivedData ? dtxt : 'N/D';
    d.className = 'presentation-primary-value ' + (hasReceivedData && direction !== null ? direction : 'warn');
    if (mvWall && mvTankStatus(spec)) {
      d.textContent = '—';
      d.className = 'presentation-primary-value warn';
    }
    renderPresentationFlows(spec.name);
    const c = presEl('presentationConnection');
    const com = spec.state;
    c.textContent = !hasReceivedData ? 'Sin lecturas' : !presentation.sourceFresh ? 'Conexión no confirmada' : com === 'actual' ? 'Actual' : com === 'sin_comunicacion' ? 'Sin comunicación' : com === 'sin_datos' ? 'Sin datos' : com || 'N/D';
    c.className = !presentation.sourceFresh || com === 'sin_comunicacion' || com === 'sin_datos' ? 'warn' : '';
    renderPresentationPumps(spec.name);
    mvScheduleTankHistory(spec.name);
    mvScheduleFitPresentation();
  }
  const presentationAngleCache = new Map;
  function tankCameraTarget(p, yaw, forPresentation) {
    const narrow = canvas.clientWidth < 850;
    const lateral = forPresentation && presentationUi.visible && !narrow ? canvas.clientWidth < 1150 ? 2.2 : 3.15 : 0;
    return [p.x + Math.sin(yaw) * lateral, p.baseY + p.height * .51, p.z - Math.cos(yaw) * lateral];
  }
  function cameraFromPose(pose) {
    const sp = Math.sin(pose.pitch);
    return [pose.target[0] + pose.dist * sp * Math.cos(pose.yaw), pose.target[1] + pose.dist * Math.cos(pose.pitch), pose.target[2] + pose.dist * sp * Math.sin(pose.yaw)];
  }
  function poseFromCamera(eye, target) {
    const dx = eye[0] - target[0], dy = eye[1] - target[1], dz = eye[2] - target[2];
    return {
      yaw: Math.atan2(dz, dx),
      pitch: Math.atan2(Math.hypot(dx, dz), dy),
      target: [...target],
      dist: Math.max(1, Math.hypot(dx, dy, dz))
    };
  }
  function safeCameraScore(index, yaw, target, dist, pitch) {
    const subject = tankLabels[index];
    const eye = cameraFromPose({
      yaw: yaw,
      pitch: pitch,
      target: target,
      dist: dist
    });
    const rayX = subject.x - eye[0], rayZ = subject.z - eye[2];
    const ray2 = Math.max(.001, rayX * rayX + rayZ * rayZ);
    const eyeToTank = Math.sqrt(ray2);
    let score = 1.8 * (1 - Math.cos(yaw - 1.28));
    for (let i = 0; i < tankLabels.length; i++) {
      const other = tankLabels[i];
      const dx = other.x - eye[0], dz = other.z - eye[2];
      const cameraGap = Math.hypot(dx, dz);
      const outer = other.wallRadius + .85;
      if (cameraGap < outer) score += 2500 * (outer - cameraGap + .4);
      if (i === index) continue;
      const t = (dx * rayX + dz * rayZ) / ray2;
      if (t <= .015 || t >= 1.04) continue;
      const crossGap = Math.hypot(dx - rayX * t, dz - rayZ * t);
      const limit = other.wallRadius + subject.wallRadius * (t > .65 ? .75 : .5);
      if (crossGap < limit) score += 175 * (limit - crossGap) ** 2 * (1.15 - Math.max(0, t) * .25);
    }
    for (const group of pumpGroups) {
      for (const point of group.coords) {
        const dx = point[0] - eye[0], dz = point[1] - eye[2];
        if (Math.hypot(dx, dz) < 1.3) score += 55;
        const t = (dx * rayX + dz * rayZ) / ray2;
        if (t <= 0 || t >= .97) continue;
        const crossGap = Math.hypot(dx - rayX * t, dz - rayZ * t);
        if (crossGap < 1.15) score += 11 * (1.15 - crossGap) ** 2;
      }
    }
    const center = [0, 0, .5];
    const outX = subject.x - center[0], outZ = subject.z - center[2];
    const outward = Math.hypot(outX, outZ);
    if (outward > 2) score += 2 * (1 - (Math.cos(yaw) * outX + Math.sin(yaw) * outZ) / outward);
    if (eyeToTank < subject.wallRadius + 2.1) score += 500;
    return score;
  }
  function presentationClearAngle(index) {
    if (presentationAngleCache.has(index)) return presentationAngleCache.get(index);
    const subject = tankLabels[index];
    const pitch = 1.44;
    const distance = Math.max(14.6, subject.radius * 8.25);
    let bestYaw = 1.28, bestScore = Infinity;
    for (let step = 0; step < 144; step++) {
      const yaw = step * Math.PI * 2 / 144;
      const target = tankCameraTarget(subject, yaw, true);
      const score = safeCameraScore(index, yaw, target, distance, pitch);
      if (score < bestScore) {
        bestScore = score;
        bestYaw = yaw;
      }
    }
    presentationAngleCache.set(index, bestYaw);
    return bestYaw;
  }
  function presentationPose(index) {
    const p = tankLabels[index];
    const yaw = presentationClearAngle(index);
    const target = tankCameraTarget(p, yaw, true);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const portrait = width < 700 && height > width;
    const compact = !portrait && height <= 520 && width <= 1100;
    const minimum = portrait ? 23.5 : compact ? 19.3 : width < 850 ? 16.8 : 14.6;
    const dist = Math.max(minimum, p.radius * (portrait ? 11.6 : compact ? 9.6 : 8.25));
    return {
      yaw: yaw,
      pitch: 1.44,
      target: target,
      dist: dist
    };
  }
  function craneCameraPose(from, to, progress) {
    const t = Math.max(0, Math.min(1, progress));
    const a = cameraFromPose(from), b = cameraFromPose(to);
    const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const lift = Math.min(22, 2.4 + span * .3);
    const lx = to.target[0] - b[0], lz = to.target[2] - b[2], ll = Math.hypot(lx, lz) || 1;
    const back = Math.min(13, 2.5 + span * .26);
    const dx = span > .01 ? (b[0] - a[0]) / span : 0, dz = span > .01 ? (b[2] - a[2]) / span : 0;
    const p1 = [a[0] + dx * span * .3, Math.max(a[1] + lift * .35, b[1] + lift), a[2] + dz * span * .3];
    const p2 = [b[0] - lx / ll * back, b[1] + lift * .42, b[2] - lz / ll * back];
    const s = 1 - t;
    const eye = [0, 1, 2].map(i => s * s * s * a[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * b[i]);
    eye[1] = Math.max(eye[1], terrainHeight(eye[0], eye[2]) + 1.6);
    const k = Math.min(1, t / .78), u = k * k * (3 - 2 * k);
    const target = from.target.map((v, i) => v + (to.target[i] - v) * u);
    return poseFromCamera(eye, target);
  }
  const guidedTour = {
    active: false,
    route: [],
    samples: [],
    totalLength: 0,
    distance: 0,
    speed: 3.7,
    rate: 1,
    entryClock: 0,
    eye: null,
    look: null,
    dist: 32,
    focusTankIndex: null,
    phase: 'route',
    phaseClock: 0,
    panoramaClock: 0,
    panoramaDuration: 20,
    panoramaYawStart: 1.43,
    moveFromEye: null,
    moveFromLook: null
  };
  const panoramaHeading = document.createElement('div');
  panoramaHeading.id = 'mvPanoramaHeading';
  panoramaHeading.setAttribute('aria-hidden', 'true');
  panoramaHeading.setAttribute('role', 'button');
  panoramaHeading.setAttribute('tabindex', '0');
  panoramaHeading.setAttribute('aria-controls', 'mvBar');
  panoramaHeading.setAttribute('aria-expanded', 'false');
  panoramaHeading.title = 'Mostrar opciones';
  const panoramaLogo = document.createElement('img');
  panoramaLogo.className = 'mv-panorama-logo';
  panoramaLogo.onload = () => {
    const fallback = document.querySelector('.mv-brand-drop');
    if (fallback) fallback.replaceWith(panoramaLogo);
  };
  panoramaLogo.src = '/Telemetria/imagenes/logo_ayd_telemetria.png';
  panoramaLogo.alt = 'Servicios de Agua y Drenaje de Monterrey';
  panoramaLogo.decoding = 'async';
  const panoramaTitle = document.createElement('strong');
  panoramaTitle.className = 'mv-panorama-title';
  panoramaTitle.textContent = 'ANILLO TV';
  const panoramaDateLine = document.createElement('div');
  panoramaDateLine.className = 'mv-panorama-date-line';
  const panoramaClock = document.createElement('time');
  panoramaClock.className = 'mv-panorama-clock';
  panoramaClock.id = 'mvPanoramaClock';
  const panoramaDate = document.createElement('span');
  const panoramaDateFormatter = new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Monterrey',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const panoramaTimeFormatter = new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Monterrey',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
  function updatePanoramaClock() {
    const now = new Date;
    const date = panoramaDateFormatter.format(now).replace(/\./g, '').toUpperCase();
    const time = panoramaTimeFormatter.format(now).replace(/\u202f/g, ' ').toUpperCase();
    panoramaClock.dateTime = now.toISOString();
    panoramaDate.textContent = date;
    panoramaClock.textContent = time;
  }
  function showPanoramaHeading() {
    panoramaHeading.classList.add('mv-panorama-visible');
    panoramaHeading.setAttribute('aria-hidden', 'false');
    updatePanoramaClock();
  }
  panoramaDateLine.append(panoramaDate, panoramaClock);
  panoramaHeading.append(panoramaTitle);
  presEl('mvClockSlot').appendChild(panoramaDateLine);
  panoramaHeading.classList.add('mv-panorama-visible');
  panoramaHeading.setAttribute('aria-hidden', 'false');
  panoramaHeading.setAttribute('aria-label', 'Mostrar opciones de Anillo TV');
  presEl('mvTitleSlot').appendChild(panoramaHeading);
  updatePanoramaClock();
  window.setInterval(updatePanoramaClock, 1e3);
  let manualCameraDistance = null;
  function makeHydraulicRoute() {
    const itinerary = [[32, 90], [32, 261], [48, 261], [208, 261], [320, 261], [528, 261], [640, 261], [768, 261], [912, 261], [960, 207], [1040, 180], [1152, 162], [1264, 162], [1328, 180], [1424, 180], [1456, 207], [1456, 360], [1456, 450], [1456, 540], [1456, 675], [1328, 675], [1312, 630], [1312, 540], [1248, 540], [1216, 513], [1216, 612], [1072, 648], [1072, 729], [992, 729], [944, 675], [960, 729], [832, 765], [608, 765], [400, 765], [400, 855], [288, 855]];
    const startIndex = itinerary.findIndex(([x, z]) => x === 1328 && z === 180);
    const routePoints = startIndex >= 0 ? itinerary.slice(startIndex).concat(itinerary.slice(0, -1).reverse()) : itinerary;
    return roundPath(routePoints.map(([x, z]) => [mapX(x), 1.02, mapZ(z)]), 1.1);
  }
  function buildHydraulicSamples(route) {
    const result = [];
    let distance = 0;
    for (let i = 0; i < route.length; i++) {
      if (i) distance += Math.hypot(route[i][0] - route[i - 1][0], route[i][2] - route[i - 1][2]);
      result.push({
        point: route[i],
        distance: distance
      });
    }
    return result;
  }
  function sampleHydraulicRoute(distance) {
    const items = guidedTour.samples;
    if (!items.length) return [0, 1.02, 0];
    const total = guidedTour.totalLength;
    const d = Math.max(0, Math.min(total, distance));
    let low = 0;
    let high = items.length - 1;
    while (low < high) {
      const middle = low + high >> 1;
      if (items[middle].distance < d) low = middle + 1; else high = middle;
    }
    if (low === 0) return [...items[0].point];
    const a = items[low - 1];
    const b = items[low];
    const fraction = (d - a.distance) / Math.max(1e-4, b.distance - a.distance);
    return a.point.map((v, i) => v + (b.point[i] - v) * fraction);
  }
  function hydraulicTourCamera(distance) {
    const position = sampleHydraulicRoute(distance);
    const ahead = sampleHydraulicRoute(Math.min(guidedTour.totalLength, distance + 4.8));
    const behind = sampleHydraulicRoute(Math.max(0, distance - 2.1));
    let dx = ahead[0] - behind[0];
    let dz = ahead[2] - behind[2];
    const directionLength = Math.hypot(dx, dz) || 1;
    dx /= directionLength;
    dz /= directionLength;
    const height = 10.5 + .55 * Math.abs(dz);
    const trackEye = [position[0] - 6.45 - dx * 1.2, height, position[2] + 7.5 - dz * 1.2];
    const trackLook = [ahead[0] + dx * .52, 2.15, ahead[2] + dz * .52];
    let chosen = -1;
    let separation = Infinity;
    for (let i = 0; i < tankLabels.length; i++) {
      const p = tankLabels[i];
      const gap = Math.hypot(p.x - position[0], p.z - position[2]);
      if (gap < separation) {
        separation = gap;
        chosen = i;
      }
    }
    if (chosen >= 0 && separation < 3.35) {
      const tank = tankLabels[chosen];
      const strength = .27 * (1 - Math.min(1, separation / 3.35));
      trackLook[0] += (tank.x - trackLook[0]) * strength;
      trackLook[1] += (tank.baseY + tank.height * .47 - trackLook[1]) * strength;
      trackLook[2] += (tank.z - trackLook[2]) * strength;
    }
    return {
      eye: trackEye,
      look: trackLook,
      focus: separation < 2.9 ? chosen : null
    };
  }
  function startGuidedTour() {
    if (freeNavigationActive) setFreeNavigation(false);
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (presentation.active) stopPresentation();
    guidedTour.route = makeHydraulicRoute();
    guidedTour.samples = buildHydraulicSamples(guidedTour.route);
    guidedTour.totalLength = guidedTour.samples.length ? guidedTour.samples[guidedTour.samples.length - 1].distance : 0;
    if (guidedTour.totalLength < 1) return;
    guidedTour.active = true;
    mvTourLoop = true;
    mvLoopPending = false;
    guidedTour.distance = 0;
    guidedTour.entryClock = 0;
    guidedTour.phase = 'route';
    guidedTour.phaseClock = 0;
    guidedTour.panoramaClock = 0;
    showPanoramaHeading(false);
    guidedTour.eye = cameraFromPose({
      yaw: state.yaw,
      pitch: state.pitch,
      dist: state.dist,
      target: [...state.target]
    });
    guidedTour.look = [...state.target];
    guidedTour.dist = state.dist;
    guidedTour.focusTankIndex = null;
    manualCameraDistance = null;
    topViewSelected = false;
    state.userPanned = true;
    state.auto = true;
    presEl('spin').classList.add('active');
    presEl('spin').setAttribute('aria-pressed', 'true');
  }
  function stopGuidedTour(keepPose = true) {
    mvTourLoop = false;
    if (!guidedTour.active && !state.auto) return;
    guidedTour.active = false;
    guidedTour.eye = null;
    guidedTour.look = null;
    guidedTour.focusTankIndex = null;
    guidedTour.phase = 'route';
    showPanoramaHeading(false);
    state.auto = false;
    presEl('spin').classList.remove('active');
    presEl('spin').setAttribute('aria-pressed', 'false');
    if (keepPose) {
      state.userPanned = true;
      manualCameraDistance = state.dist / Math.max(.32, state.zoom);
    } else {
      manualCameraDistance = null;
      state.userPanned = false;
    }
  }
  function panoramicTourPose(yaw) {
    const pitch = .87;
    const fitted = fitPose(yaw, pitch);
    const distance = Math.max(fitted.dist + 1.8, fitted.dist * 1.075);
    return {
      eye: cameraFromPose({
        yaw: yaw,
        pitch: pitch,
        dist: distance,
        target: fitted.target
      }),
      look: [...fitted.target]
    };
  }
  function smoothTourStep(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }
  function mixTourPoint(a, b, t) {
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  function finishTourPhase() {
    if (guidedTour.phase === 'route') {
      guidedTour.phase = 'panorama-entry';
      guidedTour.phaseClock = 0;
      guidedTour.moveFromEye = [...guidedTour.eye];
      guidedTour.moveFromLook = [...guidedTour.look];
      const frame = fitPose(1.43, .87);
      const dx = guidedTour.eye[0] - frame.target[0];
      const dz = guidedTour.eye[2] - frame.target[2];
      let angle = Math.atan2(dz, dx);
      while (angle > Math.PI) angle -= Math.PI * 2;
      while (angle < -Math.PI) angle += Math.PI * 2;
      guidedTour.panoramaYawStart = angle;
      return;
    }
    if (guidedTour.phase === 'panorama-entry') {
      guidedTour.phase = 'panorama';
      guidedTour.panoramaClock = 0;
      showPanoramaHeading(true);
      return;
    }
    if (guidedTour.phase === 'panorama') {
      if (mvTourLoop) {
        mvTourToBuild();
        return;
      }
      guidedTour.phase = 'return';
      guidedTour.phaseClock = 0;
      guidedTour.moveFromEye = [...guidedTour.eye];
      guidedTour.moveFromLook = [...guidedTour.look];
      showPanoramaHeading(false);
      return;
    }
    guidedTour.phase = 'route';
    guidedTour.phaseClock = 0;
    guidedTour.entryClock = 2.3;
    guidedTour.distance = 0;
  }
  function tickGuidedTour(dt) {
    if (!guidedTour.active || !state.auto || presentation.active || !guidedTour.samples.length) return;
    dt *= guidedTour.rate;
    if (guidedTour.phase === 'route') {
      const entering = guidedTour.entryClock < 2.3;
      if (entering) {
        guidedTour.entryClock = Math.min(2.3, guidedTour.entryClock + dt);
      } else {
        guidedTour.distance = Math.min(guidedTour.totalLength, guidedTour.distance + guidedTour.speed * dt);
      }
      const pose = hydraulicTourCamera(guidedTour.distance);
      const ease = 1 - Math.exp(-dt * (entering ? 1.5 : 2.6));
      guidedTour.eye = mixTourPoint(guidedTour.eye, pose.eye, ease);
      guidedTour.look = mixTourPoint(guidedTour.look, pose.look, ease);
      guidedTour.eye[1] = Math.max(guidedTour.eye[1], 7.7);
      guidedTour.focusTankIndex = null;
      if (!entering && guidedTour.distance >= guidedTour.totalLength) finishTourPhase();
    } else if (guidedTour.phase === 'panorama-entry') {
      guidedTour.phaseClock = Math.min(4.6, guidedTour.phaseClock + dt);
      const t = smoothTourStep(guidedTour.phaseClock / 4.6);
      const target = panoramicTourPose(guidedTour.panoramaYawStart);
      guidedTour.eye = mixTourPoint(guidedTour.moveFromEye, target.eye, t);
      guidedTour.look = mixTourPoint(guidedTour.moveFromLook, target.look, t);
      guidedTour.eye[1] += Math.sin(t * Math.PI) * 2.6;
      if (guidedTour.phaseClock >= 4.6) finishTourPhase();
    } else if (guidedTour.phase === 'panorama') {
      guidedTour.panoramaClock = Math.min(guidedTour.panoramaDuration, guidedTour.panoramaClock + dt);
      const t = smoothTourStep(guidedTour.panoramaClock / guidedTour.panoramaDuration);
      const yaw = guidedTour.panoramaYawStart + t * Math.PI * 2;
      const target = panoramicTourPose(yaw);
      guidedTour.eye = target.eye;
      guidedTour.look = target.look;
      if (guidedTour.panoramaClock >= guidedTour.panoramaDuration) finishTourPhase();
    } else if (guidedTour.phase === 'return') {
      guidedTour.phaseClock = Math.min(5.2, guidedTour.phaseClock + dt);
      const t = smoothTourStep(guidedTour.phaseClock / 5.2);
      const target = hydraulicTourCamera(0);
      guidedTour.eye = mixTourPoint(guidedTour.moveFromEye, target.eye, t);
      guidedTour.look = mixTourPoint(guidedTour.moveFromLook, target.look, t);
      guidedTour.eye[1] = Math.max(guidedTour.eye[1], Math.min(guidedTour.moveFromEye[1], target.eye[1]) + 2.2 * Math.sin(t * Math.PI));
      if (guidedTour.phaseClock >= 5.2) finishTourPhase();
    }
    if (!guidedTour.active || !guidedTour.eye || !guidedTour.look) return;
    const current = poseFromCamera(guidedTour.eye, guidedTour.look);
    state.yaw = current.yaw;
    state.pitch = current.pitch;
    state.target = [...current.target];
    state.dist = current.dist;
    guidedTour.dist = current.dist;
  }
  function presentationJump(position) {
    if (!presentationOrder.length) return;
    const normalized = (position % presentationOrder.length + presentationOrder.length) % presentationOrder.length;
    presentation.index = presentationOrder[normalized];
    presEl('presentationContent').scrollTop = 0;
    presentation.clock = 0;
    const dest = presentationPose(presentation.index);
    const flight = Math.hypot(...minus(cameraFromPose(dest), cameraFromPose({
      yaw: state.yaw,
      pitch: state.pitch,
      target: state.target,
      dist: state.dist
    })));
    presentation.transition = {
      t0: performance.now(),
      elapsed: 0,
      duration: Math.max(2100, Math.min(3800, 1400 + flight * 40)),
      from: {
        yaw: state.yaw,
        pitch: state.pitch,
        target: [...state.target],
        dist: state.dist
      },
      to: dest
    };
    presentationData();
    presEl('presentationProgress').style.width = '0%';
  }
  function presentationJumpToTank(index) {
    const position = presentationOrder.indexOf(index);
    if (position >= 0) presentationJump(position);
  }
  function startPresentation() {
    if (freeNavigationActive) setFreeNavigation(false);
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (guidedTour.active) stopGuidedTour(true);
    topViewSelected = false;
    if (presentation.active || tankSpecs.length === 0) return;
    presentation.saved = {
      yaw: state.yaw,
      pitch: state.pitch,
      target: [...state.target],
      zoom: state.zoom,
      auto: state.auto,
      userPanned: state.userPanned
    };
    presentation.active = true;
    presentation.paused = false;
    presentation.sourceFresh = hasReceivedData && liveStatus.dataset.state === 'ok';
    document.body.classList.add('mv-anillo-presenting');
    const selectorPanelDuringPresentation = document.getElementById('anilloSystemSelectorPanel');
    if (selectorPanelDuringPresentation) selectorPanelDuringPresentation.hidden = true;
    document.querySelector('#anilloSystemSelector .az-trigger')?.setAttribute('aria-expanded', 'false');
    state.auto = false;
    presEl('spin').classList.remove('active');
    setPresentationInfoVisible(true, false);
    presEl('presentationToggle').classList.add('active');
    presEl('presentationToggle').setAttribute('aria-pressed', 'true');
    presEl('presentationPause').textContent = 'Pausar';
    setPresentationControlsOpen(false);
    presentationJump(0);
    mvCloseMenu();
  }
  function stopPresentation() {
    if (!presentation.active) return;
    presentation.active = false;
    presentation.transition = null;
    document.body.classList.remove('mv-anillo-presenting');
    setPresentationControlsOpen(false);
    setPresentationInfoVisible(false, false);
    presEl('presentationToggle').classList.remove('active');
    presEl('presentationToggle').setAttribute('aria-pressed', 'false');
    if (presentation.saved) {
      state.yaw = presentation.saved.yaw;
      state.pitch = presentation.saved.pitch;
      state.target = [...presentation.saved.target];
      state.zoom = presentation.saved.zoom;
      state.auto = presentation.saved.auto;
      state.userPanned = presentation.saved.userPanned;
      presEl('spin').classList.toggle('active', state.auto);
    }
  }
  function tickPresentation(now, dt) {
    if (!presentation.active) return;
    if (!presentation.paused) presentation.clock += dt * presentation.rate;
    if (presentation.transition) {
      const tr = presentation.transition;
      tr.elapsed = (tr.elapsed || 0) + dt * presentation.rate * 1e3;
      const t = Math.max(0, Math.min(1, tr.elapsed / tr.duration));
      const u = .5 - .5 * Math.cos(Math.PI * t);
      const pose = craneCameraPose(tr.from, tr.to, u);
      state.yaw = pose.yaw;
      state.pitch = pose.pitch;
      state.target = [...pose.target];
      presentation.dist = pose.dist;
      if (t >= 1) presentation.transition = null;
    } else {
      const pose = presentationPose(presentation.index);
      state.yaw = pose.yaw;
      state.pitch = pose.pitch;
      state.target = [...pose.target];
      presentation.dist = pose.dist;
    }
    presEl('presentationProgress').style.width = Math.min(100, presentation.clock / presentation.interval * 100).toFixed(1) + '%';
    if (!presentation.paused && presentation.clock >= presentation.interval) presentationJump(presentationPosition() + 1);
  }
  const aroundOrbitButton = document.createElement('button');
  aroundOrbitButton.id = 'mvOrbitAround';
  aroundOrbitButton.type = 'button';
  aroundOrbitButton.textContent = '↻ Giro alrededor';
  aroundOrbitButton.title = 'Girar continuamente alrededor de todo Anillo TV';
  aroundOrbitButton.setAttribute('aria-label', 'Iniciar giro alrededor de todo el mapa');
  aroundOrbitButton.setAttribute('aria-pressed', 'false');
  presEl('spin').insertAdjacentElement('afterend', aroundOrbitButton);
  const mvReplayButton = document.createElement('button');
  mvReplayButton.id = 'mvReplayBuild';
  mvReplayButton.type = 'button';
  mvReplayButton.textContent = '▶ Ver construcción';
  mvReplayButton.title = 'Repetir la animación de construcción del sistema';
  mvReplayButton.addEventListener('click', () => mvReplayBuild());
  aroundOrbitButton.insertAdjacentElement('afterend', mvReplayButton);
  const mvQualityButton = document.createElement('button');
  mvQualityButton.id = 'mvQuality';
  mvQualityButton.type = 'button';
  mvQualityButton.textContent = 'Calidad: ' + (mvUltra ? 'Ultra' : 'Estándar');
  mvQualityButton.title = mvUltra ? 'Imagen de máxima nitidez. Pulsa para volver a la calidad estándar (recarga la página)' : 'Pulsa para activar la máxima nitidez (recarga la página)';
  mvQualityButton.setAttribute('aria-label', mvUltra ? 'Calidad máxima activada. Cambiar a estándar' : 'Calidad estándar activada. Cambiar a máxima');
  mvQualityButton.setAttribute('aria-pressed', String(mvUltra));
  mvQualityButton.classList.toggle('active', mvUltra);
  mvQualityButton.addEventListener('click', () => {
    try {
      localStorage.setItem('mvCalidad', mvUltra ? 'std' : 'ultra');
    } catch (error) {
    }
    const url = new URL(location.href);
    url.searchParams.delete('calidad');
    url.searchParams.delete('4k');
    location.replace(url.toString());
  });
  mvReplayButton.insertAdjacentElement('afterend', mvQualityButton);
  let eveningEnabled = false;
  let eveningBlend = 0;
  const dayModeHtml = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg><span>Modo día</span>';
  const nightModeHtml = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/></svg><span>Modo noche</span>';
  const modeToggle = document.createElement('button');
  modeToggle.id = 'mvModeToggle';
  modeToggle.type = 'button';
  modeToggle.style.setProperty('display', 'flex', 'important');
  modeToggle.style.setProperty('align-items', 'center', 'important');
  modeToggle.style.setProperty('justify-content', 'center', 'important');
  modeToggle.style.setProperty('text-align', 'center', 'important');
  modeToggle.style.setProperty('gap', '8px', 'important');
  modeToggle.style.setProperty('min-width', '0', 'important');
  modeToggle.style.setProperty('justify-self', 'stretch', 'important');
  modeToggle.style.setProperty('box-sizing', 'border-box', 'important');
  function refreshModeToggle() {
    document.documentElement.classList.toggle('mv-night', eveningEnabled);
    modeToggle.classList.toggle('active', eveningEnabled);
    modeToggle.setAttribute('aria-pressed', String(eveningEnabled));
    modeToggle.innerHTML = eveningEnabled ? nightModeHtml : dayModeHtml;
    modeToggle.setAttribute('aria-label', eveningEnabled ? 'Cambiar a iluminación de día' : 'Cambiar a iluminación de noche');
    modeToggle.title = eveningEnabled ? 'Cambiar a modo día' : 'Cambiar a modo noche';
  }
  modeToggle.addEventListener('click', () => {
    eveningEnabled = !eveningEnabled;
    refreshModeToggle();
  });
  presEl('mvModeSlot').appendChild(modeToggle);
  refreshModeToggle();
  const freeNavigationButton = document.createElement('button');
  freeNavigationButton.id = 'mvManosLibres';
  freeNavigationButton.type = 'button';
  freeNavigationButton.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:5px" aria-hidden="true"><path d="M8 13V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-5a2 2 0 0 1 4 0v9c0 4-3 7-7 7h-2c-2 0-3.8-1-5-2.6L2.4 14a2 2 0 0 1 3-2.6L8 14"/></svg><span>Manos libres</span>';
  freeNavigationButton.setAttribute('aria-pressed', 'false');
  freeNavigationButton.setAttribute('aria-label', 'Activar navegación libre con el mouse');
  freeNavigationButton.title = 'Activar: izquierdo para mover, derecho para girar y rueda para zoom';
  aroundOrbitButton.insertAdjacentElement('afterend', freeNavigationButton);
  let freeNavigationActive = false;
  let freeNavigationMode = 'move';
  const freeNavigationButtonLabel = freeNavigationButton.querySelector('span');
  function updateFreeNavigationControls() {
    freeNavigationButtonLabel.textContent = !freeNavigationActive ? 'Manos libres' : freeNavigationMode === 'rotate' ? 'Manos libres: Girar' : 'Manos libres: Mover';
    freeNavigationButton.setAttribute('aria-label', !freeNavigationActive ? 'Activar manos libres para mover el mapa' : freeNavigationMode === 'move' ? 'Manos libres en Mover. Pulsar para girar con el mouse' : 'Manos libres en Girar. Pulsar para salir');
    freeNavigationButton.title = !freeNavigationActive ? 'Clic: Mover · Segundo clic: Girar · Tercer clic: Salir' : freeNavigationMode === 'move' ? 'Clic izquierdo: mover · Derecho o Mayús: girar · Clic otra vez en Manos libres: Girar' : 'Clic izquierdo: girar · Derecho o Mayús: mover · Clic otra vez en Manos libres: Salir';
    freeNavigationButton.dataset.navigationMode = freeNavigationActive ? freeNavigationMode : 'off';
    canvas.style.cursor = !freeNavigationActive ? '' : freeNavigationMode === 'rotate' ? 'move' : 'grab';
  }
  const freeMoveBounds = {
    minX: Math.min(...fitSamples.map(point => point[0])) - 16,
    maxX: Math.max(...fitSamples.map(point => point[0])) + 16,
    minZ: Math.min(...fitSamples.map(point => point[2])) - 16,
    maxZ: Math.max(...fitSamples.map(point => point[2])) + 16
  };
  function setFreeNavigation(active) {
    if (active) {
      if (presentation.active) stopPresentation();
      if (guidedTour.active) stopGuidedTour(true);
      if (aroundOrbit.active) stopAroundOrbit(true);
      state.auto = false;
      state.userPanned = true;
      topViewSelected = false;
      manualCameraDistance = state.dist / Math.max(.08, state.zoom);
      document.getElementById('spin').classList.remove('active');
    } else if (freeNavigationActive) {
      const zoom = Math.max(.32, Math.min(2.4, state.zoom));
      manualCameraDistance = state.dist / zoom;
      state.zoom = zoom;
    }
    freeNavigationActive = !!active;
    freeNavigationMode = 'move';
    freeNavigationButton.classList.toggle('active', freeNavigationActive);
    freeNavigationButton.setAttribute('aria-pressed', String(freeNavigationActive));
    updateFreeNavigationControls();
  }
  freeNavigationButton.addEventListener('click', () => {
    if (!freeNavigationActive) setFreeNavigation(true); else if (freeNavigationMode === 'move') {
      freeNavigationMode = 'rotate';
      updateFreeNavigationControls();
    } else setFreeNavigation(false);
  });
  const aroundOrbit = {
    active: false,
    angle: state.yaw,
    pitch: 1.2,
    elapsed: 0,
    zoomScale: 1.11,
    radiansPerSecond: Math.PI * 2 / 72
  };
  function adjustAroundOrbitZoom(factor) {
    aroundOrbit.zoomScale = Math.max(.68, Math.min(2.5, aroundOrbit.zoomScale * factor));
  }
  function adjustAroundOrbitPitch(deltaPixels) {
    aroundOrbit.pitch = Math.max(.72, Math.min(1.48, aroundOrbit.pitch - deltaPixels * .004));
    state.pitch = aroundOrbit.pitch;
  }
  function stopAroundOrbit(keepPose = true) {
    if (!aroundOrbit.active) return;
    aroundOrbit.active = false;
    aroundOrbitButton.classList.remove('active');
    aroundOrbitButton.setAttribute('aria-pressed', 'false');
    aroundOrbitButton.setAttribute('aria-label', 'Iniciar giro alrededor de todo el mapa');
    if (keepPose) {
      state.userPanned = true;
      manualCameraDistance = state.dist / Math.max(.32, state.zoom);
    } else {
      manualCameraDistance = null;
      state.userPanned = false;
    }
  }
  function startAroundOrbit() {
    if (freeNavigationActive) setFreeNavigation(false);
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(true);
    state.auto = false;
    state.userPanned = true;
    topViewSelected = false;
    state.zoom = 1;
    manualCameraDistance = null;
    aroundOrbit.zoomScale = 1.11;
    aroundOrbit.active = true;
    aroundOrbit.angle = state.yaw;
    aroundOrbit.elapsed = 0;
    aroundOrbitButton.classList.add('active');
    aroundOrbitButton.setAttribute('aria-pressed', 'true');
    aroundOrbitButton.setAttribute('aria-label', 'Detener giro alrededor de todo el mapa');
  }
  function tickAroundOrbit(dt) {
    if (!aroundOrbit.active || presentation.active || guidedTour.active) return;
    aroundOrbit.elapsed += dt;
    const acceleration = Math.min(1, aroundOrbit.elapsed / 2);
    aroundOrbit.angle = (aroundOrbit.angle + dt * aroundOrbit.radiansPerSecond * guidedTour.rate * acceleration) % (Math.PI * 2);
    state.yaw = aroundOrbit.angle;
    const verticalMix = 1 - Math.exp(-dt * 2.2);
    state.pitch += (aroundOrbit.pitch - state.pitch) * verticalMix;
    const fitted = fitPose(state.yaw, state.pitch);
    const centerMix = 1 - Math.exp(-dt * 2.4);
    for (let i = 0; i < 3; i++) state.target[i] += (fitted.target[i] - state.target[i]) * centerMix;
  }
  aroundOrbitButton.addEventListener('click', () => {
    if (aroundOrbit.active) stopAroundOrbit(true); else startAroundOrbit();
  });
  const giroSpeedButton = document.createElement('button');
  giroSpeedButton.id = 'mvGiroSpeed';
  giroSpeedButton.type = 'button';
  giroSpeedButton.title = 'Cambiar velocidad del recorrido por tuberías y del giro alrededor';
  giroSpeedButton.textContent = 'Giro: Normal';
  giroSpeedButton.setAttribute('aria-label', 'Velocidad del giro: Normal. Cambiar a rápida');
  presEl('spin').insertAdjacentElement('afterend', giroSpeedButton);
  giroSpeedButton.addEventListener('click', () => {
    guidedTour.rate = guidedTour.rate === 1 ? 1.6 : 1;
    const fast = guidedTour.rate > 1;
    giroSpeedButton.textContent = fast ? 'Giro: Rápida' : 'Giro: Normal';
    giroSpeedButton.setAttribute('aria-label', fast ? 'Velocidad del giro: Rápida. Cambiar a normal' : 'Velocidad del giro: Normal. Cambiar a rápida');
    giroSpeedButton.setAttribute('aria-pressed', String(fast));
  });
  giroSpeedButton.setAttribute('aria-pressed', 'false');
  const controlsOrder = ['reset', 'top', 'zoomIn', 'zoomOut', 'full', 'spin', 'mvGiroSpeed', 'mvOrbitAround', 'mvReplayBuild', 'mvManosLibres', 'presentationToggle', 'presentationInfoToggle', 'water', 'flowSpeed', 'flowLabelsToggle', 'levelsToggle', 'labelsToggle', 'alertsVisibilityToggle', 'mvModeToggle', 'dateTimeVisibilityToggle','mvQuality'];
  const controlsPanel = presEl('controlsPanel');
  controlsOrder.forEach(id => {
    const control = document.getElementById(id);
    if (control && control.parentElement === controlsPanel) controlsPanel.appendChild(control);
  });
  presEl('spin').hidden = true;
  mvReplayButton.hidden = true;
  const systemSelector = document.createElement('nav');
  systemSelector.id = 'anilloSystemSelector';
  systemSelector.setAttribute('aria-label', 'Sistemas');
  const systemSelectorTrigger = document.createElement('button');
  systemSelectorTrigger.type = 'button';
  systemSelectorTrigger.className = 'az-trigger';
  systemSelectorTrigger.setAttribute('aria-controls', 'anilloSystemSelectorPanel');
  systemSelectorTrigger.setAttribute('aria-expanded', 'false');
  const systemSelectorLabel = document.createElement('span');
  systemSelectorLabel.textContent = 'Sistemas';
  systemSelectorTrigger.append(systemSelectorLabel);
  const systemSelectorPanel = document.createElement('div');
  systemSelectorPanel.id = 'anilloSystemSelectorPanel';
  systemSelectorPanel.className = 'az-panel';
  systemSelectorPanel.hidden = true;
  const systemSelectorHead = document.createElement('div');
  systemSelectorHead.className = 'az-head';
  const systemSelectorTitle = document.createElement('strong');
  systemSelectorTitle.textContent = 'Sistemas';
  const systemSelectorClose = document.createElement('button');
  systemSelectorClose.type = 'button';
  systemSelectorClose.className = 'az-close';
  systemSelectorClose.textContent = '×';
  systemSelectorClose.setAttribute('aria-label', 'Cerrar selector de sistemas');
  systemSelectorHead.append(systemSelectorTitle, systemSelectorClose);
  const systemSelectorList = document.createElement('div');
  systemSelectorList.className = 'az-list';
  systemSelectorPanel.append(systemSelectorHead, systemSelectorList);
  systemSelector.append(systemSelectorTrigger, systemSelectorPanel);
  document.querySelector('.mv-tools').prepend(systemSelector);
  const systemZoneItems = [{
    id: 'santiago',
    title: 'Sistema Santiago I y II',
  }, {
    id: 'cuchillo',
    title: 'Sistema Cuchillo I y II',
  }, {
    id: 'buenosaires',
    title: 'Sistema Buenos Aires',
  }, {
    id: 'linares',
    title: 'Sistema Linares',
  }, {
    id: 'china',
    title: 'Sistema Mina',
  }, {
    id: 'mtyv',
    title: 'Monterrey V',
  }];
  function setSystemSelectorOpen(open) {
    if (open) { mvAlertsOpen(false); mvCloseMenu(); mvShowDirectory(false); }
    systemSelectorPanel.hidden = !open;
    systemSelectorTrigger.setAttribute('aria-expanded', String(open));
  }
  function selectSystemZone(id) {
    const routes = {
      mtyv: '/MTYV3D',
      linares: '/Telemetria/Php/linares_3d.php',
      cuchillo: '/CUCHILLO3D',
      santiago: '/SANTIAGO3D',
      buenosaires: '/BUENOSAIRES3D',
      china: '/CHINA3D'
    };
    if (!routes[id]) return;
    const destino = new URL(routes[id], location.origin);
    if (id === 'mtyv' && mvWall) destino.searchParams.set('videowall',mvWallGrid===1?'1':mvWallGrid+'x'+mvWallGrid);
    if (mvOpt.has('calidad') || mvOpt.has('4k')) destino.searchParams.set('calidad',mvUltra?'ultra':'std');
    window.location.assign(destino.href);
  }
  systemZoneItems.forEach(zone => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'az-item';
    btn.setAttribute('aria-current', 'false');
    if (!['mtyv', 'linares', 'cuchillo', 'santiago', 'buenosaires', 'china'].includes(zone.id)) {
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.title = 'En desarrollo';
    }
    const text = document.createElement('span');
    text.className = 'az-itemtext';
    const name = document.createElement('strong');
    name.textContent = zone.title;
    btn.dataset.zone = zone.id;
    text.append(name);
    const arrow = document.createElement('span');
    arrow.className = 'az-arrow';
    arrow.textContent = '›';
    arrow.setAttribute('aria-hidden', 'true');
    btn.append(text, arrow);
    btn.addEventListener('click', () => selectSystemZone(zone.id));
    systemSelectorList.appendChild(btn);
  });
  systemSelectorTrigger.addEventListener('click', () => setSystemSelectorOpen(systemSelectorPanel.hidden));
  systemSelectorClose.addEventListener('click', () => setSystemSelectorOpen(false));
  document.addEventListener('pointerdown', e => {
    if (!systemSelectorPanel.hidden && !systemSelector.contains(e.target)) setSystemSelectorOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !systemSelectorPanel.hidden) setSystemSelectorOpen(false);
  });
  document.getElementById('presentationToggle')?.addEventListener('click', () => setSystemSelectorOpen(false));
  const presentationSpeedButton = document.createElement('button');
  presentationSpeedButton.id = 'mvPresentationSpeed';
  presentationSpeedButton.type = 'button';
  presentationSpeedButton.textContent = 'Vel.: Normal';
  presentationSpeedButton.title = 'Cambiar la velocidad del carrusel de 36 tanques';
  presentationSpeedButton.setAttribute('aria-label', 'Velocidad de presentación: Normal. Cambiar a rápida');
  presEl('presentationExtraControls').appendChild(presentationSpeedButton);
  presentationSpeedButton.addEventListener('click', () => {
    presentation.rate = presentation.rate === 1 ? 1.6 : 1;
    const fast = presentation.rate > 1;
    presentationSpeedButton.textContent = fast ? 'Vel.: Rápida' : 'Vel.: Normal';
    presentationSpeedButton.setAttribute('aria-label', fast ? 'Velocidad de presentación: Rápida. Cambiar a normal' : 'Velocidad de presentación: Normal. Cambiar a rápida');
    presentationSpeedButton.setAttribute('aria-pressed', String(fast));
  });
  presentationSpeedButton.setAttribute('aria-pressed', 'false');
  const presentationMenu = presEl('presentationOptions');
  presentationMenu.textContent = '⋯';
  presentationMenu.title = 'Mostrar controles y velocidad';
  presentationMenu.setAttribute('aria-label', 'Mostrar controles y velocidad');
  Object.assign(presentationMenu.style, {
    flex: '0 0 32px',
    width: '32px',
    height: '31px',
    minHeight: '31px',
    padding: '0',
    justifyContent: 'center',
    textAlign: 'center',
    fontSize: '22px',
    lineHeight: '1'
  });
  presentationMenu.parentElement.style.justifyContent = 'flex-end';
  const presentationExtra = presEl('presentationExtraControls');
  presentationExtra.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  presentationSpeedButton.style.width = '100%';
  presEl('presentationToggle').addEventListener('click', () => presentation.active ? stopPresentation() : startPresentation());
  presEl('presentationClose').addEventListener('click', stopPresentation);
  const mvSteps = presEl('presentationOptions').parentElement;
  for (const id of ['presentationPrev','presentationPause','presentationNext']) {
    mvSteps.insertBefore(presEl(id), presEl('presentationOptions'));
  }
  presEl('mvCloseInspector').addEventListener('click', stopPresentation);
  presEl('presentationPrev').addEventListener('click', () => {
    if (presentation.active) presentationJump(presentationPosition() - 1);
  });
  presEl('presentationNext').addEventListener('click', () => {
    if (presentation.active) presentationJump(presentationPosition() + 1);
  });
  presEl('presentationPause').addEventListener('click', () => {
    if (!presentation.active) return;
    presentation.paused = !presentation.paused;
    presEl('presentationPause').textContent = presentation.paused ? 'Continuar' : 'Pausar';
  });
  const shortNames = {
    "LA CRUZ": "LA CRUZ",
    "FRAILE 5": "FRAILE 5",
    "GARCÍA 2": "GARCÍA 2",
    "GARCÍA 1": "GARCÍA 1",
    "FRAILE 2": "FRAILE 2",
    "FRAILE 4": "FRAILE 4",
    "FRAILE 3": "FRAILE 3",
    "FRAILE 1": "FRAILE 1",
    "REAL DE MINA": "REAL DE MINA",
    "ALIANZA REAL": "ALIANZA REAL",
    "NUEVA CASTILLA AMP": "NUEVA CASTILLA AMP",
    "NUEVA CASTILLA 3 RECTANGULAR": "NUEVA CASTILLA 3 RECTANGULAR",
    "NUEVA CASTILLA 3 CIRCULAR": "NUEVA CASTILLA 3 CIRCULAR",
    "SANTA ROSA 2": "SANTA ROSA 2",
    ESCOBEDO: "ESCOBEDO",
    APODACA: "APODACA",
    "MIGUEL ALEMÁN": "MIGUEL ALEMÁN",
    "LA PAZ 2": "LA PAZ 2",
    "LA PAZ 1": "LA PAZ 1",
    "SAN ROQUE OTE": "SAN ROQUE OTE",
    "CAÑADA": "CAÑADA",
    "SAN NICOLÁS": "SAN NICOLÁS",
    PENAL: "PENAL",
    "TOPO CHICO": "TOPO CHICO",
    "SAN MARTÍN 1": "SAN MARTÍN 1",
    "SAN BERNABÉ RECTANGULAR": "SAN BERNABÉ RECTANGULAR",
    "SAN BERNABÉ CIRCULAR": "SAN BERNABÉ CIRCULAR",
    OBISPADO: "OBISPADO",
    "VALLE 2": "VALLE 2",
    "VALLE 4": "VALLE 4",
    "LOMA LARGA": "LOMA LARGA",
    SUR: "SUR",
    "ALTAMIRA 2": "ALTAMIRA 2",
    "LA SILLA 1": "LA SILLA 1",
    "JUÁREZ": "JUÁREZ",
    "ARBOLEDAS 2": "ARBOLEDAS 2"
  };
  const LABEL_TILE_W = 512, LABEL_TILE_H = 128, LABEL_COLS = 8, LABEL_ROWS = 16;
  const labelMemory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : 8;
  const labelSuperSample = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) >= 8192 && labelMemory >= 8 && canvas.clientWidth * canvas.clientHeight >= 5e6 ? 2 : 1;
  const atlas = document.createElement('canvas');
  atlas.width = LABEL_COLS * LABEL_TILE_W * labelSuperSample;
  atlas.height = LABEL_ROWS * LABEL_TILE_H * labelSuperSample;
  const ink = atlas.getContext('2d');
  ink.scale(labelSuperSample, labelSuperSample);
  const plateCount = tankSpecs.length + flowReadings.length + facilityLabels.length;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const labelAnisotropy = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  if (labelAnisotropy) gl.texParameterf(gl.TEXTURE_2D, labelAnisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(labelAnisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const roundRect = (x, y, w, h, r) => {
    ink.beginPath();
    ink.roundRect(x, y, w, h, r);
  };
  const writePlateText = (value, x, y, maxWidth) => {
    ink.save();
    ink.shadowBlur = 0;
    ink.shadowOffsetX = 0;
    ink.shadowOffsetY = 0;
    ink.lineJoin = 'round';
    ink.miterLimit = 2;
    ink.strokeStyle = ink.fillStyle === '#182c36' ? 'rgba(231,238,240,.82)' : 'rgba(18,38,48,.91)';
    ink.lineWidth = 1.3;
    if (maxWidth === undefined) {
      ink.strokeText(value, x, y);
      ink.fillText(value, x, y);
    } else {
      ink.strokeText(value, x, y, maxWidth);
      ink.fillText(value, x, y, maxWidth);
    }
    ink.restore();
  };
  const fit = (value, maxW, initialSize, min = 20) => {
    let size = initialSize;
    do {
      ink.font = '400 ' + size + 'px Segoe UI, Arial, sans-serif';
      if (ink.measureText(value).width < maxW || size <= min) break;
      size--;
    } while (true);
    return size;
  };
  function tileText(i, type, txt, aux = '', up = 0) {
    const col = i % LABEL_COLS, row = Math.floor(i / LABEL_COLS);
    const x = col * LABEL_TILE_W, y = row * LABEL_TILE_H;
    ink.clearRect(x, y, LABEL_TILE_W, LABEL_TILE_H);
    const bx = x + 7, by = y + 7, bw = LABEL_TILE_W - 14, bh = LABEL_TILE_H - 14;
    ink.save();
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    const grd = ink.createLinearGradient(bx, by, bx, by + bh);
    if (type === 'facility') {
      grd.addColorStop(0, '#d6dde0');
      grd.addColorStop(1, '#bbc7cb');
      roundRect(bx, by, bw, bh, 8);
      ink.fillStyle = grd;
      ink.fill();
      ink.strokeStyle = '#77878e';
      ink.lineWidth = 2;
      ink.stroke();
      ink.fillStyle = '#182c36';
      ink.font = '800 38px Segoe UI,Arial,sans-serif';
      writePlateText('PP', x + 256, y + 37);
      ink.font = '900 ' + fit(txt.replace(/^PP\s+/, ''), bw - 38, 65, 40) + 'px Segoe UI,Arial,sans-serif';
      writePlateText(txt.replace(/^PP\s+/, ''), x + 256, y + 87, bw - 38);
    } else if (type === 'level') {
      grd.addColorStop(0, '#5c7680');
      grd.addColorStop(1, '#425f6a');
      roundRect(bx, by, bw, bh, 13);
      ink.fillStyle = grd;
      ink.fill();
      ink.lineWidth = 2.7;
      ink.strokeStyle = '#c3d2d7';
      ink.stroke();
      ink.fillStyle = mvTrendDirection(up) === null ? '#bac9d0' : mvTrendDirection(up) === 'up' ? '#69efa8' : '#ff919e';
      ink.fillRect(bx + 14, by + 16, 7, bh - 32);
      ink.shadowColor = 'transparent';
      ink.shadowBlur = 0;
      ink.fillStyle = '#d9e7eb';
      ink.font = '700 21px Segoe UI,Arial,sans-serif';
      writePlateText('NIVEL', x + 256, y + 24);
      ink.font = '800 60px Segoe UI,Arial,sans-serif';
      ink.fillStyle = '#ffffff';
      writePlateText(txt, x + 256, y + 70);
      ink.font = '800 32px Segoe UI,Arial,sans-serif';
      ink.fillStyle = mvTrendDirection(up) === null ? '#bac9d0' : mvTrendDirection(up) === 'up' ? '#7df5af' : '#ff9fa7';
      writePlateText(aux, x + 256, y + 104);
    } else {
      roundRect(bx, by, bw, bh, 7);
      ink.fillStyle = '#444a49';
      ink.fill();
      ink.strokeStyle = '#c6cdca';
      ink.lineWidth = 2;
      ink.stroke();
      ink.shadowColor = 'transparent';
      ink.shadowBlur = 0;
      if (type === 'name') {
        ink.fillStyle = '#ffffff';
        if (txt === 'NUEVA CASTILLA RECTANGULAR' || txt === 'NUEVA CASTILLA CIRCULAR') {
          ink.font = '400 ' + fit('NUEVA CASTILLA', bw - 34, 54, 29) + 'px Segoe UI,Arial,sans-serif';
          ink.fillText('NUEVA CASTILLA', x + 256, y + 43, bw - 34);
          const tipo = txt === 'NUEVA CASTILLA RECTANGULAR' ? 'RECTANGULAR' : 'CIRCULAR';
          ink.font = '400 ' + fit(tipo, bw - 34, 54, 29) + 'px Segoe UI,Arial,sans-serif';
          ink.fillText(tipo, x + 256, y + 93, bw - 34);
        } else {
          const words = String(txt).split(/\s+/).filter(Boolean);
          const singleSize = fit(txt, bw - 26, 72, 31);
          if (words.length > 2 && singleSize < 43) {
            let splitAt = 1, balance = Infinity;
            for (let j = 1; j < words.length; j++) {
              const first = words.slice(0, j).join(' ');
              const second = words.slice(j).join(' ');
              const cost = Math.max(ink.measureText(first).width, ink.measureText(second).width);
              if (cost < balance) {
                balance = cost;
                splitAt = j;
              }
            }
            for (const [line, yOffset] of [[words.slice(0, splitAt).join(' '), 42], [words.slice(splitAt).join(' '), 91]]) {
              ink.font = '400 ' + fit(line, bw - 32, 55, 31) + 'px Segoe UI,Arial,sans-serif';
              ink.fillText(line, x + 256, y + yOffset, bw - 32);
            }
          } else {
            ink.font = '400 ' + singleSize + 'px Segoe UI,Arial,sans-serif';
            ink.fillText(txt, x + 256, y + 64, bw - 32);
          }
        }
      } else {
        const words = String(txt).split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        for (const word of words) {
          const attempt = current ? current + ' ' + word : word;
          if (attempt.length > 23 && current) {
            lines.push(current);
            current = word;
          } else current = attempt;
        }
        if (current) lines.push(current);
        const visible = lines.length > 3 ? [lines[0], lines[1], lines.slice(2).join(' ')] : lines;
        const size = visible.length >= 3 ? 24 : visible.length === 2 ? 30 : 38;
        const lineHeight = visible.length >= 3 ? 23 : 29;
        const top = visible.length >= 3 ? 18 : visible.length === 2 ? 25 : 38;
        ink.fillStyle = '#e7f0f2';
        for (let k = 0; k < visible.length; k++) {
          ink.font = '650 ' + fit(visible[k], bw - 24, size, 20) + 'px Segoe UI,Arial,sans-serif';
          ink.fillText(visible[k], x + 256, y + top + k * lineHeight, bw - 24);
        }
        ink.font = '400 ' + fit(aux, bw - 20, 42, 26) + 'px Segoe UI,Arial,sans-serif';
        ink.fillStyle = '#ffffff';
        ink.fillText(aux, x + 256, y + 101, bw - 20);
      }
    }
    ink.restore();
  }
  const atlasSignatures = new Array(plateCount);
  const atlasStrip = document.createElement('canvas');
  atlasStrip.width = LABEL_TILE_W * LABEL_COLS * labelSuperSample;
  atlasStrip.height = LABEL_TILE_H * labelSuperSample;
  const atlasStripInk = atlasStrip.getContext('2d');
  let atlasInitialized = false, lastAtlas = -1;
  function updateAtlas(t) {
    if (lastAtlas >= 0) return;
    lastAtlas = t;
    const rows = new Set;
    function updateTile(i, type, value, auxiliary = '') {
      const signature = type + '' + value + '' + auxiliary;
      if (atlasSignatures[i] === signature) return;
      atlasSignatures[i] = signature;
      tileText(i, type, value, auxiliary);
      rows.add(Math.floor(i / LABEL_COLS));
    }
    for (let i = 0; i < tankSpecs.length; i++) {
      const sp = tankSpecs[i];
      updateTile(i, 'name', shortNames[sp.name] || sp.name);
    }
    for (let i = 0; i < flowReadings.length; i++) {
      const f = flowReadings[i];
      updateTile(i + tankSpecs.length, 'flow', f.name, (!presentation.sourceFresh || f.connection !== 'actual' || !Number.isFinite(f.lps)) ? '—' : f.lps.toLocaleString('es-MX', {
        maximumFractionDigits: 2
      }) + ' L/s');
    }
    for (let i = 0; i < facilityLabels.length; i++) {
      const item = facilityLabels[i];
      updateTile(i + tankSpecs.length + flowReadings.length, 'facility', item.name);
    }
    if (atlasInitialized && !rows.size) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (!atlasInitialized) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      atlasInitialized = true;
    } else {
      for (const row of rows) {
        atlasStripInk.clearRect(0, 0, atlasStrip.width, atlasStrip.height);
        atlasStripInk.drawImage(atlas, 0, row * LABEL_TILE_H * labelSuperSample, atlasStrip.width, atlasStrip.height, 0, 0, atlasStrip.width, atlasStrip.height);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, (LABEL_ROWS - 1 - row) * LABEL_TILE_H * labelSuperSample, gl.RGBA, gl.UNSIGNED_BYTE, atlasStrip);
      }
    }
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const levelTileW = 512, levelTileH = 256, levelCols = 8, levelRows = 8;
  const levelAtlas = document.createElement('canvas');
  levelAtlas.width = levelTileW * levelCols;
  levelAtlas.height = levelTileH * levelRows;
  const levelInk = levelAtlas.getContext('2d');
  const levelTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, levelTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const levelSignatures = new Array(tankSpecs.length);
  const levelStrip = document.createElement('canvas');
  levelStrip.width = levelTileW * levelCols;
  levelStrip.height = levelTileH;
  const levelStripInk = levelStrip.getContext('2d');
  let levelAtlasInitialized = false, lastLevelsAtlas = -1;
  function updateLevelAtlas(now) {
    if (lastLevelsAtlas >= 0) return;
    lastLevelsAtlas = now;
    const rows = new Set;
    for (let i = 0; i < tankSpecs.length; i++) {
      const spec = tankSpecs[i], col = i % levelCols, row = Math.floor(i / levelCols);
      const delta = spec.delta;
      const direction = mvTrendDirection(delta);
      const color = direction === null || direction === 'flat' ? '#b7cbd3' : direction === 'up' ? '#52cf85' : '#e87b83';
      const meters = mvTankStatus(spec) ? '—' : spec.meters.toFixed(2) + ' m';
      const trend = mvTankStatus(spec) || mvTrendDisplay(delta);
      const signature = meters + '' + trend + '' + color;
      if (levelSignatures[i] === signature) continue;
      levelSignatures[i] = signature;
      rows.add(row);
      const px = col * levelTileW, py = row * levelTileH;
      const c = levelInk;
      c.clearRect(px, py, levelTileW, levelTileH);
      c.save();
      c.translate(px, py);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      function engrave(str, y, font, fill, width = 7) {
        c.font = font;
        c.strokeStyle = 'rgba(51,78,90,.9)';
        c.lineWidth = width + 1;
        c.shadowColor = 'rgba(11,24,30,.22)';
        c.shadowBlur = 2;
        c.strokeText(str, 256, y);
        c.shadowBlur = 0;
        c.fillStyle = fill;
        c.fillText(str, 256, y);
      }
      const bx = 55, by = 33, bw = 402, bh = 191;
      c.save();
      c.shadowColor = 'rgba(0,0,0,.24)';
      c.shadowBlur = 7;
      c.shadowOffsetY = 3;
      const panel = c.createLinearGradient(0, by, 0, by + bh);
      panel.addColorStop(0, 'rgba(95,121,131,.97)');
      panel.addColorStop(1, 'rgba(59,87,99,.97)');
      c.fillStyle = panel;
      c.beginPath();
      c.moveTo(bx + 12, by);
      c.lineTo(bx + bw - 12, by);
      c.quadraticCurveTo(bx + bw, by, bx + bw, by + 12);
      c.lineTo(bx + bw, by + bh - 12);
      c.quadraticCurveTo(bx + bw, by + bh, bx + bw - 12, by + bh);
      c.lineTo(bx + 12, by + bh);
      c.quadraticCurveTo(bx, by + bh, bx, by + bh - 12);
      c.lineTo(bx, by + 12);
      c.quadraticCurveTo(bx, by, bx + 12, by);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;
      c.shadowOffsetY = 0;
      c.strokeStyle = 'rgba(174,201,209,.84)';
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = color;
      c.fillRect(bx + 11, by + 14, 5, bh - 28);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#d9e5e9';
      c.font = '700 23px Segoe UI,Arial,sans-serif';
      c.fillText('NIVEL', 256, by + 25);
      c.fillStyle = '#ffffff';
      c.font = '800 82px Segoe UI,Arial,sans-serif';
      c.fillText(meters, 256, by + 97);
      c.strokeStyle = 'rgba(170,207,218,.30)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx + 39, by + 137);
      c.lineTo(bx + bw - 39, by + 137);
      c.stroke();
      c.textAlign = 'left';
      c.fillStyle = '#d9e5e9';
      c.font = '600 22px Segoe UI,Arial,sans-serif';
      c.fillText('TENDENCIA', bx + 36, by + 164);
      c.textAlign = 'right';
      c.fillStyle = direction === null ? '#e8eff2' : direction === 'up' ? '#77efad' : '#ff929c';
      c.font = '650 30px Segoe UI,Arial,sans-serif';
      c.fillText(trend, bx + bw - 30, by + 164, 185);
      c.restore();
      c.restore();
    }
    if (levelAtlasInitialized && !rows.size) return;
    gl.bindTexture(gl.TEXTURE_2D, levelTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (!levelAtlasInitialized) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, levelAtlas);
      levelAtlasInitialized = true;
    } else {
      for (const row of rows) {
        levelStripInk.clearRect(0, 0, levelStrip.width, levelTileH);
        levelStripInk.drawImage(levelAtlas, 0, row * levelTileH, levelStrip.width, levelTileH, 0, 0, levelStrip.width, levelTileH);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, (levelRows - 1 - row) * levelTileH, gl.RGBA, gl.UNSIGNED_BYTE, levelStrip);
      }
    }
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function exteriorWallAngle(p) {
    return Math.atan2(camera[2] - p.z, camera[0] - p.x);
  }
  function surfacePosition(p, lateralX, verticalY) {
    const radius = p.wallRadius + p.surfaceGap;
    const a = exteriorWallAngle(p) - Math.asin(Math.max(-.88, Math.min(.88, lateralX / radius)));
    return [p.x + Math.cos(a) * radius, p.screenY + verticalY, p.z + Math.sin(a) * radius];
  }
  function addWallPanelQuad(vertices, id, p) {
    const w = p.screenW * .98, h = p.screenH * .98;
    const col = id % levelCols, row = Math.floor(id / levelCols);
    const u0 = col / levelCols, u1 = (col + 1) / levelCols;
    const v1 = 1 - row / levelRows, v0 = 1 - (row + 1) / levelRows;
    const put = (v, u, vv) => vertices.push(v[0], v[1], v[2], u, vv);
    const subdivisions = 16;
    for (let j = 0; j < subdivisions; j++) {
      const t0 = j / subdivisions, t1 = (j + 1) / subdivisions;
      const a0 = (t0 - .5) * w, a1 = (t1 - .5) * w;
      const bl = surfacePosition(p, a0, -h / 2), br = surfacePosition(p, a1, -h / 2);
      const tr = surfacePosition(p, a1, h / 2), tl = surfacePosition(p, a0, h / 2);
      const U0 = u0 + (u1 - u0) * t0, U1 = u0 + (u1 - u0) * t1;
      put(bl, U0, v0);
      put(br, U1, v0);
      put(tr, U1, v1);
      put(bl, U0, v0);
      put(tr, U1, v1);
      put(tl, U0, v1);
    }
  }
  function projectWorldQuadCorners(points) {
    let left = 1e9, right = -1e9, top = 1e9, bottom = -1e9;
    for (const p of points) {
      const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      if (w < .08) return null;
      const sx = (.5 + .5 * (vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w) * vw;
      const sy = (.5 - .5 * (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w) * vh;
      left = Math.min(left, sx);
      right = Math.max(right, sx);
      top = Math.min(top, sy);
      bottom = Math.max(bottom, sy);
    }
    return {
      left: left,
      right: right,
      top: top,
      bottom: bottom
    };
  }
  function fixedScreenRect(p) {
    const w = p.screenW * .98, h = p.screenH * .98;
    return projectWorldQuadCorners([surfacePosition(p, -w / 2, -h / 2), surfacePosition(p, w / 2, -h / 2), surfacePosition(p, -w / 2, h / 2), surfacePosition(p, w / 2, h / 2), surfacePosition(p, 0, -h / 2), surfacePosition(p, 0, h / 2)]);
  }
  let levelDisplayMatrix = null, levelDisplayIndex = -2, levelDisplayCount = 0;
  function renderWallDisplays(now) {
    if (!state.levels) return;
    updateLevelAtlas(now);
    const currentIndex = presentation.active ? presentation.index : -1;
    if (levelDisplayIndex !== currentIndex || !matrixIsCurrent(levelDisplayMatrix)) {
      const verts = [];
      for (let i = 0; i < tankLabels.length; i++) {
        if (currentIndex >= 0 && i !== currentIndex) continue;
        addWallPanelQuad(verts, i, tankLabels[i]);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, levelDisplayBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);
      levelDisplayCount = verts.length / 5;
      levelDisplayIndex = currentIndex;
      if (!levelDisplayMatrix) levelDisplayMatrix = new Float32Array(16);
      levelDisplayMatrix.set(vp);
    }
    drawWorldText(null, levelTexture, true, levelDisplayBuffer, levelDisplayCount);
  }
  const externalWallsBuffer = gl.createBuffer();
  let externalWallsCount = 0, externalWallsUpdatedAt = -Infinity;
  const externalWallAngles = new Float32Array(tankLabels.length);
  function renderExternalWalls(now) {
    let cameraMoved = externalWallsCount === 0;
    if (!cameraMoved && now - externalWallsUpdatedAt >= 30) {
      for (let i = 0; i < tankLabels.length; i++) {
        const angle = exteriorWallAngle(tankLabels[i]);
        let difference = Math.abs(angle - externalWallAngles[i]);
        if (difference > Math.PI) difference = Math.PI * 2 - difference;
        if (difference > .018) {
          cameraMoved = true;
          break;
        }
      }
    }
    if (cameraMoved) {
      const tris = [];
      function emitQuad(a, b, c, d, normal, material, em = 0, opacity = 1) {
        tris.push(...vertex(a, normal, material, em, 0, 0, opacity), ...vertex(b, normal, material, em, 0, 0, opacity), ...vertex(c, normal, material, em, 0, 0, opacity));
        tris.push(...vertex(a, normal, material, em, 0, 0, opacity), ...vertex(c, normal, material, em, 0, 0, opacity), ...vertex(d, normal, material, em, 0, 0, opacity));
      }
      function curvedStrip(p, r, y1, y2, halfAngle, material, em = 0, opacity = 1) {
        const base = exteriorWallAngle(p), segments = 24;
        for (let i = 0; i < segments; i++) {
          const a = base - halfAngle + i * halfAngle * 2 / segments;
          const b = base - halfAngle + (i + 1) * halfAngle * 2 / segments;
          const v1 = [p.x + r * Math.cos(a), y1, p.z + r * Math.sin(a)], v2 = [p.x + r * Math.cos(b), y1, p.z + r * Math.sin(b)];
          const v3 = [v2[0], y2, v2[2]], v4 = [v1[0], y2, v1[2]];
          const normal = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
          emitQuad(v1, v2, v3, v4, normal, material, em, opacity);
        }
      }
      function verticalTrim(p, angle, thickness, color) {
        const r = p.wallRadius + .013, y1 = p.screenY - p.height * .4, y2 = p.screenY + p.height * .4;
        const ca = Math.cos(angle), sa = Math.sin(angle), t = [-sa, 0, ca];
        const center = [p.x + r * ca, 0, p.z + r * sa];
        const v1 = [center[0] - thickness * t[0], y1, center[2] - thickness * t[2]];
        const v2 = [center[0] + thickness * t[0], y1, center[2] + thickness * t[2]];
        const v3 = [v2[0], y2, v2[2]], v4 = [v1[0], y2, v1[2]];
        emitQuad(v1, v2, v3, v4, [ca, 0, sa], color, .3);
      }
      for (const p of tankLabels) {
        mvTag = [mvTankDelay[tankLabels.indexOf(p)] + .35, 0, 1, 0];
        const a = exteriorWallAngle(p), half = .66;
        const y0 = .56, y1 = p.screenY + p.height * .37;
        curvedStrip(p, p.wallRadius, y0, y1, half, '#a3a9b0', .08, .42);
        curvedStrip(p, p.wallRadius + .025, y0, y0 + .064, half, '#b6bec5', .2);
        curvedStrip(p, p.wallRadius + .025, y1 - .066, y1, half, '#b6bec5', .2);
        verticalTrim(p, a - half, .05, '#b2bac0');
        verticalTrim(p, a + half, .05, '#b2bac0');
        const v = [Math.cos(a), 0, Math.sin(a)];
        const side = [-Math.sin(a), 0, Math.cos(a)];
        for (const d of [-.47, .47]) {
          const cx = p.x + p.wallRadius * v[0] + d * side[0];
          const cz = p.z + p.wallRadius * v[2] + d * side[2];
          const x0 = cx - .045, x1 = cx + .045, z0 = cz - .045, z1 = cz + .045;
          emitQuad([x0, .31, z1], [x1, .31, z1], [x1, y0, z1], [x0, y0, z1], [0, 0, 1], '#7f9fab', .17);
        }
      }
      mvTag = [-10, 0, 0, 0];
      gl.bindBuffer(gl.ARRAY_BUFFER, externalWallsBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tris), gl.DYNAMIC_DRAW);
      externalWallsCount = tris.length / MVS;
      externalWallsUpdatedAt = now;
      for (let i = 0; i < tankLabels.length; i++) externalWallAngles[i] = exteriorWallAngle(tankLabels[i]);
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, externalWallsBuffer);
    const stride = MVS * 4;
    gl.enableVertexAttribArray(loc.pos);
    gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(loc.normal);
    gl.vertexAttribPointer(loc.normal, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(loc.color);
    gl.vertexAttribPointer(loc.color, 3, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(loc.data);
    gl.vertexAttribPointer(loc.data, 4, gl.FLOAT, false, stride, 36);
    if (loc.build >= 0) {
      gl.enableVertexAttribArray(loc.build);
      gl.vertexAttribPointer(loc.build, 3, gl.FLOAT, false, stride, 52);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES, 0, externalWallsCount);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  function drawWorldText(verts, whichTexture, depthTest = true, reusableBuffer = null, reusableCount = 0, cullFaces = false, solidDepth = false, opacity = 1) {
    const count = reusableBuffer ? reusableCount : verts.length / 5;
    opacity *= mvLabelFade;
    if (!count || opacity <= .005) return;
    gl.useProgram(textProgram);
    gl.uniformMatrix4fv(txtVP, false, vp);
    gl.uniform1f(txtOpacity, opacity);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, whichTexture);
    gl.uniform1i(txtTex, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, reusableBuffer || textBuffer);
    if (!reusableBuffer) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(txtPos);
    gl.vertexAttribPointer(txtPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(txtUV);
    gl.vertexAttribPointer(txtUV, 2, gl.FLOAT, false, 20, 12);
    if (depthTest) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    if (cullFaces) {
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.frontFace(gl.CCW);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(solidDepth);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    if (cullFaces) gl.disable(gl.CULL_FACE);
  }
  const fragmentPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
  const textVert = `attribute vec3 aPosition;attribute vec2 aTexCoord;uniform mat4 uVP;varying ${fragmentPrecision} vec2 vUV;\nvoid main(){gl_Position=uVP*vec4(aPosition,1.);vUV=aTexCoord;}`;
  const textFrag = `precision ${fragmentPrecision} float;varying ${fragmentPrecision} vec2 vUV;uniform sampler2D uAtlas;uniform float uOpacity;\nvoid main(){vec4 c=texture2D(uAtlas,vUV);float alpha=smoothstep(.11,.73,c.a)*uOpacity;if(alpha<.018)discard;gl_FragColor=vec4(c.rgb,alpha);}`;
  let textProgram = gl.createProgram();
  gl.attachShader(textProgram, shader(gl.VERTEX_SHADER, textVert));
  gl.attachShader(textProgram, shader(gl.FRAGMENT_SHADER, textFrag));
  gl.linkProgram(textProgram);
  if (!gl.getProgramParameter(textProgram, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(textProgram));
  const txtPos = gl.getAttribLocation(textProgram, 'aPosition');
  const txtUV = gl.getAttribLocation(textProgram, 'aTexCoord');
  const txtVP = gl.getUniformLocation(textProgram, 'uVP');
  const txtTex = gl.getUniformLocation(textProgram, 'uAtlas');
  const txtOpacity = gl.getUniformLocation(textProgram, 'uOpacity');
  const textBuffer = gl.createBuffer();
  const levelDisplayBuffer = gl.createBuffer();
  const worldLabelBuffer = gl.createBuffer();
  const flowPlateStates = flowReadings.map((f, index) => {
    const label = String(f.name || 'FLUJO');
    return {
      index: index,
      x: f.x + (f.dx || 0) / 25,
      z: f.z + (f.dy || 0) / 24.5,
      y: .73,
      width: Math.min(3.9, Math.max(2.6, label.length * .069 + 1.5)),
      height: .78,
      visible: false,
      opacity: 0,
      rect: null
    };
  });
  let flowPlateFrame = 0, flowPlateLayoutFrame = -Infinity;
  function flowPlateScreenRect(x, y, z, width, height, offset = .015) {
    const basis = billboardBasis(x, y, z);
    const center = [x + basis.front[0] * offset, y + basis.front[1] * offset, z + basis.front[2] * offset];
    const position = (a, b) => plus(center, plus(mul(basis.right, a), mul(basis.up, b)));
    return projectWorldQuadCorners([position(-width / 2, -height / 2), position(width / 2, -height / 2), position(-width / 2, height / 2), position(width / 2, height / 2)]);
  }
  function flowPlateOverlap(a, b) {
    const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const aSize = (a.right - a.left) * (a.bottom - a.top);
    const bSize = (b.right - b.left) * (b.bottom - b.top);
    return width * height / Math.max(1, Math.min(aSize, bSize));
  }
  function flowPlateTankRects() {
    const rects = [];
    for (const tank of tankLabels) {
      const radius = (tank.radius || tank.wallRadius || 1.4) * .82;
      const corners = [];
      for (const dx of [-radius, radius]) for (const dz of [-radius, radius]) {
        corners.push([tank.x + dx, .54, tank.z + dz], [tank.x + dx, tank.y - .12, tank.z + dz]);
      }
      const rect = projectWorldQuadCorners(corners);
      if (rect) rects.push(rect);
    }
    return rects;
  }
  function updateFlowPlateVisibility(now, protectedRects, tankRects) {
    const dt = flowPlateFrame ? Math.min(.05, Math.max(0, (now - flowPlateFrame) / 1e3)) : .016;
    flowPlateFrame = now;
    const layoutInterval = currentMeanFrame > 30 ? 95 : currentMeanFrame > 23 ? 75 : 52;
    if (now - flowPlateLayoutFrame >= layoutInterval) {
      flowPlateLayoutFrame = now;
      const options = [];
      const occupied = [];
      for (const card of flowPlateStates) {
        const rect = flowPlateScreenRect(card.x, card.y, card.z, card.width, card.height);
        card.rect = rect;
        if (!rect) {
          card.visible = false;
          continue;
        }
        const distance = Math.hypot(camera[0] - card.x, camera[1] - card.y, camera[2] - card.z);
        options.push({
          card: card,
          rect: rect,
          distance: distance
        });
      }
      options.sort((a, b) => a.distance - (a.card.visible ? 2 : 0) - (b.distance - (b.card.visible ? 2 : 0)) || a.card.index - b.card.index);
      for (const { card: card, rect: rect } of options) {
        const area = Math.max(1, (rect.right - rect.left) * (rect.bottom - rect.top));
        const width = Math.max(0, Math.min(rect.right, vw - 7) - Math.max(rect.left, 7));
        const height = Math.max(0, Math.min(rect.bottom, vh - 7) - Math.max(rect.top, 7));
        let blocked = width * height / area < .78 || rect.right - rect.left < 64 || rect.bottom - rect.top < 17;
        const threshold = card.visible ? .2 : .085;
        if (!blocked) for (const other of protectedRects) {
          if (flowPlateOverlap(rect, other) > threshold) {
            blocked = true;
            break;
          }
        }
        if (!blocked) for (const other of tankRects) {
          if (flowPlateOverlap(rect, other) > (card.visible ? .65 : .47)) {
            blocked = true;
            break;
          }
        }
        if (!blocked) for (const other of occupied) {
          if (flowPlateOverlap(rect, other) > threshold) {
            blocked = true;
            break;
          }
        }
        card.visible = !blocked;
        if (!blocked) occupied.push(rect);
      }
    }
    for (const card of flowPlateStates) {
      if (!card.rect) card.visible = false;
      const target = card.visible ? 1 : 0;
      card.opacity += (target - card.opacity) * Math.min(1, dt * (card.visible ? 8.5 : 6.5));
      if (Math.abs(card.opacity - target) < .006) card.opacity = target;
    }
  }
  function drawFlowPlates() {
    const groups = Array.from({
      length: 8
    }, () => []);
    for (const card of flowPlateStates) {
      if (card.opacity < .045) continue;
      const bucket = Math.max(0, Math.min(7, Math.floor(card.opacity * 7.999)));
      const mvCardDist = Math.max(.001, Math.hypot(camera[0] - card.x, camera[1] - card.y, camera[2] - card.z));
      const mvCardPull = Math.min(1.6, mvCardDist * .35), mvCardScale = (mvCardDist - mvCardPull) / mvCardDist;
      addCameraPlate(groups[bucket], tankSpecs.length + card.index, card.x, card.y, card.z, card.width * mvCardScale, card.height * mvCardScale, mvCardPull);
    }
    for (let bucket = 0; bucket < groups.length; bucket++) {
      if (groups[bucket].length) drawWorldText(groups[bucket], texture, true, null, 0, false, false, (bucket + 1) / 8);
    }
  }
  function matrixIsCurrent(previous) {
    if (!previous) return false;
    for (let i = 0; i < 16; i++) if (Math.abs(previous[i] - vp[i]) > 2e-6) return false;
    return true;
  }
  function pushQuad(vertices, id, bl, br, tr, tl) {
    const col = id % LABEL_COLS, row = Math.floor(id / LABEL_COLS);
    const u0 = col / LABEL_COLS, u1 = (col + 1) / LABEL_COLS;
    const v1 = 1 - row / LABEL_ROWS, v0 = 1 - (row + 1) / LABEL_ROWS;
    const insert = (p, u, v) => vertices.push(p[0], p[1], p[2], u, v);
    insert(bl, u0, v0);
    insert(br, u1, v0);
    insert(tr, u1, v1);
    insert(bl, u0, v0);
    insert(tr, u1, v1);
    insert(tl, u0, v1);
  }
  function billboardBasis(x, y, z) {
    const front = norm([camera[0] - x, camera[1] - y, camera[2] - z]);
    const right = norm(cross([0, 1, 0], front));
    const up = norm(cross(front, right));
    return {
      front: front,
      right: right,
      up: up
    };
  }
  function addCameraPlate(vertices, id, x, y, z, width, height, offset = 0) {
    const basis = billboardBasis(x, y, z), center = [x + basis.front[0] * offset, y + basis.front[1] * offset, z + basis.front[2] * offset];
    const pos = (a, b) => plus(center, plus(mul(basis.right, a), mul(basis.up, b)));
    const hw = width * .5, hh = height * .5;
    pushQuad(vertices, id, pos(-hw, -hh), pos(hw, -hh), pos(hw, hh), pos(-hw, hh));
  }
  function screenQuad(x, y, z, width, height, offset = .05) {
    const basis = billboardBasis(x, y, z);
    const center = [x + basis.front[0] * offset, y + basis.front[1] * offset, z + basis.front[2] * offset];
    const corners = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = plus(center, plus(mul(basis.right, width * .5 * sx), mul(basis.up, height * .5 * sy)));
      const w = vp[3] * v[0] + vp[7] * v[1] + vp[11] * v[2] + vp[15];
      if (w <= .08) return null;
      const px = (.5 + .5 * (vp[0] * v[0] + vp[4] * v[1] + vp[8] * v[2] + vp[12]) / w) * vw;
      const py = (.5 - .5 * (vp[1] * v[0] + vp[5] * v[1] + vp[9] * v[2] + vp[13]) / w) * vh;
      corners.push([px, py]);
    }
    return {
      left: Math.min(...corners.map(c => c[0])),
      right: Math.max(...corners.map(c => c[0])),
      top: Math.min(...corners.map(c => c[1])),
      bottom: Math.max(...corners.map(c => c[1]))
    };
  }
  let worldLabelMatrix = null, worldLabelFlags = '', worldLabelCount = 0;
  function renderWorldLabels(now) {
    updateAtlas(now);
    if (isTopViewMode()) return;
    renderWallDisplays(now);
    if (state.flowLabels && !presentation.active) {
      const refreshLayout = now - flowPlateLayoutFrame >= (currentMeanFrame > 30 ? 95 : currentMeanFrame > 23 ? 75 : 52);
      const protectedRects = [];
      if (refreshLayout) {
        if (state.levels) for (const panel of tankLabels) {
          const rect = fixedScreenRect(panel);
          if (rect) protectedRects.push(rect);
        }
        if (state.labels) for (let i = 0; i < tankLabels.length; i++) {
          const p = tankLabels[i], name = shortNames[tankSpecs[i].name] || tankSpecs[i].name;
          const width = Math.min(5.45, Math.max(2.75, name.length * .235 + .9));
          const rect = flowPlateScreenRect(p.x, p.y + .54, p.z, width, .9, .18);
          if (rect) protectedRects.push(rect);
        }
        if (state.labels) for (const facility of facilityLabels) {
          const width = Math.min(5.2, Math.max(3.2, facility.name.length * .245 + .9));
          const rect = flowPlateScreenRect(facility.x, facility.y, facility.z, width, .9, .1);
          if (rect) protectedRects.push(rect);
        }
      }
      updateFlowPlateVisibility(now, protectedRects, refreshLayout ? flowPlateTankRects() : []);
      drawFlowPlates();
    } else {
      flowPlateFrame = now;
      flowPlateLayoutFrame = -Infinity;
      for (const card of flowPlateStates) {
        card.visible = false;
        card.opacity = 0;
      }
    }
    const flags = (state.labels ? '1' : '0') + (state.flowLabels ? '1' : '0') + (presentation.active ? 'p' + presentation.index : 'a');
    if (flags === worldLabelFlags && matrixIsCurrent(worldLabelMatrix)) {
      drawWorldText(null, texture, true, worldLabelBuffer, worldLabelCount);
      return;
    }
    const verts = [];
    if (state.labels) {
      for (let i = 0; i < tankLabels.length; i++) {
        if (presentation.active && i !== presentation.index) continue;
        const p = tankLabels[i], spec = tankSpecs[i], name = shortNames[spec.name] || spec.name;
        const w = Math.min(5.45, Math.max(2.75, name.length * .235 + .9));
        const y = p.y + .54;
        addCameraPlate(verts, i, p.x, y, p.z, w, .9, .18);
      }
    }
    if (state.labels) {
      for (let i = 0; i < facilityLabels.length; i++) {
        const item = facilityLabels[i];
        const w = Math.min(5.2, Math.max(3.2, item.name.length * .245 + .9));
        addCameraPlate(verts, tankSpecs.length + flowReadings.length + i, item.x, item.y, item.z, w, .9, .1);
      }
    }
    worldLabelFlags = flags;
    if (!worldLabelMatrix) worldLabelMatrix = new Float32Array(16);
    worldLabelMatrix.set(vp);
    gl.bindBuffer(gl.ARRAY_BUFFER, worldLabelBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);
    worldLabelCount = verts.length / 5;
    drawWorldText(null, texture, true, worldLabelBuffer, worldLabelCount);
  }
  let mvLayer = 'levels', mvSurface = false, mvTagKey = '', mvTagRevision = 0, mvBoardState = '';
  const mvAlertBox = document.getElementById('mvAlerts');
  const mvAlertToggle = document.getElementById('mvAlertsToggle');
  const mvAlertPanel = document.getElementById('mvAlertsPanel');
  const mvAlertClose = document.getElementById('mvAlertsClose');
  const mvAlertCount = document.getElementById('mvAlertsCount');
  const mvAlertSummary = document.getElementById('mvAlertsSummary');
  const mvAlertTicker = document.getElementById('mvAlertsTicker');
  const mvAlertList = document.getElementById('mvAlertsList');
  const mvAlertFreshness = document.getElementById('mvAlertsFreshness');
  const mvAlertMarkers = document.getElementById('mvAlertMarkers');
  const mvAlertVisibilityControl = document.getElementById('alertsVisibilityToggle');
  let mvAlertsEnabled = false;
  const MV_ALERT_REVIEW_MS = 5 * 60 * 1e3;
  const MV_ALERT_TICKER_OPEN_MS = 3200;
  const MV_ALERT_TICKER_GAP_MS = 2500;
  const MV_ALERT_TICKER_TRANSITION_MS = 480;
  const MV_ALERT_STORAGE = 'telemetria_anillo_tv_3d_alertas_v2';
  const mvTypeLabels = {
    com: 'Sin comunicación',
    obs: 'Nivel fuera de parámetros',
    zero: 'Flujo 0'
  };
  const mvAlertShort = {
    com: 'SIN COMUNICACIÓN',
    obs: 'NIVEL FUERA DE RANGO',
    zero: 'FLUJO 0'
  };
  const mvAlertIcons = {
    com: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16.3a5 5 0 0 1 6 0"/><path d="M3 3l18 18"/></svg>',
    obs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2 21h20z"/><rect x="11" y="9" width="2" height="6" fill="#ffbf2e"/><rect x="11" y="16.5" width="2" height="2" fill="#ffbf2e"/></svg>',
    zero: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M3 12h4M17 12h4"/><rect x="8" y="7" width="8" height="10" rx="2"/><path d="M8 7l8 10"/></svg>'
  };
  const mvAlertPriority = {
    com: 0,
    obs: 1,
    zero: 2
  };
  const mvAlertsState = {
    items: [],
    received: false,
    fresh: false,
    open: false,
    lastReview: 0,
    lastVerified: 0,
    rotationIndex: 0,
    latestNew: new Set,
    highlightUntil: 0,
    markers: new Map,
    tickerTimer: 0
  };
  function mvTime(timestamp) {
    if (mvWall) return panoramaTimeFormatter.format(new Date(timestamp)).slice(0,5);
    return new Date(timestamp).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }
  function mvReadStoredAlerts() {
    try {
      const saved = JSON.parse(localStorage.getItem(MV_ALERT_STORAGE) || 'null');
      if (!saved || saved.version !== 2 || !Array.isArray(saved.items) || !Number.isFinite(saved.lastVerified) || Date.now() - saved.lastVerified > 24 * 60 * 60 * 1e3 || saved.lastVerified > Date.now() + 6e4) return;
      const sinComGuardados = new Set(saved.items.filter(item => item && item.type === 'com').map(item => item.tank));
      mvAlertsState.items = saved.items.filter(item => item && typeof item.id === 'string' && typeof item.tank === 'string' && Object.hasOwn(mvTypeLabels, item.type) && typeof item.detail === 'string' && !(item.type === 'obs' && sinComGuardados.has(item.tank))).map(item => ({
        ...item,
        verified: false
      }));
      mvAlertsState.received = true;
      mvAlertsState.lastVerified = saved.lastVerified;
    } catch (error) {
      console.warn('No se pudo recuperar el estado de alertas:', error.message);
    }
  }
  function mvSaveAlerts() {
    try {
      localStorage.setItem(MV_ALERT_STORAGE, JSON.stringify({
        version: 2,
        lastVerified: mvAlertsState.lastVerified,
        items: mvAlertsState.items
      }));
    } catch (error) {
      console.warn('No se pudo guardar el estado de alertas:', error.message);
    }
  }
  function mvAlertsOpen(open) {
    mvAlertsState.open = mvAlertsEnabled && !!open;
    mvAlertPanel.hidden = !mvAlertsState.open;
    mvAlertToggle.setAttribute('aria-expanded', String(mvAlertsState.open));
    mvAlertToggle.textContent = mvAlertsState.open ? 'Cerrar' : 'Alertas';
    if (mvAlertsState.open) mvRenderAlertsList();
  }
  function mvFocusAlert(tankName) {
    const index = tankSpecs.findIndex(tank => tank.name === tankName);
    if (index < 0) return;
    mvAlertsOpen(false);
    mvSelectTank(index);
  }
  function mvSetAlert(next, type, tank, detail, identity, timestamp) {
    const id = type + '|' + identity;
    const old = next.get(id);
    next.set(id, {
      id: id,
      type: type,
      tank: tank,
      detail: detail,
      identity: identity,
      since: old && Number.isFinite(old.since) ? old.since : timestamp,
      verified: true
    });
  }
  function mvClearTickerTimer() {
    if (mvAlertsState.tickerTimer) {
      clearTimeout(mvAlertsState.tickerTimer);
      mvAlertsState.tickerTimer = 0;
    }
  }
  function mvCreateAlertLine(item, expanded) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = (expanded ? 'mv-alert-item ' : 'mv-alert-line ') + 'mv-alert-' + item.type;
    if (!item.verified || !mvAlertsState.fresh) button.classList.add('is-unverified');
    if (mvAlertsState.latestNew.has(item.id) && Date.now() < mvAlertsState.highlightUntil) {
      button.classList.add('is-new');
    }
    button.title = 'Localizar ' + item.tank + ' en el circuito 3D';
    const dot = document.createElement('span');
    dot.className = 'mv-alert-pin';
    if (expanded) {
      const content = document.createElement('span');
      content.className = 'mv-alert-item-body';
      const heading = document.createElement('span');
      heading.className = 'mv-alert-item-title';
      const name = document.createElement('strong');
      name.textContent = item.tank;
      const kind = document.createElement('span');
      kind.textContent = mvTypeLabels[item.type] + (!item.verified || !mvAlertsState.fresh ? ' · Sin verificar' : '');
      heading.append(name, kind);
      const detail = document.createElement('small');
      detail.textContent = (item.type === 'obs' ? item.detail.replace(/\s*·?\s*Nivel fuera de los límites configurados/gi, '').trim() : item.detail) + (item.verified ? '' : ' · Pendiente de verificar');
      content.append(heading, detail);
      button.append(dot, content);
    } else {
      const copy = document.createElement('span');
      copy.className = 'mv-alert-marquee-copy';
      const name = document.createElement('strong');
      name.textContent = item.tank;
      const kind = document.createElement('span');
      kind.className = 'mv-alert-label';
      kind.textContent = mvTypeLabels[item.type] + (!item.verified || !mvAlertsState.fresh ? ' · Sin verificar' : '');
      copy.append(name, kind);
      button.append(dot, copy);
    }
    button.addEventListener('click', () => mvFocusAlert(item.tank));
    return button;
  }
  function mvRenderAlertsList() {
    mvAlertList.replaceChildren();
    if (!mvAlertsState.items.length) {
      const message = document.createElement('p');
      message.className = 'mv-alerts-empty';
      message.textContent = mvAlertsState.received ? 'No hay alertas registradas.' : 'Esperando primera revisión.';
      mvAlertList.appendChild(message);
      return;
    }
    for (const item of mvAlertsState.items) mvAlertList.appendChild(mvCreateAlertLine(item, true));
  }
  function mvRenderTickerItem(item) {
    mvAlertTicker.replaceChildren();
    if (!item) {
      const normal = document.createElement('div');
      normal.className = 'mv-alerts-normal' + (!mvAlertsState.received || !mvAlertsState.fresh ? ' is-waiting' : '');
      const dot = document.createElement('span');
      dot.className = 'mv-alert-pin';
      const text = document.createElement('span');
      text.textContent = !mvAlertsState.received ? 'Esperando lecturas de Telemetría' : !mvAlertsState.fresh ? 'Sin verificación reciente' : 'Sin alertas activas';
      normal.append(dot, text);
      mvAlertTicker.appendChild(normal);
      return;
    }
    mvAlertTicker.appendChild(mvCreateAlertLine(item, false));
  }
  function mvStartTickerCycle(resetIndex) {
    mvClearTickerTimer();
    mvAlertBox.classList.remove('is-cycle-open');
    if (!mvAlertsEnabled) return;
    const items = mvAlertsState.items;
    if (!items.length) {
      mvAlertsState.rotationIndex = 0;
      mvRenderTickerItem(null);
      return;
    }
    if (resetIndex === true || mvAlertsState.rotationIndex >= items.length) {
      mvAlertsState.rotationIndex = 0;
    }
    const item = items[mvAlertsState.rotationIndex];
    mvRenderTickerItem(item);
    mvAlertsState.tickerTimer = window.setTimeout(() => {
      mvAlertBox.classList.add('is-cycle-open');
      mvAlertsState.tickerTimer = window.setTimeout(() => {
        mvAlertBox.classList.remove('is-cycle-open');
        mvAlertsState.tickerTimer = window.setTimeout(() => {
          const active = mvAlertsState.items;
          mvAlertsState.rotationIndex = active.length ? (active.findIndex(alert => alert.id === item.id) + 1 + active.length) % active.length : 0;
          mvStartTickerCycle(false);
        }, MV_ALERT_TICKER_TRANSITION_MS);
      }, MV_ALERT_TICKER_OPEN_MS);
    }, MV_ALERT_TICKER_GAP_MS);
  }

  function mvDrawAlerts() {
    const items = mvAlertsState.items;
    const count = items.length;
    mvAlertCount.textContent = String(count);
    mvAlertCount.hidden = count === 0;
    mvAlertToggle.setAttribute('aria-label', mvAlertsState.open ? 'Cerrar lista de alertas' : 'Ver todas las alertas: ' + count + ' activas');
    mvAlertBox.classList.toggle('has-active-alerts', count > 0);
    mvAlertBox.dataset.ready = String(mvAlertsState.received && mvAlertsState.fresh);
    mvAlertBox.dataset.severity = items.some(item => item.type === 'com') ? 'com' : items.some(item => item.type === 'obs') ? 'obs' : items.some(item => item.type === 'zero') ? 'zero' : 'normal';
    if (count) {
      const com = items.filter(item => item.type === 'com').length;
      const obs = items.filter(item => item.type === 'obs').length;
      const zero = items.filter(item => item.type === 'zero').length;
      const parts = [];
      if (com) parts.push(com + ' sin comunicación');
      if (obs) parts.push(obs + ' en observación');
      if (zero) parts.push(zero + ' flujo 0');
      mvAlertSummary.textContent = parts.join(' · ');
    } else {
      mvAlertSummary.textContent = mvAlertsState.received && mvAlertsState.fresh ? 'Operación normal' : 'Estado pendiente de verificación';
    }
    if (!mvAlertsState.received) {
      mvAlertFreshness.textContent = 'Esperando primera revisión';
    } else if (!mvAlertsState.fresh) {
      mvAlertFreshness.textContent = 'Sin conexión · revisión anterior ' + mvTime(mvAlertsState.lastVerified);
    } else {
      mvAlertFreshness.textContent = 'Revisado ' + mvTime(mvAlertsState.lastVerified) + ' · cada 5 min';
    }
    if (mvAlertsState.open) mvRenderAlertsList();
    mvStartTickerCycle(false);
  }
  function mvReviewAlerts(payload) {
    const timestamp = Date.now();
    const previous = new Set(mvAlertsState.items.map(item => item.id));
    const next = new Map(mvAlertsState.items.map(item => [item.id, {
      ...item,
      verified: false
    }]));
    const tanks = payload.tanques || {};
    for (const spec of tankSpecs) {
      const row = tanks[spec.name];
      if (!row) continue;
      const comId = 'com|' + spec.name;
      const obsId = 'obs|' + spec.name;
      if (row.estado === 'sin_comunicacion') {
        next.delete(obsId);
        mvSetAlert(next, 'com', spec.name, row.hora ? 'Última lectura ' + row.hora : 'Sin hora de lectura confirmada', spec.name, timestamp);
      } else if (row.estado === 'actual') {
        next.delete(comId);
        if (row.en_observacion === true) {
          const value = typeof row.nivel_m === 'number' && Number.isFinite(row.nivel_m) ? row.nivel_m.toFixed(2) + ' m' : '';
          mvSetAlert(next, 'obs', spec.name, value, spec.name, timestamp);
        } else {
          next.delete(obsId);
        }
      } else {
        next.delete(comId);
        next.delete(obsId);
      }
    }
    const flowMap = payload.flujos || {};
    for (const [tank, entries] of Object.entries(presentationFlowMap)) {
      for (const [label, key] of entries) {
        const flow = flowMap[key];
        if (!flow || flow.estado !== 'actual' || typeof flow.lps !== 'number' || !Number.isFinite(flow.lps)) continue;
        if (flow.lps === 0) {
          mvSetAlert(next, 'zero', tank, (flowDisplayNames[key] || label) + ' · 0 L/s', key, timestamp);
        } else {
          next.delete('zero|' + key);
        }
      }
    }
    mvAlertsState.items = [...next.values()].sort((a, b) => mvAlertPriority[a.type] - mvAlertPriority[b.type] || a.tank.localeCompare(b.tank, 'es') || a.id.localeCompare(b.id));
    const newOnes = mvAlertsState.items.filter(item => !previous.has(item.id));
    mvAlertsState.latestNew = new Set(newOnes.map(item => item.id));
    mvAlertsState.highlightUntil = newOnes.length ? timestamp + 6e3 : 0;
    mvAlertsState.received = true;
    mvAlertsState.fresh = true;
    mvAlertsState.lastReview = timestamp;
    mvAlertsState.lastVerified = timestamp;
    if (newOnes.length) {
      const focusIndex = mvAlertsState.items.findIndex(item => item.id === newOnes[0].id);
      if (focusIndex >= 0) mvAlertsState.rotationIndex = focusIndex;
    } else {
      mvAlertsState.rotationIndex = Math.min(mvAlertsState.rotationIndex, Math.max(0, mvAlertsState.items.length - 1));
    }
    mvSaveAlerts();
    mvDrawAlerts();
    mvBuildMarkers();
  }
  function mvBuildMarkers() {
    mvAlertMarkers.replaceChildren();
    mvAlertsState.markers.clear();
    for (const spec of tankSpecs) {
      const alarms = mvAlertsState.items.filter(item => item.tank === spec.name);
      if (!alarms.length) continue;
      const item = alarms[0];
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'mv-tank-alert mv-alert-' + item.type;
      if (!item.verified || !mvAlertsState.fresh) marker.classList.add('is-unverified');
      if (mvAlertsState.latestNew.has(item.id) && Date.now() < mvAlertsState.highlightUntil) {
        marker.classList.add('is-new');
      }
      marker.title = spec.name + ' · ' + alarms.map(a => mvTypeLabels[a.type]).join(' / ');
      marker.setAttribute('aria-label', marker.title + '. Localizar tanque');
      const dot = document.createElement('span');
      dot.className = 'mv-alert-pin';
      marker.classList.add('mv-v2');
      const ico = document.createElement('span');
      ico.className = 'mv-av2-ico';
      ico.innerHTML = mvAlertIcons[item.type] || mvAlertIcons.obs;
      const txt = document.createElement('span');
      txt.className = 'mv-av2-txt';
      txt.textContent = spec.name + ' · ' + (mvAlertShort[item.type] || 'ALERTA');
      marker.append(dot, ico, txt);
      if (alarms.length > 1) {
        const n = document.createElement('span');
        n.className = 'mv-av2-n';
        n.textContent = '+' + (alarms.length - 1);
        marker.append(n);
      }
      marker.addEventListener('click', () => mvFocusAlert(spec.name));
      mvAlertMarkers.appendChild(marker);
      mvAlertsState.markers.set(spec.name, marker);
    }
    try {
      mvPositionMarkers();
    } catch (error) {}
  }
  function mvPositionMarkers() {
    if (!mvAlertsEnabled || !mvAlertsState.markers.size || (mvSurface && (state.labels || state.levels || state.flowLabels))) return;
    const presentationBox = presentation.active && presentationUi.visible && !presEl('presentationPanel').hidden ? presEl('presentationPanel').getBoundingClientRect() : null;
    for (let i = 0; i < tankLabels.length; i++) {
      const p = tankLabels[i];
      const marker = mvAlertsState.markers.get(tankSpecs[i].name);
      if (!marker) continue;

      if (presentation.active && presentation.index !== i) {
        marker.hidden = true;
        continue;
      }
      const projected = projectPointToScreen(p.x,p.y+1.44,p.z);
      if (!projected || projected.x < -30 || projected.x > vw + 30 || projected.y < -30 || projected.y > vh + 30) {
        marker.hidden = true;
        continue;
      }
      if (presentationBox && projected.x >= presentationBox.left - 20 && projected.x <= presentationBox.right + 20 && projected.y >= presentationBox.top - 20 && projected.y <= presentationBox.bottom + 20) {
        marker.hidden = true;
        continue;
      }
      marker.style.left = projected.x.toFixed(1) + 'px';
      marker.style.top = (projected.y - 4).toFixed(1) + 'px';
      mvMarkerQueue.push(marker);
    }
    if (!mvMarkerQueue.length) return;
    const pad = presentation.active ? 10 : 6;
    const blocks = [];
    for (const el of document.querySelectorAll(MV_MARKER_OBSTACLES)) {
      if (el.closest('#mvAlertMarkers') || el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || +cs.opacity < .05) continue;
      blocks.push(r);
    }
    mvMarkerQueue.sort((a, b) => mvMarkerRank(a) - mvMarkerRank(b));
    const placed = [];
    for (const marker of mvMarkerQueue) {
      marker.hidden = false;
      const r = marker.getBoundingClientRect();
      const hit = box => r.left < box.right + pad && r.right > box.left - pad && r.top < box.bottom + pad && r.bottom > box.top - pad;
      if (r.left < 4 || r.right > vw - 4 || r.top < 4 || blocks.some(hit) || placed.some(hit)) {
        marker.hidden = true;
        continue;
      }
      placed.push(r);
    }
    mvMarkerQueue.length = 0;
  }
  const mvMarkerQueue = [];
  const MV_MARKER_OBSTACLES = '#mvHeader,#mvBar,#mvDirectory,#mvMax,#presentationPanel,#presentationExtraControls,#presentationOptions,#controlsDock,#controlsPanel,#mvAlerts,#mvDateTime,#mvLiveStatus,#mvPanoramaHeading,#anilloSystemSelector,#notice,[class*="logo"],[class*="brand"]';
  function mvMarkerRank(marker) {
    return marker.classList.contains('mv-alert-com') ? 0 : marker.classList.contains('mv-alert-obs') ? 1 : 2;
  }
  function mvSetAlertVisibility(enabled) {
    mvAlertsEnabled = !!enabled;
    document.documentElement.classList.toggle('mv-alerts-off', !mvAlertsEnabled);
    mvAlertVisibilityControl.classList.toggle('active', mvAlertsEnabled);
    mvAlertVisibilityControl.setAttribute('aria-pressed', String(mvAlertsEnabled));
    mvAlertVisibilityControl.querySelector('.mv-alerts-control-label').textContent = mvAlertsEnabled ? 'Alertas: activadas' : 'Alertas: desactivadas';
    mvAlertVisibilityControl.title = mvAlertsEnabled ? 'Desactivar alertas visuales' : 'Activar alertas visuales';
    if (!mvAlertsEnabled) {
      mvAlertsOpen(false);
      mvClearTickerTimer();
      mvAlertBox.classList.remove('is-cycle-open');
    } else {
      mvStartTickerCycle(false);
    }
  }
  mvAlertVisibilityControl.addEventListener('click', () => mvSetAlertVisibility(!mvAlertsEnabled));
  mvAlertToggle.addEventListener('click', () => {
    mvShowDirectory(false);
    mvCloseMenu();
    mvAlertsOpen(!mvAlertsState.open);
  });
  mvAlertClose.addEventListener('click', () => mvAlertsOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mvAlertsState.open) mvAlertsOpen(false);
  });
  window.setInterval(() => {
    if (mvAlertsState.highlightUntil && Date.now() >= mvAlertsState.highlightUntil) {
      mvAlertsState.latestNew.clear();
      mvAlertsState.highlightUntil = 0;
      mvBuildMarkers();
      mvStartTickerCycle(false);
    }
  }, 1e3);
  mvSetAlertVisibility(mvAlertsEnabled);
  mvReadStoredAlerts();
  mvDrawAlerts();
  mvBuildMarkers();
  const liveStatus = document.getElementById('mvLiveStatus');
  const liveEndpoint = '/Telemetria/php/anillo_tv_3d_datos.php';
  const TELEMETRY_POLL_MS = 1e4;
  let liveRequestActive = false, hasReceivedData = false, initialTelemetryResolved = false;
  function numberOrNull(v) {
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  }
  function setStatus(message, mode) {
    liveStatus.textContent = message;
    liveStatus.dataset.state = mode;
  }
  async function reloadRealData() {
    if (liveRequestActive) return;
    liveRequestActive = true;
    try {
      const ctrl = new AbortController;
      const requestTimeout = setTimeout(() => ctrl.abort(), 8e3);
      let response, body;
      try {
        response = await fetch(liveEndpoint + '?t=' + Date.now(), {
          cache: 'no-store',
          credentials: 'same-origin',
          signal: ctrl.signal,
          headers: {
            Accept: 'application/json'
          }
        });
        const responseText = await response.text();
        try {
          body = JSON.parse(responseText);
        } catch (parseError) {
          throw new Error('El servidor no devolvió JSON válido (revisar PHP y API).');
        }
      } finally {
        clearTimeout(requestTimeout);
      }
      if (!response.ok || !body || body.ok !== true) throw new Error(body && body.error ? body.error : 'API sin lecturas');
      if (!body.tanques || !tankSpecs.some(spec => body.tanques[spec.name])) throw new Error('Sin registros de tanques');
      for (const spec of tankSpecs) {
        const t = body.tanques && body.tanques[spec.name];
        spec.meters = t ? numberOrNull(t.nivel_m) : null;
        spec.delta = t ? numberOrNull(t.tendencia_m) : null;
        spec.state = t && t.estado ? t.estado : 'sin_datos';
        spec.hora = t && t.hora ? t.hora : null;
        if (t && Number.isFinite(Number(t.capacidad_cm)) && Number(t.capacidad_cm) > 0) spec.capacityMeters = Number(t.capacidad_cm) / 100;
        spec.fraction = spec.meters === null ? 0 : Math.max(0, Math.min(1, spec.meters / spec.capacityMeters));
        spec.baseFraction = spec.fraction;
      }
      presentationFlowRecords = body.flujos || {};
      mvRecordLiveHistory();
      for (const f of flowReadings) {
        const record = body.flujos && f.backendKey ? body.flujos[f.backendKey] : null;
        f.lps = record ? numberOrNull(record.lps) : null;
        f.connection = record && record.estado ? record.estado : 'sin_datos';
      }
      let pumpsChanged = !hasReceivedData;
      for (const p of pumpMeshes) {
        const oldActive = p.active;
        const group = body.bombas && body.bombas[p.group];
        const value = group && group.length > p.index ? group[p.index] : null;
        p.active = value === true ? true : value === false ? false : null;
        if (p.active !== oldActive) pumpsChanged = true;
      }
      if (pumpsChanged) rebuildPumpBatches();
      lastAtlas = -1;
      lastLevelsAtlas = -1;
      hasReceivedData = true;
      presentation.sourceTime = body.consultado || body.actualizado || '';
      presentation.sourceFresh = true;
      if (!mvAlertsState.received || !mvAlertsState.fresh || Date.now() - mvAlertsState.lastReview >= MV_ALERT_REVIEW_MS) {
        mvReviewAlerts(body);
      } else if (!mvAlertsState.fresh) {
        mvAlertsState.fresh = true;
        mvDrawAlerts();
        mvBuildMarkers();
      }
      presentationData();
      const current = tankSpecs.filter(s => s.state === 'actual' && Number.isFinite(s.meters)).length;
      setStatus(current + '/' + tankSpecs.length + ' lecturas actuales', 'ok');
      liveStatus.classList.toggle('partial', current !== tankSpecs.length);
      liveStatus.title = 'Última consulta · ' + (body.consultado || body.actualizado || 'Sin hora');
      mvTagRevision++;
    } catch (err) {
      if (mvAlertsState.fresh) {
        mvAlertsState.fresh = false;
        mvDrawAlerts();
        mvBuildMarkers();
      }
      setStatus(hasReceivedData ? 'Lecturas sin verificar' : 'Sin conexión', 'error');
      mvTagRevision++;
      presentation.sourceFresh = false;
      presentationData();
      lastAtlas = lastLevelsAtlas = -1;
      console.warn('Anillo TV 3D: no se recibieron datos actuales:', err.message);
    } finally {
      liveRequestActive = false;
      initialTelemetryResolved = true;
    }
  }

  const mvTags = presEl('mvTags'), mvBar = presEl('mvBar');
  const mvDirectory = presEl('mvDirectory'), mvBrowse = presEl('mvBrowse');
  const mvViews = [...mvBar.querySelectorAll('[data-map]')];
  const mvTankMenu = presEl('mvDirectoryList');
  const mvDrawers = presEl('controlsPanel');
  const mvNumLps = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });
  function mvTankStatus(s) {
    if (!hasReceivedData) return 'Sin datos';
    if (!presentation.sourceFresh) return 'Sin verificar';
    if (s.state === 'sin_comunicacion') return 'Sin comunicación';
    if (s.state !== 'actual' || !Number.isFinite(s.meters)) return 'Sin datos';
    return '';
  }
  function mvShowDirectory(open) {
    mvDirectory.hidden = !open;
    mvBrowse.setAttribute('aria-expanded', String(open));
    if (open) {
      mvAlertsOpen(false);
      mvCloseMenu();
      atvPanel(mvLayer === 'flows');
      mvUpdateDirectory();
    }
  }
  function mvCloseMenu() {
    if (mvDrawers.classList.contains('is-open')) presEl('mvMenu').click();
  }
  function mvSelectTank(i) {
    setSystemSelectorOpen(false);
    presEl('presentationPanel').classList.remove('mv-presentation-collapsed');
    presEl('presentationMobileCollapse').setAttribute('aria-expanded', 'true');
    presEl('presentationMobileCollapse').textContent = 'Reducir';
    mvShowDirectory(false);
    mvCloseMenu();
    mvLoopCancel();
    mvFlyToTank(i);
  }
  const mvDirectoryNodes = tankSpecs.map((spec, index) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span></span><small></small><b></b>';
    b.firstElementChild.textContent = shortNames[spec.name] || spec.name;
    b.addEventListener('click', () => mvSelectTank(index));
    mvTankMenu.appendChild(b);
    return b;
  });
  function mvUpdateDirectory() {
    atvRefreshRates();
    mvDirectoryNodes.forEach((b, index) => {
      const spec = tankSpecs[index], reason = mvTankStatus(spec);
      const a = mvAlertsEnabled && mvAlertsState.items.find(item => item.tank === spec.name && item.verified);
      b.children[1].textContent = reason || (a ? mvTypeLabels[a.type] : mvTrendDisplay(spec.delta));
      b.dataset.status = reason ? 'stale' : a ? a.type : 'ok';
      b.lastElementChild.textContent = !reason && Number.isFinite(spec.meters) ? spec.meters.toFixed(2) + ' m' : '—';
    });
  }
  mvBrowse.addEventListener('click', () => mvShowDirectory(mvDirectory.hidden));
  presEl('mvDirectoryClose').addEventListener('click', () => mvShowDirectory(false));
  presEl('mvMax').addEventListener('click', () => presEl('full').click());
  presEl('mvTour').addEventListener('click', () => {
    mvLoopCancel();
    mvIntroRelease();
    presEl('presentationToggle').click();
  });
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#mvDirectory,#mvBrowse')) mvShowDirectory(false);
    if (!e.target.closest('#mvAlerts') && mvAlertsState.open) mvAlertsOpen(false);
    if (!e.target.closest('#controlsPanel,#mvMenu,#mvPanoramaHeading')) mvCloseMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !mvDirectory.hidden) {
      mvShowDirectory(false);
      mvBrowse.focus();
    }
  });
  const framePicker = presEl('atvFrames');
  framePicker.parentElement.hidden = !mvWall;
  framePicker.value = String(mvWallGrid);
  framePicker.addEventListener('change', () => {
    mvWallGrid = Number(framePicker.value);
    document.documentElement.dataset.wallGrid = String(mvWallGrid);
    mvTagRevision++;
    try {
      const url = new URL(location.href);
      url.searchParams.set('videowall',mvWallGrid === 1 ? '1' : mvWallGrid + 'x' + mvWallGrid);
      history.replaceState(history.state,'',url);
    } catch (_) {   }
    mvCloseMenu();
  });
  const tankTab = presEl('atvTanks'), flowTab = presEl('atvRates'), ratesList = presEl('atvRatesList');
  tankTab.textContent += ' · ' + tankSpecs.length;
  flowTab.textContent += ' · ' + flowReadings.length;
  const atvRows = flowReadings.map(f => {
    const line = document.createElement('div');
    const name = document.createElement('span'), value = document.createElement('b');
    name.textContent = f.name;
    line.title = f.backendKey;
    line.append(name, value);
    ratesList.appendChild(line);
    return {line, value, f};
  });
  function atvRefreshRates() {
    for (const {line, value, f} of atvRows) {
      const fresh = presentation.sourceFresh && f.connection === 'actual' && Number.isFinite(f.lps);
      line.dataset.status = !fresh ? 'stale' : f.lps === 0 ? 'zero' : 'ok';
      value.textContent = fresh ? mvNumLps.format(f.lps) + ' L/s' :
        f.connection === 'sin_comunicacion' ? 'Sin comunicación' : Number.isFinite(f.lps) ? 'Sin verificar' : 'Sin lectura';
    }
  }
  function atvPanel(flows) {
    ratesList.hidden = !flows;
    mvTankMenu.hidden = flows;
    tankTab.setAttribute('aria-pressed',String(!flows));
    flowTab.setAttribute('aria-pressed',String(flows));
    mvDirectory.scrollTop = 0;
  }
  tankTab.addEventListener('click', () => atvPanel(false));
  flowTab.addEventListener('click', () => atvPanel(true));
  function mvChooseLayer(key) {
    mvLayer = key;
    state.labels = key === 'levels';
    state.levels = key === 'levels';
    state.flowLabels = key === 'flows';
    for (const [id, value] of [['labelsToggle', state.labels], ['levelsToggle', state.levels], ['flowLabelsToggle', state.flowLabels]]) {
      const b = presEl(id);
      b.classList.toggle('active', value);
      b.setAttribute('aria-pressed', String(value));
    }
    mvTagRevision++;
  }
  presEl('reset').addEventListener('click', () => {
    mvChooseLayer('levels');
    mvCloseMenu();
  });
  presEl('top').addEventListener('click', () => {
    mvChooseLayer('levels');
    mvCloseMenu();
  });
  for (const id of ['labelsToggle', 'levelsToggle', 'flowLabelsToggle']) {
    presEl(id).addEventListener('click', e => {
      mvLayer = 'custom';
      e.currentTarget.setAttribute('aria-pressed', String(e.currentTarget.classList.contains('active')));
      mvTagRevision++;
      const encendida = e.currentTarget.classList.contains('active');
      if (encendida && !mvSceneBusy() && !freeNavigationActive && !mvVistaArriba()) mvRegresarArriba();
    });
  }
  mvViews.forEach(button => button.addEventListener('click', () => {
    mvLoopCancel();
    mvIntroRelease();
    mvShowDirectory(false);
    presEl('reset').click();
    mvChooseLayer(button.dataset.map);
    mvCam.hold = performance.now() + 2100;
    if (mvLayer === 'landscape') {
      state.pitch = 1.28;
      state.yaw = 1.26;
      state.zoom = 1.03;
      state.target = [...fitPose(state.yaw, state.pitch).target];
    }
  }));
  presEl('spin').addEventListener('click', mvCloseMenu);
  mvChooseLayer('levels');

  const mvCardPool = [...tankSpecs, ...flowReadings, ...facilityLabels].map((item, index) => {
    const isTank = index < tankSpecs.length;
    const isPlant = index >= tankSpecs.length + flowReadings.length;
    const node = document.createElement(isTank ? 'button' : 'div');
    node.className = isPlant ? 'atv-plant' : isTank ? 'mv-tag' : 'mv-tag mv-flow-tag';
    node.hidden = true;
    node.innerHTML = '<span class="mv-tag-name"></span><span class="mv-tag-main"><b></b><small></small></span><span class="mv-tag-note"></span>';
    const leader = document.createElement('i');
    leader.className = 'mv-tether';
    leader.hidden = true;
    mvTags.append(leader, node);
    if (isTank) {
      node.type = 'button';
      node.addEventListener('click', () => mvSelectTank(index));
    }
    return { node, leader, isPlant, title: node.children[0], row: node.children[1],
      value: node.querySelector('b'), delta: node.querySelector('small'), note: node.children[2], isTank };
  });
  function mvFormatoLectura(tag) {
    const valor = tag.children[1].firstElementChild;
    const texto = valor.textContent;
    const dato = texto.match(/^([+−-]?[\d.,]+)(\s+(?:m|msnm|L\/s|kg\/cm²|%|m³))$/i);
    if (dato) {
      const unidad = document.createElement('span');
      unidad.className = 'mv-unit';
      unidad.textContent = dato[2];
      valor.replaceChildren(document.createTextNode(dato[1]), unidad);
    }
    tag.classList.toggle('mv-missing', (!texto || texto === '—') && !tag.lastElementChild.hidden);
    tag.classList.toggle('mv-verbal', /^[A-Za-zÁ-ú]/.test(texto));
  }
  function mvRefreshCards() {
    const showFlows = state.flowLabels;
    for (let i = 0; i < mvCardPool.length; i++) {
      const card = mvCardPool[i], n = card.node;
      card.w = card.h = 0;
      if (card.isPlant) {
        card.active = state.labels;
        card.priority = 4;
        card.title.textContent = facilityLabels[i-tankSpecs.length-flowReadings.length].name;
        card.row.hidden = card.note.hidden = true;
        continue;
      }
      const hide = card.isTank ? !state.labels && !state.levels : !showFlows;
      card.active = !hide;
      if (hide) continue;
      if (card.isTank) {
        const s = tankSpecs[i], reason = mvTankStatus(s);
        const alert = mvAlertsEnabled && mvAlertsState.items.find(a => a.tank === s.name && a.verified && mvAlertsState.fresh);
        const name = shortNames[s.name] || s.name;
        card.title.textContent = name.replace('NUEVA CASTILLA 3 ', 'N. CASTILLA 3 ').replace('RECTANGULAR', 'RECT.').replace('CIRCULAR','CIRC.');
        card.title.hidden = !state.labels;
        card.row.hidden = !state.levels;
        card.value.textContent = !reason && Number.isFinite(s.meters) ? s.meters.toFixed(2) + ' m' : '—';
        card.delta.textContent = !reason && Number.isFinite(s.delta) ? mvTrendDisplay(s.delta).replace(' m', '') : '';
        card.delta.dataset.direction = mvTrendDirection(s.delta) || '';
        card.note.textContent = reason || (alert ? (alert.type === 'obs' ? 'Observación' : mvTypeLabels[alert.type]) : '');
        card.note.hidden = !card.note.textContent;
        n.dataset.status = reason ? 'stale' : alert ? alert.type : 'ok';
        n.title = name + (s.hora ? ' · ' + s.hora : '') + ' · Abrir ficha';
        card.priority = reason || alert ? 0 : mvLayer === 'flows' && (vw < 700 || vh < 475) ? 3 : 1;
      } else {
        const j = i - tankSpecs.length, f = flowReadings[j];
        card.title.textContent = f.name;
        n.title = f.name;
        card.value.textContent = Number.isFinite(f.lps) ? mvNumLps.format(f.lps) + ' L/s' : '—';
        const old = !presentation.sourceFresh || f.connection !== 'actual' || !Number.isFinite(f.lps);
        if (old) card.value.textContent = '—';
        n.dataset.status = old ? 'stale' : f.lps === 0 ? 'zero' : 'ok';
        card.note.textContent = old ? (Number.isFinite(f.lps) ? 'Sin verificar' : 'Sin lectura') : '';
        card.note.hidden = !old;
        card.priority = 2;
      }
      mvFormatoLectura(n);
    }
  }
  function mvPlaceCards() {
    const wall = mvWallWide();
    const ratio = Math.min(vw / 1540, vh / 856);
    const scale = Math.max(.73,Math.min(1.95,ratio * (state.flowLabels ? .91 : 1.015)));
    mvTags.dataset.density = state.flowLabels ? 'flow' : tankSpecs.length>20 ? 'high' : 'normal';
    mvTags.style.setProperty('--scale', scale);
    const hud = presEl('mvHeader').getBoundingClientRect().bottom + (wall ? vh * .018 : 6);
    const foot = mvBar.getBoundingClientRect().top - Math.max(5,vh * .01);
    const margin = (state.flowLabels ? 4.1 : 5.75) * scale;
    const items = [], occupied = [], bodies = [];

    if (wall && mvWallGrid > 1) {
      const edge = Math.max(4, Math.round(Math.min(vw, vh) * .0075));
      for (let k = 1; k < mvWallGrid; k++) {
        const x = k * vw / mvWallGrid, y = k * vh / mvWallGrid;
        occupied.push({l:x-edge, r:x+edge, t:0, b:vh}, {l:0, r:vw, t:y-edge, b:y+edge});
      }
    }
    const badge = mvAlertBox.getBoundingClientRect();
    if (badge.top < foot && badge.width > 1) occupied.push({l:badge.left,r:badge.right,t:badge.top,b:badge.bottom});
    const motors = [];
    for (const group of pumpGroups) {
      for (const [x,z] of group.coords) {
        const high = projectPointToScreen(x, 3.04, z), low = projectPointToScreen(x, 1.4, z);
        if (!high || !low) continue;
        const w = 8 * scale;
        motors.push({l:high.x-w, r:high.x+w, t:high.y-w, b:low.y+w});
      }
    }
    for (let i = 0; i < mvCardPool.length; i++) {
      const c = mvCardPool[i], j = i - tankSpecs.length;
      const p = c.isPlant ? facilityLabels[j-flowReadings.length] : c.isTank ? tankLabels[i] : flowReadings[j];
      const pos = c.isTank || c.isPlant ? projectPointToScreen(p.x, p.y, p.z) :
        projectPointToScreen(p.x + p.dx / 25, 1.02, p.z + p.dy / 24.5);
      c.leader.hidden = true;
      if (!pos || pos.x < 0 || pos.x > vw || pos.y < hud - 30 || pos.y > foot + 30) {
        c.node.hidden = true;
        continue;
      }
      if (c.isTank) {
        const mid = projectPointToScreen(p.x, p.baseY, p.z);
        const side = projectPointToScreen(p.x + cameraRight[0] * p.radius, p.y, p.z + cameraRight[2] * p.radius);
        if (mid && side) {
          const radius = Math.abs(side.x - pos.x);
          bodies.push({l: pos.x - radius, r: pos.x + radius, t: pos.y - radius * .68, b: mid.y + radius * .52});
          c.cuerpo=bodies[bodies.length-1];
          c.radio=radius;
          pos.y -= Math.min(radius * .6, 36 * scale);
        }
      }
      if (!c.active) {c.node.hidden = true; continue;}
      c.node.hidden = false;
      items.push({c, pos, i});
    }

    for (const it of items) {
      it.w = it.c.w || (it.c.w = it.c.node.offsetWidth);
      it.h = it.c.h || (it.c.h = it.c.node.offsetHeight);
    }
    for (const b of motors) b.peso=98;
    const lista = items.map(({c,pos,w,h})=>({
      tag:c.node,leader:c.leader,x:pos.x,y:pos.y,w,h,rango:c.priority,
      cuerpo:c.cuerpo,radio:c.radio,separacion:c.isTank?11:9,inferior:c.isTank?26:4,
      grupo:c.isTank?0:c.isPlant?2:1
    }));
    mvColocaLecturas(lista,occupied,bodies.concat(motors),{
      ancho:vw,alto:vh,arriba:hud,abajo:foot,escala:scale,margen:margin,densa:state.flowLabels
    });
  }
  function mvColocaLecturas(lista, ocupados, cuerpos, limites) {
    const {ancho, alto, arriba, abajo, escala, margen, densa} = limites;
    const compacto = ancho < 850 || alto < 500;
    const borde = Math.max(4, Math.ceil(margen));
    const visibles = [];
    const cruce = (x,y,a,b,c,d) => (a-x)*(d-y)-(b-y)*(c-x);
    const dentro = (r,x,y,a,b) => {
      if (Math.max(x,a)<=r.l || Math.min(x,a)>=r.r || Math.max(y,b)<=r.t || Math.min(y,b)>=r.b) return false;
      if (x===a || y===b) return true;
      const dx=a-x, dy=b-y;
      const u=(r.l-x)/dx, v=(r.r-x)/dx, s=(r.t-y)/dy, t=(r.b-y)/dy;
      return Math.max(Math.min(u,v),Math.min(s,t),0)<Math.min(Math.max(u,v),Math.max(s,t),1);
    };
    const orden = (a,b) => (a.grupo||0)-(b.grupo||0) || (compacto ? a.rango-b.rango : 0) || a.y-b.y || a.x-b.x;
    lista.sort(orden);
    for (const p of lista) {
      const {x,y,w,h,tag,leader}=p;
      if (w>ancho-borde*2 || h>abajo-arriba) { tag.hidden=true;continue; }
      let elegido=null, costo=Infinity;
      const separacion = Math.max(5,p.separacion*escala);
      const limite = Math.min(Math.max(ancho,alto)*.36,(compacto ? 165 : densa ? 345 : 284)*escala);
      let espacio=margen;
      function prueba(cx,cy,sesgo) {
        const l = Math.round(Math.max(borde,Math.min(ancho-w-borde,cx-w*.5)));
        const t = Math.round(Math.max(arriba,Math.min(abajo-h,cy-h*.5)));
        const ax = Math.max(l,Math.min(l+w,x)), ay=Math.max(t,Math.min(t+h,y));
        const dx = Math.abs(l+w*.5-x), distancia = Math.hypot(ax-x,ay-y);
        if (distancia<Math.max(3,escala*4) || distancia>limite) return;
        let precio=distancia+sesgo*escala+dx*.19;
        if (p.meta) precio+=Math.hypot(l+w*.5-p.meta[0],t+h*.5-p.meta[1])*(p.peso||1.54);
        if (precio>=costo) return;
        const r={l:l-espacio,r:l+w+espacio,t:t-espacio,b:t+h+espacio};
        for(const q of ocupados) if(r.l<q.r && r.r>q.l && r.t<q.b && r.b>q.t)return;
        for(const a of lista) {
          if (a===p)continue;
          if (a.x>r.l && a.x<r.r && a.y>r.t && a.y<r.b) precio+=1700*escala;
          if(distancia>separacion*1.5 && Math.abs(cruce(x,y,ax,ay,a.x,a.y))<distancia*6*escala) {
            const avance=(ax-x)*(a.x-x)+(ay-y)*(a.y-y);
            if(avance>0 && avance<distancia*distancia)precio+=180*escala;
          }
          if(precio>=costo)return;
        }
        for (const q of cuerpos) {
          if(r.l>=q.r || r.r<=q.l || r.t>=q.b || r.b<=q.t)continue;
          const area=(Math.min(q.r,r.r)-Math.max(q.l,r.l))*(Math.min(q.b,r.b)-Math.max(q.t,r.t));
          precio+=(q.peso||290)*escala*area/Math.max(1,Math.min(w*h,(q.r-q.l)*(q.b-q.t)));
          if(precio>=costo)return;
        }
        const caja={l:l-1,r:l+w+1,t:t-1,b:t+h+1};
        for(const q of visibles) {
          if(dentro(q.caja,x,y,ax,ay) || dentro(caja,q.x,q.y,q.ax,q.ay)) precio+=335*escala;
          else if (cruce(x,y,ax,ay,q.x,q.y)*cruce(x,y,ax,ay,q.ax,q.ay)<0 &&
                   cruce(q.x,q.y,q.ax,q.ay,x,y)*cruce(q.x,q.y,q.ax,q.ay,ax,ay)<0) precio+=95*escala;
          if (precio>=costo)return;
        }
        if (precio<costo) {
          elegido={l,t,x,y,r,caja,ax,ay,distancia};
          costo=precio;
        }
      }
      if (p.meta) {
        const [mx,my]=p.meta;
        prueba(mx,my,0);
        for(const s of [-1,1]){
          prueba(mx+s*w*.22,my,2);
          prueba(mx,my+s*h*.42,3);
          prueba(mx+s*w*.52,my,5);
        }
      }
      for(const factor of [0,-.4,.4,-.84,.84]) {
        const m=x+factor*w, sesgo=Math.abs(factor)*7;
        prueba(m,y-separacion-h*.5,sesgo);
        prueba(m,y+separacion+h*.5,sesgo+(p.inferior||18));
        prueba(m,y-separacion-h*1.5-2*margen,sesgo+9);
        if (p.cuerpo) prueba(m,p.cuerpo.b+separacion+h*.5,sesgo+13);
      }
      for (const lado of [-1,1]) {
        const px=x+lado*((p.radio||0)+separacion+w*.5);
        for (const delta of [0,-.55,.55,-1.15,1.15]) prueba(px,y+h*delta,13+Math.abs(delta)*6);
      }
      if (costo>50*escala || !elegido) {
        for(let d=separacion+6*escala;d<=limite && d<costo;d+=Math.max(9*escala,h*.51)) {
          for(let j=0;j<16;j++) {
            const a=j*Math.PI/8;
            prueba(x+Math.cos(a)*(w*.5+d),y+Math.sin(a)*(h*.5+d),10+d*.04/escala);
          }
        }
      }
      if (!elegido) {
        espacio=1;
        for (const q of ocupados) {
          for(const a of [q.l-w*.5-2,q.r+w*.5+2,x]){
            for (const b of [q.t-h*.5-2,q.b+h*.5+2,y]) prueba(a,b,0);
          }
        }
      }
      if (!elegido) {tag.hidden=true;continue;}
      const {l,t,ax,ay,distancia}=elegido;
      ocupados.push(elegido.r);
      visibles.push(elegido);
      tag.style.transform='translate3d('+l+'px,'+t+'px,0)';
      leader.hidden=false;
      leader.style.width=distancia+'px';
      leader.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(ay-y,ax-x)+'rad)';
    }
  }
  const mvPuntosGuia = [[-30, 0, -17], [30, 0, -17], [-30, 0, 17], [30, 0, 17], [0, 0, 0]];
  const mvSeguimiento = { previa: null, instante: 0, movida: 0, quieta: false, presionado: false, colocada: null, medidas: null, vista: null, visible: null };
  canvas.addEventListener('pointerdown', () => {
    mvSeguimiento.presionado = true;
  });
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, () => {
    mvSeguimiento.presionado = false;
  }, true);
  let mvAgarre = null;
  mvTags.addEventListener('wheel', e => {
    e.preventDefault();
    canvas.dispatchEvent(new WheelEvent('wheel', e));
  }, { passive: false });
  mvTags.addEventListener('pointerdown', e => {
    mvAgarre = e;
  });
  mvTags.addEventListener('pointermove', e => {
    if (!mvAgarre || !e.buttons || e.pointerId !== mvAgarre.pointerId || Math.hypot(e.clientX - mvAgarre.clientX, e.clientY - mvAgarre.clientY) < 6) return;
    const inicio = mvAgarre;
    mvAgarre = null;
    canvas.dispatchEvent(new PointerEvent('pointerdown', inicio));
  });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => {
    mvAgarre = null;
  }, true);
  function mvCorrimiento(a, b, w, h) {
    let mayor = 0;
    for (const [x, y, z] of mvPuntosGuia) {
      const pa = a[3] * x + a[7] * y + a[11] * z + a[15], pb = b[3] * x + b[7] * y + b[11] * z + b[15];
      if (pa < 1 && pb < 1) continue;
      if (pa < 1 || pb < 1) return Infinity;
      const dx = (a[0] * x + a[4] * y + a[8] * z + a[12]) / pa - (b[0] * x + b[4] * y + b[8] * z + b[12]) / pb;
      const dy = (a[1] * x + a[5] * y + a[9] * z + a[13]) / pa - (b[1] * x + b[5] * y + b[9] * z + b[13]) / pb;
      mayor = Math.max(mayor, Math.hypot(dx * w * .5, dy * h * .5));
    }
    return mayor;
  }
  function mvCamaraQuieta(matriz, w, h) {
    const s = mvSeguimiento, ahora = performance.now();
    const lapso = Math.max(1, ahora - s.instante) / 1e3;
    if (!s.previa || mvCorrimiento(s.previa, matriz, w, h) / lapso > 1.5 || s.presionado && !s.quieta) s.movida = ahora;
    s.previa = Float32Array.from(matriz);
    s.instante = ahora;
    s.quieta = ahora - s.movida > 170;
    return s.quieta;
  }
  function mvAnotarMedidas(lista) {
    mvSeguimiento.medidas = lista.map(([activa, nodo]) => [!!activa, nodo.offsetWidth, nodo.offsetHeight]);
  }
  function mvMismoAcomodo(lista) {
    const antes = mvSeguimiento.medidas;
    return !!antes && antes.length === lista.length && lista.every(([activa, nodo], i) => {
      const [era, w, h] = antes[i];
      return era === !!activa && (!activa || nodo.hidden || Math.abs(nodo.offsetWidth - w) <= Math.max(6, w * .14) && Math.abs(nodo.offsetHeight - h) <= 3);
    });
  }
  function mvMostrarTarjetas(visible) {
    if (mvSeguimiento.visible === visible) return;
    mvSeguimiento.visible = visible;
    mvTags.classList.toggle('mv-oculta', !visible);
    mvTags.inert = !visible;
  }
  function mvCercaDe(yaw, pitch) {
    const giro = Math.atan2(Math.sin(state.yaw - yaw), Math.cos(state.yaw - yaw));
    return state.pitch <= pitch + .06 && Math.abs(giro) < .12;
  }
  function mvVistaCasa() {
    return [initial.yaw, initial.pitch];
  }
  function mvVistaArriba() {
    return isTopViewMode() || mvCercaDe(...mvVistaCasa());
  }
  function mvRegresarArriba() {
    topViewSelected = false;
    manualCameraDistance = null;
    [state.yaw, state.pitch] = mvVistaCasa();
    state.zoom = initial.zoom;
    state.target = [...fitPose(state.yaw, state.pitch).target];
    state.userPanned = false;
    mvCam.hold = performance.now() + 2100;
  }
  function mvUpdateOverlay(desiredEye) {
    const active = presentation.active, quieta = mvCamaraQuieta(vp, vw, vh);
    const auto = guidedTour.active || aroundOrbit.active || freeNavigationActive || isTopViewMode();
    mvSurface = !active && (!auto || isTopViewMode()) && (!mvIntro.on || mvBuildNow >= 4.6);
    const key = [mvLayer, active, auto, isTopViewMode(), mvSurface, mvIntro.on, mvAlertsEnabled, mvTagRevision, vw, vh].join('|');
    if (key !== mvBoardState) {
      mvBoardState = key;
      document.documentElement.classList.toggle('mv-inspecting', active);
      document.documentElement.classList.toggle('mv-on-map', mvSurface && (state.labels || state.levels || state.flowLabels));
      for (const b of mvViews) b.setAttribute('aria-pressed', String(!active && !auto && mvLayer === b.dataset.map));
      presEl('mvTour').setAttribute('aria-pressed', String(active));
      presEl('mvTour').querySelector('span').textContent = active ? 'Salir' : 'Recorrido';
      mvTags.hidden = !mvSurface;
      if (mvSurface) mvRefreshCards();
      if (!mvDirectory.hidden) mvUpdateDirectory();
      mvTagKey = '';
    }
    const llegando = Math.hypot(...minus(camera, desiredEye)) > .5;
    if (!mvSurface || !quieta || llegando || mvLabelFade < 1 || !mvVistaArriba()) return mvMostrarTarjetas(false);
    const pose = vw + '|' + vh;
    const lista = () => mvCardPool.map(c => [c.active, c.node]);
    if (pose !== mvSeguimiento.vista || mvCorrimiento(mvSeguimiento.colocada, vp, vw, vh) > 3 || !mvTagKey && !mvMismoAcomodo(lista())) {
      mvPlaceCards();
      mvSeguimiento.colocada = Float32Array.from(vp);
      mvSeguimiento.vista = pose;
      mvAnotarMedidas(lista());
    }
    mvTagKey = pose;
    mvMostrarTarjetas(true);
  }

  reloadRealData();
  setInterval(reloadRealData, TELEMETRY_POLL_MS);
  let cameraRight = [1, 0, 0];
  let vp = new Float32Array(16), camera = [0, 0, 0], vw = 1, vh = 1, last = performance.now(), elapsed = 0;
  const levelsUniform = new Float32Array(tankSpecs.length);
  const cameraUniform = new Float32Array(3);
  let dynamicQuality = 1, qualityElapsed = 0, qualityFrames = 0, qualityRecovery = 0, currentMeanFrame = 16.7, qualityLate = 0, qualityCeil = 1, qualityCeilAt = 0, qualityUpAt = 0, qualityReadyAt = 0, qualityFloorHits = 0;
  let mvResolucionFija=false;
  function mvDetalleQuieto() {
    return !mvSceneBusy() || (presentation.active && presentation.paused);
  }
  function mvResizeUltra() {
    mvResolucionFija = mvDetalleQuieto();
    const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight);
    const nativeDensity = Math.max(1, window.devicePixelRatio || 1);
    const pixels = width * height;
    const maximumDensity = Math.min(3, Math.sqrt(36e6 / pixels), maximumViewportDimensions[0] / width, maximumViewportDimensions[1] / height, maximumRenderbufferDimension / width, maximumRenderbufferDimension / height);
    const preferred = Math.max(nativeDensity, pixels >= 7e6 ? 1 : pixels >= 3e6 ? 1.25 : 1.5);
    const dpr = Math.max(.6, Math.min(maximumDensity, preferred * (mvResolucionFija ? 1 : Math.max(.82, dynamicQuality))) * mvMotionScale);
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    lastDisplayDensity = window.devicePixelRatio || 1;
    vw = width;
    vh = height;
  }
  function adaptQuality(frameMs) {
    if (frameMs <= 0 || frameMs > 1e3) return;
    const clock = performance.now();
    if (!document.documentElement.classList.contains('mv-scene-ready')) {
      qualityElapsed = 0;
      qualityFrames = 0;
      qualityLate = 0;
      return;
    }
    if (!qualityReadyAt) qualityReadyAt = clock;
    if (clock - qualityReadyAt < 2500) return;
    qualityElapsed += Math.min(frameMs, 200);
    qualityFrames++;
    if (frameMs > 24) qualityLate++;
    if (qualityElapsed < 1200) return;
    const meanFrame = qualityElapsed / Math.max(1, qualityFrames);
    const lateRatio = qualityLate / Math.max(1, qualityFrames);
    currentMeanFrame = currentMeanFrame * .5 + meanFrame * .5;
    if (qualityCeil < 1 && clock - qualityCeilAt > 300000) qualityCeil = 1;
    let nextQuality = dynamicQuality;
    if (meanFrame > 38) {
      nextQuality = dynamicQuality - .2;
    } else if (meanFrame > 26) {
      nextQuality = dynamicQuality - .12;
    } else if (meanFrame > 19.5) {
      nextQuality = dynamicQuality - .07;
    }
    if (nextQuality < dynamicQuality) {
      nextQuality = Math.max(mvQualityFloor, nextQuality);
      qualityRecovery = 0;
      if (clock - qualityUpAt < 12000) {
        qualityCeil = Math.max(mvQualityFloor, nextQuality);
        qualityCeilAt = clock;
      }
    } else if (meanFrame < 18 && lateRatio < .04 && dynamicQuality < qualityCeil) {
      qualityRecovery++;
      if (qualityRecovery >= 3) {
        nextQuality = Math.min(qualityCeil, dynamicQuality + .05);
        qualityRecovery = 0;
        qualityUpAt = clock;
      }
    } else {
      qualityRecovery = 0;
    }
    if (nextQuality <= mvQualityFloor + .001 && meanFrame > 30) {
      qualityFloorHits++;
      if (qualityFloorHits >= 3 && clock > mvHalfUntil) {
        mvHalfUntil = clock + 90000;
        qualityFloorHits = 0;
      }
    } else {
      qualityFloorHits = 0;
    }
    mvStrained = nextQuality < .999 || lateRatio > .12;
    qualityElapsed = 0;
    qualityFrames = 0;
    qualityLate = 0;
    if (Math.abs(nextQuality - dynamicQuality) > .001) {
      dynamicQuality = nextQuality;
      resize();
    }
  }
  let lastDisplayDensity = window.devicePixelRatio || 1, nextDisplayResolutionCheck = 0;
  const maximumViewportDimensions = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maximumRenderbufferDimension = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  function resize() {
    if (mvUltra) return mvResizeUltra();
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const mobile = Math.min(width, height) <= 600 && (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 600);
    const memory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : 4;
    const nativeDensity = Math.max(1, window.devicePixelRatio || 1);
    const pixels = width * height;
    const cap = mobile ? memory <= 2 ? 1 : 1.4 : 2.05;
    const maximumPixels = mobile ? 17e5 : mvWall ? 3840 * 2160 : memory >= 8 ? 155e5 : 12e6;
    const maximumDensity = Math.min(cap, Math.sqrt(maximumPixels / pixels), maximumViewportDimensions[0] / width, maximumViewportDimensions[1] / height, maximumRenderbufferDimension / width, maximumRenderbufferDimension / height);
    const preferredDensity = mobile || mvWall ? nativeDensity : Math.max(nativeDensity, pixels >= 55e5 ? 1 : pixels >= 3e6 ? 1.15 : 1.35);
    const minimumDensity = mobile ? .65 : Math.min(maximumDensity, Math.max(.78, nativeDensity * .76));
    const dpr = mvWall && !mobile ?
      Math.min(maximumDensity, nativeDensity) * Math.max(.7, dynamicQuality) * (mvMotionScale < 1 ? .86 : 1) :
      Math.max(.6, Math.min(maximumDensity, Math.max(minimumDensity, preferredDensity * dynamicQuality)) * mvMotionScale);
    const w = Math.max(1, Math.round(width * dpr));
    const h = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    lastDisplayDensity = window.devicePixelRatio || 1;
    vw = width;
    vh = height;
  }

  function mvGroundElevation(x,z) {
    return mvRelief > 0 ? -.048 + mvRelief * (terrainHeight(x,z) + .048) : -.048;
  }
  function keepCameraAboveTerrain(eye, look) {
    const maxRadius = 176;
    const radius = Math.hypot(eye[0], eye[2]);
    if (radius > maxRadius) {
      const scale = maxRadius / radius;
      eye[0] *= scale;
      eye[2] *= scale;
    }
    let requiredHeight = .9;
    for (let i = 3; i <= 12; i++) {
      const fraction = i / 12;
      const x = look[0] + (eye[0] - look[0]) * fraction;
      const z = look[2] + (eye[2] - look[2]) * fraction;
      const distance = mvRing(x, z);
      const clearance = distance > 70 ? 5 : distance > 49 ? 3 : 1.15;
      const floorHeight = mvGroundElevation(x, z) + clearance;
      requiredHeight = Math.max(requiredHeight, (floorHeight - look[1] * (1 - fraction)) / fraction);
    }
    eye[1] = Math.max(eye[1], requiredHeight);
  }
  const mvCam = { e: null, t: null, ve: [0, 0, 0], vt: [0, 0, 0], at: 0, hold: 0 };
  let mvDragAt = -1e9;
  for (const type of ['pointermove', 'touchmove', 'wheel']) window.addEventListener(type, event => {
    if (type === 'pointermove' && !event.buttons) return;
    const el = event.target;
    if (el && el.closest && el.closest('button, #controlsPanel, #presentationPanel, #mvAlerts, .mv-dh-plot')) return;
    mvDragAt = performance.now();
  }, { passive: true, capture: true });
  function mvCamSmooth(eye, look, now) {
    const dt = Math.min(.1, Math.max(0, (now - mvCam.at) / 1e3));
    mvCam.at = now;
    if (mvSceneBusy()) mvCam.hold = now + 1600;
    if (!mvCam.e || !dt || now >= mvCam.hold || now - mvDragAt < 350) {
      mvCam.e = [...eye];
      mvCam.t = [...look];
      mvCam.ve = [0, 0, 0];
      mvCam.vt = [0, 0, 0];
      return look;
    }
    const w = 3.4, steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps, rawY = eye[1];
    for (let s = 0; s < steps; s++) {
      for (const [p, v, goal] of [[mvCam.e, mvCam.ve, eye], [mvCam.t, mvCam.vt, look]]) {
        const a = [0, 1, 2].map(i => w * w * (goal[i] - p[i]) - 2 * w * v[i]);
        const size = Math.hypot(a[0], a[1], a[2]);
        if (size > 110 && a[0] * v[0] + a[1] * v[1] + a[2] * v[2] >= 0) for (let i = 0; i < 3; i++) a[i] *= 110 / size;
        for (let i = 0; i < 3; i++) v[i] += a[i] * h;
        const speed = Math.hypot(v[0], v[1], v[2]);
        if (speed > 48) for (let i = 0; i < 3; i++) v[i] *= 48 / speed;
        for (let i = 0; i < 3; i++) p[i] += v[i] * h;
      }
    }
    const floor = Math.min(rawY, mvGroundElevation(mvCam.e[0], mvCam.e[2]) + 1.4);
    if (mvCam.e[1] < floor) {
      mvCam.e[1] = floor;
      mvCam.ve[1] = Math.max(0, mvCam.ve[1]);
    }
    eye[0] = mvCam.e[0];
    eye[1] = mvCam.e[1];
    eye[2] = mvCam.e[2];
    return [...mvCam.t];
  }
  var mvTourLoop = false, mvLoopPending = false;
  const mvIntro = {
    on: !/[?&](intro|construccion)=0/i.test(location.search),
    t0: 0,
    cam: true,
    pose: null
  };
  function mvIntroTime(now) {
    if (!mvIntro.on) return 1e4;
    if (!mvIntro.t0) return 0;
    const t = (now - mvIntro.t0) / 1e3;
    if (t < 6.7) return t;
    mvIntro.on = false;
    mvIntro.cam = false;
    mvShadowDirty = true;
    if (mvLoopPending) setTimeout(mvLoopResume, 1400);
    return 1e4;
  }
  function mvTourToBuild() {
    stopGuidedTour(false);
    mvReplayBuild();
    mvLoopPending = true;
    presEl('spin').classList.add('active');
    presEl('spin').setAttribute('aria-pressed', 'true');
  }
  function mvLoopResume() {
    if (!mvLoopPending) return;
    mvLoopPending = false;
    if (presentation.active || aroundOrbit.active || guidedTour.active || freeNavigationActive || mvIntro.on) {
      presEl('spin').classList.toggle('active', guidedTour.active);
      return;
    }
    startGuidedTour();
  }
  function mvLoopCancel() {
    if (!mvLoopPending) return;
    mvLoopPending = false;
    if (!guidedTour.active) {
      presEl('spin').classList.remove('active');
      presEl('spin').setAttribute('aria-pressed', 'false');
    }
  }
  canvas.addEventListener('pointerdown', mvLoopCancel);
  canvas.addEventListener('wheel', mvLoopCancel, {
    passive: true
  });
  document.addEventListener('click', event => {
    if (!mvLoopPending || !event.target.closest) return;
    const button = event.target.closest('#controlsPanel button, #presentationPanel button');
    if (!button) return;
    const wasSpin = button.id === 'spin';
    mvLoopCancel();
    if (wasSpin) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }, true);
  function mvIntroRelease() {
    if (!mvIntro.cam) return;
    mvIntro.cam = false;
    if (mvIntro.pose && mvIntro.on) {
      state.yaw = mvIntro.pose.yaw;
      state.pitch = mvIntro.pose.pitch;
      state.dist = mvIntro.pose.dist;
    }
  }
  canvas.addEventListener('pointerdown', mvIntroRelease);
  canvas.addEventListener('wheel', mvIntroRelease, {
    passive: true
  });
  document.addEventListener('keydown', mvIntroRelease);
  function mvReplayBuild() {
    if (freeNavigationActive) setFreeNavigation(false);
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(false);
    document.getElementById('reset').click();
    mvIntro.on = true;
    mvIntro.cam = true;
    mvIntro.pose = null;
    mvIntro.t0 = performance.now();
    mvShadowDirty = true;
  }
  function render(now) {
    if (mvUltra && mvResolucionFija !== mvDetalleQuieto()) resize();
    if (now >= nextDisplayResolutionCheck) {
      nextDisplayResolutionCheck = now + 1200;
      if ((window.devicePixelRatio || 1) !== lastDisplayDensity || canvas.clientWidth !== vw || canvas.clientHeight !== vh) resize();
    }
    const frameMs = Math.max(0, now - last);
    last = now;
    if (document.hidden || graphicsContextLost) {
      qualityElapsed = 0;
      qualityFrames = 0;
      mvNextFrame(render);
      return;
    }
    if (!mvPaced || frameMs > 45) adaptQuality(frameMs);
    if (!presentation.active) clamp();
    const dt = Math.min(frameMs / 1e3, .05);
    mvBuildNow = mvIntroTime(now);
    const labelFade = mvBuildNow >= 900 ? 1 : Math.max(0, Math.min(1, (mvBuildNow - 4.6) / .9));
    if (labelFade !== mvLabelFade) {
      mvLabelFade = labelFade;
      mvAlertMarkers.style.opacity = labelFade < 1 ? String(labelFade) : '';
    }
    eveningBlend += (Number(eveningEnabled) - eveningBlend) * Math.min(1, dt * 2.3);
    tickGuidedTour(dt);
    tickPresentation(now, dt);
    tickAroundOrbit(dt);
    if (state.water) elapsed += dt * state.flowSpeed;
    for (let i = 0; i < tankSpecs.length; i++) levelsUniform[i] = tankSpecs[i].fraction;
    if (!presentation.active && !state.userPanned && !state.auto) {
      const optimal = fitPose(state.yaw, state.pitch);
      const mixCenter = Math.min(1, dt * 11);
      for (let i = 0; i < 3; i++) state.target[i] += (optimal.target[i] - state.target[i]) * mixCenter;
    }
    const desiredDistance = presentation.active ? presentation.dist : guidedTour.active && state.auto ? guidedTour.dist : aroundOrbit.active ? fitDistanceFromTarget(state.yaw, state.pitch, state.target) * aroundOrbit.zoomScale : manualCameraDistance !== null ? manualCameraDistance * state.zoom : fitDistanceFromTarget(state.yaw, state.pitch, state.target) * state.zoom;
    const rate = desiredDistance > state.dist ? 7.5 : 6.8;
    state.dist += (desiredDistance - state.dist) * Math.min(1, dt * (aroundOrbit.active ? 2.7 : presentation.active ? 10 : guidedTour.active && state.auto ? 5.2 : rate));
    const sp = Math.sin(state.pitch), cp = Math.cos(state.pitch);
    let viewTarget = presentation.active ? state.target : [state.target[0], Math.max(.6, state.target[1]), state.target[2]];
    camera = plus(viewTarget, [state.dist * sp * Math.cos(state.yaw), state.dist * cp, state.dist * sp * Math.sin(state.yaw)]);
    if (camera[1] < .85) camera[1] = .85;
    if (presentation.active || guidedTour.active) {
      for (const p of tankLabels) {
        if (camera[1] > p.baseY + p.height + 1) continue;
        const dx = camera[0] - p.x, dz = camera[2] - p.z;
        const distance = Math.hypot(dx, dz);
        const clearance = p.wallRadius + .68;
        if (distance < clearance) {
          const scale = clearance / Math.max(1e-4, distance);
          camera[0] = p.x + dx * scale;
          camera[2] = p.z + dz * scale;
        }
      }
    }
    if (mvIntro.cam && mvIntro.on && !presentation.active && !guidedTour.active && !aroundOrbit.active) {
      const k = Math.min(1, mvBuildNow / 6.3), u = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2, r = 1 - u;
      const pose = {
        yaw: state.yaw - 1.2 * r,
        pitch: state.pitch + (.3 - state.pitch) * r,
        dist: state.dist * (1 + 1.25 * r)
      };
      mvIntro.pose = pose;
      const ip = Math.sin(pose.pitch), ic = Math.cos(pose.pitch);
      camera = plus(viewTarget, [pose.dist * ip * Math.cos(pose.yaw), pose.dist * ic, pose.dist * ip * Math.sin(pose.yaw)]);
    }
    if (!presentation.active && !guidedTour.active) keepCameraAboveTerrain(camera, viewTarget);
    if (guidedTour.active && guidedTour.eye && guidedTour.look && !presentation.active) {
      camera = [...guidedTour.eye];
      viewTarget = [...guidedTour.look];
      camera[1] = Math.max(camera[1], mvGroundElevation(camera[0], camera[2]) + 2.5);
    }
    const desiredEye = camera.slice();
    viewTarget = mvCamSmooth(camera, viewTarget, now);

    const closeShot = presentation.active || (guidedTour.active && guidedTour.phase === 'route');
    const near = 1 - smoothTerrain(16, 33, Math.hypot(...minus(camera, viewTarget)));

    const returning = !mvIntro.on && !aroundOrbit.active && now < mvCam.hold;
    const relief = mvIntro.on ? 0 : closeShot ? near
      : returning ? Math.min(near, Math.max(0, mvRelief - dt * 2.8)) : 0;
    if (relief !== mvRelief) {
      mvRelief = relief;
      mvShadowDirty = true;
    }
    vp.set(matMul(perspective(44 * Math.PI / 180, vw / vh, .15, 4e3), lookAt(camera, viewTarget, [0, 1, 0])));
    {
      const fx = viewTarget[0] - camera[0], fz = viewTarget[2] - camera[2], fl = Math.hypot(fx, fz) || 1;
      cameraRight = [-fz / fl, 0, fx / fl];
    }
    mvRenderShadowMap(now, () => {
      const pumpMesh = isTopViewMode() ? superiorPumpBuffers[0] : livePumpBuffers[0];
      bindBuffer(buffers[0]);
      gl.drawArrays(gl.TRIANGLES, 0, buffers[0].count);
      if (pumpMesh.count) {
        bindBuffer(pumpMesh);
        gl.drawArrays(gl.TRIANGLES, 0, pumpMesh.count);
      }
      bindBuffer(pipeBuffers[0]);
      gl.drawArrays(gl.TRIANGLES, 0, pipeBuffers[0].count);
      bindBuffer(buffers[1]);
      gl.drawArrays(gl.TRIANGLES, 0, buffers[1].count);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(.63, .74, .82, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, turfTexture);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, forestTexture);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(program);
    gl.uniformMatrix4fv(loc.vp, false, vp);
    cameraUniform.set(camera);
    gl.uniform3fv(loc.cam, cameraUniform);
    gl.uniform1f(loc.relief, mvRelief);
    gl.uniform1f(loc.time, elapsed);
    gl.uniform1fv(loc.levels, levelsUniform);
    gl.uniform1f(loc.anim, 1);
    if (loc.evening !== null) gl.uniform1f(loc.evening, eveningBlend);
    if (loc.buildT) gl.uniform1f(loc.buildT, mvBuildNow);
    mvBindProUniforms();
    if (loc.terrainDetail !== null) gl.uniform1f(loc.terrainDetail, dynamicQuality >= .7 && currentMeanFrame < 29 ? 1 : 0);
    function drawPumps(part) {
      const mesh = isTopViewMode() ? superiorPumpBuffers[part] : livePumpBuffers[part];
      if (mesh.count) {
        bindBuffer(mesh);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    bindBuffer(buffers[0]);
    gl.drawArrays(gl.TRIANGLES, 0, buffers[0].count);
    drawPumps(0);
    bindBuffer(pipeBuffers[0]);
    gl.drawArrays(gl.TRIANGLES, 0, pipeBuffers[0].count);
    renderSky(camera, viewTarget, now * .001, vw / vh);
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    bindBuffer(buffers[1]);
    gl.drawArrays(gl.TRIANGLES, 0, buffers[1].count);
    drawPumps(1);
    bindBuffer(pipeBuffers[1]);
    gl.drawArrays(gl.TRIANGLES, 0, pipeBuffers[1].count);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    bindBuffer(buffers[2]);
    gl.drawArrays(gl.TRIANGLES, 0, buffers[2].count);
    drawPumps(2);
    bindBuffer(pipeBuffers[2]);
    gl.drawArrays(gl.TRIANGLES, 0, pipeBuffers[2].count);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    mvUpdateOverlay(desiredEye);
    if (!mvSurface && !(presentation.active && presentationUi.visible)) {
      if (!presentation.active && state.levels) renderExternalWalls(now);
      renderWorldLabels(now);
    }
    mvPositionMarkers();
    if (!document.documentElement.classList.contains('mv-scene-ready') && initialTelemetryResolved && (skyAssetSettled || !skyProgram)) {
      document.documentElement.classList.add('mv-scene-ready');
      if (mvIntro.on && !mvIntro.t0) mvIntro.t0 = now;
    }
    mvNextFrame(render);
  }
  function clamp() {
    state.pitch = Math.max(.12, Math.min(freeNavigationActive ? 1.48 : 1.48, state.pitch));
    state.zoom = Math.max(freeNavigationActive ? .1 : .32, Math.min(freeNavigationActive ? 5 : 2.4, state.zoom));
  }
  function orbit(dx, dy) {
    topViewSelected = false;
    state.yaw -= dx * .006;
    state.pitch -= dy * .006;
    clamp();
  }
  function pan(dx, dy) {
    if (!presentation.active) state.userPanned = true;
    const sp = Math.sin(state.yaw), cp = Math.cos(state.yaw), horizontal = [-sp, 0, cp], right = mul(horizontal, -1), sens = state.dist * .00125;
    state.target = plus(state.target, plus(mul(right, dx * sens), [0, dy * sens, 0]));
    state.target[0] = Math.max(-32, Math.min(32, state.target[0]));
    state.target[1] = Math.max(.6, Math.min(12, state.target[1]));
    state.target[2] = Math.max(-23, Math.min(23, state.target[2]));
  }
  function freeMove(dx, dy) {
    state.userPanned = true;
    const yaw = state.yaw;
    const distanceScale = Math.max(3.5, state.dist) * .0013;
    const verticalScale = Math.max(.35, Math.abs(Math.cos(state.pitch)));
    const horizontal = dx * distanceScale;
    const depth = dy * distanceScale / verticalScale;
    state.target[0] += -Math.sin(yaw) * horizontal - Math.cos(yaw) * depth;
    state.target[2] += Math.cos(yaw) * horizontal - Math.sin(yaw) * depth;
    state.target[0] = Math.max(freeMoveBounds.minX, Math.min(freeMoveBounds.maxX, state.target[0]));
    state.target[2] = Math.max(freeMoveBounds.minZ, Math.min(freeMoveBounds.maxZ, state.target[2]));
  }
  function freeHeight(dy) {
    state.userPanned = true;
    state.target[1] = Math.max(.6, Math.min(35, state.target[1] + dy * Math.max(3.5, state.dist) * .0013));
  }
  let dragging = false, lastX = 0, lastY = 0, mode = 'orbit', pointers = new Map, prevTouch = null, downPoint = null;
  function navigationModeForPointer(e) {
    if (!freeNavigationActive) return e.button === 2 || e.shiftKey ? 'pan' : 'orbit';
    if (e.button === 1) return 'height';
    const alternative = e.button === 2 || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey;
    return freeNavigationMode === 'rotate' !== alternative ? 'orbit' : 'free-pan';
  }
  mvMotionResize = resize;
  canvas.addEventListener('pointermove', e => {
    if (e.buttons) mvMotionStart();
  }, {
    passive: true
  });
  canvas.addEventListener('wheel', mvMotionStart, {
    passive: true
  });
  canvas.addEventListener('touchmove', mvMotionStart, {
    passive: true
  });
  let mvPressPose = null;
  canvas.addEventListener('pointerdown', e => {
    mvPressPose = presentation.active ? {
      yaw: state.yaw,
      pitch: state.pitch,
      target: [...state.target],
      dist: presentation.dist
    } : null;
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(true);
    if (freeNavigationActive && (e.button === 2 || e.button === 1)) e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    lastX = e.clientX;
    lastY = e.clientY;
    downPoint = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      dragged: false
    };
    dragging = true;
    mode = navigationModeForPointer(e);
    canvas.classList.add('dragging');
    if (freeNavigationActive) canvas.style.cursor = mode === 'orbit' ? 'move' : 'grabbing';
    prevTouch = null;
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const old = pointers.get(e.pointerId);
    if (downPoint && Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y) > 5) downPoint.dragged = true;
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });
    const arr = [...pointers.values()];
    if (aroundOrbit.active) {
      if (arr.length >= 2) {
        const d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        if (prevTouch) adjustAroundOrbitZoom(Math.exp((prevTouch.d - d) * .007));
        prevTouch = {
          d: d
        };
      } else if (dragging) {
        const dx = e.clientX - old.x, dy = e.clientY - old.y;
        if (mode === 'pan' || e.shiftKey) pan(dx, dy); else adjustAroundOrbitPitch(dy);
        prevTouch = null;
      } else prevTouch = null;
      return;
    }
    if (arr.length >= 2) {
      const d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y), cx = (arr[0].x + arr[1].x) / 2, cy = (arr[0].y + arr[1].y) / 2;
      if (prevTouch) {
        state.zoom *= Math.exp((prevTouch.d - d) * .007);
        (freeNavigationActive ? freeMove : pan)(cx - prevTouch.cx, cy - prevTouch.cy);
        clamp();
      }
      prevTouch = {
        d: d,
        cx: cx,
        cy: cy
      };
    } else if (dragging) {
      const dx = e.clientX - old.x, dy = e.clientY - old.y;
      if (freeNavigationActive) {
        if (mode === 'orbit') orbit(dx, dy); else if (mode === 'height') freeHeight(dy); else freeMove(dx, dy);
      } else if (mode === 'pan' || e.shiftKey) pan(dx, dy); else orbit(dx, dy);
    }
  });
  function mvPickTank(x, y) {
    const rect = canvas.getBoundingClientRect();
    const sx = (x - rect.left) * vw / Math.max(1, rect.width), sy = (y - rect.top) * vh / Math.max(1, rect.height);
    let best = -1, bestDepth = Infinity;
    for (let i = 0; i < tankLabels.length; i++) {
      const p = tankLabels[i];
      const top = projectPointToScreen(p.x, p.baseY + p.height + .3, p.z);
      const bottom = projectPointToScreen(p.x, p.baseY, p.z);
      if (!top || !bottom) continue;
      const side = projectPointToScreen(p.x + cameraRight[0] * p.wallRadius, p.baseY + p.height * .5, p.z + cameraRight[2] * p.wallRadius);
      const mid = projectPointToScreen(p.x, p.baseY + p.height * .5, p.z);
      if (!side || !mid) continue;
      const rx = Math.max(14, Math.hypot(side.x - mid.x, side.y - mid.y) * 1.08);
      const y0 = Math.min(top.y, bottom.y) - 8, y1 = Math.max(top.y, bottom.y) + rx * .35;
      const cx = top.x + (bottom.x - top.x) * Math.max(0, Math.min(1, (sy - top.y) / ((bottom.y - top.y) || 1)));
      if (sy < y0 || sy > y1 || Math.abs(sx - cx) > rx) continue;
      if (mid.w < bestDepth) {
        bestDepth = mid.w;
        best = i;
      }
    }
    return best;
  }
  function mvFlyToTank(index, fromPose) {
    if (!tankSpecs[index]) return;
    mvIntroRelease();
    mvAlertsOpen(false);
    if (!presentation.active) startPresentation();
    if (!presentationUi.visible) setPresentationInfoVisible(true,false);
    if (fromPose) {
      state.yaw = fromPose.yaw;
      state.pitch = fromPose.pitch;
      state.target = [...fromPose.target];
      state.dist = fromPose.dist;
    }
    presentationJumpToTank(index);
    presentation.paused = true;
    const pause = document.getElementById('presentationPause');
    if (pause) pause.textContent = 'Reanudar';
  }
  function up(e) {
    if (e.type === 'pointerup' && downPoint && downPoint.id === e.pointerId && !downPoint.dragged && pointers.size === 1 && !freeNavigationActive && !aroundOrbit.active && e.button === 0) {
      const hit = mvPickTank(e.clientX, e.clientY);
      if (hit >= 0) mvFlyToTank(hit, mvPressPose);
    }
    pointers.delete(e.pointerId);
    if (!pointers.size) {
      dragging = false;
      canvas.classList.remove('dragging');
      updateFreeNavigationControls();
    }
    prevTouch = null;
    downPoint = null;
  }
  canvas.addEventListener('pointerup', up);
  let mvHoverAt = 0, mvHoverOn = false;
  canvas.addEventListener('pointermove', e => {
    if (e.buttons || dragging || freeNavigationActive || aroundOrbit.active || e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - mvHoverAt < 90) return;
    mvHoverAt = now;
    const over = mvPickTank(e.clientX, e.clientY) >= 0;
    if (over !== mvHoverOn) {
      mvHoverOn = over;
      canvas.style.cursor = over ? 'pointer' : '';
    }
  }, {
    passive: true
  });
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('lostpointercapture', up);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (aroundOrbit.active) {
      adjustAroundOrbitZoom(Math.exp(e.deltaY * .001));
      return;
    }
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(true);
    state.zoom *= Math.exp(e.deltaY * .001);
    clamp();
  }, {
    passive: false
  });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.getElementById('reset').addEventListener('click', () => {
    if (freeNavigationActive) setFreeNavigation(false);
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(false);
    manualCameraDistance = null;
  });
  document.getElementById('reset').addEventListener('click', () => {
    topViewSelected = false;
    state.yaw = initial.yaw;
    state.pitch = initial.pitch;
    state.zoom = initial.zoom;
    state.target = [...fitPose(state.yaw, state.pitch).target];
    state.userPanned = false;
    state.auto = false;
    document.getElementById('spin').classList.remove('active');
  });
  document.getElementById('top').addEventListener('click', () => {
    if (freeNavigationActive) setFreeNavigation(false);
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(false);
    manualCameraDistance = null;
  });
  document.getElementById('top').addEventListener('click', () => {
    topViewSelected = true;
    state.yaw = atvPortrait ? 0 : Math.PI / 2;
    state.pitch = .45;
    state.zoom = initial.zoom;
    state.target = [...fitPose(state.yaw, state.pitch).target];
    state.userPanned = false;
    state.auto = false;
    document.getElementById('spin').classList.remove('active');
  });
  document.getElementById('zoomIn').addEventListener('click', () => {
    if (aroundOrbit.active) {
      adjustAroundOrbitZoom(.84);
      return;
    }
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(true);
    state.zoom *= .84;
    clamp();
  });
  document.getElementById('zoomOut').addEventListener('click', () => {
    if (aroundOrbit.active) {
      adjustAroundOrbitZoom(1.19);
      return;
    }
    if (presentation.active) stopPresentation();
    if (guidedTour.active) stopGuidedTour(true);
    state.zoom *= 1.19;
    clamp();
  });
  document.getElementById('spin').addEventListener('click', () => {
    if (aroundOrbit.active) stopAroundOrbit(true);
    if (guidedTour.active) stopGuidedTour(true); else startGuidedTour();
  });
  document.getElementById('water').addEventListener('click', e => {
    state.water = !state.water;
    e.currentTarget.classList.toggle('active', state.water);
    e.currentTarget.lastChild.textContent = state.water ? 'Agua animada' : 'Agua pausada';
  });
  document.getElementById('flowSpeed').addEventListener('click', e => {
    state.flowSpeed = state.flowSpeed === 1 ? 2 : state.flowSpeed === 2 ? 3 : 1;
    e.currentTarget.textContent = 'Velocidad visual ×' + state.flowSpeed;
  });
  document.getElementById('flowLabelsToggle').addEventListener('click', e => {
    state.flowLabels = !state.flowLabels;
    e.currentTarget.classList.toggle('active', state.flowLabels);
  });
  document.getElementById('levelsToggle').addEventListener('click', e => {
    state.levels = !state.levels;
    e.currentTarget.classList.toggle('active', state.levels);
  });
  document.getElementById('labelsToggle').addEventListener('click', e => {
    state.labels = !state.labels;
    e.currentTarget.classList.toggle('active', state.labels);
  });
  document.getElementById('full').addEventListener('click', async () => {
    const target = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) await Promise.resolve(exit.call(document)).catch(() => {});
    } else {
      const enter = target.requestFullscreen || target.webkitRequestFullscreen;
      if (enter) await Promise.resolve(enter.call(target)).catch(() => {});
    }
  });
  document.addEventListener('keydown', e => {
    if (!presentation.active) return;
    if (e.target.closest?.('select, input, textarea')) return;
    if (e.key === 'Escape' && (!mvDirectory.hidden || mvAlertsState.open || !systemSelectorPanel.hidden || mvDrawers.classList.contains('is-open'))) return;
    if (e.key === 'Escape') {
      stopPresentation();
      e.preventDefault();
    } else if (e.key.toLowerCase() === 'i' && presentation.active) {
      setPresentationInfoVisible(!presentationUi.visible);
      e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      presentationJump(presentationPosition() + 1);
      e.preventDefault();
    } else if (e.key === 'ArrowLeft') {
      presentationJump(presentationPosition() - 1);
      e.preventDefault();
    } else if (e.key === ' ') {
      presentation.paused = !presentation.paused;
      presEl('presentationPause').textContent = presentation.paused ? 'Continuar' : 'Pausar';
      e.preventDefault();
    }
  }, true);
  document.addEventListener('keydown', e => {
    if (presentation.active || e.target.closest?.('select, input, textarea')) return;
    if (guidedTour.active && (e.key.toLowerCase() === 'r' || e.key === '+' || e.key === '=' || e.key === '-' || e.key.startsWith('Arrow'))) stopGuidedTour(true);
    if (aroundOrbit.active && (e.key === '+' || e.key === '=' || e.key === '-')) {
      e.preventDefault();
      adjustAroundOrbitZoom(e.key === '-' ? 1.12 : .88);
      return;
    }
    if (aroundOrbit.active && (e.key.toLowerCase() === 'r' || e.key.startsWith('Arrow'))) stopAroundOrbit(true);
    if (e.key.toLowerCase() === 'r') document.getElementById('reset').click();
    if (e.key.toLowerCase() === 'f') document.getElementById('full').click();
    if (e.key === '+' || e.key === '=') state.zoom *= .88;
    if (e.key === '-') state.zoom *= 1.12;
    if (e.key === 'ArrowLeft') {
      topViewSelected = false;
      state.yaw += .08;
    }
    if (e.key === 'ArrowRight') {
      topViewSelected = false;
      state.yaw -= .08;
    }
    if (e.key === 'ArrowUp') {
      topViewSelected = false;
      state.pitch -= .08;
    }
    if (e.key === 'ArrowDown') {
      topViewSelected = false;
      state.pitch += .08;
    }
    clamp();
  });
  window.addEventListener('resize', () => {
    presentationAngleCache.clear();
    const portrait = innerWidth < innerHeight * .82;
    if (atvPortrait !== portrait) {
      const wasHome = Math.abs(state.yaw - initial.yaw) < .02 && Math.abs(state.pitch - initial.pitch) < .02;
      atvPortrait = portrait;
      initial.yaw = atvPortrait ? 0 : Math.PI / 2;
      initial.pitch = atvPortrait ? .4 : .72;
      if (!mvSceneBusy() && !state.userPanned && (wasHome || topViewSelected)) {
        state.yaw = initial.yaw;
        state.pitch = topViewSelected ? .45 : initial.pitch;
      }
    }
    resize();
  });
  if (typeof ResizeObserver !== 'undefined') {
    const sceneObserver = new ResizeObserver(() => {
      presentationAngleCache.clear();
      resize();
    });
    sceneObserver.observe(canvas);
  }
  resize();
  const initialFrame = fitPose(state.yaw, state.pitch);
  state.target = [...initialFrame.target];
  state.dist = initialFrame.dist * state.zoom;
  mvNextFrame(render);
})();

(function () {
  const toggle = document.getElementById('controlsToggle');
  const launcher = document.getElementById('mvMenu');
  const panel = document.getElementById('controlsPanel');
  const dock = document.getElementById('controlsDock');
  if (!launcher || !panel || !dock) return;
  function placePanel() {
    const top = document.getElementById('mvBar').getBoundingClientRect().top;
    dock.style.setProperty('--mv-menu-bottom', Math.ceil(window.innerHeight - top + 10) + 'px');
  }
  function setOpen(open) {
    placePanel();
    if (open) {
      document.getElementById('mvDirectoryClose').click();
      document.getElementById('mvAlertsClose').click();
    }
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    launcher.setAttribute('aria-expanded', String(open));
    launcher.title = open ? 'Ocultar controles' : 'Mostrar controles';
    launcher.classList.toggle('is-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Ocultar controles' : 'Mostrar controles');
    }
    if (!open) panel.querySelectorAll('button').forEach(b => {
      if (b === document.activeElement) b.blur();
    });
  }
  setOpen(false);
  launcher.addEventListener('click', () => setOpen(launcher.getAttribute('aria-expanded') !== 'true'));
  window.addEventListener('resize', placePanel);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) {
      setOpen(false);
      launcher.focus();
    }
  });
})();

(function () {
  const root = document.documentElement;
  const heading = document.getElementById('mvPanoramaHeading');
  const panel = document.getElementById('controlsPanel');
  if (!heading || !panel) return;
  function setBar(open) {
    root.classList.toggle('mv-bar-open', open);
    heading.setAttribute('aria-expanded', String(open));
    heading.title = open ? 'Ocultar opciones' : 'Mostrar opciones';
    heading.setAttribute('aria-label', heading.title + ' de Anillo TV');
    if (!open) {
      if (panel.classList.contains('is-open')) document.getElementById('mvMenu').click();
      document.getElementById('mvDirectoryClose').click();
    }
  }
  heading.addEventListener('click', () => setBar(!root.classList.contains('mv-bar-open')));
  heading.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setBar(!root.classList.contains('mv-bar-open'));
    }
  });
  setBar(false);
})();

(function () {
  const heading = document.getElementById('mvPanoramaHeading');
  const dateLine = document.querySelector('.mv-panorama-date-line');
  const control = document.getElementById('dateTimeVisibilityToggle');
  const controlText = document.getElementById('mvDateTimeControlText');
  if (!heading || !dateLine || !control || !controlText) return;
  const storageKey = 'telemetria_anillo_tv_3d_fecha_hora_v1' + (document.documentElement.dataset.wallGrid ? '_wall' : '');
  function setVisible(visible, persist) {
    dateLine.hidden = !visible;
    heading.classList.toggle('mv-datetime-hidden', !visible);
    control.classList.toggle('active', visible);
    control.setAttribute('aria-pressed', String(visible));
    controlText.textContent = visible ? 'Fecha y hora: activadas' : 'Fecha y hora: desactivadas';
    control.title = visible ? 'Ocultar fecha y hora' : 'Mostrar fecha y hora';
    if (persist) {
      try {
        localStorage.setItem(storageKey, visible ? '1' : '0');
      } catch (error) { }
    }
  }
  let visible = true;
  try {
    visible = localStorage.getItem(storageKey) !== '0';
  } catch (error) { }
  setVisible(visible, false);
  control.addEventListener('click', () => setVisible(dateLine.hidden, true));
})();

(function () {
  const panel = document.getElementById('presentationPanel');
  const collapse = document.getElementById('presentationMobileCollapse');
  if (!panel || !collapse) return;
  function setCollapsed(collapsed) {
    panel.classList.toggle('mv-presentation-collapsed', collapsed);
    collapse.setAttribute('aria-expanded', String(!collapsed));
    collapse.textContent = collapsed ? 'Ampliar' : 'Reducir';
    collapse.title = collapsed ? 'Ampliar ficha de presentación' : 'Reducir ficha de presentación';
  }
  collapse.addEventListener('click', () => setCollapsed(!panel.classList.contains('mv-presentation-collapsed')));
  document.getElementById('presentationToggle')?.addEventListener('click', () => setCollapsed(false));
})();
