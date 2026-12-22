/* Original overhead ink-and-watercolor illustrations for Line Cook. */
(() => {
  'use strict';
  const T=window.THREE;
  const materials=new Map();
  const INK='#3b2920', LIGHT='#f5dfb0';
  let ctx,seed;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function path(d){return new Path2D(d);}
  function stroke(d,color=INK,width=2.2){
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.stroke(path(d));ctx.restore();
  }
  function fill(d,color,weight=3.1){
    const p=path(d);
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    if(Array.isArray(color)){
      const wash=ctx.createLinearGradient(36,24,222,239);
      wash.addColorStop(0,color[0]);wash.addColorStop(1,color[1]);ctx.fillStyle=wash;
    }else ctx.fillStyle=color;
    ctx.fill(p);
    if(weight){
      ctx.strokeStyle=INK;ctx.lineWidth=weight;ctx.stroke(p);
      ctx.translate(.75,-.55);ctx.lineWidth=.85;ctx.globalAlpha=.48;ctx.stroke(p);
    }
    ctx.restore();
    return p;
  }
  function oval(x,y,rx,ry,color,weight=2,angle=0){
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
    if(weight){ctx.strokeStyle=INK;ctx.lineWidth=weight;ctx.stroke();}
    ctx.restore();
  }
  function hatch(d,area,spacing=7,opacity=.24){
    ctx.save();ctx.clip(path(d));ctx.strokeStyle=INK;ctx.globalAlpha=opacity;ctx.lineWidth=1.2;
    const [x,y,w,h]=area;
    for(let i=-h;i<w+h;i+=spacing){
      const offset=random()*3;
      ctx.beginPath();ctx.moveTo(x+i+offset,y);
      ctx.quadraticCurveTo(x+i+h*.27,y+h*.54,x+i+h*.55+offset,y+h);
      ctx.stroke();
    }
    ctx.restore();
  }
  function spot(x,y,r,color){oval(x,y,r,r*.75,color,0,random()*2);}
  function paperGrain(){
    ctx.save();ctx.globalCompositeOperation='source-atop';
    for(let i=0;i<1800;i++){
      ctx.fillStyle=i%3?'rgba(75,44,25,.07)':'rgba(255,244,215,.15)';
      ctx.fillRect(random()*256,random()*256,.5+random()*1.5,.4+random()*1.4);
    }
    ctx.restore();
  }
  function dropShadow(x=130,y=177,rx=90,ry=28){
    ctx.save();ctx.globalAlpha=.15;oval(x,y,rx,ry,'#583b26',0,-.045);
    ctx.globalAlpha=.19;ctx.lineWidth=1;ctx.strokeStyle='#583b26';
    for(let i=0;i<15;i++){
      const a=i/14*Math.PI;
      ctx.beginPath();ctx.moveTo(x+Math.cos(a)*rx*.8,y+Math.sin(a)*ry*.42);
      ctx.lineTo(x+Math.cos(a)*rx*.96+4,y+Math.sin(a)*ry*.72+3);ctx.stroke();
    }ctx.restore();
  }
  const ART={
    tomato(){
      const body='M128 37 C95 25 62 46 46 70 C24 105 27 157 55 189 C79 216 110 223 149 217 C188 212 219 184 222 139 C227 98 210 66 181 49 C161 35 143 32 128 37 Z';
      dropShadow(132,182,89,29);fill(body,['#ec7350','#b23b29'],4);
      hatch(body,[115,132,107,88],8,.26);
      fill('M64 77 C39 110 46 145 54 153 C52 119 61 98 82 79 C79 69 70 70 64 77 Z','#f5a56e',0);
      stroke('M70 77 Q52 99 53 127','#fae5bb',4);
      fill('M125 54 Q98 29 82 44 Q95 56 105 77 Q79 72 61 88 Q91 93 118 77 Q119 102 132 115 Q139 86 143 75 Q169 95 194 82 Q163 69 143 60 Q151 35 140 27 Q130 37 125 54 Z',['#9aa854','#4e743b'],3);
      stroke('M127 54 L137 36 M119 75 Q101 81 86 84 M142 76 L170 83','#3c552e',1.8);
      stroke('M135 119 Q155 151 145 193 M92 97 Q78 130 91 166','#7e2c22',1.2);
    },
    cucumber(){
      const body='M33 87 C41 69 64 65 96 65 L177 63 C207 64 226 77 231 102 C238 136 219 168 190 173 L71 180 C43 178 23 162 21 135 C18 114 23 99 33 87 Z';
      dropShadow(130,159,104,30);fill(body,['#a6b963','#48783d'],4);hatch(body,[27,124,205,58],7,.27);
      stroke('M51 95 Q92 78 189 80 M44 107 Q91 93 191 92','#d1dba0',3.3);
      stroke('M42 146 Q107 157 197 141','#41613a',2);
      for(let i=0;i<17;i++){const x=43+random()*167,y=89+random()*70;spot(x,y,1.4+random()*1.1,'#476137');}
      fill('M218 84 Q242 103 230 139 Q225 154 216 151 Q205 121 218 84 Z','#5c873e',2.4);
    },
    egg(){
      const body='M129 28 C96 27 63 77 52 118 C37 172 70 221 127 225 C183 225 214 187 207 141 C199 96 160 30 129 28 Z';
      dropShadow(130,187,78,27);fill(body,['#fff3d4','#c6a579'],4);hatch(body,[132,115,81,109],8,.21);
      stroke('M100 58 Q69 89 66 126 M90 76 Q78 94 79 105','#fff9de',3.6);
      stroke('M158 200 Q185 187 193 166','#9a7951',1.8);
    },
    mushroom(){
      dropShadow(132,202,94,23);
      fill('M102 129 Q93 164 83 198 Q87 219 124 221 Q158 220 166 202 L150 133 Z',['#f0d7a8','#bd9b73'],3.4);
      hatch('M104 139 L149 142 L164 204 Q142 218 126 217 Q138 190 104 139 Z',[91,145,78,77],6,.24);
      fill('M21 135 C14 106 39 61 79 45 C124 25 172 35 204 64 Q244 99 234 137 C224 164 183 170 128 163 Q49 171 21 135 Z',['#c6a071','#8f653e'],4.2);
      fill('M24 134 Q61 109 129 119 Q198 114 234 136 Q223 165 130 166 Q52 171 24 134 Z',['#d8bc8d','#a57850'],2.6);
      for(let i=0;i<14;i++){const x=35+i*14;stroke('M'+x+' 136 Q'+(x+3)+' 150 '+(x+9)+' 158','#78513b',1.7);}
      stroke('M61 79 Q96 46 144 51','#e8c89a',4.2);hatch('M159 45 Q223 65 234 137 L189 129 Z',[161,56,68,82],7,.24);
    },
    batter(){
      dropShadow(129,192,87,27);
      fill('M176 84 Q231 64 239 123 Q242 172 193 174 L188 149 Q220 144 217 121 Q214 97 182 109 Z',['#cd714d','#9f4d36'],3.7);
      fill('M59 74 L32 53 Q23 65 46 93 L48 173 Q57 215 127 220 Q188 216 197 176 L198 87 Z',['#e8d4a9','#b9996b'],4);
      fill('M50 86 Q56 50 126 48 C181 47 204 64 198 88 C192 112 157 123 126 122 Q69 120 50 86 Z','#c3a582',3.1);
      fill('M62 88 Q78 67 125 66 Q169 66 186 85 Q175 107 125 108 Q79 109 62 88 Z',['#f4dea0','#d3ac69'],2.5);
      stroke('M83 88 Q109 76 150 86 Q162 90 177 86','#fff2c8',2.1);
      fill('M65 132 Q130 143 183 125 L182 159 Q130 174 67 159 Z',['#8ab2a0','#588d7f'],2.7);hatch('M170 100 L198 90 L192 176 Q182 210 163 212 Z',[163,103,34,112],5,.22);
      stroke('M70 185 Q89 207 129 208','#f5e1b4',4);
    },
    knife(){
      dropShadow(137,168,45,68);
      fill('M84 130 L83 89 Q84 35 153 15 L174 17 L173 139 L110 143 Z',['#ece3cc','#a7b3b0'],3.8);
      fill('M84 118 Q125 132 173 116 L173 138 Q140 152 85 142 Z','#b2bdb6',1.5);
      stroke('M94 111 Q96 47 153 26','#faf2d5',3.2);
      hatch('M149 31 L174 18 L173 139 L146 139 Z',[144,25,32,115],5,.21);
      fill('M105 140 Q131 132 155 140 L160 224 Q149 242 128 241 Q107 243 100 230 Z',['#c57b43','#774331'],4);
      for(const y of [159,191,221])oval(130,y,4.7,5.1,'#ddc69b',1.6);
      stroke('M109 155 L108 219','#eab66d',2.8);
    },
    board(){
      fill('M24 20 Q105 15 232 26 L240 220 Q137 237 25 227 L15 211 L18 37 Z',['#d7a15e','#af7546'],3.9);
      stroke('M32 36 Q119 26 224 42 L224 215 Q136 225 36 215 Z','#795434',2.2);
      for(let i=0;i<12;i++){
        const y=43+i*14;
        stroke('M36 '+y+' Q83 '+(y+random()*10-5)+' 143 '+(y+random()*8-4)+' T220 '+(y+random()*7),'#8e623d',.9+random()*1);
      }
      stroke('M78 53 Q54 60 67 66 Q89 76 114 62 M71 60 Q90 58 99 63 M183 167 Q207 159 213 172 Q196 181 178 177','#805637',1.8);
      hatch('M20 205 L230 206 L239 220 Q156 237 25 227 Z',[23,207,212,26],5,.26);
      oval(213,52,7,9,'#694a31',2);
    },
    plate(){
      dropShadow(130,181,96,39);
      fill('M126 17 C187 13 235 62 237 125 C239 188 197 236 129 238 C63 240 19 191 18 128 C18 63 67 18 126 17 Z',['#f8eaca','#cdbb92'],4);
      fill('M126 37 C176 36 213 76 216 126 C217 176 179 216 128 216 C77 218 40 177 40 127 C40 78 77 39 126 37 Z',['#9fb5a0','#688d81'],2.2);
      fill('M127 55 C167 54 197 87 198 128 Q199 166 171 185 Q152 200 126 199 C86 199 58 168 57 128 C57 86 86 55 127 55 Z','#f9ebce',1.9);
      stroke('M50 88 Q71 48 117 43 M144 214 Q197 199 209 159','#e0ddbd',2.7);
      hatch('M172 43 Q239 70 238 132 Q236 191 189 220 L170 210 Q211 181 211 135 Q211 81 172 43 Z',[183,60,55,160],6,.19);
    },
    bowl(){
      dropShadow(129,187,99,31);
      fill('M27 107 Q27 192 82 223 Q121 240 170 224 Q224 207 233 111 Z',['#cbb587','#aa8a5d'],4);
      fill('M127 22 C187 21 231 63 233 115 Q235 175 163 191 C100 210 30 174 27 117 Q25 58 70 35 Q98 22 127 22 Z',['#f6e5bb','#ddc89b'],4);
      fill('M126 42 Q193 40 209 91 Q227 150 177 172 Q127 191 77 166 Q40 142 47 96 Q60 48 126 42 Z',['#b5c5a5','#759488'],2.8);
      fill('M128 58 C173 59 193 89 193 120 Q191 159 151 169 Q104 181 73 147 Q48 110 81 77 Q100 58 128 58 Z','#e0cba0',2.1);
    },
    pan(){
      dropShadow(129,171,98,36);
      fill('M114 171 Q143 163 154 176 L160 246 Q149 255 132 251 L117 245 Z',['#c6784b','#845139'],4);
      fill('M126 19 C185 17 229 61 229 116 C229 177 185 214 127 215 C71 214 27 178 27 118 C28 61 68 19 126 19 Z',['#675e46','#34352e'],4.2);
      fill('M128 38 C175 37 211 70 211 118 C211 164 178 197 127 197 C79 196 45 164 46 117 C46 72 81 38 128 38 Z',['#4c4a3e','#262b27'],2.7);
      stroke('M52 91 Q65 53 110 45 M63 172 Q77 185 98 190','#a89b77',3.1);
      hatch('M165 42 Q211 61 211 120 Q207 177 160 191 Q188 160 182 118 Z',[161,49,54,151],6,.24);
      for(const x of [119,145])oval(x,192,4.6,4.7,'#b3a78a',1.5);
    },
    pot(){
      dropShadow(129,177,106,38);
      for(const x of [29,227]){oval(x,132,23,29,'#7c927e',3.7);oval(x,132,10,14,'#e3ce9c',2.1);}
      fill('M29 101 Q30 197 86 225 Q128 241 170 224 Q222 199 227 103 Z',['#829b86','#537568'],4);
      fill('M127 22 C189 20 229 64 228 121 Q226 184 129 199 C67 200 29 168 28 120 C28 60 72 23 127 22 Z',['#adc0aa','#668d80'],4);
      fill('M126 43 Q191 42 209 91 Q225 145 177 174 Q127 193 78 169 Q43 143 47 96 Q59 48 126 43 Z',['#aa9b76','#817c5d'],3);
      stroke('M49 85 Q62 48 116 38','#e3e3bd',3);
      hatch('M164 184 Q204 170 222 135 Q219 197 169 222 Z',[164,142,58,80],6,.23);
    },
    eggFried(){
      const d='M126 43 Q151 35 170 65 Q212 54 219 89 C239 126 200 143 198 175 Q185 208 145 194 Q109 218 84 190 Q43 198 36 164 Q7 133 35 106 Q25 68 66 64 Q89 25 126 43 Z';
      dropShadow(129,180,90,25);fill(d,['#fff4d5','#d8c49b'],3.4);hatch(d,[144,137,79,71],7,.18);
      fill('M125 83 C160 76 186 102 184 133 Q182 170 144 174 C103 179 83 149 88 120 Q92 92 125 83 Z',['#f5c955','#d68c37'],3.2);
      stroke('M105 118 Q113 99 136 99','#ffe5a0',3.9);
      stroke('M47 125 Q39 143 56 161 M158 189 L177 180','#fff9e0',3.1);
    },
    eggRaw(){
      const d='M128 50 Q160 37 177 68 Q207 65 218 100 Q230 136 202 156 Q203 190 166 197 Q126 207 106 187 Q65 200 44 179 Q18 153 38 116 Q31 82 66 66 Q96 46 128 50 Z';
      fill(d,['#e2dac2','#c9c6a9'],2.3);
      fill('M129 83 C164 79 183 103 181 135 Q177 164 143 169 C106 172 88 149 89 119 Q93 91 129 83 Z',['#f6d05d','#dba63e'],2.7);
      stroke('M104 116 Q115 98 139 98','#fff1bb',3.2);
    },
    soup(cooked=true){
      const d='M128 21 C191 20 237 64 237 125 C239 188 194 236 129 236 C64 237 20 190 20 126 C20 66 67 21 128 21 Z';
      fill(d,cooked?['#d0a570','#9f7444']:['#e1c59a','#c1a577'],3);
      for(let i=0;i<8;i++){
        const a=i*2.39,r=34+(i%3)*26,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        fill('M-16 -5 Q-17 -20 1 -21 Q20 -19 20 -4 Q15 3 2 4 L3 15 L-5 15 L-5 4 Q-14 3 -16 -5 Z',['#e6c899','#ba8959'],1.6);ctx.restore();
      }
      if(cooked)for(let i=0;i<12;i++)oval(54+random()*150,65+random()*130,2.4,1.1,'#5d7647',0,random()*3);
      stroke('M51 126 Q69 73 112 56 M147 205 Q190 193 204 158','#eac98c',2.6);
    },
    soupRaw(){ART.soup(false);},
    pancake(){
      const d='M126 20 Q181 15 213 53 Q245 95 235 145 Q225 196 180 222 C137 246 77 234 46 204 Q11 171 20 117 Q20 70 55 39 Q85 19 126 20 Z';
      dropShadow(127,181,99,28);fill(d,['#e9bd73','#b7793e'],4);
      hatch(d,[148,145,85,81],7,.20);
      for(let i=0;i<37;i++){
        const a=random()*Math.PI*2,r=Math.sqrt(random())*92,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
        oval(x,y,1.5+random()*5,1.1+random()*3,'#9b6239',0,random()*2);
      }
      stroke('M38 104 Q50 58 92 45 M57 182 Q88 216 130 219','#f7d99a',2.7);
    },
    batterFlat(){fill('M127 21 C187 18 235 66 236 128 C235 187 191 235 128 237 C67 237 20 189 20 127 C20 67 66 21 127 21 Z',['#f7dda1','#d3a762'],3.2);for(let i=0;i<11;i++)oval(61+random()*132,65+random()*126,2+random()*4,2+random()*3,'#e1bc7d',1.1);},
    tomatoSlice(){
      fill('M127 25 Q213 20 230 99 Q246 179 181 221 Q111 249 54 198 Q4 152 31 88 Q48 40 127 25 Z',['#d96846','#b84633'],5);
      fill('M127 45 Q196 43 210 103 Q225 169 173 204 Q112 221 66 181 Q30 143 51 98 Q72 54 127 45 Z','#e6a16c',2.7);
      for(let i=0;i<7;i++){const a=i*.89;oval(128+Math.cos(a)*50,129+Math.sin(a)*50,8,4,'#f9d79b',1.3,a);}
      stroke('M127 69 Q119 120 125 127 L177 166 M125 127 L84 163','#c76347',3.2);
    },
    cucumberSlice(){
      fill('M127 18 C191 17 238 62 239 126 Q238 194 182 222 Q119 252 63 220 C10 192 3 125 29 73 Q59 20 127 18 Z',['#759846','#4a743a'],4.5);
      fill('M127 40 Q190 35 215 91 Q235 147 188 191 Q132 234 79 203 Q29 172 43 110 Q53 50 127 40 Z','#c8d58f',3);
      for(let i=0;i<8;i++){const a=i*.78;oval(128+Math.cos(a)*39,128+Math.sin(a)*39,8,3.8,'#eee4ad',1.3,a);}
      stroke('M53 116 Q67 73 108 57','#eef0bc',3.7);
    },
    mushroomSlice(){fill('M100 131 L102 210 Q125 229 152 210 L149 132 Q207 132 222 104 Q226 57 173 36 Q126 9 78 40 Q18 64 23 107 Q32 138 100 131 Z',['#ddbd86','#aa7d50'],4.5);stroke('M34 104 Q112 77 218 105 M109 142 L110 201','#8d6240',3);hatch('M156 41 Q229 64 223 104 L171 107 Z',[161,46,61,65],7,.24);},
    bread(){
      const crust='M51 78 Q23 56 33 33 Q44 12 87 18 Q106 9 127 21 Q162 8 191 20 Q229 15 235 47 Q237 66 211 81 L216 215 Q138 240 47 217 Z';
      dropShadow(132,208,88,22);fill(crust,['#b77a42','#8d4e2c'],4);
      fill('M63 81 Q41 56 47 37 Q73 25 91 32 Q108 21 128 35 Q163 23 190 34 Q214 30 220 49 Q221 67 198 82 L199 202 Q128 222 62 205 Z',['#f1d29a','#d2a66b'],3);
      for(let i=0;i<42;i++){const x=69+random()*121,y=67+random()*129;oval(x,y,1.3+random()*3,1+random()*2,'#b68a58',0,random()*2);}
      hatch(crust,[188,86,32,137],6,.2);
    },
    cheese(){
      const d='M32 46 Q116 26 215 35 L224 204 Q132 222 38 210 Z';
      dropShadow(128,194,88,19);fill(d,['#f9d984','#dab04f'],4);
      for(const [x,y,r] of [[77,80,13],[156,68,9],[183,142,17],[95,164,11],[137,119,6]]){
        oval(x,y,r,r*.75,'#b7833d',1.8,-.25);stroke('M'+(x-r*.6)+' '+(y+3)+' Q'+x+' '+(y+r*.6)+' '+(x+r*.5)+' '+(y+3),'#eed18a',1.1);
      }
      stroke('M48 53 Q118 38 202 43','#fff0ad',3);
      hatch(d,[193,47,30,162],7,.18);
    },
    toastRaw(){
      ART.bread();
      ctx.save();ctx.translate(24,22);ctx.scale(.82,.82);ART.cheese();ctx.restore();
    },
    toast(){
      ART.bread();
      fill('M68 79 Q61 58 86 53 Q123 51 149 64 L195 63 L205 180 Q198 205 171 201 L83 203 Q53 197 61 174 Z',['#d39b48','#a3602c'],3.2);
      fill('M87 95 Q140 77 179 93 L188 171 Q159 185 85 176 Z',['#e8bf68','#d89845'],1.5);
      for(let i=0;i<35;i++)oval(80+random()*112,91+random()*94,1.4+random()*2.5,1.4,'#a86638',0,random()*3);
      stroke('M76 183 Q126 198 178 184','#f0c579',2.4);
    },
    pastaDry(){
      dropShadow(129,199,82,24);
      for(let i=0;i<20;i++){
        const angle=(i-10)*.10,x=128+Math.sin(angle)*56;
        stroke('M'+(x-12)+' 35 Q'+x+' 115 '+(x+17)+' 220',INK,5.3);
        stroke('M'+(x-12)+' 35 Q'+x+' 115 '+(x+17)+' 220','#e2b65c',3.7);
      }
      fill('M77 118 Q128 108 178 119 L176 140 Q126 152 81 140 Z','#a44d35',2.5);
    },
    pastaCooked(){
      dropShadow(128,189,102,25);
      for(let i=0;i<19;i++){
        const a=i*2.39,r=28+(i%5)*15,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
        const d='M'+(x-22)+' '+(y+3)+' C'+(x-43)+' '+(y-33)+' '+(x+39)+' '+(y-34)+' '+(x+36)+' '+(y+1)+' Q'+(x+29)+' '+(y+28)+' '+x+' '+(y+9)+' Q'+(x-12)+' '+(y-7)+' '+(x+12)+' '+(y-1);
        stroke(d,'#7e542f',6.9);stroke(d,'#e1b466',4.7);stroke(d,'#f4d18c',1.1);
      }
    },
    sauceRaw(){
      fill('M128 35 Q199 26 223 97 Q237 160 185 210 Q128 244 68 206 Q21 176 28 115 Q27 53 89 39 Z',['#df8053','#ae4230'],3.7);
      for(let i=0;i<17;i++)oval(68+random()*120,72+random()*110,4+random()*5,3+random()*4,'#ec9c68',1.1,random()*3);
    },
    sauce(){
      fill('M128 31 Q187 27 219 85 Q244 145 201 201 Q154 236 91 221 Q28 204 21 139 Q16 77 66 43 Q96 31 128 31 Z',['#ce5c40','#a83928'],4);
      for(let i=0;i<19;i++){const a=i*2.4,r=22+(i%4)*19;oval(128+Math.cos(a)*r,128+Math.sin(a)*r,2+random()*3,1.8,'#ea8552',0);}
      stroke('M47 132 Q51 83 92 62 M167 198 Q194 183 204 154','#ed9b63',2.8);
    },
    pastaSauce(){
      ART.pastaCooked();ctx.save();ctx.translate(45,42);ctx.scale(.66,.66);ART.sauce();ctx.restore();
      for(let i=0;i<5;i++){const x=109+i*12;fill('M'+x+' 109 Q'+(x-8)+' 92 '+(x+5)+' 89 Q'+(x+15)+' 99 '+x+' 109 Z','#678045',1.1);}
    },
    butter(){
      dropShadow(128,194,79,22);
      fill('M48 75 L167 43 L216 84 L209 186 L92 218 L47 168 Z',['#eac56c','#c29843'],3.8);
      fill('M48 75 L167 43 L216 84 L94 121 Z',['#ffe1a0','#e9c366'],3);
      fill('M94 121 L216 84 L209 186 L92 218 Z',['#e0b75e','#bd8a38'],3);
      stroke('M62 88 L94 111 L204 82','#fff0b9',3.6);hatch('M94 121 L216 84 L209 186 L92 218 Z',[100,116,110,93],8,.13);
    },
    mushroomsButter(){
      for(let i=0;i<6;i++){
        const a=i*2.4,r=42+(i%2)*30;
        ctx.save();ctx.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);ctx.rotate(a);ctx.scale(.27,.27);ctx.translate(-128,-128);ART.mushroomSlice();ctx.restore();
      }
      ctx.save();ctx.translate(91,83);ctx.scale(.31,.31);ART.butter();ctx.restore();
    },
    friedMushrooms(){
      for(let i=0;i<8;i++){
        const a=i*2.39,r=28+(i%3)*28;
        ctx.save();ctx.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);ctx.rotate(a);ctx.scale(.30,.30);ctx.translate(-128,-128);
        ART.mushroomSlice();ctx.restore();
        oval(128+Math.cos(a)*r,133+Math.sin(a)*r,9,3,'#9b6036',0,a);
      }
      for(let i=0;i<6;i++)oval(65+random()*125,75+random()*107,3,1.5,'#667b44',0,random()*3);
    },
    pepper(){
      dropShadow(130,190,84,25);
      const d='M128 45 Q89 23 62 56 Q23 84 38 133 Q31 193 82 216 Q101 227 129 209 Q158 230 183 210 Q233 188 219 131 Q234 81 195 53 Q161 27 128 45 Z';
      fill(d,['#e8774f','#b73929'],4);hatch(d,[151,115,72,101],7,.28);
      stroke('M82 61 Q47 103 58 157 Q66 193 83 201 M129 65 Q113 131 129 207 M173 61 Q209 99 196 152','#9b3527',2);
      fill('M113 53 Q102 29 114 18 Q131 12 140 27 L139 47 Q154 49 164 65 Q140 75 113 68 Q100 64 113 53 Z',['#9ea752','#55763b'],3);
      stroke('M71 83 Q55 107 61 129','#f4bd7e',3.3);
    },
    pepperSlice(){
      fill('M41 63 Q118 13 219 62 L209 88 Q124 60 59 100 Z',['#e77d50','#bd4732'],3.1);
      fill('M53 120 Q132 79 207 118 L195 145 Q134 116 68 155 Z',['#f29a63','#c75539'],3.1);
      fill('M66 180 Q127 139 196 170 L179 197 Q128 178 79 216 Z',['#e77d50','#bd4732'],3.1);
    },
    omeletRaw(){
      ART.eggRaw();
      for(let i=0;i<9;i++){
        const a=i*2.39,r=15+(i%3)*23,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;
        oval(x,y,7,3.8,'#c75338',1,a);
      }
    },
    omelet(){
      const d='M27 120 Q39 48 109 40 Q182 30 223 84 Q242 102 230 127 Q162 216 85 215 Q39 200 27 120 Z';
      dropShadow(128,191,91,24);fill(d,['#f2ce76','#c9913e'],4);
      fill('M27 120 Q125 144 230 127 Q192 196 128 213 Q64 226 27 120 Z',['#dfae54','#b77a38'],3);
      hatch(d,[148,139,79,72],6,.21);
      for(let i=0;i<13;i++){const x=66+random()*120,y=83+random()*81;oval(x,y,3.7+random()*2.5,2.4,i%3?'#c45337':'#758244',0,random()*3);}
      stroke('M49 105 Q112 58 193 91','#ffe3a0',4);
    },
    focus(){
      ctx.save();ctx.strokeStyle='#c24d33';ctx.lineWidth=4;ctx.lineCap='round';
      ctx.setLineDash([17,11]);ctx.beginPath();ctx.ellipse(128,128,114,112,-.018,0,Math.PI*2);ctx.stroke();ctx.restore();
      stroke('M12 128 Q10 111 19 95 M244 129 Q243 147 238 161','#ad4c33',1.1);
    },
    counter(){
      ctx.fillStyle='#efe0b8';ctx.fillRect(0,0,256,256);
      for(let i=0;i<60;i++){
        ctx.fillStyle=i%2?'rgba(184,143,86,.035)':'rgba(255,250,218,.08)';
        ctx.beginPath();ctx.ellipse(random()*256,random()*256,5+random()*30,3+random()*15,random()*Math.PI,0,Math.PI*2);ctx.fill();
      }
      stroke('M2 5 Q76 1 152 5 T253 5 M4 251 Q89 247 148 252 T253 249','#b79a6f',1.9);
      stroke('M8 11 Q9 182 9 247 M247 12 Q249 145 247 247','#b79a6f',1.3);
    }
  };
  function material(kind){
    if(materials.has(kind))return materials.get(kind);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    ctx=canvas.getContext('2d');seed=kind.split('').reduce((n,c)=>n+c.charCodeAt(0),1729);
    ART[kind]();if(kind!=='focus')paperGrain();
    const tex=new T.CanvasTexture(canvas);tex.anisotropy=4;
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.02,depthWrite:false,side:T.DoubleSide});
    materials.set(kind,mat);return mat;
  }
  function plane(kind,width,depth,parent,x=0,y=0,z=0,rotation=0){
    const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),material(kind));
    mesh.rotation.x=-Math.PI/2;mesh.rotation.z=rotation;mesh.position.set(x,y,z);
    parent.add(mesh);return mesh;
  }
  window.LineCookArt={plane};
})();
