(() => {
  const scene=document.querySelector('#stargazing');
  const button=scene?.querySelector('[data-contact-orbit-toggle]');
  if(!scene)return;

  // Adapted from VelocityParticles, The Race to Save Space (UN / Elkanodata).
  // Retains its palette, six line-width bands, radial spawn, 60° camera,
  // wheel easing, and velocity ramp. Draws locally without the UN app runtime.
  const colors=['#438490','#6ab395','#81d5d7','#cefef8','#f3c08d','#fccdef','#fd9737'];
  const cameraZ=300, limit=2000, random=Math.random;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const labels={en:['Pause animation','Play animation'],es:['Pausar animación','Reproducir animación'],de:['Animation anhalten','Animation abspielen']};
  let enabled=!reduce.matches,impulse=0,impulseTarget=0;

  // The field behind the quote, which speeds up with the scroll.
  function warpField(canvas) {
    const ctx=canvas?.getContext('2d');
    if(!ctx)return null;
    const area=canvas.parentElement;
    let W=0,H=0,D=1,focal=1,particles=[];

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
      const w=Math.round(box.width),h=Math.round(box.height),d=Math.min(devicePixelRatio||1,1.75);
      if(W===w&&H===h&&D===d)return;
      const fresh=W!==w||!particles.length;
      W=w;H=h;D=d;focal=H/(2*Math.tan(Math.PI/6));
      canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
      ctx.setTransform(D,0,0,D,0,0);
      if(fresh){
        particles=[];
        const count=W<620?125:300;
        for(let band=0;band<6;band++){
          const stroke=.5+random()*6.5;
          for(let j=0;j<count;j++)particles.push(spawn({stroke}));
        }
      }
      if(!reduce.matches||enabled)paint(0);
    }
    function paint(step) {
      ctx.clearRect(0,0,W,H);
      if(!W||!H)return;
      const rect=area.getBoundingClientRect();
      const progress=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+H)));
      impulse+=(impulseTarget-impulse)*.1;
      impulseTarget*=.86;
      const ramp=(1+Math.pow(progress,2)*30)*(1+Math.min(impulse,120)*.05)*.35;
      for(const p of particles){
        const v=p.speed*step;
        p.x+=p.dx*v;p.y+=p.dy*v;p.z+=p.dz*v;
        if(Math.hypot(p.x,p.y,p.z)+p.tail>limit)spawn(p,ramp);
        const a=cameraZ-p.z,b=a-p.dz*p.tail;
        if(a<=1||b<=1)continue;
        const x=W/2+p.x*focal/a,y=H/2-p.y*focal/a;
        const tx=W/2+(p.x+p.dx*p.tail)*focal/b,ty=H/2-(p.y+p.dy*p.tail)*focal/b;
        if((x<0&&tx<0)||(x>W&&tx>W)||(y<0&&ty<0)||(y>H&&ty>H))continue;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);
        ctx.lineCap=p.color===3?'round':'butt';ctx.lineWidth=p.stroke;
        ctx.strokeStyle=colors[p.color];
        ctx.globalAlpha=p.color===3?.92:.73;
        ctx.shadowBlur=p.color===3?12*D:0;
        if(p.color===3)ctx.shadowColor='#9eeaf8';
        ctx.stroke();
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;
    }
    resize();
    const sync=animate(area,.12,paint);
    watch(area,resize);
    return {sync,clear(){ctx.clearRect(0,0,W,H);}};
  }

  // Behind the covers: a still sky. The faint stars are CSS; these brighter ones
  // sit at random places and twinkle, each at its own pace.
  function nightSky(canvas) {
    const ctx=canvas?.getContext('2d');
    if(!ctx)return null;
    const tints=['255,255,255','255,255,255','219,230,255','206,254,248','255,227,196','252,220,240'];
    let W=0,H=0,stars=[],time=0;

    function resize() {
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,1.75);
      if(!w||!h||(W===w&&H===h))return;
      W=w;H=h;
      canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
      ctx.setTransform(d,0,0,d,0,0);
      stars=[];
      for(let tries=0,count=Math.round(W*H/21000);stars.length<count&&tries<count*20;tries++){
        const size=1+Math.pow(random(),2.4)*1.7,reach=size*5.5;
        const star={x:random()*W,y:random()*H,size,reach,phase:random()*7,pace:.7+random()*1.5,dip:.35+random()*.5};
        // Far enough apart that redrawing one never cuts into another.
        if(stars.some(s=>Math.abs(s.x-star.x)<s.reach+reach&&Math.abs(s.y-star.y)<s.reach+reach))continue;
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
      for(const s of stars){
        ctx.clearRect(s.x-s.reach,s.y-s.reach,s.reach*2,s.reach*2);
        ctx.globalAlpha=1-s.dip*(.5+.5*Math.sin(s.phase+time*s.pace));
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

  function label(){
    if(!button)return;
    const words=labels[document.documentElement.lang.split('-')[0]]||labels.en;
    button.setAttribute('aria-label',words[enabled?0:1]);
    button.classList.toggle('is-paused',!enabled);
  }
  function sync(){label();fields.forEach(field=>field.sync());}
  reduce.addEventListener?.('change',()=>{
    enabled=!reduce.matches;
    if(!enabled)fields.forEach(field=>field.clear());
    sync();
  });
  if(button){
    button.hidden=false;
    button.addEventListener('click',()=>{enabled=!enabled;sync();});
    document.addEventListener('edge:lang',label);
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('wheel',e=>{if(enabled)impulseTarget=Math.abs(e.deltaY);},{passive:true});
  sync();
})();
