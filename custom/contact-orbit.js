(() => {
  const scene=document.querySelector('#stargazing');
  if(!scene)return;

  // Adapted from VelocityParticles, The Race to Save Space (UN / Elkanodata).
  // Retains its palette, six line-width bands, radial spawn, 60° camera,
  // wheel easing, and velocity ramp. Draws locally without the UN app runtime.
  const colors=['#438490','#6ab395','#81d5d7','#cefef8','#f3c08d','#fccdef','#fd9737'];
  const cameraZ=300, limit=2000, random=Math.random;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!reduce.matches,impulse=0,impulseTarget=0;

  // The field behind the quote, which speeds up with the scroll. The graphics card
  // draws it: one thin rectangle per star, all in a single call.
  function warpField(canvas) {
    const gl=canvas?.getContext('webgl2',{antialias:false});
    if(!gl)return null;
    const area=canvas.parentElement;
    let W=0,H=0,focal=1,particles=[],lines=new Float32Array(0);

    const program=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,`#version 300 es
      layout(location=0) in vec4 line; // head and tail, in px
      layout(location=1) in vec2 look; // width and color
      uniform vec2 size; uniform vec3 colors[7];
      out vec2 at; flat out vec3 color; flat out vec3 shape; // half length, half width, glow
      void main(){
        vec2 along=line.zw-line.xy; float far=length(along); vec2 dir=far>0.?along/far:vec2(1.,0.);
        color=colors[int(look.y)]; shape=vec3(far*.5,look.x*.5,look.y==3.?1.:0.);
        at=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*(shape.xy+1.+shape.z*17.);
        vec2 p=(line.xy+line.zw)*.5+dir*at.x+vec2(-dir.y,dir.x)*at.y;
        gl_Position=vec4((p/size*2.-1.)*vec2(1.,-1.),0.,1.);
      }`],[gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec2 at; flat in vec3 color; flat in vec3 shape; uniform float density; out vec4 ink;
      void main(){
        vec2 past=abs(at)-shape.xy;
        float near=length(vec2(max(past.x,0.),at.y)); // distance to the middle line
        // The palest ones have round ends and glow.
        float edge=shape.z>.5?near-shape.y:max(past.x,past.y);
        float core=clamp(.5-edge*density,0.,1.)*(shape.z>.5?.92:.73);
        float glow=shape.z*.92*min(1.,shape.y/7.5)*exp(-near*near/72.)*(1.-core);
        ink=vec4(color*core+vec3(.62,.92,.97)*glow,core+glow);
      }`]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    const at=name=>gl.getUniformLocation(program,name);
    gl.uniform3fv(at('colors'),colors.flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)));
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    [[4,0],[2,16]].forEach(([parts,offset],i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,parts,gl.FLOAT,false,24,offset);
      gl.vertexAttribDivisor(i,1);
    });
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

    function spawn(p,ramp=1) {
      const x=(random()-.5)*W,y=(random()-.5)*H,z=(random()-.5)*(-2*cameraZ);
      const d=Math.max(1,Math.hypot(x,y,z));
      p.x=x;p.y=y;p.z=z;p.dx=x/d;p.dy=y/d;p.dz=z/d;
      p.tail=50*(1+random());
      p.speed=(5+random()*5)*ramp;
      p.color=Math.floor(random()*colors.length);
      return p;
    }
    function resize() {
      const box=area.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const w=Math.round(box.width),h=Math.round(box.height),d=Math.min(devicePixelRatio||1,1.5);
      if(W===w&&H===h&&canvas.width===Math.round(W*d))return;
      const fresh=W!==w||!particles.length;
      W=w;H=h;focal=H/(2*Math.tan(Math.PI/6));
      canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(at('size'),W,H);
      gl.uniform1f(at('density'),d);
      if(fresh){
        particles=[];
        const count=W<620?125:300;
        for(let band=0;band<6;band++){
          const stroke=.5+random()*6.5;
          for(let j=0;j<count;j++)particles.push(spawn({stroke}));
        }
        lines=new Float32Array(particles.length*6);
        gl.bufferData(gl.ARRAY_BUFFER,lines.byteLength,gl.DYNAMIC_DRAW);
      }
      if(!reduce.matches||enabled)paint(0);
    }
    function paint(step) {
      if(!W||!H)return;
      const rect=area.getBoundingClientRect();
      const progress=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+H)));
      impulse+=(impulseTarget-impulse)*.1;
      impulseTarget*=.86;
      const ramp=(1+Math.pow(progress,2)*30)*(1+Math.min(impulse,120)*.05)*.35;
      let n=0;
      for(const p of particles){
        const v=p.speed*step;
        p.x+=p.dx*v;p.y+=p.dy*v;p.z+=p.dz*v;
        if(Math.hypot(p.x,p.y,p.z)+p.tail>limit)spawn(p,ramp);
        const a=cameraZ-p.z,b=a-p.dz*p.tail;
        if(a<=1||b<=1)continue;
        const x=W/2+p.x*focal/a,y=H/2-p.y*focal/a;
        const tx=W/2+(p.x+p.dx*p.tail)*focal/b,ty=H/2-(p.y+p.dy*p.tail)*focal/b;
        if((x<0&&tx<0)||(x>W&&tx>W)||(y<0&&ty<0)||(y>H&&ty>H))continue;
        lines[n++]=x;lines[n++]=y;lines[n++]=tx;lines[n++]=ty;lines[n++]=p.stroke;lines[n++]=p.color;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,lines,0,n);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n/6);
    }
    resize();
    const sync=animate(area,.12,paint);
    watch(area,resize);
    return {sync,clear(){gl.clear(gl.COLOR_BUFFER_BIT);}};
  }

  // Behind the covers: a still sky. The faint stars are CSS; these brighter ones
  // sit at random places and twinkle, each at its own pace.
  function nightSky(canvas) {
    const ctx=canvas?.getContext('2d');
    if(!ctx)return null;
    const tints=['255,255,255','255,255,255','219,230,255','206,254,248','255,227,196','252,220,240'];
    let W=0,H=0,stars=[],time=0,frames=0;

    function resize() {
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,1.75);
      if(!w||!h||(W===w&&H===h))return;
      W=w;H=h;
      canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
      ctx.setTransform(d,0,0,d,0,0);
      // They fade in where this sky starts inside the scene above.
      const blend=parseFloat(getComputedStyle(canvas.parentElement).paddingTop)||1;
      stars=[];
      for(let tries=0,count=Math.round(W*H/21000);stars.length<count&&tries<count*20;tries++){
        const size=1+Math.pow(random(),2.4)*1.7,reach=size*5.5;
        const star={x:random()*W,y:random()*H,size,reach,phase:random()*7,pace:.7+random()*1.5,dip:.35+random()*.5};
        // Far enough apart that redrawing one never cuts into another.
        if(stars.some(s=>Math.abs(s.x-star.x)<s.reach+reach&&Math.abs(s.y-star.y)<s.reach+reach))continue;
        star.light=Math.min(1,star.y/blend);
        const tint=tints[Math.floor(random()*tints.length)];
        star.fill=ctx.createRadialGradient(star.x,star.y,0,star.x,star.y,reach);
        star.fill.addColorStop(0,`rgba(${tint},1)`);
        star.fill.addColorStop(.15,`rgba(${tint},.95)`);
        star.fill.addColorStop(.24,`rgba(${tint},.2)`);
        star.fill.addColorStop(1,`rgba(${tint},0)`);
        stars.push(star);
      }
      paint(0);
    }
    function paint(step) {
      time+=step/60;
      if(step&&frames++%3)return; // so slow that every third frame is enough
      for(const s of stars){
        ctx.clearRect(s.x-s.reach,s.y-s.reach,s.reach*2,s.reach*2);
        ctx.globalAlpha=s.light*(1-s.dip*(.5+.5*Math.sin(s.phase+time*s.pace)));
        ctx.fillStyle=s.fill;
        ctx.fillRect(s.x-s.reach,s.y-s.reach,s.reach*2,s.reach*2);
      }
    }
    resize();
    const sync=animate(canvas,0,paint);
    watch(canvas,resize);
    return {sync,clear(){}};
  }

  // Runs paint(step) on every frame while the area is on screen; step 1 is 1/60 s.
  function animate(area,threshold,paint) {
    let shown=!('IntersectionObserver' in window),frame=0,previous=0;
    function tick(time){
      frame=0;
      if(!shown||!enabled||document.hidden){previous=0;return;}
      paint(previous?Math.min(2,(time-previous)/16.667):1);
      previous=time;
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      if(!shown||!enabled||document.hidden){
        cancelAnimationFrame(frame);frame=0;previous=0;
      }else if(!frame)frame=requestAnimationFrame(tick);
    }
    if(!shown)new IntersectionObserver(([e])=>{shown=e.isIntersecting;sync();},{threshold}).observe(area);
    return sync;
  }
  function watch(area,resize) {
    if('ResizeObserver' in window)new ResizeObserver(resize).observe(area);
    else window.addEventListener('resize',resize,{passive:true});
  }

  const fields=[
    warpField(scene.querySelector('[data-contact-velocity]')),
    nightSky(document.querySelector('[data-fav-stars]'))
  ].filter(Boolean);

  function sync(){fields.forEach(field=>field.sync());}
  reduce.addEventListener?.('change',()=>{
    enabled=!reduce.matches;
    if(!enabled)fields.forEach(field=>field.clear());
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('wheel',e=>{if(enabled)impulseTarget=Math.abs(e.deltaY);},{passive:true});
  sync();
})();
