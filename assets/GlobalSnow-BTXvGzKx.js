import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{D as t,I as n,N as r,O as i,P as a,a as o,b as s,d as c,o as l,s as u,u as d}from"./r3f-Bf4PyjAt.js";import{c as f,d as p,f as m,r as h,s as g,u as _}from"./index-BYQi3djX.js";var v=e(n(),1),y=a(),b=`
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uBox;
uniform float uScroll;
uniform float uWind;
uniform vec3 uOrigin;
attribute vec3 aSeed;   // x: fall speed, y: phase, z: size
varying float vAlpha;
varying float vSoft;
varying float vRot;
void main() {
  vec3 p = position;
  float t = uTime;
  // continuous fall + scroll parallax, wrapped inside the volume
  p.y = mod(p.y - t * aSeed.x + uScroll * (0.6 + aSeed.x * 0.4) + uBox.y * 0.5, uBox.y) - uBox.y * 0.5;
  // wind drift + gentle sway
  p.x += sin(t * 0.55 * (0.6 + aSeed.y) + aSeed.y * 6.2831 + p.y * 0.3) * 0.45;
  p.x = mod(p.x + t * uWind * (0.4 + aSeed.x * 0.5) + uBox.x * 0.5, uBox.x) - uBox.x * 0.5;
  p.z += cos(t * 0.4 + aSeed.y * 4.0) * 0.25;
  // keep the volume wrapped around uOrigin (lets a moving camera fly through world-fixed snow)
  vec3 rel = p - uOrigin;
  rel = mod(rel + uBox * 0.5, uBox) - uBox * 0.5;
  p = rel + uOrigin;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = uSize * aSeed.z * uPixelRatio * (12.0 / max(depth, 0.5));
  vSoft = smoothstep(5.0, 1.8, depth);                       // foreground → soft focus
  vAlpha = smoothstep(32.0, 10.0, depth) * smoothstep(0.6, 1.6, depth); // depth-based opacity
  vRot = aSeed.y * 6.2831 + t * (aSeed.y - 0.5) * 1.6;      // natural rotation
}
`,x=`
uniform float uOpacity;
uniform float uPlain;
varying float vAlpha;
varying float vSoft;
varying float vRot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float cs = cos(vRot), sn = sin(vRot);
  c = mat2(cs, -sn, sn, cs) * c;
  float d = length(c);
  float ang = atan(c.y, c.x);
  float arms = pow(abs(cos(ang * 3.0)), 10.0);
  float crisp = smoothstep(0.5, 0.0, d) * (0.45 + 0.55 * arms) + smoothstep(0.18, 0.0, d);
  float soft = smoothstep(0.5, 0.05, d) * 0.75;
  float shape = mix(clamp(crisp, 0.0, 1.0), soft, clamp(vSoft + 0.35, 0.0, 1.0));
  shape = mix(shape, smoothstep(0.5, 0.15, d), uPlain);
  if (shape < 0.01) discard;
  // white core with a cool grey rim so flakes read on white pages
  vec3 col = mix(vec3(0.66, 0.72, 0.83), vec3(1.0), smoothstep(0.42, 0.08, d));
  gl_FragColor = vec4(col, shape * vAlpha * uOpacity);
}
`;function S(e){return()=>(e=e*16807%0x7fffffff,e/0x7fffffff)}var C=[34,26,26];function w({count:e,box:n=C,size:a=1,opacity:o=1,frozen:l=!1,scrollParallax:f=!0,cameraParallax:p=!0,plain:m=!1,origin:g}){let _=(0,v.useRef)(null),{geometry:w,material:T}=(0,v.useMemo)(()=>{let s=S(e*31+7),l=new c,u=new Float32Array(e*3),f=new Float32Array(e*3);for(let t=0;t<e;t++)u[t*3]=(s()-.5)*n[0],u[t*3+1]=(s()-.5)*n[1],u[t*3+2]=-n[2]*.7+s()*n[2],f[t*3]=.35+s()*.9,f[t*3+1]=s(),f[t*3+2]=.55+s()**2.2*1.6;return l.setAttribute(`position`,new d(u,3)),l.setAttribute(`aSeed`,new d(f,3)),l.boundingSphere=new i(new r,1e4),{geometry:l,material:new t({vertexShader:b,fragmentShader:x,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:s()*100},uPixelRatio:{value:1},uSize:{value:9*a},uBox:{value:new r(...n)},uScroll:{value:0},uWind:{value:.35},uOpacity:{value:o},uPlain:{value:+!!m},uOrigin:{value:new r}}})}},[e,n,a,o,m]);return(0,v.useEffect)(()=>()=>{w.dispose(),T.dispose()},[w,T]),u((e,t)=>{let n=T.uniforms;if(n.uPixelRatio.value=e.gl.getPixelRatio(),l||(n.uTime.value+=Math.min(t,.05)),f&&(n.uScroll.value=h.scroll*.004),g&&g(n.uOrigin.value,e.camera),!p)return;let r=e.camera;r.position.x=s.damp(r.position.x,h.x*.6,2,t),r.position.y=s.damp(r.position.y,h.y*.35,2,t),r.lookAt(0,0,-6)}),(0,y.jsx)(`points`,{ref:_,geometry:w,material:T,frustumCulled:!1})}var T=class extends v.Component{constructor(...e){super(...e),o(this,`state`,{failed:!1})}static getDerivedStateFromError(){return{failed:!0}}componentDidCatch(e){console.warn(`[snow] using CSS fallback:`,e)}render(){return this.state.failed?(0,y.jsx)(O,{}):this.props.children}};function E(){return(0,y.jsx)(T,{children:(0,y.jsx)(D,{})})}function D(){let[e]=(0,v.useState)(f),[t]=(0,v.useState)(g),n=m(),r=p(),i=_();if(!e)return(0,y.jsx)(O,{});let a=n?350:t===`high`?2e3:t===`mid`?1e3:500;return(0,y.jsx)(`div`,{"aria-hidden":`true`,className:`pointer-events-none fixed inset-0 z-[35]`,"data-testid":`global-snow`,children:(0,y.jsxs)(l,{dpr:[1,Math.min(1.5,window.devicePixelRatio||1)],frameloop:r&&!n&&!i?`always`:`demand`,camera:{position:[0,0,8],fov:55,near:.1,far:60},gl:{antialias:!1,alpha:!0,powerPreference:`low-power`},style:{pointerEvents:`none`},children:[(0,y.jsx)(w,{count:a,frozen:n,opacity:.9}),(0,y.jsx)(w,{count:Math.round(a*1.4),frozen:n,opacity:.75,size:.32,plain:!0,cameraParallax:!1})]})})}function O(){return(0,y.jsx)(`div`,{"aria-hidden":`true`,"data-testid":`global-snow`,className:`pointer-events-none fixed inset-0 z-[35] opacity-60`,style:{backgroundImage:`radial-gradient(2px 2px at 20px 30px, #c9d3e3, transparent), radial-gradient(3px 3px at 120px 80px, #d8deea, transparent), radial-gradient(2px 2px at 220px 160px, #c9d3e3, transparent)`,backgroundSize:`260px 220px`}})}export{E as default};