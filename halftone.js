// Sample a full-bleed 十七 once per resize. Only moving ripples request frames.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('canvas');
  const ink = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let W, H, scale, spacing, grid, still, nextFrame = 0;
  const waves = [];
  const clamp = n => Math.max(0, Math.min(1,n));
  const smooth = n => clamp(n)**2*(3-2*clamp(n));
  const tau = 2*Math.PI;
  const lifetime = 1080;
  const interval = 94;

  function reset() {
    W = hero.clientWidth;
    H = hero.clientHeight;
    if (!W || !H) return;
    scale = Math.min(2,window.devicePixelRatio||1);
    spacing = Math.max(6,Math.min(17,W/112));
    canvas.width = Math.round(W*scale);
    canvas.height = Math.round(H*scale);
    // A small greyscale stencil controls dot size, including the soft edges.
    const cols = Math.ceil(W/spacing);
    const rows = Math.ceil(H/spacing);
    const stencil = document.createElement('canvas');
    stencil.width = cols*4;
    stencil.height = rows*4;
    const ctx = stencil.getContext('2d');
    const height = Math.min(H*.92,W*1.05);
    const y0 = (H-height)*.5;
    ctx.scale(4/spacing,4/spacing);
    ctx.translate(0,y0);
    const thickness = Math.min(W*.116,height*.195);
    const start = (x,y)=>ctx.moveTo(x*W,y*height);
    const to = (x,y)=>ctx.lineTo(x*W,y*height);
    ctx.lineWidth = thickness;
    ctx.strokeStyle = '#000';
    ctx.beginPath();
    start(.002,.411); to(.467,.411);
    start(.249,.031); to(.249,.986);
    start(.497,.509); to(.985,.281);
    start(.682,.018); to(.682,.703);
    ctx.bezierCurveTo(W*.682,height*.85,W*.72,height*.876,W*.785,height*.876);
    to(.849,.876);
    ctx.bezierCurveTo(W*.917,height*.876,W*.944,height*.856,W*.944,height*.73);
    to(.944,.646);
    ctx.stroke();
    const soft = document.createElement('canvas');
    soft.width=stencil.width;
    soft.height=stencil.height;
    const blur = soft.getContext('2d');
    blur.filter='blur('+ Math.max(2,thickness/spacing*.56) +'px)';
    blur.drawImage(stencil,0,0);
    const mask=blur.getImageData(0,0,soft.width,soft.height).data;
    // Keep the wordmark readable when several ripples cross it at once.
    const title=hero.querySelector('h1');
    const wordHeight=title.offsetHeight;
    const wordWidth=Math.min(W,parseFloat(getComputedStyle(title).fontSize)*3.9);
    const wordY=title.getBoundingClientRect().top-hero.getBoundingClientRect().top+title.offsetHeight*.5;
    grid=[];
    for (let row=0;row<rows;row++) {
      const y = (row-(rows-1)/2)*spacing + H/2;
      for (let col=0;col<cols;col++) {
        const x = (col-(cols-1)/2)*spacing + W/2;
        const u=x/W,v=y/H;
        const a=mask[((row*4+2)*soft.width+col*4+2)*4+3]/255;
        const light=.73+.14*Math.sin(tau*(u*1.25+v*.85))+.12*Math.cos(v*9-u*5);
        const fade=smooth((v-.03)/.17)*smooth((1-v)/.15);
        const density=(.053+light*.07+a*(.25+light*.69))*fade;
        const side=spacing*(.065+.57*density);
        const guard=1-smooth((Math.abs(x-W*.5)/wordWidth-.37)/.21);
        const weight=guard*(1-smooth((Math.abs(y-wordY)/wordHeight-.2)/.62));
        grid.push({x,y,side,alpha:(.05+density*.21)*(1-.27*weight),weight,fade});
      }
    }
    ink.setTransform(scale,0,0,scale,0,0);
    ink.fillStyle='#131313';
    for (const dot of grid) {
      ink.globalAlpha=dot.alpha;
      ink.fillRect(dot.x-dot.side/2,dot.y-dot.side/2,dot.side,dot.side);
    }
    ink.globalAlpha=1;
    still=document.createElement('canvas');
    still.width=canvas.width;
    still.height=canvas.height;
    still.getContext('2d').drawImage(canvas,0,0);
    waves.length=0;
  }

  // Restore the static print and redraw just the rectangle containing the
  // ripples. Incoming points share one animation loop with a bounded history.
  function animate(now) {
    nextFrame=0;
    while (waves.length && now-waves[0].start>=lifetime) waves.shift();
    ink.setTransform(1,0,0,1,0,0);
    ink.globalAlpha=1;
    ink.globalCompositeOperation='copy';
    ink.drawImage(still,0,0);
    ink.globalCompositeOperation='source-over';
    if (!waves.length) return;
    const reach=Math.min(360,Math.max(158,W*.255));
    const width=Math.max(24,spacing*3.5);
    let x0=W,y0=H,x1=0,y1=0;
    for (const w of waves) {
      const t=clamp((now-w.start)/lifetime);
      w.r=reach*(1-(1-t)**1.55);
      w.strength=(1-t)**1.4*smooth(t/.075);
      const bound=w.r+width*2.75;
      x0=Math.min(x0,w.x-bound); x1=Math.max(x1,w.x+bound);
      y0=Math.min(y0,w.y-bound); y1=Math.max(y1,w.y+bound);
    }
    ink.setTransform(scale,0,0,scale,0,0);
    for (const dot of grid) {
      const {x,y,side,alpha}=dot;
      if(x<x0||x>x1||y<y0||y>y1) continue;
      let dx=0,dy=0,light=0;
      for (const w of waves) {
        const ax=x-w.x, ay=y-w.y;
        const d=Math.sqrt(ax*ax+ay*ay);
        const k=(d-w.r)/width;
        if(Math.abs(k)>2.7) continue;
        const pulse=w.strength*Math.exp(-k*k);
        const amount=spacing*1.4*pulse/(d+2);
        dx+=ax*amount; dy+=ay*amount; light+=pulse;
      }
      if(light*dot.fade<.006) continue;
      // Saturate the combined displacement so intersecting waves do not
      // collapse a row of neighbouring squares into a single dark seam.
      const falloff=dot.fade/Math.sqrt(1+(light/1.35)**2);
      // Erase the original cell before the displaced dots are painted.
      dot.dx=dx*falloff;dot.dy=dy*falloff;dot.light=light*dot.fade;
      ink.clearRect(x-side/2-1,y-side/2-1,side+2,side+2);
    }
    for (const dot of grid) {
      if(!dot.light) continue;
      const strength=Math.tanh(dot.light);
      const size=dot.side+strength*spacing*.28;
      ink.globalAlpha=dot.alpha+strength*(.26-.13*dot.weight);
      ink.fillRect(dot.x+dot.dx-size/2,dot.y+dot.dy-size/2,size,size);
      dot.light=0;
    }
    nextFrame=requestAnimationFrame(animate);
  }
  function disturb(e) {
    if(reduce.matches||!still||!e.isPrimary) return;
    const {left,top}=hero.getBoundingClientRect();
    const x=e.clientX-left,y=e.clientY-top, start=performance.now();
    const last=waves.at(-1);
    if(last && e.type==='pointermove' && (start-last.start<interval || Math.hypot(x-last.x,y-last.y)<spacing*1.5)) return;
    waves.push({x,y,start});
    if(waves.length>Math.ceil(lifetime/interval)) waves.shift();
    if(!nextFrame) nextFrame=requestAnimationFrame(animate);
  }
  hero.addEventListener('pointermove',disturb,{passive:true});
  hero.addEventListener('pointerdown',disturb,{passive:true});
  reduce.addEventListener('change',()=>{waves.length=0;});
  new ResizeObserver(reset).observe(hero);
  reset();
})();
