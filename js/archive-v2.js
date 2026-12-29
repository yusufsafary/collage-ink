(function(){'use strict';
var API='https://collage-api.houseartbase.workers.dev';
var EPOCH=Date.UTC(2026,11,29);
var now=new Date();var day=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
var current=Math.max(1,Math.floor((day-EPOCH)/86400000)+1);
var viewing=current;
var q=new URLSearchParams(location.search).get('canvas');
if(q&&/^\d+$/.test(q)) viewing=Math.min(current,Math.max(1,parseInt(q,10)));
var canvas=document.getElementById('board');var ctx=canvas.getContext('2d');
var statusEl=document.getElementById('status'),cur=document.getElementById('curLabel'),
prev=document.getElementById('prevBtn'),next=document.getElementById('nextBtn'),meta=document.getElementById('metaLine'),share=document.getElementById('shareBtn');
function pad(n){return String(n).padStart(3,'0');}
function base(){ctx.clearRect(0,0,1000,1000);ctx.fillStyle='#fff8ec';ctx.fillRect(0,0,1000,1000);}
function stroke(s){var pts=s.points||[];if(!pts.length)return;var w=Math.max(3,Math.min(64,Number(s.size)||24));
ctx.strokeStyle=s.color||'#6d28e8';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
if(pts.length===1){ctx.beginPath();ctx.arc(pts[0][0],pts[0][1],w/2,0,7);ctx.fill();return;}
ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);pts.forEach(function(p){ctx.lineTo(p[0],p[1]);});ctx.stroke();}
function load(){
 cur.textContent='Canvas #'+pad(viewing)+(viewing===current?' · open now':' · closed');
 if(share)share.href='https://x.com/intent/post?text='+encodeURIComponent('Canvas #'+pad(viewing)+' on collage.ink. One mark a day. Drawn by everyone. @collageink')+'&url='+encodeURIComponent('https://collage.ink/archive?canvas='+viewing);
 prev.disabled=viewing<=1;next.disabled=viewing>=current;
 statusEl.textContent='Loading marks...';base();
 fetch(API+'/strokes?canvas='+viewing).then(function(r){return r.json();}).then(function(d){
   var list=(d&&d.strokes)||[];list.forEach(stroke);
   statusEl.textContent=list.length?list.length+' marks on Canvas #'+pad(viewing)+'.':'No marks saved on Canvas #'+pad(viewing)+' yet.';
   statusEl.className='status ok';
   meta.textContent=viewing===current?'Canvas #'+pad(viewing)+' is still open. Add a mark on home page.':'Canvas #'+pad(viewing)+' is closed and preserved as saved.';
   history.replaceState(null,'','/archive?canvas='+viewing);
 }).catch(function(){statusEl.textContent='Marks could not load right now. Try again soon.';statusEl.className='status err';});
}
prev.addEventListener('click',function(){if(viewing>1){viewing--;load();}});
next.addEventListener('click',function(){if(viewing<current){viewing++;load();}});
document.getElementById('dlBtn').addEventListener('click',function(){
 var a=document.createElement('a');a.download='collage-canvas-'+pad(viewing)+'.png';
 a.href=canvas.toDataURL('image/png');a.click();});
load();
})();
