/* Line Cook — a self-contained, first-person kitchen prototype. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas:$('scene'), antialias:true});
  } catch (error) {
    $('error').hidden = false;
    $('error').textContent = 'Nie można uruchomić grafiki 3D. Otwórz grę w przeglądarce z obsługą WebGL.';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color('#a69c82');
  scene.fog = new T.Fog('#a69c82', 10, 23);
  const camera = new T.PerspectiveCamera(69, 1, .035, 30);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  const world = new T.Group();
  scene.add(world);
  const mats = {};
  function material(color, roughness=.72, metalness=0) {
    const key = color + roughness + metalness;
    return mats[key] ||= new T.MeshStandardMaterial({color, roughness, metalness});
  }
  const steel = material('#a8b2ad',.34,.6);
  const darkSteel = material('#4f5551',.46,.5);
  const green = material('#35544a',.83);
  const wood = material('#a77343',.8);
  const cream = material('#ded4b6',.72);
  const black = material('#282e2a',.85);
  function mesh(geo, mat, parent=world, x=0,y=0,z=0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x,y,z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(w,h,d,x,y,z,mat,parent=world) {
    return mesh(new T.BoxGeometry(w,h,d),mat,parent,x,y,z);
  }
  function cyl(rt,rb,h,x,y,z,mat,parent=world,segments=32) {
    return mesh(new T.CylinderGeometry(rt,rb,h,segments),mat,parent,x,y,z);
  }
  function ball(r,x,y,z,mat,parent=world,sx=1,sy=1,sz=1) {
    const m = mesh(new T.SphereGeometry(r,20,14),mat,parent,x,y,z);
    m.scale.set(sx,sy,sz);
    return m;
  }
  function ring(radius,tube,x,y,z,mat,parent=world) {
    const m = mesh(new T.TorusGeometry(radius,tube,8,36),mat,parent,x,y,z);
    m.rotation.x = Math.PI/2;
    return m;
  }
  function group(x,y,z,parent=world) {
    const g = new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function sign(text,x,y,z,w=1.6,h=.32,rotation=0) {
    const c = document.createElement('canvas');
    c.width = 512;c.height = 112;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#294239';ctx.fillRect(0,0,512,112);
    ctx.strokeStyle = '#d9cba3';ctx.lineWidth = 3;ctx.strokeRect(9,9,494,94);
    ctx.font = 'bold 45px Arial';ctx.textAlign = 'center';ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f1ead6';ctx.fillText(text,256,57);
    const tex = new T.CanvasTexture(c);tex.encoding = T.sRGBEncoding;
    const sign = mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),world,x,y,z);
    sign.rotation.y = rotation;
    sign.castShadow = false;
  }
  /* Room, furniture and the individual workstations. */
  box(11,.16,10,0,-.08,0,material('#605a4c'));
  const tiles = [material('#c8c0ab'),material('#a9a58f')];
  for(let x=-5;x<=5;x++) for(let z=-5;z<=4;z++){
    const tile=box(.979,.026,.979,x,.015,z+.5,tiles[(x+z+24)%2]);tile.castShadow=false;
  }
  box(11,3.8,.18,0,1.9,-4.95,cream);
  box(.18,3.8,10,-5.45,1.9,0,cream);
  box(.18,3.8,10,5.45,1.9,0,cream);
  box(11,3.8,.18,0,1.9,4.95,material('#63766a'));
  const tileWall=material('#e2e0cd'), grout=material('#aba99b');
  box(10.8,1.55,.04,0,1.64,-4.83,grout);
  for(let x=-5.15;x<5.4;x+=.5) for(let y=.97;y<2.35;y+=.26){
    const t=box(.484,.245,.045,x,y,-4.795,tileWall);t.castShadow=false;
  }
  for(const s of [-1,1]){
    box(.045,1.5,9.7,s*5.34,1.65,0,grout);
    for(let z=-4.5;z<4.7;z+=.52) for(let y=.97;y<2.35;y+=.26){
      const t=box(.045,.245,.504,s*5.304,y,z,tileWall);t.castShadow=false;
    }
  }
  function counter(x,z,w,d,rotation=0) {
    const g=group(x,0,z);g.rotation.y=rotation;
    box(w,.88,d,0,.47,0,green,g);box(w+.06,.09,d+.08,0,.955,0,steel,g);
    box(w,.10,d-.05,0,.12,0,black,g);
    const count=Math.max(1,Math.round(w/.8));
    for(let i=0;i<count;i++){
      const xx=-w/2+(i+.5)*w/count;
      box(w/count-.035,.68,.045,xx,.49,d/2+.011,material('#416457'),g);
      box(.25,.035,.075,xx,.73,d/2+.042,darkSteel,g);
    }
    return g;
  }
  counter(0,-3.92,10.36,1.6);
  counter(-4.52,.25,6.6,1.5,Math.PI/2);
  counter(4.52,.25,6.6,1.5,-Math.PI/2);
  // Overhead shelves and stock.
  for(const x of [-3.35,.03,3.4]){
    box(2.9,.09,.56,x,2.38,-4.5,wood);
    for(const dx of [-1.22,1.22]) box(.075,.35,.08,x+dx,2.17,-4.7,darkSteel);
  }
  for(let i=0;i<8;i++){
    const x=-4.45+i*.31;
    cyl(.11,.105,.29,x,2.58,-4.48,material(i%2?'#b8a47f':'#ddd3b1'));
    cyl(.115,.115,.045,x,2.74,-4.48,darkSteel);
  }
  for(let i=0;i<5;i++){
    cyl(.27,.21,.045,3.1,2.45+i*.052,-4.45,cream);
    cyl(.27,.21,.045,4.0,2.45+i*.052,-4.45,cream);
  }
  for(let i=0;i<3;i++){
    const g=group(-.8+i*.8,2.43,-4.5);
    cyl(.23,.18,.28,0,.17,0,steel,g);
    ring(.23,.02,0,.32,0,darkSteel,g);
    box(.47,.035,.47,0,.34,0,steel,g);
  }
  sign('01  SKŁADNIKI',-3.45,1.72,-4.75,2.05,.32);
  sign('02  DESKA',0,1.72,-4.75,1.65,.32);
  sign('04  WYDAWKA',3.4,1.72,-4.75,2.05,.32);
  sign('03  PALNIK',5.26,1.86,-.25,1.9,.34,-Math.PI/2);
  sign('LINE COOK',0,2.92,-4.74,2.6,.57);
  // Sink, faucet, oven, range, ventilation canopy.
  box(1.02,.04,1.7,-4.52,1.01,.35,darkSteel);
  box(.8,.045,1.43,-4.52,1.035,.35,black);
  box(.64,.036,1.24,-4.52,1.055,.35,material('#66756f'));
  cyl(.05,.05,.33,-4.99,1.18,.35,steel);
  const faucet = cyl(.047,.047,.35,-4.84,1.34,.35,steel);faucet.rotation.z=Math.PI/2;
  cyl(.046,.046,.16,-4.67,1.27,.35,steel);
  const stove=group(4.51,0,-.1);stove.rotation.y=-Math.PI/2;
  box(1.75,.79,1.58,0,.49,0,darkSteel,stove);
  box(1.8,.075,1.68,0,1.015,0,black,stove);
  box(1.23,.54,.055,0,.46,.815,black,stove);
  box(1.12,.4,.06,0,.46,.855,material('#191b1a',.2,.3),stove);
  box(.8,.045,.095,0,.74,.875,steel,stove);
  for(const x of [-.47,.47])for(const z of [-.43,.43]){
    ring(.25,.045,x,1.062,z,darkSteel,stove);
    ring(.15,.024,x,1.067,z,material('#42443b'),stove);
    for(let i=0;i<4;i++){const b=box(.5,.028,.032,x,1.09,z,darkSteel,stove);b.rotation.y=i*Math.PI/4;}
  }
  for(const x of [-.6,-.2,.2,.6])cyl(.055,.055,.05,x,.89,.86,steel,stove).rotation.x=Math.PI/2;
  box(1.6,.34,2.15,4.55,2.64,-.1,steel);
  box(.95,.62,1.15,4.7,3.07,-.1,steel);
  // Fridge, crates, casters and decorative work wall.
  box(1.55,2.40,.85,-3.9,1.2,4.33,steel);
  box(1.42,1.55,.07,-3.9,1.57,3.87,material('#a4aaa2',.43,.5));
  box(1.42,.65,.07,-3.9,.42,3.87,material('#a4aaa2',.43,.5));
  box(.055,.6,.095,-3.37,1.65,3.81,black);
  box(.055,.27,.095,-3.37,.42,3.81,black);
  sign('CHŁODNIA',-3.9,2.16,3.806,1.08,.23);
  for(let i=0;i<3;i++){
    const g=group(3.1+i*.7,.19,4.08);
    box(.64,.37,.75,0,0,0,wood,g);
    for(const dz of [-.397,.397])for(const y of [-.1,.07])box(.64,.06,.025,0,y,dz,material('#81532e'),g);
  }
  // Chef's central mat leaves room to walk around it.
  box(2.7,.018,1.4,0,.034,-1.85,material('#454d44'));
  for(let i=0;i<11;i++)box(2.6,.008,.015,0,.046,-2.46+i*.12,material('#586259'));
  // Window with warm afternoon lighting.
  box(2.1,1.48,.065,-5.23,2.05,2.35,material('#36534a'));
  const glass=material('#a9c7bc',.25,0);
  box(.065,1.28,1.88,-5.18,2.05,2.35,glass);
  box(.07,.08,1.96,-5.12,2.05,2.35,steel);
  box(.07,1.32,.08,-5.12,2.05,2.35,steel);
  // Lamps and ceiling beams.
  box(11,.11,10,0,3.7,0,material('#dbd1b8'));
  const lightMaterial=new T.MeshStandardMaterial({color:'#fff3cb',emissive:'#ffe4a3',emissiveIntensity:1.9});
  for(const x of [-3,0,3]){
    box(.12,.42,.12,x,3.36,-1.9,darkSteel);
    box(1.55,.12,.43,x,3.11,-1.9,black);
    box(1.38,.02,.30,x,3.038,-1.9,lightMaterial);
    const l=new T.PointLight('#fff0c8',.72,10,2);l.position.set(x,2.98,-1.9);scene.add(l);
  }
  const hemi=new T.HemisphereLight('#fff4db','#65736b',1.25);scene.add(hemi);
  const sun=new T.DirectionalLight('#fff3dc',1.3);sun.position.set(-3,6,3);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:16});sun.shadow.bias=-.0007;scene.add(sun);
  // Kitchen props that the player can touch.
  const interactables=[];
  function register(node,id,label) {
    node.userData.target={id,label,node};
    interactables.push(node);
    return node;
  }
  function vegetable(type,x,y,z,parent=world) {
    const g=group(x,y,z,parent);
    if(type==='tomato'){
      ball(.19,0,.16,0,material('#d34b35'),g,1,.87,1);
      const leafMat=material('#416f33');
      cyl(.026,.034,.07,0,.31,0,leafMat,g);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const l=ball(.086,Math.sin(a)*.067,.31,Math.cos(a)*.067,leafMat,g,.29,.12,1);l.rotation.y=a;}
    }else if(type==='cucumber'){
      const c=cyl(.098,.115,.42,0,.105,0,material('#3e7d48'),g,20);c.rotation.z=Math.PI/2;
      for(const s of [-1,1])ball(.1,s*.21,.105,0,material('#3e7d48'),g,.75,1,1);
    }else {
      ball(.135,0,.144,0,material('#ebd4aa'),g,.85,1.18,.85);
    }
    return g;
  }
  const labels={tomato:'Pomidor',cucumber:'Ogórek',egg:'Jajko',knife:'Nóż',cookedEgg:'Jajko sadzone'};
  function item(id,x,y,z) {
    const n=register(vegetable(id,x,y,z),id,labels[id]);
    return {id,node:n,home:new T.Vector3(x,y,z),chopped:false};
  }
  const prepTray=box(2.35,.055,.82,-3.27,1.025,-3.77,material('#b4976f'));
  for(const xx of [-4.43,-2.11])box(.045,.15,.86,xx,1.10,-3.77,wood);
  for(const zz of [-4.2,-3.34])box(2.35,.15,.04,-3.27,1.10,zz,wood);
  const ingredients={tomato:item('tomato',-3.95,1.06,-3.72),cucumber:item('cucumber',-3.25,1.06,-3.72),egg:item('egg',-2.52,1.06,-3.72)};
  for(let i=0;i<4;i++)vegetable('tomato',-4.05+(i%2)*.36,1.06,-4.05+Math.floor(i/2)*.04);
  const board=register(group(-.45,1.02,-3.66),'board','Deska do krojenia');
  box(1.23,.085,.78,0,.047,0,material('#c58e57'),board);
  for(let i=0;i<8;i++)box(1.17,.003,.006,0,.091,-.32+i*.09,material('#a47446'),board);
  const knifeRest=register(group(.6,1.02,-3.71),'knifeRest','Miejsce na nóż');
  box(.39,.025,.54,0,.02,0,material('#b0b0a0'),knifeRest);
  const knifeNode=register(group(.6,1.06,-3.71),'knife','Nóż');
  const blade=box(.14,.025,.45,0,.036,-.1,steel,knifeNode);
  box(.09,.065,.22,0,.045,.23,material('#302d27'),knifeNode);
  box(.145,.043,.033,0,.044,.125,darkSteel,knifeNode);
  knifeNode.rotation.y=.27;
  const knife={id:'knife',node:knifeNode,home:new T.Vector3(.6,1.06,-3.71)};
  const plate=register(group(3.25,1.025,-3.63),'plate','Talerz');
  cyl(.40,.28,.045,0,.025,0,cream,plate);
  ring(.355,.028,0,.052,0,cream,plate);
  const pan=register(group(4.08,1.105,-.57),'pan','Patelnia');
  cyl(.28,.225,.07,0,.035,0,black,pan);ring(.27,.026,0,.078,0,darkSteel,pan);
  box(.16,.06,.35,0,.07,.45,black,pan);
  const burnerGlow=ring(.24,.018,4.08,1.101,-.57,new T.MeshBasicMaterial({color:'#f68d40'}));burnerGlow.visible=false;
  const foodOnPlate=group(0,.06,0,plate);
  const eggInPan=group(0,.08,0,pan);
  function eggFood(parent,cooked) {
    const g=group(0,0,0,parent);
    ball(.20,0,.018,0,material(cooked?'#f6edd1':'#c5c6ab'),g,1,.12,.8);
    ball(.086,.045,.057,0,material('#efa83b'),g,1,.53,1);
    return g;
  }
  function clear(g) { while(g.children.length)g.remove(g.children[0]); }
  function choppedPieces(type,parent) {
    const g=group(0,0,0,parent);
    for(let i=0;i<5;i++){
      const x=(i%3-1)*.12,z=(Math.floor(i/3)-.5)*.11;
      if(type==='tomato'){
        const m=ball(.084,x,.05,z,material('#d74e38'),g,1,.62,.9);
        ball(.042,x,.085,z,material('#f19b65'),g,1,.1,.7);
      }else {
        cyl(.083,.083,.045,x,.032,z,material('#3d7441'),g,16);
        cyl(.067,.067,.006,x,.056,z,material('#b9d591'),g,16);
      }
    }
    return g;
  }
  // The chosen recipe and progress through its tasks.
  const recipes=[
    {name:'Sałatka z pomidora',steps:['Pokrój pomidora','Odłóż go na talerz','Pokrój ogórka','Odłóż go na talerz','Wydaj sałatkę']},
    {name:'Jajko sadzone',steps:['Wbij jajko na patelnię','Usmaż jajko','Przełóż na talerz','Wydaj jajko']}
  ];
  let phase=0, served=0, elapsed=0, started=false, paused=false, finished=false;
  let held=null, boardItem=null, cuts=0, panState='empty', panTime=0;
  let plateContents=new Set(), cutTypes=new Set();
  let cookedMesh=null, toastTimer, knifeSwing=0;
  const cooked={id:'cookedEgg',node:register(group(0,0,0),'cookedEgg',labels.cookedEgg)};
  cooked.node.visible=false;eggFood(cooked.node,true);
  function objectEnabled(obj){obj.node.visible=true;if(obj.node.parent!==world)world.add(obj.node);}
  function reset(){
    phase=0;served=0;elapsed=0;started=true;paused=false;finished=false;held=null;boardItem=null;cuts=0;panState='empty';panTime=0;plateContents.clear();cutTypes.clear();
    for(const it of Object.values(ingredients)){
      objectEnabled(it);it.node.position.copy(it.home);it.node.rotation.set(0,0,0);it.chopped=false;it.node.userData.target.label=labels[it.id];
      clear(it.node);vegetable(it.id,0,0,0,it.node);
    }
    objectEnabled(knife);knife.node.position.copy(knife.home);knife.node.rotation.set(0,.27,0);
    cooked.node.visible=false;world.add(cooked.node);
    clear(foodOnPlate);clear(eggInPan);burnerGlow.visible=false;cookedMesh=null;
    $('finish').hidden=true;$('pause-menu').hidden=true;$('intro').hidden=true;$('hud').hidden=false;
    goTo('prep',false);updateHud();toast('Pierwsze zamówienie. Podnieś pomidora!');
  }
  function stepStates(){
    return phase===0?[cutTypes.has('tomato'),plateContents.has('tomato'),cutTypes.has('cucumber'),plateContents.has('cucumber'),false]:
      [panState!=='empty',panState==='ready'||panState==='plated'||(held&&held.id==='cookedEgg'),plateContents.has('cookedEgg'),false];
  }
  function updateHud(){
    $('dish').textContent=recipes[phase].name;$('order-number').textContent='0'+(phase+1);
    $('score').textContent=served+'/2 dań';$('held-name').textContent=held?(held.chopped?'Pokrojony '+labels[held.id].toLowerCase():labels[held.id]):'Pusto';
    const states=stepStates();const next=states.findIndex(x=>!x);
    $('steps').replaceChildren(...recipes[phase].steps.map((s,i)=>{const li=document.createElement('li');li.textContent=s;li.className=states[i]?'done':i===next?'current':'';return li;}));
    $('chop').hidden=held?.id!=='knife';
    $('chop').textContent=boardItem&&!boardItem.chopped?'Krój ↓':'Odłóż nóż';
    $('ticket-label').textContent=panState==='cooking'?'SMAŻENIE…':'NA JUŻ';
  }
  function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2700);}
  function pick(it){
    if(held){toast('Najpierw odłóż '+labels[held.id].toLowerCase()+'.');return;}
    held=it;camera.add(it.node);it.node.position.set(.34,-.32,-.86);it.node.rotation.set(0,0,it.id==='knife'?-.6:0);
    if(it.id==='knife')it.node.rotation.y=-.3;
    it.node.visible=true;updateHud();
    toast('Podniesiono: '+labels[it.id]);
  }
  function releaseTo(parent,position){
    const it=held;held=null;parent.add(it.node);it.node.position.copy(position);it.node.rotation.set(0,0,0);updateHud();return it;
  }
  function storeKnife(){releaseTo(world,knife.home);knife.node.rotation.y=.27;toast('Nóż odłożony.');}
  function chop(){
    if(!started||paused||finished||held?.id!=='knife'||!boardItem||boardItem.chopped)return;
    const dist=camera.position.distanceTo(board.getWorldPosition(new T.Vector3()));
    if(dist>3.1){toast('Podejdź do deski.');return;}
    cuts++;knifeSwing=.22;
    if(navigator.vibrate)navigator.vibrate(20);
    if(cuts>=3){
      boardItem.chopped=true;cutTypes.add(boardItem.id);
      clear(boardItem.node);choppedPieces(boardItem.id,boardItem.node);
      boardItem.node.userData.target.label='Pokrojony '+labels[boardItem.id].toLowerCase();
      toast('Gotowe. Odłóż nóż i podnieś składnik.');
    }else toast('Krojenie '+cuts+'/3');
    updateHud();
  }
  function placeBoard(){
    if(!held||!['tomato','cucumber'].includes(held.id)){toast('Na desce połóż warzywo.');return;}
    if(boardItem){toast('Deska jest zajęta.');return;}
    if(held.chopped){toast('Przełóż pokrojone warzywo na talerz.');return;}
    boardItem=releaseTo(board,new T.Vector3(0,.095,0));cuts=0;toast('Podnieś nóż i krój 3 razy.');
  }
  function plateItem(){
    if(held?.id==='knife'){storeKnife();return;}
    if(phase===0&&held?.chopped&&['tomato','cucumber'].includes(held.id)){
      const type=held.id;const it=releaseTo(foodOnPlate,new T.Vector3(type==='tomato'?-.12:.12,0,0));
      it.node.userData.target.label=labels[type];it.node.visible=false;
      const group=choppedPieces(type,foodOnPlate);group.position.x=type==='tomato'?-.12:.12;
      plateContents.add(type);toast('Na talerzu: '+labels[type].toLowerCase()+'.');updateHud();
    }else if(phase===1&&held?.id==='cookedEgg'){
      const it=releaseTo(foodOnPlate,new T.Vector3(0,0,0));it.node.visible=false;eggFood(foodOnPlate,true);
      plateContents.add('cookedEgg');panState='plated';updateHud();toast('Jajko na talerzu. Wydaj zamówienie.');
    }else toast('Najpierw przygotuj składnik zgodnie z zamówieniem.');
  }
  function serve(){
    const ready=phase===0?plateContents.has('tomato')&&plateContents.has('cucumber'):plateContents.has('cookedEgg');
    if(!ready){toast('Dokończ zamówienie z biletu.');return;}
    served++;if(navigator.vibrate)navigator.vibrate([30,30,60]);
    if(phase===0){
      clear(foodOnPlate);plateContents.clear();phase=1;updateHud();toast('Sałatka wydana! Teraz jajko sadzone.');
    }else{
      finished=true;const best=Number(localStorageSafe('get','linecook-best')||Infinity);
      if(elapsed<best)localStorageSafe('set','linecook-best',String(elapsed));
      $('result').textContent='2/2 zamówienia wydane. Czas serwisu '+formatTime(elapsed)+'. Najlepszy czas '+formatTime(Math.min(best,elapsed))+'.';
      $('finish').hidden=false;$('hud').hidden=true;
    }
  }
  function localStorageSafe(action,key,value){try{return action==='get'?localStorage.getItem(key):localStorage.setItem(key,value);}catch(e){return null;}}
  function usePan(){
    if(!held&&panState==='ready'){cooked.node.visible=true;clear(eggInPan);burnerGlow.visible=false;pick(cooked);return;}
    if(held?.id==='egg'&&phase===1&&panState==='empty'){
      const it=releaseTo(world,ingredients.egg.home);it.node.visible=false;panState='cooking';panTime=0;eggFood(eggInPan,false);burnerGlow.visible=true;updateHud();toast('Jajko na patelni. Poczekaj 6 sekund.');
    }else if(panState==='cooking')toast('Smażenie… jeszcze '+Math.ceil(6-panTime)+' s.');
    else if(held)toast('Na tę patelnię potrzebujesz jajka.');
    else toast('Patelnia jest pusta.');
  }
  function interact(target){
    if(!started||paused||finished)return;
    if(!target){if(held?.id==='knife')storeKnife();else toast('Wyceluj w przedmiot lub dotknij go.');return;}
    const id=target.id;
    if(id==='board'){if(held?.id==='knife'){if(boardItem&&!boardItem.chopped)chop();else storeKnife();}else if(!held&&boardItem){pick(boardItem);boardItem=null;cuts=0;updateHud();}else placeBoard();return;}
    if(id==='knifeRest'){if(held?.id==='knife')storeKnife();else if(!held)pick(knife);else toast('Najpierw odłóż składnik.');return;}
    if(id==='plate'){if(held)plateItem();else serve();return;}
    if(id==='pan'){usePan();return;}
    if(id==='knife'){if(!held)pick(knife);else toast('Masz już przedmiot w ręku.');return;}
    if(id==='cookedEgg'){usePan();return;}
    const it=ingredients[id];
    if(!it)return;
    if(held?.id==='knife'&&boardItem===it){if(it.chopped)storeKnife();else chop();return;}
    if(held){toast('Najpierw odłóż trzymany przedmiot.');return;}
    if((phase===0&&id==='egg')||(phase===1&&id!=='egg')){toast('Sprawdź składniki bieżącego zamówienia.');return;}
    pick(it);if(boardItem===it){boardItem=null;cuts=0;updateHud();}
  }
  // Touch raycasting, orientation sensing, and first-person movement.
  const raycaster=new T.Raycaster();
  const aim=new T.Vector2();
  let yaw=0,pitch=-.36,motion=false,orientationSeen=false,raw=null,reference=null;
  const base={yaw:0,pitch:0};
  const deviceQ=new T.Quaternion(),deviceEuler=new T.Euler(0,0,0,'YXZ');
  const screenQ=new T.Quaternion(),fixQ=new T.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5));
  const axisZ=new T.Vector3(0,0,1),deviceAngles=new T.Euler(0,0,0,'YXZ');
  let lastSensorTime=0,lastSensorPitch=0,chopArmed=true;
  const clamp=T.MathUtils.clamp;
  const wrapAngle=v=>Math.atan2(Math.sin(v),Math.cos(v));
  function recenter(show=true){reference=raw?{...raw}:null;base.yaw=yaw;base.pitch=pitch;chopArmed=true;if(show)toast('Widok wycentrowany.');}
  function sensor(e){
    if(e.alpha===null||e.beta===null||e.gamma===null)return;
    const r=T.MathUtils.degToRad;
    const angle=window.screen.orientation?.angle??window.orientation??0;
    deviceEuler.set(r(e.beta),r(e.alpha),-r(e.gamma),'YXZ');
    deviceQ.setFromEuler(deviceEuler).multiply(fixQ).multiply(screenQ.setFromAxisAngle(axisZ,-r(angle)));
    deviceAngles.setFromQuaternion(deviceQ,'YXZ');
    raw={yaw:deviceAngles.y,pitch:deviceAngles.x};
    orientationSeen=true;
    if(!motion)return;
    if(!reference){recenter(false);lastSensorPitch=raw.pitch;lastSensorTime=performance.now();return;}
    yaw=base.yaw+wrapAngle(raw.yaw-reference.yaw);
    pitch=clamp(base.pitch+raw.pitch-reference.pitch,-1.24,.75);
    const now=performance.now(),dt=(now-lastSensorTime)/1000;
    const speed=(raw.pitch-lastSensorPitch)/Math.max(dt,.015);
    if(speed<-2.8&&chopArmed&&dt<.25&&held?.id==='knife'&&boardItem){chop();chopArmed=false;}
    if(speed>.6)chopArmed=true;
    lastSensorPitch=raw.pitch;lastSensorTime=now;
  }
  window.addEventListener('deviceorientation',sensor);
  async function enableMotion(){
    try{
      if(!window.DeviceOrientationEvent)throw Error('brak czujników');
      if(typeof window.DeviceOrientationEvent.requestPermission==='function'){
        const permission=await window.DeviceOrientationEvent.requestPermission();
        if(permission!=='granted')throw Error('brak zgody');
      }
      motion=true;recenter(false);$('mode-label').textContent='RUCH';$('toggle-motion').textContent='Przejdź do trybu dotyku';
      setTimeout(()=>{if(motion&&!orientationSeen){motion=false;modeUI();toast('Czujniki niedostępne. Przeciągaj palcem, aby patrzeć.');}},2200);
      return true;
    }catch(error){motion=false;modeUI();return false;}
  }
  function modeUI(){
    $('mode-label').textContent=motion?'RUCH':'DOTYK';$('toggle-motion').textContent=motion?'Przejdź do trybu dotyku':'Włącz tryb ruchu';
    $('recenter').hidden=!motion;
  }
  function goTo(name,announce=true){
    const places={prep:[-3.3,-1.97,0,-.34],board:[-.45,-1.94,0,-.34],stove:[2.50,-.57,-Math.PI/2,-.33],plate:[3.25,-1.96,0,-.34]};
    const p=places[name];camera.position.set(p[0],1.62,p[1]);yaw=p[2];pitch=p[3];recenter(false);
    document.querySelectorAll('[data-station]').forEach(b=>b.classList.toggle('active',b.dataset.station===name));
    if(announce)toast({prep:'Stanowisko składników',board:'Deska do krojenia',stove:'Palnik',plate:'Wydawka'}[name]);
  }
  function activeObject(node){
    while(node&&node!==world){
      if(!node.visible)return false;
      if(node===camera)return false;
      node=node.parent;
    }
    return true;
  }
  function targetAt(x=0,y=0){
    aim.set(x,y);raycaster.setFromCamera(aim,camera);
    const hits=raycaster.intersectObjects(interactables.filter(activeObject),true);
    for(const hit of hits){
      if(hit.distance>3.3)continue;
      let obj=hit.object;
      while(obj&&!obj.userData.target)obj=obj.parent;
      if(!obj||!activeObject(obj))continue;
      const t=obj.userData.target;
      if(t.id==='cookedEgg')continue;
      if(t.id==='knifeRest'&&held?.id!=='knife'&&knife.node.parent===camera)continue;
      return t;
    }
    return null;
  }
  function getAction(t){
    if(!t)return held?.id==='knife'?'Odłóż nóż':'Interakcja';
    if(t.id==='board')return held?.id==='knife'?(boardItem&&!boardItem.chopped?'Krój':'Odłóż nóż'):held?'Odłóż':boardItem?'Podnieś':'Deska';
    if(t.id==='pan')return held?.id==='egg'?'Wbij jajko':panState==='ready'?'Podnieś':panState==='cooking'?'Smażenie':'Patelnia';
    if(t.id==='plate')return held?'Przełóż':'Wydaj';
    if(t.id==='knifeRest')return held?.id==='knife'?'Odłóż nóż':'Podnieś nóż';
    if(held?.id==='knife'&&boardItem?.id===t.id)return boardItem.chopped?'Odłóż nóż':'Krój';
    return 'Podnieś';
  }
  let drag=null;
  const canvas=$('scene');
  canvas.addEventListener('pointerdown',e=>{
    if(!started||paused||finished)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.moved=true;
    if(drag.moved){
      yaw-=dx*.005;pitch=clamp(pitch-dy*.005,-1.24,.75);
      if(motion)recenter(false);
    }
    drag.lastX=e.clientX;drag.lastY=e.clientY;
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved){
      const r=canvas.getBoundingClientRect();
      interact(targetAt((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1));
    }
    drag=null;
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  let joyX=0,joyY=0,joyId=null;
  const joystick=$('joystick');
  function joyMove(e){
    const r=joystick.getBoundingClientRect(),radius=r.width*.34;
    let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const dist=Math.hypot(x,y);if(dist>radius){x=x/dist*radius;y=y/dist*radius;}
    joyX=x/radius;joyY=y/radius;$('stick').style.transform='translate('+x+'px,'+y+'px)';
  }
  joystick.addEventListener('pointerdown',e=>{joyId=e.pointerId;joystick.setPointerCapture(joyId);joyMove(e);});
  joystick.addEventListener('pointermove',e=>{if(joyId===e.pointerId)joyMove(e);});
  function resetJoy(){joyId=null;joyX=joyY=0;$('stick').style.transform='';}
  joystick.addEventListener('pointerup',resetJoy);joystick.addEventListener('pointercancel',resetJoy);
  const keys=new Set();
  window.addEventListener('keydown',e=>{
    keys.add(e.code);if(!started||paused||finished||e.repeat)return;
    if(e.code==='KeyE'||e.code==='Space'){e.preventDefault();interact(targetAt());}
    if(e.code==='KeyC')chop();
    if(e.code==='Escape')pause();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();resetJoy();});
  function walk(dt){
    let x=joyX+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
    let z=joyY+(keys.has('KeyS')?1:0)-(keys.has('KeyW')?1:0);
    const len=Math.hypot(x,z);if(len>1){x/=len;z/=len;}
    const speed=2.1;
    camera.position.x=clamp(camera.position.x+(Math.cos(yaw)*x+Math.sin(yaw)*z)*speed*dt,-3.45,3.45);
    camera.position.z=clamp(camera.position.z+(-Math.sin(yaw)*x+Math.cos(yaw)*z)*speed*dt,-2.72,3.63);
    if(keys.has('ArrowLeft'))yaw+=dt*1.6;if(keys.has('ArrowRight'))yaw-=dt*1.6;
    if(keys.has('ArrowUp'))pitch=clamp(pitch+dt,-1.24,.75);if(keys.has('ArrowDown'))pitch=clamp(pitch-dt,-1.24,.75);
  }
  function formatTime(s){const n=Math.floor(s);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
  function pause(){paused=true;resetJoy();$('pause-menu').hidden=false;}
  $('pause').onclick=pause;$('resume').onclick=()=>{paused=false;$('pause-menu').hidden=true;};
  $('restart').onclick=reset;$('again').onclick=reset;
  $('start-motion').onclick=async()=>{const ok=await enableMotion();reset();modeUI();if(!ok)toast('Nie udało się włączyć ruchu. Gra działa dotykowo.');};
  $('start-touch').onclick=()=>{motion=false;reset();modeUI();};
  $('toggle-motion').onclick=async()=>{if(motion)motion=false;else await enableMotion();modeUI();};
  $('recenter').onclick=()=>recenter(true);
  $('action').onclick=()=>interact(targetAt());
  $('chop').onclick=()=>{if(boardItem&&!boardItem.chopped)chop();else if(held?.id==='knife')storeKnife();};
  document.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>goTo(b.dataset.station));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!finished&&!paused)pause();});
  window.addEventListener('orientationchange',()=>{reference=null;});
  function resize(){const w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  window.addEventListener('resize',resize);resize();
  camera.position.set(1.6,1.8,2.8);yaw=.43;pitch=-.19;
  let last=performance.now();
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(started&&!paused&&!finished){
      elapsed+=dt;walk(dt);
      if(panState==='cooking'){
        panTime+=dt;if(panTime>=6){panState='ready';clear(eggInPan);cookedMesh=eggFood(eggInPan,true);burnerGlow.visible=false;updateHud();toast('Jajko usmażone! Dotknij patelni, aby je podnieść.');}
      }
      if(knifeSwing>0){knifeSwing=Math.max(0,knifeSwing-dt);knife.node.rotation.x=-Math.sin(knifeSwing/.22*Math.PI)*.8;}
      $('clock').textContent=formatTime(elapsed);
    }
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.updateMatrixWorld(true);
    if(started&&!paused&&!finished){
      const target=targetAt();
      $('target').textContent=target?.label||'';
      $('action-text').textContent=getAction(target);
      $('action-icon').textContent=held?'↓':'✦';
    }
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
})();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
