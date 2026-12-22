/* Line Cook — a one-handed, first-person mini kitchen. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas:$('scene'),antialias:true});
  } catch (error) {
    $('error').hidden = false;
    $('error').textContent = 'Nie można uruchomić grafiki 3D. Otwórz grę w przeglądarce z obsługą WebGL.';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.65));
  // Ink contours and subtly textured colors evoke original vintage animation cels.
  renderer.outputEncoding = T.LinearEncoding;
  const scene = new T.Scene();
  scene.background = new T.Color('#e8c894');
  const camera = new T.PerspectiveCamera(72,1,.045,15);
  camera.rotation.order = 'YXZ';
  camera.position.set(0,2.58,0);
  scene.add(camera);
  const world = new T.Group();
  scene.add(world);

  const palette = {
    ink:'#321f1a', cream:'#e8d5a8', coral:'#c6543e', peach:'#d7a86c',
    teal:'#66938b', mint:'#91ac91', yellow:'#e5b54f', red:'#c43e29',
    leaf:'#4b7142', green:'#7e9a47', steel:'#a9b5b1', charcoal:'#3d3f36',
    brown:'#98653d', toast:'#c6914d'
  };
  // The paint is a deterministic paper-and-brush texture, shared by every colored shape.
  const paintCanvas=document.createElement('canvas');
  paintCanvas.width=paintCanvas.height=128;
  const paint=paintCanvas.getContext('2d');
  paint.fillStyle='#fffcf5';paint.fillRect(0,0,128,128);
  let seed=814;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<1100;i++){
    const ink=Math.floor(189+random()*58);
    paint.fillStyle='rgba('+ink+','+(ink-3)+','+(ink-10)+','+(.06+random()*.17)+')';
    paint.fillRect(random()*128,random()*128,.4+random()*1.7,.3+random()*2);
  }
  for(let i=0;i<32;i++){
    paint.strokeStyle='rgba(113,81,48,.045)';paint.lineWidth=.5;
    const x=random()*128,y=random()*128;paint.beginPath();paint.moveTo(x,y);paint.lineTo(x+3+random()*15,y+random()*3);paint.stroke();
  }
  const paintTexture=new T.CanvasTexture(paintCanvas);
  const ramp=new T.DataTexture(new Uint8Array([100,100,100,180,180,180,255,255,255]),3,1,T.RGBFormat);
  ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;
  const materials=new Map();
  function mat(color){
    if(!materials.has(color))materials.set(color,new T.MeshToonMaterial({color,map:paintTexture,gradientMap:ramp}));
    return materials.get(color);
  }
  const lineMat=new T.LineBasicMaterial({color:palette.ink,transparent:true,opacity:.85});
  const outlineMat=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color(palette.ink)}},
    vertexShader:`void main(){
      vec4 point=modelViewMatrix*vec4(position,1.0);
      vec3 n=normalize(normalMatrix*normal);
      float uneven=0.0105+0.0025*sin(position.x*39.0+position.y*31.0+position.z*19.0);
      point.xyz+=n*uneven;
      gl_Position=projectionMatrix*point;
    }`,
    fragmentShader:'uniform vec3 ink; void main(){gl_FragColor=vec4(ink,1.0);}',
    side:T.BackSide
  });
  function group(x=0,y=0,z=0,parent=world){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function mesh(geo,color,parent=world,x=0,y=0,z=0,outline=false){
    const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);parent.add(m);
    if(outline){
      const ink=new T.Mesh(geo,outlineMat);m.add(ink);
      if(geo.type==='BoxGeometry')m.add(new T.LineSegments(new T.EdgesGeometry(geo,36),lineMat));
    }
    return m;
  }
  function box(w,h,d,x,y,z,color,parent=world,outline=true){
    return mesh(new T.BoxGeometry(w,h,d),color,parent,x,y,z,outline);
  }
  function cyl(rt,rb,h,x,y,z,color,parent=world,segments=32,outline=true){
    return mesh(new T.CylinderGeometry(rt,rb,h,segments),color,parent,x,y,z,outline);
  }
  function ball(r,x,y,z,color,parent=world,sx=1,sy=1,sz=1,segments=16){
    const m=mesh(new T.SphereGeometry(r,Math.max(20,segments),14),color,parent,x,y,z,true);
    m.scale.set(sx,sy,sz);return m;
  }
  function ring(radius,tube,x,y,z,color,parent=world){
    const m=mesh(new T.TorusGeometry(radius,tube,8,36),color,parent,x,y,z,true);
    m.rotation.x=Math.PI/2;return m;
  }
  function clear(g){
    for(const child of [...g.children]){
      g.remove(child);
      const geometries=new Set();child.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});geometries.forEach(geo=>geo.dispose());
    }
  }
  function shadow(x,z,r,parent=world,y=1.025){
    const g=new T.Mesh(new T.CircleGeometry(r,28),new T.MeshBasicMaterial({color:'#3e6555',transparent:true,opacity:.14,depthWrite:false}));
    g.rotation.x=-Math.PI/2;g.position.set(x,y,z);parent.add(g);return g;
  }
  function sign(text,x,y,z,rotation,color=palette.ink,width=1.3){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const ctx=c.getContext('2d');ctx.fillStyle=palette.cream;ctx.fillRect(0,0,512,128);
    ctx.strokeStyle=color;ctx.lineWidth=7;ctx.strokeRect(5,5,502,118);
    ctx.fillStyle=color;ctx.font='italic bold 56px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65);
    const tex=new T.CanvasTexture(c);
    const m=new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map:tex}));
    m.position.set(x,y,z);m.rotation.y=rotation;world.add(m);
  }
  const hemi=new T.HemisphereLight('#fff0cb','#b4a98d',.75);scene.add(hemi);
  const key=new T.DirectionalLight('#fff1cf',.70);key.position.set(-2,5,3);scene.add(key);
  const fill=new T.DirectionalLight('#f0d7b4',.16);fill.position.set(3,3,-4);scene.add(fill);

  // The player is fixed in the central square, surrounded by one continuous counter.
  box(6,.12,6,0,-.08,0,palette.ink,world,false);
  for(let x=-3;x<3;x++)for(let z=-3;z<3;z++){
    box(.99,.025,.99,x+.5,.006,z+.5,(x+z)%2===0?'#d9c8a9':'#7b9b8a',world,false);
  }
  const walls=[
    {x:0,z:-2.7,a:0},{x:2.7,z:0,a:-Math.PI/2},
    {x:0,z:2.7,a:Math.PI},{x:-2.7,z:0,a:Math.PI/2}
  ];
  for(const w of walls){
    const g=group(w.x,0,w.z);g.rotation.y=w.a;
    box(5.5,2.7,.12,0,1.37,0,palette.peach,g,false);
    box(5.5,.20,.14,0,.12,.02,palette.ink,g,false);
    box(5.5,.9,.09,0,1.44,.075,palette.cream,g,false);
    for(let i=-5;i<=5;i++)box(.022,.9,.011,i*.5,1.44,.126,'#bda172',g,false);
    box(5.5,.025,.011,0,1.44,.126,'#bda172',g,false);
    box(5.5,.12,.16,0,1.95,.04,palette.teal,g);
  }
  function counter(x,z,w,d,a){
    const g=group(x,0,z);g.rotation.y=a;
    box(w,.81,d,0,.48,0,palette.teal,g);
    box(w+.05,.10,d+.05,0,.95,0,palette.cream,g);
    box(w,.08,d-.04,0,.10,0,palette.ink,g);
    const count=Math.max(1,Math.floor(w/.65));
    for(let i=0;i<count;i++){
      const cx=-w/2+(i+.5)*w/count;
      box(w/count-.035,.64,.035,cx,.49,d/2+.011,palette.mint,g);
      box(.22,.045,.045,cx,.7,d/2+.047,palette.ink,g);
    }
    return g;
  }
  // 2.08 m clear opening, with objects about 1.35–1.65 m from the player.
  counter(0,-1.78,4.7,1.48,0);
  counter(0,1.78,4.7,1.48,Math.PI);
  counter(-1.78,0,2.08,1.48,Math.PI/2);
  counter(1.78,0,2.08,1.48,-Math.PI/2);
  // A few illustrated kitchen details give the ring distinct landmarks.
  sign('BON APPÉTIT',0,2.15,-2.61,0,palette.ink,1.48);
  sign('MISE EN PLACE',-2.61,2.15,0,Math.PI/2,palette.ink,1.45);
  sign('CUISINE',2.61,2.15,0,-Math.PI/2,palette.ink,1.25);
  sign('SERVICE!',0,2.15,2.61,Math.PI,palette.ink,1.25);
  for(const x of [-.9,.9]){
    box(.52,.08,.28,x,1.71,-2.36,palette.teal);
    for(let i=0;i<2;i++){
      cyl(.09,.08,.22,x-.12+i*.24,1.86,-2.35,i?palette.coral:palette.yellow);
      cyl(.10,.10,.045,x-.12+i*.24,1.99,-2.35,palette.ink);
    }
  }
  const matGroup=group(0,.034,0);
  box(1.6,.02,1.6,0,0,0,palette.ink,matGroup);
  for(let i=0;i<7;i++)box(1.48,.008,.035,0,.016,-.69+i*.23,'#466e5f',matGroup,false);
  // Ingredient tray, cutting board, pan and serving plate are all on this counter.
  const tray=group(-1.56,1.002,0);tray.rotation.y=Math.PI/2;
  box(1.40,.065,.69,0,.035,0,palette.yellow,tray);
  box(1.40,.10,.055,0,.10,-.34,palette.coral,tray);
  box(1.40,.10,.055,0,.10,.34,palette.coral,tray);
  for(const s of [-1,1])box(.055,.10,.69,s*.68,.10,0,palette.coral,tray);
  const interactables=[];
  function register(node,id,label){
    node.userData.target={id,label,node};interactables.push(node);return node;
  }
  const labels={tomato:'Pomidor',cucumber:'Ogórek',egg:'Jajko',mushroom:'Pieczarka',batter:'Ciasto na naleśniki',
    knife:'Nóż',cookedEgg:'Jajko sadzone',cookedSoup:'Zupa grzybowa',cookedPancake:'Naleśnik'};
  function vegetable(type,parent){
    const g=group(0,0,0,parent);
    if(type==='tomato'){
      ball(.19,0,.17,0,palette.red,g,1,.87,1);
      const leafMat=palette.leaf;
      cyl(.031,.035,.065,0,.325,0,leafMat,g,10);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        const leaf=ball(.096,Math.sin(a)*.078,.313,Math.cos(a)*.078,leafMat,g,.29,.11,1,10);
        leaf.rotation.y=a;
      }
    }else if(type==='cucumber'){
      const c=cyl(.102,.115,.39,0,.105,0,palette.green,g,12);c.rotation.z=Math.PI/2;
      for(const s of [-1,1])ball(.103,s*.196,.105,0,palette.green,g,.75,1,1,12);
      for(let i=0;i<6;i++)ball(.015,-.17+i*.06,.199,.025,palette.leaf,g,1,.45,1,8);
    }else if(type==='egg'){
      ball(.145,0,.147,0,'#efddba',g,.83,1.2,.83);
    }else if(type==='mushroom'){
      cyl(.074,.10,.20,0,.10,0,'#ebd7b4',g,16);
      ball(.205,0,.205,0,palette.brown,g,1,.65,1);
      cyl(.165,.102,.025,0,.165,0,'#5d422e',g,20);
      ball(.066,-.075,.288,.052,'#ebc99a',g,1,.12,.58);
    }else if(type==='batter'){
      cyl(.16,.12,.27,0,.14,0,palette.cream,g,24);
      ring(.15,.021,0,.285,0,palette.ink,g);
      cyl(.14,.14,.012,0,.267,0,'#e6b96b',g,24);
      const handle=ring(.075,.023,.174,.15,0,palette.coral,g);
      handle.rotation.set(0,0,Math.PI/2);
      const spout=box(.12,.045,.095,-.14,.28,0,palette.cream,g);spout.rotation.z=.20;
      box(.25,.095,.17,0,.135,.015,palette.teal,g);
    }
  }
  function item(id,x,y,z,rotation=0){
    const node=register(group(x,y,z),id,labels[id]);node.rotation.y=rotation;
    vegetable(id,node);
    return {id,node,home:new T.Vector3(x,y,z),rotation,chopped:false};
  }
  const ingredients={
    tomato:item('tomato',-1.56,1.075,.44),
    cucumber:item('cucumber',-1.56,1.075,0,Math.PI/2),
    egg:item('egg',-1.56,1.075,-.44),
    mushroom:item('mushroom',-1.63,1.04,1.02),
    batter:item('batter',-1.63,1.04,-1.02)
  };
  // Two small dishes sit at the corners of the same continuous counter.
  for(const z of [-1.02,1.02]){
    cyl(.245,.20,.045,-1.63,1.025,z,palette.teal);
    ring(.23,.021,-1.63,1.051,z,palette.cream);
  }
  const board=register(group(-.12,1.005,-1.58),'board','Deska');
  box(.91,.065,.66,0,.035,0,'#edae62',board);
  for(let i=0;i<4;i++)box(.82,.006,.014,0,.071,-.22+i*.147,'#c27e42',board,false);
  const knifeRest=register(group(.49,1.006,-1.54),'knifeRest','Nóż');
  box(.29,.023,.55,0,.012,0,palette.mint,knifeRest);
  const knifeNode=register(group(.49,1.035,-1.54),'knife','Nóż');
  box(.16,.027,.39,0,.04,-.09,palette.steel,knifeNode);
  box(.11,.075,.19,0,.045,.20,palette.coral,knifeNode);
  box(.17,.045,.025,0,.04,.113,palette.ink,knifeNode);
  for(let i=0;i<2;i++)ball(.013,0,.085,.15+i*.08,palette.cream,knifeNode,1,.35,1,8);
  const knife={id:'knife',node:knifeNode,home:new T.Vector3(.49,1.035,-1.54),rotation:.10};
  knifeNode.rotation.y=knife.rotation;
  const stove=group(1.59,1.003,0);stove.rotation.y=-Math.PI/2;
  box(1.11,.065,.86,0,.035,0,palette.coral,stove);
  box(1.04,.024,.75,0,.08,0,palette.charcoal,stove);
  ring(.34,.034,0,.105,0,palette.ink,stove);
  for(const x of [-.36,.36])cyl(.062,.062,.032,x,.108,.30,palette.yellow,stove,16);
  const pan=register(group(1.59,1.115,0),'pan','Patelnia');pan.rotation.y=-Math.PI/2;
  cyl(.29,.25,.072,0,.036,0,palette.charcoal,pan);
  ring(.28,.023,0,.075,0,palette.ink,pan);
  box(.12,.05,.33,0,.05,.43,palette.coral,pan);
  const burnerGlow=ring(.32,.021,1.59,1.103,0,palette.coral);
  burnerGlow.visible=false;
  const potBase=group(1.59,1.003,-.88);
  box(.79,.055,.73,0,.03,0,palette.coral,potBase);
  ring(.30,.03,0,.085,0,palette.charcoal,potBase);
  const pot=register(group(1.59,1.09,-.88),'pot','Garnek');
  cyl(.285,.24,.25,0,.13,0,palette.teal,pot,32);
  ring(.265,.025,0,.265,0,palette.ink,pot);
  cyl(.248,.248,.019,0,.245,0,'#bdb59a',pot);
  for(const x of [-.32,.32]){
    const handle=ring(.069,.025,x,.17,0,palette.ink,pot);
    handle.rotation.x=Math.PI/2;
  }
  const potGlow=ring(.30,.022,1.59,1.08,-.88,palette.coral);potGlow.visible=false;
  const plate=register(group(0,1.006,1.56),'plate','Talerz');
  shadow(0,1.56,.43);
  const servingDish=group(0,0,0,plate);
  const plateFood=group(0,.065,0,plate);
  const panFood=group(0,.078,0,pan);
  const potFood=group(0,.255,0,pot);
  function bowl(parent){
    cyl(.34,.235,.145,0,.085,0,palette.cream,parent);
    ring(.315,.025,0,.16,0,palette.teal,parent);
  }
  function setServingDish(soup){
    clear(servingDish);plateFood.position.y=soup ? .15 : .065;
    plate.userData.target.label=soup?'Miska':'Talerz';
    if(soup)bowl(servingDish);
    else{
      cyl(.39,.30,.055,0,.035,0,'#f8e7c7',servingDish);
      ring(.358,.029,0,.070,0,palette.teal,servingDish);
    }
  }
  setServingDish(false);
  function eggFood(parent,cooked){
    const g=group(0,0,0,parent);
    ball(.21,0,.022,0,cooked?'#fff5d4':'#c3d6c3',g,1,.13,.81);
    ball(.093,.04,.056,0,palette.yellow,g,1,.61,1);
    return g;
  }
  function soupFood(parent,cooked){
    const g=group(0,0,0,parent);
    cyl(.245,.245,.023,0,.009,0,cooked?'#b68b53':'#d0b77d',g,30);
    for(let i=0;i<5;i++){
      const a=i*1.25;
      ball(.046,Math.cos(a)*.14,.021,Math.sin(a)*.14,'#e6cc98',g,1,.32,.7);
      if(cooked)ball(.018,Math.cos(a+.6)*.105,.028,Math.sin(a+.6)*.105,palette.leaf,g,1,.3,1);
    }
    return g;
  }
  function pancakeFood(parent,browned=false){
    const g=group(0,0,0,parent);
    cyl(.245,.235,.026,0,.019,0,browned?palette.toast:'#f0c77b',g,30);
    if(browned){
      for(let i=0;i<8;i++){
        const a=i*2.39,r=.06+(i%3)*.06;
        ball(.022,Math.cos(a)*r,.035,Math.sin(a)*r,'#8e5c36',g,1,.10,.69);
      }
    }
    return g;
  }
  function drawSteam(parent){
    const g=group(0,.1,0,parent);
    for(let i=0;i<3;i++){
      const x=(i-1)*.12,z=(i%2)*.07-.035;
      const curve=new T.CatmullRomCurve3([
        new T.Vector3(x,0,z),new T.Vector3(x-.045,.11,z),
        new T.Vector3(x+.06,.22,z),new T.Vector3(x-.01,.34,z)
      ]);
      mesh(new T.TubeGeometry(curve,12,.012,5,false),'#f8e2b9',g);
    }
    g.visible=false;return g;
  }
  const panSteam=drawSteam(pan),potSteam=drawSteam(pot);
  function choppedPieces(type,parent,count=5){
    const g=group(0,0,0,parent);
    for(let i=0;i<count;i++){
      const x=(i%3-1)*.12,z=(Math.floor(i/3)-.4)*.12;
      if(type==='tomato'){
        ball(.095,x,.055,z,palette.red,g,1,.64,.9);
        ball(.056,x,.105,z,'#ef8a55',g,1,.18,.7);
      }else if(type==='cucumber'){
        cyl(.086,.086,.055,x,.034,z,palette.leaf,g,14);
        cyl(.066,.066,.013,x,.068,z,'#c7d28d',g,14);
      }else{
        ball(.092,x,.042,z,'#e5c69a',g,1,.4,.75);
        ball(.090,x,.071,z,palette.brown,g,1,.13,.67);
      }
    }
    return g;
  }
  const cooked={id:'cookedEgg',node:group(0,0,0)};
  eggFood(cooked.node,true);cooked.node.visible=false;
  const cookedSoup={id:'cookedSoup',node:group(0,0,0)};
  bowl(cookedSoup.node);soupFood(group(0,.15,0,cookedSoup.node),true);cookedSoup.node.visible=false;
  const cookedPancake={id:'cookedPancake',node:group(0,0,0)};
  pancakeFood(cookedPancake.node,true);cookedPancake.node.visible=false;
  const highlight=new T.Mesh(new T.TorusGeometry(.24,.012,8,36),new T.MeshBasicMaterial({color:'#e96140',depthTest:true}));
  highlight.rotation.x=Math.PI/2;world.add(highlight);highlight.visible=false;

  // Each operation advances a clear, one-thumb sequence while sharing a single workspace.
  const recipes=[
    {name:'Sałatka z pomidora i ogórka',steps:5},
    {name:'Jajko sadzone',steps:4},
    {name:'Zupa grzybowa',steps:5},
    {name:'Naleśnik z patelni',steps:5}
  ];
  const stages=[];
  function cuttingStages(phase,step,id,label,destination,transfer,transferTask){
    const food=ingredients[id];
    stages.push(
      {phase,step,target:food.node,task:'Podnieś '+label,action:'Podnieś',run:()=>pick(food)},
      {phase,step,target:board,task:'Połóż '+label+' na desce',action:'Połóż',run:placeBoard},
      {phase,step,target:knife.node,task:'Weź nóż',action:'Weź nóż',run:()=>pick(knife)},
      {phase,step,target:board,task:'Pokrój '+label,action:'Krój',type:'chop'},
      {phase,step:step+1,target:knifeRest,task:'Odłóż nóż',action:'Odłóż',run:storeKnife},
      {phase,step:step+1,target:food.node,task:'Podnieś pokrojony składnik',action:'Podnieś',run:pickChopped},
      {phase,step:step+1,target:destination,task:transferTask,action:'Przełóż',run:transfer}
    );
  }
  cuttingStages(0,0,'tomato','pomidora',plate,plateItem,'Przenieś pomidora na talerz');
  cuttingStages(0,2,'cucumber','ogórka',plate,plateItem,'Przenieś ogórka na talerz');
  stages.push(
    {phase:0,step:4,target:plate,task:'Wydaj sałatkę',action:'Wydaj',type:'serve',run:serve},
    {phase:1,step:0,target:ingredients.egg.node,task:'Podnieś jajko',action:'Podnieś',run:()=>pick(ingredients.egg)},
    {phase:1,step:0,target:pan,task:'Wbij jajko na patelnię',action:'Wbij jajko',run:()=>startCooking(panFood,burnerGlow,panSteam,g=>eggFood(g,false))},
    {phase:1,step:1,target:pan,task:'Poczekaj, aż jajko się usmaży',action:'Smażenie',type:'cook',duration:6,glow:burnerGlow,steam:panSteam,done:()=>showCooked(panFood,g=>eggFood(g,true),'Jajko usmażone!')},
    {phase:1,step:2,target:pan,task:'Podnieś jajko z patelni',action:'Podnieś',run:()=>takeCooked(cooked,panFood)},
    {phase:1,step:2,target:plate,task:'Przenieś jajko na talerz',action:'Przełóż',run:plateItem},
    {phase:1,step:3,target:plate,task:'Wydaj jajko',action:'Wydaj',type:'serve',run:serve}
  );
  cuttingStages(2,0,'mushroom','pieczarkę',pot,()=>startCooking(potFood,potGlow,potSteam,g=>soupFood(g,false)),'Wrzuć pieczarkę do garnka');
  stages.push(
    {phase:2,step:2,target:pot,task:'Gotuj zupę na wolnym ogniu',action:'Gotowanie',type:'cook',duration:7,glow:potGlow,steam:potSteam,done:()=>showCooked(potFood,g=>soupFood(g,true),'Zupa jest gotowa!')},
    {phase:2,step:3,target:pot,task:'Nabierz zupę do miski',action:'Nabierz zupę',run:()=>takeCooked(cookedSoup,potFood)},
    {phase:2,step:3,target:plate,task:'Postaw miskę na blacie',action:'Postaw',run:plateItem},
    {phase:2,step:4,target:plate,task:'Wydaj zupę',action:'Wydaj',type:'serve',run:serve},
    {phase:3,step:0,target:ingredients.batter.node,task:'Podnieś dzbanek z ciastem',action:'Podnieś',run:()=>pick(ingredients.batter)},
    {phase:3,step:0,target:pan,task:'Wlej ciasto na patelnię',action:'Wlej ciasto',run:()=>startCooking(panFood,burnerGlow,panSteam,g=>pancakeFood(g,false))},
    {phase:3,step:1,target:pan,task:'Usmaż naleśnik z jednej strony',action:'Smażenie',type:'cook',duration:4,glow:burnerGlow,steam:panSteam,done:()=>toast('Czas przewrócić naleśnik!')},
    {phase:3,step:2,target:pan,task:'Przewróć naleśnik',action:'Przewróć',type:'flip',run:flipPancake},
    {phase:3,step:3,target:pan,task:'Dosmaż naleśnik z drugiej strony',action:'Smażenie',type:'cook',duration:4,glow:burnerGlow,steam:panSteam,done:()=>toast('Naleśnik gotowy!')},
    {phase:3,step:4,target:pan,task:'Podnieś naleśnik',action:'Podnieś',run:()=>takeCooked(cookedPancake,panFood)},
    {phase:3,step:4,target:plate,task:'Połóż naleśnik na talerzu',action:'Połóż',run:plateItem},
    {phase:3,step:4,target:plate,task:'Wydaj naleśnik',action:'Wydaj',type:'serve',run:serve}
  );
  let stageIndex=0,served=0,elapsed=0,started=false,paused=false,finished=false;
  let held=null,boardItem=null,cuts=0,cookTime=0,knifeSwing=0,flipTime=0,toastTimer;
  let motion=false,sensorAvailable=false,raw=null,reference=null,baseYaw=0,baseBeta=0;
  const DOWNWARD_VIEW=-.82;
  let yaw=0,pitch=DOWNWARD_VIEW,lastOrientationTime=0,lastMotionTime=0,gravityEstimate=null;
  let gestureSign=0,gestureArmed=true,lastCutAt=-Infinity,lastYawSpeed=0;
  const clamp=T.MathUtils.clamp;
  const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
  const stage=()=>stages[stageIndex];
  function toast(text){
    $('toast').textContent=text;$('toast').classList.add('visible');
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),1900);
  }
  function formatTime(s){const n=Math.floor(s);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
  function heldLabel(){return held?(held.chopped?'Pokrojony składnik':labels[held.id]):'Pusto';}
  function reset(){
    stageIndex=0;served=0;elapsed=0;started=true;paused=false;finished=false;
    held=null;boardItem=null;cuts=0;cookTime=0;knifeSwing=0;flipTime=0;
    for(const it of Object.values(ingredients)){
      world.add(it.node);it.node.visible=true;it.node.position.copy(it.home);it.node.scale.setScalar(1);it.node.rotation.set(0,it.rotation,0);
      it.chopped=false;it.node.userData.target.label=labels[it.id];clear(it.node);vegetable(it.id,it.node);
    }
    world.add(knife.node);knife.node.visible=true;knife.node.position.copy(knife.home);knife.node.scale.setScalar(1);knife.node.rotation.set(0,knife.rotation,0);
    for(const food of [cooked,cookedSoup,cookedPancake]){
      world.add(food.node);food.node.visible=false;food.node.scale.setScalar(1);
    }
    clear(plateFood);clear(panFood);clear(potFood);
    setServingDish(false);burnerGlow.visible=potGlow.visible=panSteam.visible=potSteam.visible=false;
    panFood.position.y=.078;panFood.rotation.set(0,0,0);
    // Point toward the first ingredient; the player's real pose becomes this initial heading.
    world.updateMatrixWorld(true);yaw=headingTo(ingredients.tomato.node);pitch=DOWNWARD_VIEW;recenter(false);resetGesture();
    $('intro').hidden=true;$('pause-menu').hidden=true;$('finish').hidden=true;$('hud').hidden=false;
    modeUI();updateHud();toast('Pierwsze zamówienie!');
  }
  function advance(){
    stageIndex++;
    if(stageIndex>=stages.length){finish();return;}
    if(stage().type==='chop'||stage().type==='flip')resetGesture();
    updateHud();
  }
  function updateHud(){
    if(finished)return;
    const s=stage(),recipe=recipes[s.phase];
    $('dish').textContent=recipe.name;$('order-number').textContent='0'+(s.phase+1);
    $('score').textContent=served+'/'+recipes.length;$('held-name').textContent=heldLabel();
    $('ticket-label').textContent=s.type==='cook'?(s.target===pot?'GOTOWANIE':'SMAŻENIE'):'DO ZROBIENIA';
    $('task').textContent=s.type==='chop'?(motion?'Krój ruchem telefonu':'Krój: dotknij 3 razy'):s.type==='flip'?(motion?'Podrzuć naleśnik ruchem telefonu':'Przewróć naleśnik'):s.task;
    $('steps').replaceChildren(...Array.from({length:recipe.steps},(_,i)=>{
      const el=document.createElement('i');el.className=i<s.step?'done':i===s.step?'current':'';return el;
    }));
    $('cut-meter').hidden=s.type!=='chop';
    [...$('cut-meter').children].forEach((el,i)=>el.classList.toggle('done',i<cuts));
  }
  function pick(it){
    held=it;camera.add(it.node);it.node.position.set(.17,-.30,-.86);it.node.scale.setScalar(.68);it.node.rotation.set(0,0,0);
    if(it.id==='knife')it.node.rotation.set(-.25,-.25,-.60);
    it.node.visible=true;
    advance();
  }
  function releaseTo(parent,position,rotation=0){
    const it=held;held=null;parent.add(it.node);it.node.position.copy(position);it.node.scale.setScalar(1);it.node.rotation.set(0,rotation,0);return it;
  }
  function placeBoard(){
    boardItem=releaseTo(board,new T.Vector3(0,.071,0));cuts=0;advance();
  }
  function storeKnife(){releaseTo(world,knife.home,knife.rotation);knifeSwing=0;advance();}
  function pickChopped(){const it=boardItem;boardItem=null;pick(it);}
  function plateItem(){
    const it=releaseTo(world,new T.Vector3(0,0,0));
    it.node.visible=false;
    if(it.id==='cookedEgg')eggFood(plateFood,true);
    else if(it.id==='cookedSoup')soupFood(plateFood,true);
    else if(it.id==='cookedPancake')pancakeFood(plateFood,true);
    else{
      const food=choppedPieces(it.id,plateFood);
      food.position.x=it.id==='tomato'?-.13:.13;
    }
    advance();
  }
  function startCooking(container,glow,steam,buildFood){
    const it=releaseTo(world,held.home);it.node.visible=false;
    cookTime=0;clear(container);buildFood(container);glow.visible=steam.visible=true;advance();
  }
  function showCooked(container,buildFood,message){
    clear(container);buildFood(container);toast(message);
  }
  function takeCooked(food,container){clear(container);pick(food);}
  function flipPancake(){
    clear(panFood);pancakeFood(panFood,true);flipTime=.65;
    cookTime=0;burnerGlow.visible=panSteam.visible=true;
    if(navigator.vibrate)navigator.vibrate(45);
    toast('Przewrócony!');advance();
  }
  function serve(){
    served++;
    if(navigator.vibrate)navigator.vibrate([30,25,55]);
    clear(plateFood);
    if(served<recipes.length){
      setServingDish(served===2);toast('Danie wydane! Kolejne zamówienie.');
    }
    advance();
  }
  function finish(){
    finished=true;
    let best=elapsed;
    try{best=Math.min(Number(localStorage.getItem('linecook-best-v3')||Infinity),elapsed);localStorage.setItem('linecook-best-v3',String(best));}catch(e){}
    $('result').textContent=served+'/'+recipes.length+' zamówienia wydane. Czas '+formatTime(elapsed)+'. Rekord '+formatTime(best)+'.';
    $('finish').hidden=false;$('hud').hidden=true;highlight.visible=false;
  }
  function headingTo(node){const p=node.getWorldPosition(new T.Vector3());return Math.atan2(-p.x,-p.z);}
  function angleToTarget(){return wrap(headingTo(stage().target)-yaw);}
  function inReach(){return Math.abs(angleToTarget())<.57;}
  function chop(){
    if(!started||paused||finished||stage().type!=='chop'||!inReach())return false;
    cuts++;knifeSwing=.26;
    if(navigator.vibrate)navigator.vibrate(24);
    clear(boardItem.node);choppedPieces(boardItem.id,boardItem.node,Math.min(5,cuts+2));
    boardItem.node.userData.target.label='Pokrojony składnik';
    if(cuts>=3){
      boardItem.chopped=true;toast('Gotowe!');advance();
    }else updateHud();
    return true;
  }
  function activate(){
    if(!started||paused||finished)return;
    const s=stage();
    if(!inReach()){toast('Obróć się zgodnie ze strzałką.');return;}
    if(s.type==='chop'){
      if(motion)toast('Wykonaj krótki ruch telefonem w dół.');
      else chop();
      return;
    }
    if(s.type==='flip'&&motion){toast('Podrzuć telefon krótkim ruchem do góry.');return;}
    if(s.type==='cook')return;
    s.run();
  }

  // With the screen facing upwards, alpha tracks rotation around the vertical axis.
  // Using it directly avoids a camera roll/yaw singularity when the phone is flat.
  function resetGesture(){
    gestureSign=0;gestureArmed=true;lastCutAt=-Infinity;gravityEstimate=null;
  }
  function recenter(show=true){
    reference=raw?{...raw}:null;baseYaw=yaw;baseBeta=raw?.beta||0;
    resetGesture();if(show)toast('Widok wycentrowany.');
  }
  function stroke(signal,threshold,now){
    if(!motion||!started||paused||finished||!inReach()||lastYawSpeed>2.7)return;
    const type=stage().type;
    if(type!=='chop'&&type!=='flip')return;
    if(Math.abs(signal)<threshold*.35){gestureArmed=true;return;}
    if(Math.abs(signal)<threshold||!gestureArmed||now-lastCutAt<400)return;
    const sign=Math.sign(signal);
    if(gestureSign!==0&&sign!==gestureSign)return;
    gestureSign=sign;gestureArmed=false;
    if(type==='flip'){flipPancake();lastCutAt=now;}else if(chop())lastCutAt=now;
  }
  function orientation(e){
    if(![e.alpha,e.beta,e.gamma].every(v=>typeof v==='number'&&Number.isFinite(v)))return;
    const rad=T.MathUtils.degToRad,now=performance.now();
    const previous=raw,dt=(now-lastOrientationTime)/1000;
    raw={alpha:rad(e.alpha),beta:rad(e.beta),gamma:rad(e.gamma)};
    sensorAvailable=true;lastOrientationTime=now;
    if(!motion)return;
    if(!reference){recenter(false);return;}
    yaw=baseYaw+wrap(raw.alpha-reference.alpha);
    // Small pitch response, anchored to the downward camera view of the counter.
    pitch=clamp(DOWNWARD_VIEW+(raw.beta-baseBeta)*.30,-1.03,-.52);
    if(previous&&dt>0&&dt<.3){
      lastYawSpeed=Math.abs(wrap(raw.alpha-previous.alpha)/dt);
      // Tilt gesture fallback for devices that expose orientation but not acceleration.
      if(now-lastMotionTime>350)stroke((raw.beta-previous.beta)/dt,1.65,now);
    }
  }
  function motionEvent(e){
    if(!motion||!raw)return;
    const now=performance.now();
    let a=e.acceleration;
    const direct=a&&[a.x,a.y,a.z].every(v=>typeof v==='number'&&Number.isFinite(v));
    if(!direct)a=e.accelerationIncludingGravity;
    if(!a||![a.x,a.y,a.z].every(v=>typeof v==='number'&&Number.isFinite(v)))return;
    lastMotionTime=now;
    const {beta,gamma}=raw;
    // Project the device axes onto the world's vertical axis to isolate a knife-like stroke.
    let vertical=-Math.cos(beta)*Math.sin(gamma)*a.x+Math.sin(beta)*a.y+Math.cos(beta)*Math.cos(gamma)*a.z;
    if(!direct){
      if(gravityEstimate===null)gravityEstimate=vertical;
      gravityEstimate=gravityEstimate*.92+vertical*.08;
      vertical-=gravityEstimate;
    }
    stroke(vertical,2.5,now);
  }
  window.addEventListener('deviceorientation',orientation);
  window.addEventListener('devicemotion',motionEvent);
  async function enableMotion(){
    try{
      if(!window.DeviceOrientationEvent)throw Error('brak czujników');
      // Both requests must be initiated directly by the same user gesture on iOS.
      const orientationRequest=typeof window.DeviceOrientationEvent.requestPermission==='function'
        ? window.DeviceOrientationEvent.requestPermission():Promise.resolve('granted');
      const motionRequest=typeof window.DeviceMotionEvent?.requestPermission==='function'
        ? window.DeviceMotionEvent.requestPermission():Promise.resolve('granted');
      const [o]=await Promise.allSettled([orientationRequest,motionRequest]);
      if(o.status!=='fulfilled'||o.value!=='granted')throw Error('brak zgody');
      motion=true;sensorAvailable=false;raw=null;reference=null;lastMotionTime=0;recenter(false);modeUI();
      setTimeout(()=>{
        if(motion&&!sensorAvailable){motion=false;modeUI();updateHud();toast('Czujniki niedostępne. Przesuwaj palcem.');}
      },2500);
      return true;
    }catch(error){motion=false;modeUI();return false;}
  }
  function modeUI(){
    $('mode-label').textContent=motion?'OBRACAJ TELEFON PŁASKO':'PRZESUŃ PALCEM, ABY SIĘ OBRÓCIĆ';
    $('toggle-motion').textContent=motion?'Przejdź do trybu dotyku':'Włącz tryb ruchu';
    $('recenter').hidden=!motion;
  }
  const raycaster=new T.Raycaster(),aim=new T.Vector2();
  function activeObject(node){
    while(node&&node!==world){
      if(!node.visible||node===camera)return false;
      node=node.parent;
    }
    return node===world;
  }
  function objectAt(x,y){
    aim.set(x,y);raycaster.setFromCamera(aim,camera);
    const hits=raycaster.intersectObjects(interactables.filter(activeObject),true);
    for(const hit of hits){
      let node=hit.object;
      while(node&&!node.userData.target)node=node.parent;
      if(node&&activeObject(node))return node;
    }
    return null;
  }
  const canvas=$('scene');let drag=null;
  function startPointer(e){
    if(!started||paused||finished)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,moved:false};
    canvas.setPointerCapture(e.pointerId);
  }
  function movePointer(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.lastX;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moved=true;
    if(drag.moved&&!motion){
      // A single horizontal swipe turns the player without moving their feet.
      yaw-=dx*2.7/Math.max(260,canvas.clientWidth);
    }
    drag.lastX=e.clientX;
  }
  function endPointer(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved){
      const r=canvas.getBoundingClientRect();
      const node=objectAt((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
      const target=stage().target;
      if(node===target||(stage().type==='chop'&&(node===board||node===boardItem?.node)))activate();
      else if(inReach())activate();
      else toast('Obróć się zgodnie ze strzałką.');
    }
    drag=null;
  }
  canvas.addEventListener('pointerdown',startPointer);
  canvas.addEventListener('pointermove',movePointer);
  canvas.addEventListener('pointerup',endPointer);
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  let actionSwipe=null,ignoreActionClick=false;
  const actionButton=$('action');
  actionButton.addEventListener('pointerdown',e=>{
    if(motion)return;
    actionSwipe={id:e.pointerId,x:e.clientX,lastX:e.clientX,moved:false};
    actionButton.setPointerCapture(e.pointerId);
  });
  actionButton.addEventListener('pointermove',e=>{
    if(!actionSwipe||actionSwipe.id!==e.pointerId)return;
    if(Math.abs(e.clientX-actionSwipe.x)>8)actionSwipe.moved=true;
    if(actionSwipe.moved)yaw-=(e.clientX-actionSwipe.lastX)*2.7/Math.max(260,canvas.clientWidth);
    actionSwipe.lastX=e.clientX;
  });
  actionButton.addEventListener('pointerup',()=>{
    ignoreActionClick=!!actionSwipe?.moved;actionSwipe=null;
  });
  actionButton.addEventListener('pointercancel',()=>{actionSwipe=null;ignoreActionClick=false;});
  actionButton.onclick=()=>{if(ignoreActionClick){ignoreActionClick=false;return;}activate();};
  const keys=new Set();
  window.addEventListener('keydown',e=>{
    if(!started||paused||finished||e.repeat)return;
    if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys.add(e.code);e.preventDefault();}
    if(e.code==='KeyE'||e.code==='Space'){e.preventDefault();activate();}
    if(e.code==='KeyC'&&!motion)chop();
    if(e.code==='Escape')pause();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();drag=null;actionSwipe=null;});
  function pause(){paused=true;keys.clear();$('pause-menu').hidden=false;}
  $('pause').onclick=pause;
  $('resume').onclick=()=>{paused=false;$('pause-menu').hidden=true;};
  $('restart').onclick=reset;$('again').onclick=reset;
  $('start-motion').onclick=async()=>{const ok=await enableMotion();reset();if(!ok)toast('Brak dostępu do czujników. Graj dotykiem.');};
  $('start-touch').onclick=()=>{motion=false;reset();};
  $('toggle-motion').onclick=async()=>{if(motion){motion=false;pitch=DOWNWARD_VIEW;}else await enableMotion();modeUI();updateHud();};
  $('recenter').onclick=()=>recenter(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!finished&&!paused)pause();});
  window.addEventListener('orientationchange',()=>{if(motion)recenter(false);});
  function resize(){
    const game=$('game'),w=game.clientWidth,h=game.clientHeight;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize);resize();
  function guide(){
    const s=stage(),angle=angleToTarget(),ready=inReach(),cutting=s.type==='chop',flipping=s.type==='flip';
    const targetLabel=s.target.userData.target?.label||'Przedmiot';
    $('guide').classList.toggle('ready',ready);
    $('guide-arrow').textContent=ready?(cutting?'↓':flipping?'↑':'✓'):angle>0?'↶':'↷';
    $('guide-text').textContent=ready?(cutting?(motion?'Ruch nożem w dół':'Dotknij, aby ciąć'):flipping?(motion?'Krótki ruch w górę':'Dotknij, aby przewrócić'):'W zasięgu ręki'):angle>0?'Obróć w lewo':'Obróć w prawo';
    $('reticle').classList.toggle('ready',ready);
    $('target').textContent=ready?targetLabel:'';
    actionButton.classList.toggle('ready',ready);
    actionButton.classList.toggle('chopping',(cutting||flipping)&&ready);
    actionButton.disabled=s.type==='cook';
    const text=ready?(cutting?(motion?'Ruch w dół':'Krój '+cuts+'/3'):flipping?(motion?'Podrzuć':'Przewróć'):s.type==='cook'?s.action+' '+Math.max(1,Math.ceil(s.duration-cookTime))+' s':s.action):'Obróć się';
    $('action-text').textContent=text;
    $('action-icon').textContent=ready?(cutting?'↓':flipping?'↑':s.type==='serve'?'★':held?'↓':'✦'):angle>0?'↶':'↷';
    const p=s.target.getWorldPosition(new T.Vector3());
    // Ring around the expected tool or surface, shown only when within view.
    highlight.position.set(p.x,Math.max(1.07,p.y+.012),p.z);
    const scale=s.target===board||s.target===plate?1.6:s.target===pan||s.target===pot?1.36:1;
    highlight.scale.setScalar(scale);highlight.visible=ready&&!cutting&&!flipping;
  }
  // Idle view shows the graphic cooking counter behind the intro.
  yaw=.22;pitch=DOWNWARD_VIEW;
  let last=performance.now();
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.max(0,Math.min(.10,(now-last)/1000));last=now;
    if(started&&!paused&&!finished){
      elapsed+=dt;
      if(!motion){
        if(keys.has('ArrowLeft')||keys.has('KeyA'))yaw+=dt*2.1;
        if(keys.has('ArrowRight')||keys.has('KeyD'))yaw-=dt*2.1;
      }
      if(stage().type==='cook'){
        const s=stage();
        cookTime+=dt;
        s.glow.visible=Math.floor(cookTime*4)%2===0;
        s.steam.visible=true;s.steam.position.y=.10+Math.sin(cookTime*4)*.03;
        if(cookTime>=s.duration){s.glow.visible=s.steam.visible=false;s.done();advance();}
      }
      if(flipTime>0){
        flipTime=Math.max(0,flipTime-dt);
        const progress=1-flipTime/.65;
        panFood.position.y=.078+Math.sin(progress*Math.PI)*.34;
        panFood.rotation.x=progress*Math.PI*2;
        if(!flipTime)panFood.rotation.x=0;
      }
      if(knifeSwing>0&&held===knife){
        knifeSwing=Math.max(0,knifeSwing-dt);
        knife.node.rotation.x=-.25-Math.sin(knifeSwing/.26*Math.PI)*1.0;
        knife.node.position.y=-.30-Math.sin(knifeSwing/.26*Math.PI)*.14;
      }
      $('clock').textContent=formatTime(elapsed);
      if(!finished)guide();
    }
    camera.rotation.set(pitch,yaw,0,'YXZ');
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
})();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js?v=3').catch(()=>{});
