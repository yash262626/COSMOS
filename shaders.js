/* COSMOS — GLSL materials */
(function (C) {
  'use strict';
  const SH = C.sh = {};
  C.U = { sunPos: { value: new THREE.Vector3() }, time: { value: 0 }, pxScale: { value: 800 } };

  const NOISE = `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  float fbm(vec3 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*snoise(p); p*=2.03; a*=0.5;} return s; }
  float fbm3(vec3 p){ float s=0.0,a=0.5; for(int i=0;i<3;i++){ s+=a*snoise(p); p*=2.07; a*=0.5;} return s; }
  `;
  SH.NOISE = NOISE;

  const surfVert = `
  varying vec3 vN; varying vec3 vP; varying vec2 vUv; varying vec3 vObj;
  void main(){ vUv=uv; vObj=position; vec4 wp=modelMatrix*vec4(position,1.0); vP=wp.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*wp; }`;

  /* Generic lit planet */
  SH.planet = (map, atmo, atmoK, ambient) => new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uSunPos: C.U.sunPos, uAtmo: { value: new THREE.Color().fromArray(atmo || [0.6, 0.7, 1]) }, uAtmoK: { value: atmoK || 0 }, uAmb: { value: ambient == null ? 0.018 : ambient } },
    vertexShader: surfVert,
    fragmentShader: `
    uniform sampler2D map; uniform vec3 uSunPos; uniform vec3 uAtmo; uniform float uAtmoK; uniform float uAmb;
    varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){
      vec3 n=normalize(vN); vec3 L=normalize(uSunPos-vP); vec3 V=normalize(cameraPosition-vP);
      float ndl=dot(n,L);
      vec3 tex=texture2D(map,vUv).rgb;
      float diff=smoothstep(-0.05,1.0,ndl);
      vec3 col=tex*(diff*1.15+uAmb);
      float fres=pow(1.0-max(dot(n,V),0.0),2.5);
      col+=uAtmo*fres*uAtmoK*smoothstep(-0.25,0.6,ndl);
      gl_FragColor=vec4(col,1.0);
    }`
  });

  /* Earth: day/night, ocean glint, city lights, rim haze */
  SH.earth = (day, night, spec) => new THREE.ShaderMaterial({
    uniforms: { dayMap: { value: day }, nightMap: { value: night }, specMap: { value: spec }, uSunPos: C.U.sunPos },
    vertexShader: surfVert,
    fragmentShader: `
    uniform sampler2D dayMap, nightMap, specMap; uniform vec3 uSunPos;
    varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){
      vec3 n=normalize(vN); vec3 L=normalize(uSunPos-vP); vec3 V=normalize(cameraPosition-vP);
      float ndl=dot(n,L);
      vec3 day=texture2D(dayMap,vUv).rgb;
      vec3 night=texture2D(nightMap,vUv).rgb;
      float spec=texture2D(specMap,vUv).r;
      float dayK=smoothstep(-0.12,0.25,ndl);
      vec3 col=day*(max(ndl,0.0)*1.2+0.012);
      vec3 H=normalize(L+V);
      col+=vec3(1.0,0.92,0.78)*pow(max(dot(n,H),0.0),120.0)*spec*0.55*dayK;
      float nightK=1.0-smoothstep(-0.22,0.06,ndl);
      col+=pow(night,vec3(1.4))*vec3(1.25,0.92,0.6)*nightK*1.5;
      float fres=pow(1.0-max(dot(n,V),0.0),2.2);
      col=mix(col, vec3(0.32,0.6,1.0)*0.8, fres*0.42*smoothstep(-0.3,0.5,ndl));
      col+=vec3(1.0,0.45,0.18)*exp(-pow(ndl*7.0,2.0))*0.07;
      gl_FragColor=vec4(col,1.0);
    }`
  });

  SH.clouds = (map) => new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uSunPos: C.U.sunPos, uOpacity: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: surfVert,
    fragmentShader: `
    uniform sampler2D map; uniform vec3 uSunPos; uniform float uOpacity; varying vec3 vN; varying vec3 vP; varying vec2 vUv;
    void main(){ vec4 t=texture2D(map,vUv); float a=t.a*dot(t.rgb,vec3(0.3333));
      vec3 n=normalize(vN); vec3 L=normalize(uSunPos-vP); float ndl=dot(n,L);
      vec3 col=vec3(1.0)*(smoothstep(-0.15,1.0,ndl)*1.05+0.01);
      col=mix(col, vec3(1.0,0.6,0.4)*0.6, exp(-pow(ndl*6.0,2.0))*0.4);
      gl_FragColor=vec4(col, a*0.92*uOpacity); }`
  });

  /* atmospheric halo shell (BackSide, additive) */
  SH.atmosphere = (color, power, shellK) => new THREE.ShaderMaterial({
    uniforms: { uSunPos: C.U.sunPos, uColor: { value: new THREE.Color().fromArray(color) }, uPow: { value: power || 1.0 }, uK: { value: shellK || 0.33 } },
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vNv; varying vec3 vN; varying vec3 vP; void main(){ vNv=normalize(normalMatrix*normal); vN=normalize(mat3(modelMatrix)*normal); vec4 wp=modelMatrix*vec4(position,1.0); vP=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 uSunPos; uniform vec3 uColor; uniform float uPow; uniform float uK; varying vec3 vNv; varying vec3 vN; varying vec3 vP;
    void main(){ vec3 V=normalize(cameraPosition-vP); float z=-dot(normalize(vN),V); float i=smoothstep(0.0,uK,z); i=pow(i,1.6);
      float sun=smoothstep(-0.45,0.35,dot(normalize(vN),normalize(uSunPos-vP)));
      gl_FragColor=vec4(uColor*i*sun*uPow, 1.0); }`
  });

  /* Sun photosphere */
  SH.sun = (tint) => new THREE.ShaderMaterial({
    uniforms: { uTime: C.U.time, uTint: { value: new THREE.Vector3().fromArray(tint || [1, 1, 1]) } },
    vertexShader: surfVert,
    fragmentShader: NOISE + `
    uniform float uTime; uniform vec3 uTint; varying vec3 vN; varying vec3 vP; varying vec3 vObj;
    void main(){ vec3 p=normalize(vObj);
      float n=fbm(p*5.0+vec3(uTime*0.02)); float g=fbm3(p*38.0+vec3(0.0,uTime*0.05,0.0));
      float spots=smoothstep(0.55,0.75,fbm3(p*3.0+11.0));
      vec3 col=mix(vec3(1.0,0.42,0.06),vec3(1.0,0.86,0.5),0.55+0.35*n+0.25*g);
      col*=1.0-spots*0.6;
      vec3 V=normalize(cameraPosition-vP); float mu=max(dot(normalize(vN),V),0.0);
      col*=0.45+0.6*pow(mu,0.45);
      gl_FragColor=vec4(col*1.25*uTint,1.0); }`
  });

  /* Planetary rings with planet shadow */
  SH.ring = (colorMap, alphaMap, inner, outer, planetR, faint) => new THREE.ShaderMaterial({
    uniforms: { colorMap: { value: colorMap }, alphaMap: { value: alphaMap }, uSunPos: C.U.sunPos, uPlanet: { value: new THREE.Vector3() }, uR: { value: planetR }, uIn: { value: inner }, uOut: { value: outer }, uOpacity: { value: faint ? 0.35 : 1.0 } },
    side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `uniform float uIn; uniform float uOut; varying float vR; varying vec3 vP; void main(){ vR=(length(position.xy)-uIn)/(uOut-uIn); vec4 wp=modelMatrix*vec4(position,1.0); vP=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform sampler2D colorMap, alphaMap; uniform vec3 uSunPos; uniform vec3 uPlanet; uniform float uR; uniform float uOpacity; varying float vR; varying vec3 vP;
    void main(){ vec3 c=texture2D(colorMap,vec2(vR,0.5)).rgb; float a=texture2D(alphaMap,vec2(vR,0.5)).r;
      vec3 L=normalize(uSunPos-vP); vec3 oc=vP-uPlanet; float b=dot(oc,L); float h=b*b-(dot(oc,oc)-uR*uR);
      float sh=(h>0.0&&b<0.0)?0.12:1.0;
      gl_FragColor=vec4(c*sh*1.1, a*uOpacity); }`
  });

  /* Universal point sprite material (stars, particles, galaxies) */
  SH.points = (o) => {
    o = o || {};
    return new THREE.ShaderMaterial({
      uniforms: { uScale: C.U.pxScale, uMaxPx: { value: o.maxPx || 24 }, uMinPx: { value: o.minPx || 1.2 }, uKeep: { value: o.keep ? 1 : 0 }, uNear: { value: new THREE.Vector2(o.near0 || 0, o.near1 || 0) }, uOpacity: { value: 1 }, uGain: { value: o.gain || 1 }, uSharp: { value: o.sharp || 0 } },
      transparent: true, depthWrite: false, depthTest: o.depthTest !== false,
      blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: `attribute float size; attribute vec3 aColor; uniform float uScale; uniform float uMaxPx; uniform float uMinPx; uniform float uKeep; uniform vec2 uNear; uniform float uOpacity; uniform float uGain;
      varying vec3 vColor; varying float vAlpha;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); float dist=-mv.z;
        float px=size*uScale/max(dist,1e-9); float a=1.0;
        if(px<uMinPx){ float k=px/uMinPx; a*=mix(k*k,1.0,uKeep); px=uMinPx; }
        px=min(px,uMaxPx);
        if(uNear.y>0.0) a*=smoothstep(uNear.x,uNear.y,dist);
        vAlpha=a*uOpacity*uGain; vColor=aColor; gl_PointSize=px; gl_Position=projectionMatrix*mv;
        if(vAlpha<0.002) gl_Position=vec4(2.0,2.0,2.0,1.0); }`,
      fragmentShader: `uniform float uSharp; varying vec3 vColor; varying float vAlpha;
      void main(){ vec2 c=gl_PointCoord-0.5; float r=length(c)*2.0; if(r>1.0) discard;
        float f=exp(-r*r*4.5); f+=uSharp*exp(-r*r*40.0); f*=1.0-smoothstep(0.7,1.0,r);
        gl_FragColor=vec4(vColor, f*vAlpha); }`
    });
  };

  /* Background sky: procedural Milky Way band in true galactic orientation */
  SH.sky = (gN, gC, gY) => new THREE.ShaderMaterial({
    uniforms: { uN: { value: gN }, uC: { value: gC }, uY: { value: gY }, uOpacity: { value: 1 } },
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: NOISE + `uniform vec3 uN,uC,uY; uniform float uOpacity; varying vec3 vD;
    void main(){ vec3 d=normalize(vD); float b=asin(clamp(dot(d,uN),-1.0,1.0)); float l=atan(dot(d,uY),dot(d,uC));
      float n=fbm(d*5.0)*0.5+0.5; float n2=fbm3(d*16.0+3.0)*0.5+0.5;
      float band=exp(-pow(b/(0.13+0.05*n),2.0));
      float core=exp(-pow(l/0.75,2.0))*exp(-pow(b/0.2,2.0));
      float dust=smoothstep(0.48,0.78,fbm(d*8.0+7.0)*0.5+0.5)*exp(-pow(b/0.05,2.0));
      vec3 col=vec3(0.55,0.62,0.8)*band*(0.25+0.75*n*n2)+vec3(1.0,0.78,0.52)*core*(0.5+0.5*n2)*0.9;
      col*=1.0-dust*0.9;
      float neb=pow(fbm3(d*2.2+11.0)*0.5+0.5,4.0);
      col+=vec3(0.22,0.05,0.18)*neb*0.35+vec3(0.02,0.06,0.16)*pow(fbm3(d*1.5+5.0)*0.5+0.5,3.0)*0.5;
      gl_FragColor=vec4(col*0.42*uOpacity,1.0); }`
  });

  /* CMB-like shell (stylised) */
  SH.cmb = () => new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 1 } }, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vO; varying vec3 vN; varying vec3 vP; void main(){ vO=normalize(position); vN=normalize(mat3(modelMatrix)*normal); vec4 wp=modelMatrix*vec4(position,1.0); vP=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: NOISE + `uniform float uOpacity; varying vec3 vO; varying vec3 vN; varying vec3 vP;
    void main(){ float n=fbm(vO*9.0)*0.6+fbm3(vO*30.0)*0.4; float t=clamp(n*0.9+0.5,0.0,1.0);
      vec3 c=mix(vec3(0.05,0.15,0.6),vec3(0.2,0.8,0.9),smoothstep(0.0,0.4,t)); c=mix(c,vec3(1.0,0.85,0.3),smoothstep(0.4,0.6,t)); c=mix(c,vec3(0.95,0.3,0.1),smoothstep(0.6,0.95,t));
      vec3 V=normalize(cameraPosition-vP); float f=1.0-abs(dot(normalize(vN),V)); float a=(0.035+0.55*pow(f,4.0))*uOpacity;
      gl_FragColor=vec4(c,a); }`
  });

  /* soft fresnel bubble (heliosphere) */
  SH.bubble = (color) => new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color().fromArray(color) }, uOpacity: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 wp=modelMatrix*vec4(position,1.0); vP=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vP; void main(){ vec3 V=normalize(cameraPosition-vP); float f=1.0-abs(dot(normalize(vN),V)); gl_FragColor=vec4(uColor, pow(f,4.0)*0.5*uOpacity); }`
  });

  /* textured billboard / plane with opacity */
  SH.plane = (map, opts) => new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }, opts || {}));

  /* helper: build points geometry */
  C.makePoints = (pos, col, size, mat) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    g.computeBoundingSphere();
    const p = new THREE.Points(g, mat); p.frustumCulled = false; return p;
  };
})(window.COSMOS);
