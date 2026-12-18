/* El tubo: pasa la imagen del escritorio por varios pasos de WebGL
   1) estela del fósforo  2-3) desenfoque para el resplandor  4) cristal, marco y habitación */
const CRT = (() => {
  const CURVA_MAX = .16;
  const V = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const ESTELA = `precision mediump float;varying vec2 uv;uniform sampler2D a,b;uniform float k;
    void main(){vec3 n=texture2D(a,uv).rgb,v=texture2D(b,uv).rgb;gl_FragColor=vec4(max(n,v*k-.012),1.);}`;
  const BORROSO = `precision mediump float;varying vec2 uv;uniform sampler2D a;uniform vec2 d;
    void main(){vec3 c=texture2D(a,uv).rgb*.1964;
    c+=(texture2D(a,uv+d*1.41).rgb+texture2D(a,uv-d*1.41).rgb)*.2969;
    c+=(texture2D(a,uv+d*3.29).rgb+texture2D(a,uv-d*3.29).rgb)*.0945;
    c+=(texture2D(a,uv+d*5.18).rgb+texture2D(a,uv-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}`;
  const FINAL = `#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D img,blur,esc; uniform vec2 res,tam,vr; uniform float px,t,power,degauss,lineas,mono;
    uniform vec4 scr,sal; // centro y mitad, en píxeles de escena
    uniform float curva,lin,trama,resp,desf,ruido,parp,vin,refl,bri,con,sat; uniform vec3 tinte;
    // el cuarto: luz de ambiente, ventana (centro y mitad del cristal), sol, bombilla, bruma y sobresaltos
    uniform vec3 amb,ventC,solC,bombC,reflC; uniform vec4 vent; uniform vec3 bomb;
    uniform float solD,persiana,bruma,mesa,susto,golpe;

    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*vruido(p);p=p*2.03+17.;a*=.5;}return v;}
    float caja(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    float bayer(vec2 c){vec2 a=mod(c,4.);vec2 b=floor(a*.5);vec2 d=mod(a,2.);
      float lo=mod(d.x*2.+d.y*3.,4.),hi=mod(b.x*2.+b.y*3.,4.);return (lo*4.+hi+.5)/16.;}
    vec3 pasos(vec3 c,vec2 q,float n){return floor(c*n+bayer(q))/n;}
    // abertura del marco, un poco abombada
    float hueco(vec2 c){vec2 p=(c-scr.xy)/scr.zw;p*=1.+.022*p.yx*p.yx;return caja(p*scr.zw,scr.zw,scr.z*.045);}

    // luz que llega a un punto del cuarto: ambiente, la que entra por la ventana y la bombilla
    vec3 luzEn(vec2 c){
      vec3 l=amb;
      float dv=caja(c-vent.xy,vent.zw,3.);
      l+=ventC*exp(-max(dv,0.)/(vent.z*1.3))*.6;
      vec2 db=(c-bomb.xy)/(tam.y*.42);
      l+=bombC*bomb.z/(1.+dot(db,db)*7.);
      return l;
    }
    // la ventana proyectada sobre la mesa, con la sombra de la cruz y de la persiana
    float manchaSol(vec2 c){
      float y0=mesa+3.,alto=(tam.y-mesa)*.85,v=(c.y-y0)/alto;
      if(v<0.||v>1.)return 0.;
      float x0=vent.x-vent.z+solD*(14.+v*alto*1.3),u=(c.x-x0)/(2.*vent.z*(1.+v*.25));
      if(u<0.||u>1.)return 0.;
      return step(.04,abs(u-.5))*step(.06,abs(v-.42))*step(v,1.-persiana)*smoothstep(0.,.06,u)*smoothstep(1.,.94,u)*smoothstep(1.,.8,v)*smoothstep(0.,.08,v);
    }
    // el haz entre la ventana y la mesa: se ve por el polvo
    float haz(vec2 c){
      #ifdef LIGERO
      return 0.;
      #endif
      float arriba=vent.y-vent.w+2.*vent.w*persiana,abajo=mesa+(tam.y-mesa)*.85;
      if(c.y<arriba||c.y>abajo)return 0.;
      float k=(c.y-arriba)/(abajo-arriba),x0=vent.x-vent.z+solD*k*(abajo-arriba)*.9,x1=x0+2.*vent.z*(1.+k*.25);
      float d=min(c.x-x0,x1-c.x);
      return smoothstep(0.,10.,d)*smoothstep(0.,.15,k)*(1.-k*.5);
    }
    vec3 niebla(vec3 k,vec2 c,float fuerza,vec3 brillo){
      #ifdef LIGERO
      // versión ligera: una sola capa de ruido, sin movimiento fino
      float m=vruido(c*.02+vec2(t*.02,0.));
      return mix(k,amb*1.5+vec3(.035,.045,.07)+ventC*.35+brillo,clamp(bruma*(.2+.5*m)*fuerza*.4,0.,.5));
      #endif
      float n=fbm(c*.013+vec2(t*.011,-t*.004))*.7+fbm(c*.035-vec2(t*.018,t*.006))*.3;
      n=smoothstep(.25,.75,n);
      float d=bruma*(.15+.85*n)*(.55+.45*c.y/tam.y)*fuerza;
      vec3 col=amb*1.5+vec3(.035,.045,.07)+ventC*.35+bombC*bomb.z*.12+brillo;
      return mix(k,col,clamp(d*.5,0.,.6));
    }

    vec3 foto(vec2 u){ // ampliación nítida: píxeles cuadrados con el borde apenas suavizado
      vec2 x=u*vr,i=floor(x),f=x-i,a=clamp(vr/(scr.zw*2.*px),0.,1.);
      f=clamp(f/a,0.,.5)+clamp((f-1.)/a+.5,0.,.5);
      vec2 w=(i+f)/vr;return texture2D(img,w).rgb;}

    vec3 pantalla(vec2 f){
      vec2 p=(f-scr.xy)/scr.zw;
      vec2 q=p*(1.+curva*p.yx*p.yx);
      q+=degauss*.035*vec2(sin(q.y*9.+t*46.),cos(q.x*8.+t*39.));
      q+=golpe*vec2(sin(t*83.)*.012,cos(t*71.)*.02);
      float ap=smoothstep(0.,1.,power);
      q.y/=max(ap,.006); q.x/=mix(.25,1.,smoothstep(0.,.35,power));
      vec2 u=q*.5+.5;
      float rr=ruido+golpe*2.+susto*1.5;
      u.x+=(hash(vec2(floor(u.y*vr.y*.5),floor(t*24.)))-.5)*rr*.004;
      float d=desf*.0035+degauss*.02+golpe*.01; vec2 o=vec2(d*(.35+abs(p.x)),d*p.y*.3)*(p.x<0.?-1.:1.);
      vec3 c=vec3(foto(u+o).r,foto(u).g,foto(u-o).b);
      vec2 e=smoothstep(vec2(0.),2.5/(scr.zw*2.*px)*1.2,u)*smoothstep(vec2(0.),2.5/(scr.zw*2.*px)*1.2,1.-u); float den=e.x*e.y;
      vec3 b=texture2D(blur,clamp(u,0.,1.)).rgb;
      c=(c-.5)*con+.5; c=max(c,0.);
      float l=dot(c,vec3(.299,.587,.114)); c=max(mix(vec3(l),c,sat),0.);
      // barrido: las zonas claras ensanchan la línea
      float s=.5-.5*cos(6.28318*u.y*lineas); c*=mix(1.,mix(s*1.25,1.,l*.35),lin*.75);
      float m=mod(floor(gl_FragCoord.x),3.); vec3 tr=m<1.?vec3(1.,.45,.45):m<2.?vec3(.45,1.,.45):vec3(.45,.45,1.);
      c*=mix(vec3(1.),tr*1.45,trama);
      c*=1.+lin*.12;
      c+=b*b*resp*.34;
      float g=dot(c,vec3(.299,.587,.114)); c=mix(c,tinte*g*1.15,mono);
      c+=(hash(gl_FragCoord.xy+fract(t)*91.)-.5)*rr*.28;
      c*=1.+parp*(.035*sin(t*47.)+.07*smoothstep(.16,0.,abs(fract(u.y*.7-t*.12)-.5)));
      c*=bri; c*=1.-vin*.75*pow(dot(p,p)*.5,1.5);
      c*=den; c+=c*(1.-ap)*2.5;
      c=max(c,0.)*step(.002,power);
      if(degauss>0.)c=mix(c,c.gbr,clamp(degauss*.7*(.5+.5*sin(p.x*5.+p.y*4.+t*12.)),0.,1.));
      // cristal: gris verdoso, la ventana de la habitación reflejada y la bombilla
      vec3 v=vec3(.030,.036,.034)*(1.-.4*length(p));
      vec2 w=(p-vec2(-.60,-.56)); w.x+=w.y*.12+p.y*p.y*.1; w.y+=p.x*p.x*.1;
      float ven=smoothstep(.03,-.03,caja(w,vec2(.24,.26),.04)); ven*=smoothstep(.0,.02,abs(w.x))*smoothstep(.0,.025,abs(w.y+.03));
      ven*=1.-persiana*smoothstep(-.26,.26,-w.y+.52*persiana-.26);
      float br=ven*.10*(1.-.6*(w.y+.26)/.52)+.05*smoothstep(.55,1.25,length(p*vec2(.8,1.)-vec2(.0,.25)))*step(p.y,0.);
      float bo=bomb.z*.06*smoothstep(.12,0.,length((p-vec2(.92,-.9))*vec2(1.,1.3)));
      return c+v+reflC*br*refl+bombC*bo*refl;
    }
    vec3 escena(vec2 f){
      vec2 c=floor(f)+.5;
      float di=hueco(c), de=caja(c-sal.xy,sal.zw,9.);
      float luzP=smoothstep(.3,1.,power);
      vec3 media=(texture2D(blur,vec2(.25,.3)).rgb+texture2D(blur,vec2(.75,.3)).rgb+texture2D(blur,vec2(.25,.7)).rgb+texture2D(blur,vec2(.75,.7)).rgb)*.25;
      media=mix(media,tinte*dot(media,vec3(.299,.587,.114)),mono)*luzP;
      if(di<0.){ vec3 k=pantalla(f); k*=smoothstep(-1.,-5.,di)*.75+.25; return niebla(k,c,.15,vec3(0.)); }
      vec4 e=texture2D(esc,c/tam);
      bool propia=e.a>.5&&e.a<.9; // píxeles que dan luz: cielo, bombilla, pilotos
      if(de>0.){ // habitación: ambiente, ventana, bombilla y el monitor
        float lejos=exp(-de/(sal.z*.30));
        vec3 k;
        if(propia) k=e.rgb;
        else {
          k=e.rgb*(luzEn(c)+media*lejos*.85+solC*manchaSol(c));
          k*=1.-.35*smoothstep(14.,0.,caja(c-sal.xy-vec2(0.,6.),sal.zw,12.));
        }
        k*=1.-.3*length((c/tam-.5)*vec2(1.1,.8));
        float pol=haz(c);
        if(pol>0.) k+=solC*pol*(.05+.05*fbm(c*.05+vec2(0.,t*.05))+.5*step(.996,hash(floor(c*.5)+floor(t*.7))));
        k=niebla(k,c,1.,media*lejos*.45);
        return pasos(k,c,26.); }
      vec3 LM=min(luzEn(c)*1.2+.05,vec3(1.15));
      vec3 k;
      if(e.a>.5) k=propia?e.rgb:e.rgb*.95*LM;
      else {
        vec2 h=vec2(1.,0.);
        vec2 ni=normalize(vec2(hueco(c+h.xy)-hueco(c-h.xy),hueco(c+h.yx)-hueco(c-h.yx))+1e-5);
        vec2 no=normalize(vec2(caja(c+h.xy-sal.xy,sal.zw,9.)-caja(c-h.xy-sal.xy,sal.zw,9.),caja(c+h.yx-sal.xy,sal.zw,9.)-caja(c-h.yx-sal.xy,sal.zw,9.))+1e-5);
        vec2 L=vec2(-.4,-.9); float R=scr.z*.052;
        k=vec3(.80,.765,.66)*(1.02-.10*(c.y-sal.y+sal.w)/(2.*sal.w));
        k+=(hash(c)-.5)*.022;
        if(di<R){ // rampa hacia el cristal: refleja la pantalla
          float z=1.-di/R;
          k=vec3(.60,.57,.49)*(1.-.45*z)*(1.+.42*dot(-ni,L))*LM;
          vec2 m=(c-ni*(di*2.6+4.)-scr.xy)/scr.zw*.5+.5;
          vec3 r=texture2D(blur,clamp(m,.01,.99)).rgb; r=mix(r,tinte*dot(r,vec3(.299,.587,.114)),mono)*luzP;
          k+=r*(.12+.46*z*z); if(di<1.5)k*=.35;
        } else {
          k*=1.+.20*dot(ni,L)*smoothstep(R+4.,R,di);
          k*=LM;
          k+=media*.16*exp(-(di-R)/10.);
          if(de>-1.2)k*=.48; else if(de>-4.)k*=1.+.26*dot(no,L);
        }
      }
      k=niebla(k,c,.7,media*.3);
      return e.a>.5?k:pasos(k,c,30.);
    }
    void main(){
      vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/px;
      // sobresalto: como una cinta mal alineada, una franja que baja y tira de la imagen
      float y=f.y/tam.y, banda=smoothstep(.06,0.,abs(fract(y-t*.41)-.5)-.0)*susto;
      f.x+=banda*(hash(vec2(floor(f.y*.5),floor(t*25.)))-.3)*22.+susto*sin(f.y*.09+t*37.)*1.6;
      vec3 k=escena(f);
      k+=(hash(gl_FragCoord.xy*.5+fract(t*7.)*31.)-.5)*susto*.3;
      k=mix(k,vec3(dot(k,vec3(.3,.59,.11))),banda*.6)*(1.-banda*.25);
      gl_FragColor=vec4(k,1.);
    }`;

  let gl, prog = {}, tex = {}, est = [], bor = [], vw = 0, par = 0, esc = true, activo = false, vista, plano;

  const compila = (tipo, s) => { const o = gl.createShader(tipo); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  function programa(fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compila(gl.VERTEX_SHADER, V)); gl.attachShader(p, compila(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  function textura(filtro, w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  function destino(w, h) {
    const t = textura(gl.LINEAR, w, h), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h };
  }
  function preparar() {
    // dos versiones del paso final: la completa y una ligera para equipos modestos (js/rendimiento.js)
    prog = { estela: programa(ESTELA), borroso: programa(BORROSO), final: programa(FINAL), ligero: programa('#define LIGERO\n' + FINAL) };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    tex = { os: textura(gl.LINEAR), esc: textura(gl.NEAREST) };
    bor = [destino(160, 120), destino(160, 120)]; vw = 0; esc = true; activo = true;
  }
  function iniciar(c) {
    vista = c;
    gl = c.getContext('webgl', { alpha: false, antialias: false });
    try { if (gl) preparar(); } catch (e) { console.error('No se pudo crear el filtro CRT:', e); gl = null; activo = false; }
    if (!gl) {
      // un lienzo que ya tuvo WebGL no puede dibujar en 2D: se cambia por otro igual
      const n = c.cloneNode(); c.replaceWith(n); vista = n; plano = n.getContext('2d');
    }
    vista.addEventListener('webglcontextlost', e => { e.preventDefault(); activo = false; });
    vista.addEventListener('webglcontextrestored', preparar);
    return vista;
  }
  function usa(p, d, w, h) { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, d); gl.viewport(0, 0, w, h); }
  function liga(p, n, t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[n], i); }
  const pinta = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const TINTES = { color: [1, 1, 1], verde: [.30, 1.1, .42], ambar: [1.2, .72, .16], gris: [1, 1.02, 1.06] };

  function cuadro(os, L, t, dt, power, degauss) {
    const c = Config.crt, on = Config.filtro, n = k => on ? c[k] / 100 : 0, quieto = Sis.suave ? 0 : 1;
    if (!gl) {
      plano.imageSmoothingEnabled = false;
      const P = L.P * vista.width / innerWidth, { out, scr } = L;
      plano.drawImage(Escena.lienzo, 0, 0, L.w * P, L.h * P);
      plano.fillStyle = '#ccc3a8'; plano.fillRect(out.x * P, out.y * P, out.w * P, out.h * P);
      plano.drawImage(Escena.lienzo, 0, 0, L.w * P, L.h * P);
      const A = Ambiente.e; plano.globalCompositeOperation = 'multiply';
      plano.fillStyle = `rgb(${A.luz.map(v => Math.round(Math.min(1, v * 1.1 + .12) * 255)).join()})`; plano.fillRect(0, 0, L.w * P, L.h * P);
      plano.globalCompositeOperation = 'source-over';
      plano.fillStyle = '#000'; plano.fillRect(scr.x * P, scr.y * P, scr.w * P, scr.h * P);
      if (power > .5) plano.drawImage(os, scr.x * P, scr.y * P, scr.w * P, scr.h * P);
      return;
    }
    if (!activo) return;
    if (vw !== os.width) {
      est.forEach(d => { gl.deleteTexture(d.t); gl.deleteFramebuffer(d.f); });
      vw = os.width; est = [destino(os.width, os.height), destino(os.width, os.height)];
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.os);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, os);
    if (esc) { gl.bindTexture(gl.TEXTURE_2D, tex.esc); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, Escena.lienzo); esc = false; }

    const a = est[par], b = est[par ^= 1];
    let p = prog.estela; usa(p, b.f, b.w, b.h); liga(p, 'a', tex.os, 0); liga(p, 'b', a.t, 1);
    gl.uniform1f(p.u.k, n('estela') ? Math.pow(.55 + n('estela') * .41, dt * 60) : 0); pinta();
    p = prog.borroso;
    for (let i = 0; i < 4; i++) { // dos vueltas: horizontal y vertical
      const d = bor[i & 1], o = i ? bor[(i & 1) ^ 1].t : b.t, f = i < 2 ? 1 : 2;
      usa(p, d.f, d.w, d.h); liga(p, 'a', o, 0); gl.uniform2f(p.u.d, i & 1 ? 0 : f / d.w, i & 1 ? f / d.h : 0); pinta();
    }
    p = Rend.ligero ? prog.ligero : prog.final; usa(p, null, vista.width, vista.height);
    liga(p, 'img', b.t, 0); liga(p, 'blur', bor[1].t, 1); liga(p, 'esc', tex.esc, 2);
    const px = L.P * vista.width / innerWidth, s = L.scr, o = L.out, u = p.u, f = (k, v) => gl.uniform1f(u[k], v);
    gl.uniform2f(u.res, vista.width, vista.height); gl.uniform2f(u.tam, L.w, L.h); gl.uniform2f(u.vr, os.width, os.height);
    gl.uniform4f(u.scr, s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2); gl.uniform4f(u.sal, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
    f('px', px); f('t', t % 600); f('power', power); f('degauss', degauss);
    // cada línea ocupa al menos 3 píxeles reales: con menos aparece muaré
    f('lineas', os.height / Math.ceil(3 * os.height / (s.h * px)));
    f('curva', curva()); f('lin', n('lineas')); f('trama', n('trama')); f('resp', n('resplandor')); f('desf', n('desfase'));
    f('ruido', n('ruido') * quieto); f('parp', n('parpadeo') * quieto); f('vin', n('vineta')); f('refl', n('reflejo'));
    f('bri', on ? .4 + c.brillo / 100 * 1.2 : 1); f('con', on ? .5 + c.contraste / 100 : 1); f('sat', on ? c.color / 50 : 1);
    f('mono', on && c.tinte !== 'color' ? 1 : 0); gl.uniform3fv(u.tinte, TINTES[c.tinte] || TINTES.color);
    cuarto(u, L);
    pinta();
  }
  // La luz del cuarto sale de Ambiente: hora, persiana, bombilla, tormenta
  const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  function cuarto(u, L) {
    const A = Ambiente.e, V = L.ven, B = L.bomb, v3 = (k, a) => gl.uniform3f(u[k], a[0], a[1], a[2]), f = (k, v) => gl.uniform1f(u[k], v);
    const cielo = mezcla(A.cielo[0], A.cielo[1], .65), abierto = 1 - A.persiana * .85, rayo = A.rayo * (1 - A.persiana * .6);
    v3('amb', A.luz.map(v => v + rayo * .9));
    v3('ventC', cielo.map(v => v * (.35 + A.sol * .9) * abierto + rayo * .6));
    v3('solC', [1, .86, .62].map(v => v * A.sol * (1 - A.persiana) * .5));
    v3('reflC', cielo.map(v => Math.min(1.2, v * (.5 + A.sol * 1.2) * abierto + .06)));
    v3('bombC', [1, .72, .4]);
    gl.uniform3f(u.bomb, B ? B.x : 0, B ? B.y + 2 : 0, B && A.bombilla ? A.parpadeo * 1.1 : 0);
    gl.uniform4f(u.vent, V.x + V.w / 2, V.y + V.h / 2, V.w / 2, V.h / 2);
    const dia = Math.max(0, Math.min(1, (A.min - 375) / 825));
    f('solD', .9 - dia * 1.8); f('persiana', A.persiana); f('bruma', A.bruma); f('mesa', L.mesa); f('susto', A.susto); f('golpe', A.golpe);
  }
  const curva = () => Config.filtro && gl ? Config.crt.curva / 100 * CURVA_MAX : 0;
  // De punto en la ventana del navegador a punto en el escritorio, con la misma curva que el shader
  function aPantalla(cx, cy, L) {
    const s = L.scr, px = (cx / L.P - s.x - s.w / 2) / (s.w / 2), py = (cy / L.P - s.y - s.h / 2) / (s.h / 2), k = curva();
    const x = px * (1 + k * py * py), y = py * (1 + k * px * px);
    return { x: (x + 1) / 2 * Sis.VW, y: (y + 1) / 2 * Sis.VH, dentro: Math.abs(px) < 1.02 && Math.abs(py) < 1.02 };
  }
  return { iniciar, cuadro, aPantalla, escenaNueva() { esc = true; }, get activo() { return activo; } };
})();
