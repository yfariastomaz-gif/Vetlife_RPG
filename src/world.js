import { CHARACTERS } from "./data.js";

const TILE = 40;
const WORLD_W = 960, WORLD_H = 600;
const zones = [
  { id:"reception", x:48,y:42,w:205,h:145, fill:"#d7ad76", roof:"#985e3b", label:"RECEPÇÃO", icon:"✚" },
  { id:"consult", x:370,y:42,w:210,h:145, fill:"#e2c99b", roof:"#a66a43", label:"CONSULTÓRIO", icon:"✚" },
  { id:"bath", x:690,y:42,w:220,h:145, fill:"#d9b68a", roof:"#9a6040", label:"BANHO & TOSA", icon:"≈" },
  { id:"kennel", x:48,y:400,w:205,h:145, fill:"#d5c59b", roof:"#8b6844", label:"ALOJAMENTO", icon:"⌂" },
  { id:"play", x:370,y:400,w:210,h:145, fill:"#c7d29a", roof:"#6c8c50", label:"RECREAÇÃO", icon:"☆" },
  { id:"storage", x:690,y:400,w:220,h:145, fill:"#d9c39b", roof:"#9a7048", label:"ESTOQUE", icon:"▤" }
];
const props = [
  {id:"food",x:320,y:250,emoji:"🥣",label:"Alimentação"},
  {id:"water",x:320,y:330,emoji:"🚰",label:"Bebedouro"},
  {id:"groom",x:640,y:260,emoji:"🪮",label:"Escovação"},
  {id:"yard",x:630,y:350,emoji:"🌳",label:"Passeio"},
  {id:"reception",x:290,y:120,emoji:"📋",label:"Fichas"},
  {id:"consult",x:480,y:250,emoji:"🩺",label:"Atendimento"}
];
const pets = [
  {id:"dog",x:170,y:285,emoji:"🐶",name:"Bidu",kind:"Cão"},
  {id:"cat",x:770,y:285,emoji:"🐱",name:"Luna",kind:"Gata"},
  {id:"rabbit",x:475,y:350,emoji:"🐰",name:"Pipoca",kind:"Coelha"}
];
const decor = [];
for(let i=0;i<44;i++) decor.push({x:22+(i*173)%915,y:205+(i*97)%180,type:i%3});

