"use strict";
(function(){
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const mini=document.getElementById("minimap"),mctx=mini.getContext("2d");
const $=id=>document.getElementById(id);
const ui={screen:$("screen"),start:$("startBtn"),toast:$("toast"),prompt:$("prompt"),district:$("district"),cash:$("cash"),mode:$("mode"),speed:$("speed"),deliveries:$("deliveries"),clock:$("clock"),pause:$("pauseBtn"),menuEyebrow:$("menuEyebrow"),menuTitle:$("menuTitle"),menuText:$("menuText")};
const W=3020,H=2420,roadW=130,rx=[260,760,1260,1760,2260,2760],ry=[220,720,1220,1720,2220];
let vw=innerWidth,vh=innerHeight,dpr=1,camera={x:0,y:0};
function resize(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener("resize",resize);resize();
let seed=481927;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}function rand(a,b){return a+rnd()*(b-a)}function pick(a){return a[Math.floor(rnd()*a.length)]}
const blocks=[],buildings=[],trees=[],pois=[],traffic=[],people=[],lamps=[];
const special={"1,0":["MARKET SQUARE","market"],"2,1":["VICTORIA GARDENS","park"],"3,2":["NORTHBRIDGE CENTRAL","station"],"4,0":["COMMUNITY SPORTS","sports"],"4,3":["RIVERSIDE DEPOT","depot"],"0,2":["CANAL WALK","canal"],"1,3":["THE HIGH STREET","shops"]};
function addBuilding(x,y,w,h,label,kind){buildings.push({x,y,w,h,label,kind:kind||"res",wall:pick(["#b7aa92","#a5a49a","#c3b59d","#929c99","#b9b0a0"]),roof:pick(["#596064","#66615c","#77716a","#535d61","#71665e"]),seed:rnd()*100})}
function addTree(x,y,s){trees.push({x,y,s:s||1})}
function buildWorld(){
 for(let r=0;r<4;r++)for(let c=0;c<5;c++){
  const x=rx[c]+roadW/2+5,y=ry[r]+roadW/2+5,w=rx[c+1]-rx[c]-roadW-10,h=ry[r+1]-ry[r]-roadW-10,sp=special[c+","+r];
  blocks.push({x,y,w,h,label:sp?sp[0]:"",type:sp?sp[1]:"normal"});
  const cx=x+w/2,cy=y+h/2;
  if(!sp){
   const n=2+Math.floor(rnd()*3);
   for(let i=0;i<n;i++){let bw=rand(82,145),bh=rand(78,138),bx=x+18+rnd()*(w-bw-36),by=y+18+rnd()*(h-bh-36),tries=0;
    while(buildings.some(b=>bx<b.x+b.w+17&&bx+bw+17>b.x&&by<b.y+b.h+17&&by+bh+17>b.y)&&tries++<14){bx=x+18+rnd()*(w-bw-36);by=y+18+rnd()*(h-bh-36)}
    addBuilding(bx,by,bw,bh,pick(["TERRACE HOUSE","FLATS","CORNER SHOP","WORKSHOP","SOCIAL CLUB"]),rnd()<.2?"shop":"res");
   }
   for(let i=0;i<5;i++)addTree(x+rand(16,w-16),y+rand(16,h-16),rand(.65,1));
  }else if(sp[1]==="park"){
   for(let i=0;i<34;i++)addTree(x+rand(24,w-24),y+rand(24,h-24),rand(.7,1.25));
   pois.push({x:cx,y:cy,label:"Victoria Gardens",kind:"landmark",desc:"A green pocket in the middle of the city. The bandstand still hosts Sunday brass."});
  }else if(sp[1]==="market"){
   for(let i=0;i<10;i++){let bx=x+25+(i%5)*67,by=y+65+Math.floor(i/5)*145;addBuilding(bx,by,51,58,pick(["BAKER","GREENGROCER","BUTCHER","NEWSAGENT"]),"shop")}
   pois.push({x:cx,y:cy+120,label:"Market Square",kind:"job",desc:"The market traders are always looking for an extra pair of hands. Press F to ask about a courier run."});
  }else if(sp[1]==="station"){
   addBuilding(cx-120,cy-80,240,160,"NORTHBRIDGE CENTRAL","station");
   pois.push({x:cx,y:cy+115,label:"Central Station",kind:"landmark",desc:"The old red-brick station connects Northbridge to the rest of the country."});
  }else if(sp[1]==="sports"){
   addBuilding(x+35,y+35,w-70,70,"SPORTS PAVILION","shop");
   pois.push({x:cx,y:cy+90,label:"Community Sports Ground",kind:"landmark",desc:"Five-a-side pitches, Sunday league football and a slightly wonky scoreboard."});
  }else if(sp[1]==="depot"){
   addBuilding(x+28,y+45,145,235,"RIVERSIDE DEPOT","industrial");addBuilding(x+205,y+85,135,185,"UNIT 04","industrial");
   pois.push({x:cx,y:cy+150,label:"Riverside Depot",kind:"job",desc:"A local courier outfit. Ask at the roller shutter for a delivery."});
  }else if(sp[1]==="shops"){
   const names=["OFF LICENCE","CHIPPY","BARBER","LAUNDERETTE","CAFE"];
   for(let i=0;i<5;i++)addBuilding(x+12+i*72,y+92,62,108,names[i],"shop");
   pois.push({x:cx,y:cy+145,label:"The High Street",kind:"landmark",desc:"Takeaways, barbers, charity shops and the number 6 bus. Proper town centre."});
  }else if(sp[1]==="canal"){
   pois.push({x:cx,y:cy,label:"Canal Walk",kind:"landmark",desc:"A quiet towpath past old brick arches and moored narrowboats."});
   for(let i=0;i<15;i++)addTree(x+rand(20,w-20),y+rand(20,h-20),rand(.7,1));
  }
  for(let i=0;i<4;i++)lamps.push({x:x+(i%2?w-9:9),y:y+(i<2?10:h-10)});
 }
 pois.push({x:1030,y:450,label:"The Copper Kettle",kind:"shop",desc:"A cosy corner café. The locals reckon it does the best tea in the borough.",delivery:true});
 pois.push({x:2025,y:985,label:"Northbridge Leisure",kind:"shop",desc:"A slightly tired arcade with a surprisingly good milkshake machine.",delivery:true});
 pois.push({x:480,y:1515,label:"Canal View Stores",kind:"shop",desc:"A little shop that sells absolutely everything.",delivery:true});
 pois.push({x:2530,y:2030,label:"Riverside Motors",kind:"shop",desc:"MOTs, tyres and questionable air fresheners.",delivery:true});
 pois.push({x:1020,y:585,label:"Courier Job Board",kind:"job",desc:"The board is covered in local delivery requests. Press F to take one."});
}
buildWorld();
const destinations=pois.filter(p=>p.delivery);
const player={x:330,y:350,angle:0,vehicle:null};
const ownCar={x:350,y:425,angle:-Math.PI/2,speed:0,color:"#4d9ac6",kind:"hatchback",w:39,h:21,own:true};
function makeTraffic(){
 const colors=["#d6d1c3","#9b4c42","#496d82","#c8ad6e","#7b7b72","#333f46","#aaada5","#5b7761"];
 for(let i=0;i<20;i++){
  const horizontal=i%2===0,road=horizontal?pick(ry):pick(rx),positive=rnd()>.5;
  traffic.push({x:horizontal?rand(0,W):road+(positive?27:-27),y:horizontal?road+(positive?-27:27):rand(0,H),axis:horizontal?"h":"v",dir:positive?1:-1,speed:rand(62,112),angle:horizontal?(positive?0:Math.PI):(positive?Math.PI/2:-Math.PI/2),color:pick(colors),kind:rnd()>.75?"van":"car",w:rnd()>.75?43:36,h:rnd()>.75?22:19,stopped:0});
 }
}
function makePeople(){for(let i=0;i<48;i++){const b=pick(blocks);people.push({x:b.x+rand(8,b.w-8),y:b.y+rand(8,b.h-8),a:rand(0,Math.PI*2),speed:rand(12,23),t:rand(0,4),color:pick(["#c17f5e","#55788a","#a5a18a","#7b6177","#d1c7ac"])})}}
makeTraffic();makePeople();
function rectHit(x,y,r,b){return x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h}
function blocked(x,y,r){if(x<r||y<r||x>W-r||y>H-r)return true;for(const b of buildings)if(rectHit(x,y,r,b))return true;for(const t of trees)if(Math.hypot(x-t.x,y-t.y)<t.s*11+r*.55)return true;return false}
const keys=new Set();addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);if(k==="escape"&&started)togglePause();if(k==="e"&&started&&!paused)useVehicle();if(k==="f"&&started&&!paused)interact()});addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));addEventListener("blur",()=>keys.clear());
function down(...names){return names.some(n=>keys.has(n))}
let cash=250,deliveryCount=0,delivery=null,started=false,paused=false,toastTime=0,gameTime=9.7,last=0,elapsed=0;
try{const s=JSON.parse(localStorage.getItem("northbridge-save")||"null");if(s&&Number.isFinite(s.x)&&Number.isFinite(s.y)){player.x=s.x;player.y=s.y;cash=Number(s.cash)||250;deliveryCount=Number(s.deliveries)||0}}catch(e){}
function notify(msg){ui.toast.textContent=msg;ui.toast.classList.add("show");toastTime=3.3}
function save(){try{const p=player.vehicle||player;localStorage.setItem("northbridge-save",JSON.stringify({x:p.x,y:p.y,cash,deliveries:deliveryCount}))}catch(e){}}
function togglePause(){
 paused=!paused;ui.screen.classList.toggle("hidden",!paused);
 if(paused){ui.menuEyebrow.textContent="Take a breather";ui.menuTitle.innerHTML="GAME <span>PAUSED</span>";ui.menuText.textContent="Northbridge will be right here when you're ready.";ui.start.textContent="Back to the city →";save()}
 else{ui.menuEyebrow.textContent="Your city. Your rules.";ui.menuTitle.innerHTML="NORTH<span>BRIDGE</span>";ui.menuText.textContent="A free-roam playground in a fictional UK city. Wander the high street, cruise the ring roads, explore the park and estates, or pick up a few deliveries. No missions required. Just go wherever you fancy.";ui.start.textContent="Enter Northbridge →"}
}
ui.start.addEventListener("click",()=>{if(paused){togglePause();return}started=true;ui.screen.classList.add("hidden");ui.pause.style.display="block";notify("Welcome to Northbridge. The city is yours — have a wander.");last=performance.now()});
ui.pause.addEventListener("click",togglePause);
function nearestPoi(x,y,max){let best=null,dBest=max;for(const p of pois){const d=Math.hypot(p.x-x,p.y-y);if(d<dBest){best=p;dBest=d}}return best}
function useVehicle(){
 if(player.vehicle){const v=player.vehicle;let px=v.x-Math.sin(v.angle)*32,py=v.y+Math.cos(v.angle)*32;if(blocked(px,py,12)){px=v.x+Math.sin(v.angle)*32;py=v.y-Math.cos(v.angle)*32}player.x=px;player.y=py;player.angle=v.angle;player.vehicle=null;notify("Back on foot.");return}
 if(Math.hypot(player.x-ownCar.x,player.y-ownCar.y)<100){player.vehicle=ownCar;notify("You're in your car. Remember: we drive on the left.");return}
 let nearest=null,dist=88;for(const v of traffic){const d=Math.hypot(player.x-v.x,player.y-v.y);if(d<dist){dist=d;nearest=v}}
 if(nearest){nearest.stopped=999;player.vehicle=nearest;notify("You've borrowed a car. Try not to scratch it.");}else notify("No car close enough. Look for your blue hatchback.");
}
function interact(){
 const p=player.vehicle||player,hit=nearestPoi(p.x,p.y,102);
 if(delivery&&Math.hypot(delivery.x-p.x,delivery.y-p.y)<108){cash+=125;deliveryCount++;notify("Parcel delivered. +£125. Nice one.");delivery=null;save();return}
 if(!hit){notify("Nothing to do here. Have a wander.");return}
 if(hit.kind==="job"){if(delivery){notify("Finish your current delivery first.");return}delivery=pick(destinations);notify("Parcel collected. Take it to "+delivery.label+" for £125.");return}
 notify(hit.desc);
}
function update(dt){
 elapsed+=dt;gameTime=(gameTime+dt*.035)%24;
 if(!player.vehicle){
  let dx=(down("d","arrowright")?1:0)-(down("a","arrowleft")?1:0),dy=(down("s","arrowdown")?1:0)-(down("w","arrowup")?1:0);
  if(dx||dy){const l=Math.hypot(dx,dy);dx/=l;dy/=l;const sp=down("shift")?285:185,nx=player.x+dx*sp*dt,ny=player.y+dy*sp*dt;if(!blocked(nx,player.y,10))player.x=nx;if(!blocked(player.x,ny,10))player.y=ny;player.angle=Math.atan2(dy,dx)}
 }else{
  const v=player.vehicle,acc=down("w","arrowup")?440:down("s","arrowdown")?-320:0;v.speed+=acc*dt;v.speed*=Math.pow(down(" ")?.88:.986,dt*60);v.speed=Math.max(-175,Math.min(550,v.speed));
  const steer=(down("d","arrowright")?1:0)-(down("a","arrowleft")?1:0);if(Math.abs(v.speed)>8)v.angle+=steer*2.1*dt*Math.sign(v.speed)*Math.min(1,Math.abs(v.speed)/105);
  const nx=v.x+Math.cos(v.angle)*v.speed*dt,ny=v.y+Math.sin(v.angle)*v.speed*dt;if(!blocked(nx,ny,14)){v.x=nx;v.y=ny}else v.speed*=-.16;player.x=v.x;player.y=v.y;player.angle=v.angle;
 }
 for(const v of traffic){if(v===player.vehicle||v.own)continue;if(v.stopped>0){v.stopped-=dt;continue}if(v.axis==="h"){v.x+=v.speed*v.dir*dt;if(v.x>W+45)v.x=-40;if(v.x<-45)v.x=W+40}else{v.y+=v.speed*v.dir*dt;if(v.y>H+45)v.y=-40;if(v.y<-45)v.y=H+40}}
 for(const n of people){n.t-=dt;if(n.t<=0){n.a+=rand(-1.6,1.6);n.t=rand(1,4)}const nx=n.x+Math.cos(n.a)*n.speed*dt,ny=n.y+Math.sin(n.a)*n.speed*dt;if(!blocked(nx,ny,6)){n.x=nx;n.y=ny}else n.a+=Math.PI*.7}
 const follow=player.vehicle||player;camera.x+=(follow.x-vw/2-camera.x)*Math.min(1,dt*5);camera.y+=(follow.y-vh/2-camera.y)*Math.min(1,dt*5);camera.x=Math.max(0,Math.min(W-vw,camera.x));camera.y=Math.max(0,Math.min(H-vh,camera.y));
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)ui.toast.classList.remove("show")}
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function drawRoads(){
 ctx.fillStyle="#343c40";for(const x of rx)ctx.fillRect(x-roadW/2,0,roadW,H);for(const y of ry)ctx.fillRect(0,y-roadW/2,W,roadW);
 ctx.strokeStyle="#aaa99c";ctx.lineWidth=3;for(const x of rx){ctx.beginPath();ctx.moveTo(x-roadW/2+3,0);ctx.lineTo(x-roadW/2+3,H);ctx.moveTo(x+roadW/2-3,0);ctx.lineTo(x+roadW/2-3,H);ctx.stroke()}for(const y of ry){ctx.beginPath();ctx.moveTo(0,y-roadW/2+3);ctx.lineTo(W,y-roadW/2+3);ctx.moveTo(0,y+roadW/2-3);ctx.lineTo(W,y+roadW/2-3);ctx.stroke()}
 ctx.setLineDash([22,24]);ctx.lineWidth=2;ctx.strokeStyle="#d4d0b4a0";for(const x of rx){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(const y of ry){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.setLineDash([]);
 ctx.fillStyle="#e6e5d6b8";for(const x of rx)for(const y of ry)for(let k=0;k<7;k++){ctx.fillRect(x-roadW/2+10+k*8,y-roadW/2+7,4,25);ctx.fillRect(x+roadW/2-66+k*8,y+roadW/2-32,4,25);ctx.fillRect(x-roadW/2+7,y+roadW/2-66+k*8,25,4);ctx.fillRect(x+roadW/2-32,y-roadW/2+10+k*8,25,4)}
}
function drawGround(){
 ctx.fillStyle="#63735c";ctx.fillRect(0,0,W,H);
 for(const b of blocks){ctx.fillStyle=b.type==="park"?"#78936b":b.type==="canal"?"#71846d":"#777b69";ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle="#a2a18a";ctx.fillRect(b.x+4,b.y+4,b.w-8,b.h-8);ctx.fillStyle=b.type==="park"?"#73936c":b.type==="canal"?"#5e806d":"#657b60";ctx.fillRect(b.x+10,b.y+10,b.w-20,b.h-20);
  if(b.type==="canal"){ctx.fillStyle="#4c8790";ctx.fillRect(b.x+b.w*.43,b.y+12,b.w*.14,b.h-24);ctx.strokeStyle="#a8c7c0";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x+b.w*.39,b.y+10);ctx.lineTo(b.x+b.w*.39,b.y+b.h-10);ctx.moveTo(b.x+b.w*.61,b.y+10);ctx.lineTo(b.x+b.w*.61,b.y+b.h-10);ctx.stroke()}
  if(b.type==="sports"){ctx.fillStyle="#77985c";ctx.fillRect(b.x+22,b.y+125,b.w-44,b.h-150);ctx.strokeStyle="#dce2c5";ctx.lineWidth=2;ctx.strokeRect(b.x+35,b.y+137,b.w-70,b.h-174);ctx.beginPath();ctx.moveTo(b.x+b.w/2,b.y+137);ctx.lineTo(b.x+b.w/2,b.y+b.h-37);ctx.stroke();ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+b.h/2+50,33,0,Math.PI*2);ctx.stroke()}
  if(b.type==="park"){ctx.fillStyle="#b7b18f";ctx.fillRect(b.x+b.w*.48,b.y+15,10,b.h-30);ctx.fillRect(b.x+15,b.y+b.h*.49,b.w-30,9)}
  if(b.label){ctx.fillStyle="#e2e7d5b0";ctx.font="900 10px system-ui";ctx.textAlign="center";ctx.fillText(b.label,b.x+b.w/2,b.y+20)}
 }
 drawRoads();
}
function drawBuilding(b){
 ctx.fillStyle="#0003";ctx.fillRect(b.x+7,b.y+9,b.w,b.h);ctx.fillStyle="#64645d";ctx.fillRect(b.x-2,b.y-2,b.w+4,b.h+4);ctx.fillStyle=b.wall;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle=b.roof;ctx.fillRect(b.x+5,b.y+5,b.w-10,b.h-10);
 ctx.fillStyle="#d6d1bb55";ctx.fillRect(b.x+11,b.y+11,Math.max(13,b.w*.22),6);ctx.fillStyle="#27363a55";ctx.fillRect(b.x+b.w*.67,b.y+11,Math.max(10,b.w*.2),Math.max(10,b.h*.17));
 const n=Math.max(2,Math.floor(b.w/28));for(let i=0;i<n;i++){const wx=b.x+10+i*(b.w-20)/n;ctx.fillStyle="#9fb3af";ctx.fillRect(wx,b.y+b.h-8,8,5);ctx.fillRect(wx,b.y+2,7,4)}
 if(b.kind==="shop"||b.kind==="station"){ctx.fillStyle="#dfd2ae";ctx.fillRect(b.x+b.w*.2,b.y+b.h-5,b.w*.6,5);ctx.fillStyle="#49625d";ctx.fillRect(b.x+b.w*.23,b.y+b.h-15,b.w*.54,8)}
 if(b.kind==="industrial"){ctx.fillStyle="#414c4f";ctx.fillRect(b.x+b.w*.18,b.y+b.h-25,b.w*.64,21)}
}
function drawTree(t){ctx.fillStyle="#0003";ctx.beginPath();ctx.ellipse(t.x+4,t.y+8,10*t.s,6*t.s,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#5b4c3b";ctx.fillRect(t.x-2*t.s,t.y-2*t.s,4*t.s,12*t.s);ctx.fillStyle="#3c674e";ctx.beginPath();ctx.arc(t.x,t.y,10*t.s,0,Math.PI*2);ctx.fill();ctx.fillStyle="#628567";ctx.beginPath();ctx.arc(t.x-3*t.s,t.y-3*t.s,6*t.s,0,Math.PI*2);ctx.fill()}
function drawCar(v){
 ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.angle);ctx.fillStyle="#0005";roundRect(ctx,-v.w/2+3,-v.h/2+4,v.w,v.h,5);ctx.fill();ctx.fillStyle=v.color;roundRect(ctx,-v.w/2,-v.h/2,v.w,v.h,5);ctx.fill();ctx.fillStyle="#26383e";roundRect(ctx,-v.w*.13,-v.h*.39,v.w*.34,v.h*.78,4);ctx.fill();ctx.fillStyle="#9cb4b6";ctx.fillRect(-v.w*.42,-v.h*.34,5,4);ctx.fillRect(-v.w*.42,v.h*.12,5,4);ctx.fillStyle="#f3e5b7";ctx.fillRect(v.w/2-3,-v.h*.34,3,4);ctx.fillRect(v.w/2-3,v.h*.12,3,4);ctx.restore();
}
function drawPerson(n){ctx.fillStyle="#0004";ctx.beginPath();ctx.ellipse(n.x,n.y+4,5,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=n.color;ctx.beginPath();ctx.arc(n.x,n.y,4.5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#dfb99a";ctx.beginPath();ctx.arc(n.x+1,n.y-5,3,0,Math.PI*2);ctx.fill()}
function drawPlayer(){const p=player.vehicle||player;if(player.vehicle)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(2,5,9,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#dce9da";roundRect(ctx,-6,-8,12,16,4);ctx.fill();ctx.fillStyle="#d5a77e";ctx.beginPath();ctx.arc(0,-6,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#24343a";ctx.fillRect(1,-7,3,2);ctx.restore()}
function drawMarkers(){
 for(const p of pois){if(p.kind==="job"){ctx.fillStyle="#c5e77a";ctx.beginPath();ctx.arc(p.x,p.y,8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#1f3028";ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.fillText("£",p.x,p.y+4)}}
 if(delivery){ctx.strokeStyle="#c5e77a";ctx.lineWidth=3;ctx.beginPath();ctx.arc(delivery.x,delivery.y,19+Math.sin(elapsed*4)*3,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#c5e77a";ctx.font="900 10px system-ui";ctx.textAlign="center";ctx.fillText("DELIVER",delivery.x,delivery.y-27)}
}
function render(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);ctx.save();ctx.translate(-Math.round(camera.x),-Math.round(camera.y));
 drawGround();
 for(const b of buildings)if(b.x>camera.x-180&&b.x<camera.x+vw+180&&b.y>camera.y-180&&b.y<camera.y+vh+180)drawBuilding(b);
 for(const t of trees)if(t.x>camera.x-30&&t.x<camera.x+vw+30&&t.y>camera.y-30&&t.y<camera.y+vh+30)drawTree(t);
 drawMarkers();
 for(const p of people)if(p.x>camera.x-20&&p.x<camera.x+vw+20&&p.y>camera.y-20&&p.y<camera.y+vh+20)drawPerson(p);
 for(const v of traffic)if(v.x>camera.x-80&&v.x<camera.x+vw+80&&v.y>camera.y-80&&v.y<camera.y+vh+80)drawCar(v);
 drawCar(ownCar);drawPlayer();
 ctx.restore();
 const night=Math.max(0,Math.min(.54,(gameTime<6?(.54-(gameTime/6)*.35):gameTime>18?((gameTime-18)/6)*.54:0)));
 if(night>0){ctx.fillStyle="rgba(12,23,43,"+night+")";ctx.fillRect(0,0,vw,vh)}
 drawMini();updateHud();
}
function drawMini(){
 const mw=mini.width,mh=mini.height,sx=mw/W,sy=mh/H;mctx.clearRect(0,0,mw,mh);mctx.fillStyle="#52664f";mctx.fillRect(0,0,mw,mh);
 for(const b of blocks){mctx.fillStyle=b.type==="park"?"#74976b":b.type==="canal"?"#668b79":"#7e806e";mctx.fillRect(b.x*sx,b.y*sy,b.w*sx,b.h*sy)}
 mctx.fillStyle="#343d41";for(const x of rx)mctx.fillRect((x-roadW/2)*sx,0,roadW*sx,mh);for(const y of ry)mctx.fillRect(0,(y-roadW/2)*sy,mw,roadW*sy);
 mctx.fillStyle="#d6d0b4";for(const p of pois)if(p.kind==="job"){mctx.beginPath();mctx.arc(p.x*sx,p.y*sy,3,0,Math.PI*2);mctx.fill()}
 const p=player.vehicle||player;mctx.fillStyle="#fff";mctx.beginPath();mctx.arc(p.x*sx,p.y*sy,5,0,Math.PI*2);mctx.fill();mctx.strokeStyle="#1b2425";mctx.lineWidth=2;mctx.stroke();
 if(delivery){mctx.fillStyle="#c5e77a";mctx.beginPath();mctx.arc(delivery.x*sx,delivery.y*sy,4,0,Math.PI*2);mctx.fill()}
}
function districtAt(x,y){let closest="NORTHBRIDGE",best=Infinity;for(const b of blocks){const cx=b.x+b.w/2,cy=b.y+b.h/2,d=Math.hypot(x-cx,y-cy);if(d<best){best=d;closest=b.label||"RESIDENTIAL QUARTER"}}return closest}
function updateHud(){
 const p=player.vehicle||player;ui.district.textContent=districtAt(p.x,p.y);ui.cash.textContent="£"+cash;ui.mode.textContent=player.vehicle?(player.vehicle.kind==="van"?"IN VAN":"DRIVING"):"ON FOOT";ui.speed.textContent=player.vehicle?Math.round(Math.abs(player.vehicle.speed)*.17)+" mph":"0 mph";ui.deliveries.textContent=String(deliveryCount);
 const mins=Math.floor((gameTime%1)*60),hour=Math.floor(gameTime),fmt=n=>String(n).padStart(2,"0");ui.clock.textContent="MON "+fmt(hour)+":"+fmt(mins)+" · "+(hour<6||hour>19?"NIGHT":hour<11?"MORNING":hour<17?"DAYTIME":"EVENING");
 const poi=nearestPoi(p.x,p.y,110);let msg=player.vehicle?'<span class="key">WASD</span> Drive <span class="key">E</span> Exit <span class="key">SPACE</span> Handbrake':'<span class="key">WASD</span> Move <span class="key">SHIFT</span> Sprint <span class="key">E</span> Enter car';
 if(poi)msg+=' <span style="opacity:.45">·</span> <span class="key">F</span> '+(poi.kind==="job"?"Take a job": "Look around");if(delivery&&Math.hypot(delivery.x-p.x,delivery.y-p.y)<115)msg+=' <span style="opacity:.45">·</span> <span class="key">F</span> Deliver parcel';ui.prompt.innerHTML=msg;
}
function frame(now){const dt=Math.min(.04,Math.max(0,(now-last)/1000||0));last=now;if(started&&!paused)update(dt);render();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