function rounded(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
function drawTree(ctx,x,y){ctx.fillStyle="#70482e";ctx.fillRect(x-4,y+9,9,22);ctx.fillStyle="#34794a";ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.fill();ctx.fillStyle="#5caa5f";ctx.beginPath();ctx.arc(x-7,y-7,10,0,Math.PI*2);ctx.fill();ctx.fillStyle="#a4ce70";ctx.fillRect(x+3,y-7,4,4);}
function drawBuilding(ctx,z){ctx.fillStyle="#493a2a";ctx.fillRect(z.x-4,z.y+8,z.w+8,z.h+7);ctx.fillStyle=z.roof;ctx.beginPath();ctx.moveTo(z.x-10,z.y+17);ctx.lineTo(z.x+z.w/2,z.y-13);ctx.lineTo(z.x+z.w+10,z.y+17);ctx.closePath();ctx.fill();rounded(ctx,z.x,z.y+18,z.w,z.h-18,7,z.fill,"#785438");ctx.fillStyle="#8b5839";ctx.fillRect(z.x+z.w/2-17,z.y+z.h-42,34,42);ctx.fillStyle="#f6e4bb";ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillText(z.label,z.x+z.w/2,z.y+52);ctx.font="26px sans-serif";ctx.fillText(z.icon,z.x+z.w/2,z.y+91);ctx.textAlign="left";}
function drawPet(ctx,p){ctx.save();ctx.fillStyle="#17251f33";ctx.beginPath();ctx.ellipse(p.x,p.y+11,19,7,0,0,Math.PI*2);ctx.fill();ctx.font="31px sans-serif";ctx.textAlign="center";ctx.fillText(p.emoji,p.x,p.y+8);ctx.fillStyle="#fff4d9";ctx.font="bold 10px sans-serif";ctx.fillText(p.name,p.x,p.y+25);ctx.restore();}
function drawPlayer(ctx,player,character){ctx.save();ctx.fillStyle="#17251f55";ctx.beginPath();ctx.ellipse(player.x,player.y+12,16,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#59432f";ctx.fillRect(player.x-10,player.y-9,20,22);ctx.fillStyle=character.color;ctx.fillRect(player.x-12,player.y-13,24,17);ctx.fillStyle="#f0c99a";ctx.fillRect(player.x-8,player.y-28,16,15);ctx.font="19px sans-serif";ctx.textAlign="center";ctx.fillText(character.animal,player.x,player.y-17);ctx.fillStyle="#493a2a";ctx.fillRect(player.x-8,player.y+10,6,7);ctx.fillRect(player.x+3,player.y+10,6,7);ctx.restore();}
export function createWorld(canvas){
 const screen=canvas.getContext("2d");
 const pixelCanvas=document.createElement("canvas");
 pixelCanvas.width=WORLD_W/2; pixelCanvas.height=WORLD_H/2;
 const ctx=pixelCanvas.getContext("2d");
 ctx.scale(0.5,0.5);
 const world={near:null,location:"Pátio central"};
 function nearest(player){
   const targets=[...props.map(p=>({...p,type:"station"})),...pets.map(p=>({...p,type:"pet",label:p.name}))];
   let found=null,best=58;
   for(const t of targets){const d=Math.hypot(player.x-t.x,player.y-t.y);if(d<best){best=d;found=t;}}
   return found;
 }
 function render(state){
   ctx.clearRect(0,0,WORLD_W,WORLD_H);
   // Renderização em baixa resolução, ampliada sem suavização para estética pixel art.
   for(let y=0;y<WORLD_H;y+=TILE)for(let x=0;x<WORLD_W;x+=TILE){ctx.fillStyle=((x/TILE+y/TILE)%2===0)?"#83bd65":"#78b15d";ctx.fillRect(x,y,TILE,TILE);ctx.fillStyle="#6ba456";ctx.fillRect(x,y,TILE,2);ctx.fillRect(x,y,2,TILE);}
   // caminhos
   ctx.fillStyle="#d9bd87";ctx.fillRect(0,260,WORLD_W,82);ctx.fillRect(285,0,82,WORLD_H);ctx.fillRect(600,0,80,WORLD_H);
   ctx.fillStyle="#c8a874";for(let x=8;x<WORLD_W;x+=55)ctx.fillRect(x,278,31,27);for(let y=5;y<WORLD_H;y+=52)ctx.fillRect(310,y,30,28);
   // canteiros e vegetação
   for(const d of decor){if(d.type===0)drawTree(ctx,d.x,d.y);else if(d.type===1){ctx.fillStyle="#e8cf80";ctx.fillRect(d.x,d.y,5,5);ctx.fillStyle="#f2e5a5";ctx.fillRect(d.x+7,d.y+4,4,4);}else{ctx.fillStyle="#427d46";ctx.beginPath();ctx.arc(d.x,d.y,6,0,7);ctx.fill();}}
   zones.forEach(z=>drawBuilding(ctx,z));
   // cercas
   ctx.fillStyle="#855b37";for(let x=20;x<950;x+=28){ctx.fillRect(x,575,5,13);ctx.fillRect(x,570,20,5);}
   props.forEach(p=>{ctx.font="25px sans-serif";ctx.textAlign="center";ctx.fillText(p.emoji,p.x,p.y);ctx.fillStyle="#fff6d9";ctx.font="10px sans-serif";ctx.fillText(p.label,p.x,p.y+17);});
   pets.forEach(p=>drawPet(ctx,p));
   const character=CHARACTERS.find(c=>c.id===state.characterId)||CHARACTERS[0];
   world.near=nearest(state.player);
   if(world.near){ctx.save();ctx.strokeStyle="#ffe58a";ctx.lineWidth=3;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(world.near.x,world.near.y-4,28,0,Math.PI*2);ctx.stroke();ctx.restore();}
   drawPlayer(ctx,state.player,character);
   // placas de localização
   ctx.fillStyle="#243b2dcc";ctx.fillRect(12,12,150,24);ctx.fillStyle="#fff1ce";ctx.font="bold 10px sans-serif";ctx.fillText("CLÍNICA VETLIFE",22,28);
   world.location=world.near?(world.near.type==="pet"?`Paciente: ${world.near.name}`:world.near.label):"Pátio central";
   screen.imageSmoothingEnabled=false;
   screen.clearRect(0,0,canvas.width,canvas.height);
   screen.drawImage(pixelCanvas,0,0,canvas.width,canvas.height);
 }
 return {render,getNear:()=>world.near,getLocation:()=>world.location,worldWidth:WORLD_W,worldHeight:WORLD_H};
}
