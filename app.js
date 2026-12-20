(function(){
var G=9.81,H=1/240,SAMPLE=0.05;
var p={theta:30,m:2,mus:0.5,muk:0.35,v0:0,dir:'up',speed:1,L:5,s0:4};
var S={t:0,s:p.s0,v:0,a:0,f:0,N:0,Wp:0,state:'static'},rows=[],clock=0,acc=0,running=false,last=0;
var vis={W:true,N:true,F:true},big=false;
var defs=[['theta','زاوية الميل θ (°)',0,75,1],['m','الكتلة m (كغ)',0.5,10,0.1],['v0','السرعة الابتدائية (م/ث)',0,8,0.1],['speed','سرعة العرض (×)',0.25,4,0.25]];
var $=function(i){return document.getElementById(i)};
var f2=function(x){return (Math.abs(x)<0.005?0:x).toFixed(2)};
var STN={static:'سكون (احتكاك سكوني)',up:'صعود على المستوى',down:'انزلاق نحو الأسفل',stopper:'متوقف عند الحافة السفلى'};

/* ---------- physics ---------- */
function step(dt){
 var th=p.theta*Math.PI/180,sn=Math.sin(th),cs=Math.cos(th),N=p.m*G*cs,mu=Math.min(p.muk,p.mus);
 S.N=N;S.Wp=p.m*G*sn;
 if(Math.abs(S.v)<1e-9){
  S.v=0;
  if(S.Wp<=p.mus*N+1e-12){S.state='static';S.a=0;S.f=S.Wp;return;}
  if(S.s<=0){S.state='stopper';S.a=0;S.f=0;return;}
 }
 var dir=S.v>0?1:-1;
 S.a=-G*sn-dir*mu*G*cs;
 S.f=-dir*mu*N;
 S.state=dir>0?'up':'down';
 if(dt<=0)return;
 var vn=S.v+S.a*dt,ds;
 if((S.v>0&&vn<=0)||(S.v<0&&vn>=0)){ds=(S.v>0?1:-1)*S.v*S.v/(2*Math.abs(S.a));vn=0}
 else ds=S.v*dt+0.5*S.a*dt*dt;
 S.v=vn;S.s+=ds;
 if(S.s>=p.L){S.s=p.L;if(S.v>0)S.v=0}
 if(S.s<=0){S.s=0;if(S.v<0)S.v=0}
}
function sample(){rows.push({t:S.t,s:S.s,v:S.v,a:S.a,N:S.N,f:S.f,st:S.state});if(rows.length>20000)rows.shift()}
function reset(){
 running=false;$('bGo').textContent='تشغيل';
 S.t=0;S.s=p.dir==='down'?4:1;S.v=(p.dir==='down'?-1:1)*p.v0;clock=0;acc=0;rows=[];
 step(0);sample();draw();
}
function frame(now){
 var d=Math.min(0.05,(now-last)/1000);last=now;
 if(running){
  clock+=d*p.speed;
  while(clock>=H){clock-=H;step(H);S.t+=H;acc+=H;if(acc>=SAMPLE-1e-9){acc=0;sample()}}
  draw();
 }
 if(mode==='p')pTick(d);
 requestAnimationFrame(frame);
}

/* ---------- drawing ---------- */
function arrow(x,y,dx,dy,col,sw){
 var L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,hs=Math.min(sw*3+6,L*0.7),ex=x+dx,ey=y+dy;
 var bx=ex-ux*hs,by=ey-uy*hs;
 return '<line x1="'+x+'" y1="'+y+'" x2="'+bx+'" y2="'+by+'" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round"/>'+
 '<polygon points="'+ex+','+ey+' '+(bx-uy*hs*0.55)+','+(by+ux*hs*0.55)+' '+(bx+uy*hs*0.55)+','+(by-ux*hs*0.55)+'" fill="'+col+'"/>';
}
function draw(){
 var svg=$('fig'),w=svg.clientWidth||600,h=svg.clientHeight||380;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 var th=p.theta*Math.PI/180,sn=Math.sin(th),cs=Math.cos(th),mob=w<560;
 var fs=mob?14:18,sw=mob?4:5;
 var Lpx=Math.min(w*0.66/cs,h*0.52/Math.max(sn,0.001));
 var x0=w*0.16,y0=h*0.88,x1=x0+Lpx*cs,y2=y0-Lpx*sn;
 var u=[cs,-sn],nO=[-sn,-cs],t=S.s/p.L;
 var bx=x0+u[0]*Lpx*t,by=y0+u[1]*Lpx*t,bs=mob?34:44;
 var cx=bx+nO[0]*bs/2,cy=by+nO[1]*bs/2;
 var o='<defs><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".5"/></filter></defs><polygon points="'+x0+','+y0+' '+x1+','+y0+' '+x1+','+y2+'" style="fill:var(--plane);stroke:var(--plane-line)" stroke-width="2" stroke-linejoin="round"/>';
 o+='<line x1="'+x0+'" y1="'+y0+'" x2="'+x1+'" y2="'+y2+'" style="stroke:var(--mute)" stroke-width="3"/>';
 o+='<line x1="'+(x0-nO[0]*0)+'" y1="'+y0+'" x2="'+(x0+nO[0]*14)+'" y2="'+(y0+nO[1]*14)+'" style="stroke:var(--mute)" stroke-width="4"/>';
 if(S.t>0&&rows.length>1){var tr=rows.slice(-16,-1);tr.forEach(function(r,i){var tt=r.s/p.L,tx=x0+u[0]*Lpx*tt+nO[0]*bs/2,ty=y0+u[1]*Lpx*tt+nO[1]*bs/2;o+='<circle cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" r="'+(bs*0.16+i*0.35).toFixed(1)+'" fill="#f59e0b" opacity="'+((i+1)/tr.length*0.35).toFixed(2)+'"/>'})}
 o+='<g transform="translate('+bx+','+by+') rotate('+(-p.theta)+')"><rect x="'+(-bs/2)+'" y="'+(-bs)+'" width="'+bs+'" height="'+bs+'" rx="5" fill="#f59e0b" stroke="#fff3d6" stroke-width="1.5" filter="url(#sh)"/></g>';
 o+='<text x="'+(x0+Lpx*cs*0.18)+'" y="'+(y0-6)+'" style="fill:var(--mute)" font-size="'+fs+'" font-family="Inter,Cairo,sans-serif">θ = '+p.theta+'°</text>';
 var W=p.m*G,fmag=Math.abs(S.f);
 var ref=Math.max(W,1e-6),maxL=Math.min(w,h*1.1)*(big?0.42:0.3),minL=big?52:40;
 var items=[];
 var ea=1-Math.pow(1-Math.min(1,S.t/0.45),3);
 function add(k,val,dx,dy,col,txt){
  if(ea<0.03||!vis[k]||val<1e-9)return;
  var len=Math.max(minL,Math.min(maxL,val/ref*maxL));
  items.push({k:k,dx:dx*len*ea,dy:dy*len*ea,col:col,txt:txt+' = '+f2(val)+' N',op:ea});
 }
 add('W',W,0,1,'#f43f5e','P');
 add('N',S.N,nO[0],nO[1],'#14b8a6','R');
 var fd=S.f>=0?1:-1;
 add('F',fmag,u[0]*fd,u[1]*fd,'#f59e0b',S.state==='static'?'f_s':'f_k');
 var pos=[];
 items.forEach(function(it){
  o+='<g opacity="'+it.op.toFixed(2)+'">'+arrow(cx,cy,it.dx,it.dy,it.col,sw)+'</g>';
  var L=Math.hypot(it.dx,it.dy),ex=cx+it.dx,ey=cy+it.dy;
  pos.push({x:ex+it.dx/L*10,y:ey+it.dy/L*(10+fs*0.6),it:it,wd:it.txt.length*fs*0.58});
 });
 pos.sort(function(a,b){return a.y-b.y});
 for(var i=1;i<pos.length;i++)for(var j=0;j<i;j++){
  if(Math.abs(pos[i].x-pos[j].x)<(pos[i].wd+pos[j].wd)/2&&Math.abs(pos[i].y-pos[j].y)<fs+4)pos[i].y=pos[j].y+fs+4;
 }
 pos.forEach(function(q){
  var x=Math.max(q.wd/2+6,Math.min(w-q.wd/2-6,q.x)),y=Math.max(fs+4,Math.min(h-6,q.y));
  o+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+fs+'" font-weight="700" font-family="Inter,Cairo,sans-serif" fill="'+q.it.col+'" style="stroke:var(--halo)" stroke-width="4" paint-order="stroke" opacity="'+q.it.op.toFixed(2)+'">'+q.it.txt+'</text>';
 });
 svg.innerHTML=o;
 readout();graph();
}
function readout(){
 var d=[['الزمن t (ث)',f2(S.t)],['الموضع s (م)',f2(S.s)],['السرعة |v| (م/ث)',f2(Math.abs(S.v))],['التسارع a (م/ث²)',f2(S.a)],['R (نيوتن)',f2(S.N)],['الاحتكاك f (نيوتن)',f2(Math.abs(S.f))],['mg·sinθ (نيوتن)',f2(S.Wp)],['الحالة',STN[S.state]]];
 $('ro').innerHTML=d.map(function(r){return '<div><small>'+r[0]+'</small><b>'+r[1]+'</b></div>'}).join('');
 document.body.dataset.st=S.state;document.body.dataset.run=running?1:0;
 var wn=$('warn');
 if(p.muk>p.mus){wn.style.display='block';wn.textContent='تنبيه: μk أكبر من μs وهذا غير معتاد فيزيائيًا؛ يُستعمل μk = μs في الحساب لتفادي التذبذب.'}else wn.style.display='none';
}
function nice(x){var e=Math.pow(10,Math.floor(Math.log10(x))),q=x/e;return (q<1.5?1:q<3?2:q<7?5:10)*e}
function plot(id,key,col,label){
 var c=$(id),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 var ink=getComputedStyle(document.documentElement).getPropertyValue('--mute').trim()||'#9fb1c7';
 var pl=50,pb=28,pt=24,pr=12,lo=0,hi=0;
 var val=function(r){return key==='v'?Math.abs(r.v):r[key]};
 rows.forEach(function(r){lo=Math.min(lo,val(r));hi=Math.max(hi,val(r))});
 lo=0;hi=key==='s'?Math.max(hi,p.L):Math.max(hi,1);
 var ys=nice((hi-lo)/4);lo=Math.floor(lo/ys-1e-9)*ys;hi=Math.ceil(hi/ys-1e-9)*ys;
 var ts=nice(Math.max(5,S.t*1.05)/5),tm=Math.ceil(Math.max(5,S.t*1.05)/ts-1e-9)*ts;
 var dec=ys<1?1:0,X=function(t){return pl+t/tm*(w-pl-pr)},Y=function(v){return pt+(h-pt-pb)*(1-(v-lo)/(hi-lo))};
 g.font='12px Inter,Cairo,sans-serif';g.lineWidth=1;
 var k;
 g.textAlign='right';
 for(k=lo;k<=hi+1e-9;k+=ys){g.strokeStyle=ink;g.globalAlpha=k===0?0.9:0.2;g.beginPath();g.moveTo(pl,Y(k));g.lineTo(w-pr,Y(k));g.stroke();g.globalAlpha=1;g.fillStyle=ink;g.fillText(k.toFixed(dec),pl-6,Y(k)+4)}
 g.textAlign='center';
 for(k=0;k<=tm+1e-9;k+=ts){g.strokeStyle=ink;g.globalAlpha=0.2;g.beginPath();g.moveTo(X(k),pt);g.lineTo(X(k),h-pb);g.stroke();g.globalAlpha=1;g.fillStyle=ink;g.fillText(k.toFixed(ts<1?1:0),X(k),h-pb+15)}
 g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();g.moveTo(pl,pt);g.lineTo(pl,h-pb);g.lineTo(w-pr,h-pb);g.stroke();
 g.textAlign='left';g.fillStyle=col;g.font='600 13px Inter,Cairo,sans-serif';g.fillText(label,pl+4,14);
 g.textAlign='right';g.fillStyle=ink;g.fillText('t (s)',w-pr,h-2);
 g.strokeStyle=col;g.lineWidth=2.5;g.lineJoin='round';g.beginPath();
 rows.forEach(function(r,i){var x=X(r.t),y=Y(val(r));i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
 var q=rows[rows.length-1];
 if(q){g.fillStyle=col;g.beginPath();g.arc(X(q.t),Y(val(q)),4,0,6.2832);g.fill()}
}
function graph(){
 var cs=getComputedStyle(document.documentElement);
 plot('gs','s',cs.getPropertyValue('--acc').trim(),'s (m)');
 plot('gv','v',cs.getPropertyValue('--n').trim(),'|v| (m/s)');
}

/* ---------- csv ---------- */
function save(name,data,mime){
 function fb(){try{var b=new Blob([data],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){}}
 if(!window.claude||!claude.use){fb();return Promise.resolve()}
 return claude.use('downloads').then(function(d){if(!d){fb();return}return d.save({filename:name,data:data}).catch(function(e){if(!e||e.code!=='declined')fb()})},function(){fb()});
}
function csv(){
 var h='t_s,position_m,velocity_ms,acceleration_ms2,reaction_R_N,friction_N,state\n';
 return '\uFEFF'+h+rows.map(function(r){return [r.t.toFixed(3),r.s.toFixed(4),r.v.toFixed(4),r.a.toFixed(4),r.N.toFixed(4),r.f.toFixed(4),r.st].join(',')}).join('\n');
}
var _unusedCsv=function(){
 save('newtonx-plan-incline.csv',csv(),'text/csv;charset=utf-8');
};
var _unusedCopy=function(){
 var t=csv();
 function ok(){$('bCopy').textContent='تم النسخ'}
 function legacy(){var x=document.createElement('textarea');x.value=t;x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();var r=false;try{r=document.execCommand('copy')}catch(e){}x.remove();if(r)ok();else $('bCopy').textContent='النسخ غير متاح، استعمل تنزيل CSV'}
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(ok,legacy);
 setTimeout(function(){$('bCopy').textContent='نسخ CSV'},2000);
};
$('bPrint').onclick=function(){
 var lr=rows.slice(-40),e=function(x){return x.toFixed(2)};
 var h='<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير المستوى المائل</title><style>body{font-family:Cairo,Tahoma,sans-serif;margin:24px;color:#000}table{border-collapse:collapse;direction:ltr;width:100%}td,th{border:1px solid #888;padding:3px 6px;text-align:right}</style></head><body><h1>NewtonX AI — تقرير المستوى المائل</h1>'+
 '<p>θ = '+p.theta+'° ، m = '+p.m+' كغ ، μs = '+p.mus+' ، μk = '+p.muk+' ، السرعة الابتدائية = '+e(p.v0)+' م/ث ('+(p.dir==='down'?'نحو الأسفل':'نحو الأعلى')+')</p>'+
 '<p>الحالة: '+STN[S.state]+' ، t = '+e(S.t)+' ث ، s = '+e(S.s)+' م ، |v| = '+e(Math.abs(S.v))+' م/ث ، P = '+e(p.m*G)+' N ، R = '+e(S.N)+' N ، f = '+e(Math.abs(S.f))+' N</p>'+
 '<table><tr><th>t (s)</th><th>s (m)</th><th>v (m/s)</th><th>a (m/s²)</th><th>R (N)</th><th>f (N)</th></tr>'+lr.map(function(r){return '<tr><td>'+e(r.t)+'</td><td>'+e(r.s)+'</td><td>'+e(r.v)+'</td><td>'+e(r.a)+'</td><td>'+e(r.N)+'</td><td>'+e(r.f)+'</td></tr>'}).join('')+'</table></body></html>';
 save('rapport-plan-incline.html',h,'text/html;charset=utf-8');
};

/* ---------- assistant ---------- */
function ans(q){
 var mx=p.mus*S.N,mu=Math.min(p.muk,p.mus);
 if(q==='why'){
  if(S.state==='static')return 'الجسم ساكن لأن mg·sinθ = '+f2(S.Wp)+' N أصغر من أو تساوي أقصى احتكاك سكوني μs·R = '+f2(mx)+' N.\nالاحتكاك السكوني الفعلي = '+f2(S.f)+' N (يساوي mg·sinθ وليس μs·R)، لذلك a = 0.';
  if(S.state==='stopper')return 'الجسم متوقف عند الحافة السفلى للمستوى (s = 0). mg·sinθ = '+f2(S.Wp)+' N أكبر من '+f2(mx)+' N، فسينزلق لو لم يمنعه الطرف.';
  return 'الجسم يتحرك الآن: v = '+f2(Math.abs(S.v))+' م/ث و a = '+f2(S.a)+' م/ث².\nmg·sinθ = '+f2(S.Wp)+' N، والاحتكاك الحركي μk·R = '+f2(mu*S.N)+' N.';
 }
 if(q==='forces')return 'القوى الحالية (m = '+p.m+' كغ، θ = '+p.theta+'°):\n• الثقل P = mg = '+f2(p.m*G)+' N نحو الأسفل رأسيًا.\n• رد فعل السطح R = mg·cosθ = '+f2(S.N)+' N عموديًا على المستوى.\n• الاحتكاك = '+f2(Math.abs(S.f))+' N ('+(S.state==='static'?'سكوني':S.state==='stopper'?'لا احتكاك مؤثر':'حركي')+') '+(S.f===0?'':(S.f>0?'نحو أعلى المستوى.':'نحو أسفل المستوى.'))+'\n• المركّبة الموازية mg·sinθ = '+f2(S.Wp)+' N نحو أسفل المستوى.';
 if(q==='graph'){
  if(rows.length<2)return 'لا توجد بيانات كافية بعد. اضغط «تشغيل» أولًا.';
  var vm=0;rows.forEach(function(r){vm=Math.max(vm,Math.abs(r.v))});
  return 'عند t = '+f2(S.t)+' ث: الموضع s = '+f2(S.s)+' م، السرعة |v| = '+f2(Math.abs(S.v))+' م/ث، وأكبر سرعة مطلقة مسجلة '+f2(vm)+' م/ث.\n'+(S.state==='static'?'منحنى السرعة مستقيم على الصفر والموضع ثابت لأن الجسم ساكن.':S.state==='stopper'?'توقف الموضع عند s = 0 لأن الجسم بلغ حافة المستوى.':'السرعة تتغير بتسارع ثابت a = '+f2(S.a)+' م/ث² ما دام اتجاه الحركة لم يتغير.');
 }
 return 'لا أستطيع الإجابة عن هذا السؤال. أنا مساعد بقواعد مبرمجة (وليس نموذجًا لغويًا) وأجيب فقط عن: لماذا لا يتحرك الجسم، القوى المؤثرة، وتفسير الرسم البياني.';
}
document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){$('ans').textContent=ans(b.dataset.q)}});
$('qf').onsubmit=function(e){
 e.preventDefault();var v=$('qi').value;
 var k=/لماذا|يتحرك|ساكن/.test(v)?'why':/القوى|قوة|اشرح/.test(v)?'forces':/الرسم|بياني|منحنى|فسّر|فسر/.test(v)?'graph':'x';
 $('ans').textContent=ans(k);
};

/* ---------- controls ---------- */
$('ctls').innerHTML=defs.map(function(d){return '<div class="ctl"><label for="c_'+d[0]+'">'+d[1]+'</label><output id="o_'+d[0]+'" for="c_'+d[0]+'"></output><input type="range" id="c_'+d[0]+'" min="'+d[2]+'" max="'+d[3]+'" step="'+d[4]+'" value="'+p[d[0]]+'"></div>'}).join('');
defs.forEach(function(d){
 var i=$('c_'+d[0]),o=$('o_'+d[0]);o.textContent=p[d[0]];var pc=function(){i.style.setProperty('--pct',((i.value-d[2])/(d[3]-d[2])*100)+'%')};pc();i.addEventListener('input',pc);
 i.oninput=function(){p[d[0]]=parseFloat(i.value);o.textContent=i.value;if(d[0]==='v0'){if(S.t===0&&!running)reset();else draw()}else draw()};
});
$('tog').innerHTML=[['W','الثقل P','#f43f5e'],['N','رد فعل السطح R','#14b8a6'],['F','الاحتكاك f','#f59e0b']].map(function(v){return '<label><input type="checkbox" data-v="'+v[0]+'" checked><span class="sw" style="background:'+v[2]+'"></span>'+v[1]+'</label>'}).join('');
document.querySelectorAll('[data-v]').forEach(function(c){c.onchange=function(){vis[c.dataset.v]=c.checked;draw()}});
$('scale').onchange=function(){big=this.value==='m';draw()};
document.querySelectorAll('[name=dir]').forEach(function(r){r.onchange=function(){p.dir=r.value;reset()}});
document.querySelectorAll('[name=surf]').forEach(function(r){r.onchange=function(){var sm=r.value==='smooth';p.mus=sm?0:0.5;p.muk=sm?0:0.35;reset()}});
$('bGo').onclick=function(){running=!running;document.body.dataset.run=running?1:0;this.textContent=running?'إيقاف مؤقت':'متابعة';last=performance.now()};
$('bReset').onclick=reset;
/* ---------- micro-interactions ---------- */
document.addEventListener('pointermove',function(e){var sc=e.target.closest&&e.target.closest('section');if(sc){var r=sc.getBoundingClientRect();sc.style.setProperty('--mx',(e.clientX-r.left)+'px');sc.style.setProperty('--my',(e.clientY-r.top)+'px')}});
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,sp=document.createElement('span');sp.className='rip';sp.style.width=sp.style.height=d+'px';sp.style.left=(e.clientX-r.left-d/2)+'px';sp.style.top=(e.clientY-r.top-d/2)+'px';b.appendChild(sp);setTimeout(function(){sp.remove()},700)});
document.addEventListener('input',function(e){var t=e.target;if(t.type==='range'){var o=t.parentNode.querySelector('output');if(o){o.classList.remove('bump');void o.offsetWidth;o.classList.add('bump')}}});
/* ---------- projectile ---------- */
var mode='i',prun=false,tp=0,pv={v:true,x:true,y:true};
var pd=[['v0','السرعة الابتدائية v₀ (م/ث)',1,40,0.5],['al','زاوية الإطلاق α (°)',0,90,1],['h0','الارتفاع الابتدائي h₀ (م)',0,50,0.5],['m','الكتلة m (كغ)',0.1,10,0.1],['speed','سرعة العرض (×)',0.25,4,0.25]];
var pp={v0:20,al:45,h0:0,m:1,speed:1};
function pK(){var a=pp.al*Math.PI/180,vx=pp.v0*Math.cos(a),vy=pp.v0*Math.sin(a),T=(vy+Math.sqrt(vy*vy+2*G*pp.h0))/G;
 return {vx:vx,vy0:vy,T:T,tH:vy>0?vy/G:0,H:pp.h0+(vy>0?vy*vy/(2*G):0),R:vx*T}}
function pAt(t,K){var y=pp.h0+K.vy0*t-0.5*G*t*t;if(t>=K.T)y=0;var vy=K.vy0-G*t;return {x:K.vx*t,y:Math.max(0,y),vx:K.vx,vy:vy,v:Math.hypot(K.vx,vy)}}
function pStop(){prun=false;$('pGo').textContent='تشغيل';document.body.dataset.run=0}
function pTick(d){
 if(!prun)return;var K=pK();tp+=d*pp.speed;
 if(tp>=K.T){tp=K.T;prun=false;$('pGo').textContent='إعادة التشغيل';document.body.dataset.run=0}
 pDraw();
}
function gplot(id,T,fn,col,label,tc){
 var c=$(id),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 var ink=getComputedStyle(document.documentElement).getPropertyValue('--mute').trim()||'#93a8c4';
 var pl=50,pb=28,mt=24,pr=12,N=100,pts=[],lo=0,hi=0,i,k,y;
 for(i=0;i<=N;i++){y=fn(T*i/N);pts.push([T*i/N,y]);lo=Math.min(lo,y);hi=Math.max(hi,y)}
 if(hi-lo<1e-6)hi=lo+1;
 var ys=nice((hi-lo)/4);lo=Math.floor(lo/ys-1e-9)*ys;hi=Math.ceil(hi/ys-1e-9)*ys;
 var ts=nice(T/5),tm=Math.max(ts,Math.ceil(T/ts-1e-9)*ts),dec=ys<1?1:0;
 var X=function(t){return pl+t/tm*(w-pl-pr)},Y=function(v){return mt+(h-mt-pb)*(1-(v-lo)/(hi-lo))};
 g.font='12px Inter,Cairo,sans-serif';g.lineWidth=1;g.textAlign='right';
 for(k=lo;k<=hi+1e-9;k+=ys){g.strokeStyle=ink;g.globalAlpha=Math.abs(k)<1e-9?0.9:0.2;g.beginPath();g.moveTo(pl,Y(k));g.lineTo(w-pr,Y(k));g.stroke();g.globalAlpha=1;g.fillStyle=ink;g.fillText(k.toFixed(dec),pl-6,Y(k)+4)}
 g.textAlign='center';
 for(k=0;k<=tm+1e-9;k+=ts){g.strokeStyle=ink;g.globalAlpha=0.2;g.beginPath();g.moveTo(X(k),mt);g.lineTo(X(k),h-pb);g.stroke();g.globalAlpha=1;g.fillStyle=ink;g.fillText(k.toFixed(ts<1?1:0),X(k),h-pb+15)}
 g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();g.moveTo(pl,mt);g.lineTo(pl,h-pb);g.lineTo(w-pr,h-pb);g.stroke();
 g.textAlign='left';g.fillStyle=col;g.font='600 13px Inter,Cairo,sans-serif';g.fillText(label,pl+4,14);
 g.textAlign='right';g.fillStyle=ink;g.fillText('t (s)',w-pr,h-2);
 g.strokeStyle=col;g.lineWidth=2.5;g.lineJoin='round';g.beginPath();
 pts.forEach(function(q,j){j?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))});g.stroke();
 g.fillStyle=col;g.beginPath();g.arc(X(tc),Y(fn(tc)),4.5,0,6.2832);g.fill();
}
function pPanels(K,c){
 var m=pp.m,Ek=0.5*m*c.v*c.v,Ep=m*G*c.y,L=pAt(K.T,K);
 var st=tp>=K.T?'على الأرض، انتهت الرحلة':tp===0?'جاهزة للإطلاق':c.vy>1e-9?'صعود':c.vy<-1e-9?'هبوط':'عند الذروة';
 var a=[['الزمن t (ث)',f2(tp)],['x (م)',f2(c.x)],['y (م)',f2(c.y)],['vx (م/ث)',f2(c.vx)],['vy (م/ث)',f2(c.vy)],['السرعة v (م/ث)',f2(c.v)],['زاوية السرعة (°)',f2(Math.atan2(c.vy,c.vx)*180/Math.PI)],['Ek (J)',f2(Ek)],['Ep (J)',f2(Ep)],['E = Ek + Ep (J)',f2(Ek+Ep)],['الحالة',st]];
 $('pro').innerHTML=a.map(function(r){return '<div><small>'+r[0]+'</small><b>'+r[1]+'</b></div>'}).join('');
 var E0=0.5*m*pp.v0*pp.v0+m*G*pp.h0;
 var b=[['v₀x = v₀·cosα (م/ث)',f2(K.vx)],['v₀y = v₀·sinα (م/ث)',f2(K.vy0)],['زمن الصعود t_H = v₀y/g (ث)',f2(K.tH)],['أقصى ارتفاع H (م)',f2(K.H)],['زمن الطيران T (ث)',f2(K.T)],['المدى R = vx·T (م)',f2(K.R)],['سرعة الارتطام (م/ث)',f2(L.v)],['زاوية الارتطام (°)',f2(Math.abs(Math.atan2(L.vy,L.vx))*180/Math.PI)],['الطاقة الميكانيكية E (J)',f2(E0)]];
 $('pform').innerHTML=b.map(function(r){return '<div><small>'+r[0]+'</small><b>'+r[1]+'</b></div>'}).join('');
}
function pDraw(){
 var svg=$('pfig'),w=svg.clientWidth||600,h=svg.clientHeight||380;svg.setAttribute('viewBox','0 0 '+w+' '+h);
 var K=pK(),c=pAt(tp,K),mob=w<560,fs=mob?13:16,sw=mob?3.5:4.5,ml=mob?44:56,mb=46,mt=16,mr=16,i,k,q,t;
 var pw=w-ml-mr,ph=h-mb-mt,xm=Math.max(K.R*1.1,1),ym=Math.max(K.H*1.3,1),sc=Math.min(pw/xm,ph/ym),ox=ml,oy=h-mb;
 var X=function(x){return ox+x*sc},Y=function(y){return oy-y*sc};
 function lbl(x,y,tx,a,col){return '<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+fs+'" font-weight="700" font-family="Inter,Cairo,sans-serif" style="fill:'+col+';stroke:var(--halo);stroke-width:4px;paint-order:stroke">'+tx+'</text>'}
 var o='<defs><radialGradient id="pb" cx="35%" cy="35%"><stop offset="0" stop-color="#fff3d6"/><stop offset="1" stop-color="#f59e0b"/></radialGradient></defs>';
 var tk=nice(Math.max(pw,ph)/sc/6),TX='style="fill:var(--mute)" font-size="12"';
 o+='<line x1="'+ox+'" y1="'+mt+'" x2="'+ox+'" y2="'+oy+'" style="stroke:var(--mute)" stroke-width="1.5"/>';
 for(k=0;k*tk<=pw/sc+1e-9;k++)o+='<line x1="'+X(k*tk)+'" y1="'+oy+'" x2="'+X(k*tk)+'" y2="'+(oy+5)+'" style="stroke:var(--mute)"/><text x="'+X(k*tk)+'" y="'+(oy+19)+'" text-anchor="middle" '+TX+'>'+(+(k*tk).toFixed(2))+'</text>';
 for(k=1;k*tk<=ph/sc+1e-9;k++)o+='<line x1="'+(ox-5)+'" y1="'+Y(k*tk)+'" x2="'+ox+'" y2="'+Y(k*tk)+'" style="stroke:var(--mute)"/><text x="'+(ox-8)+'" y="'+(Y(k*tk)+4)+'" text-anchor="end" '+TX+'>'+(+(k*tk).toFixed(2))+'</text>';
 o+='<text x="'+(w-mr)+'" y="'+(oy+36)+'" text-anchor="end" '+TX+'>x (m)</text><text x="'+(ox+8)+'" y="'+(mt+8)+'" '+TX+'>y (m)</text>';
 if(pp.h0>0)o+='<rect x="'+ox+'" y="'+Y(pp.h0)+'" width="10" height="'+(oy-Y(pp.h0))+'" rx="2" fill="#2b4268"/>';
 o+='<line x1="'+ox+'" y1="'+oy+'" x2="'+(w-mr)+'" y2="'+oy+'" style="stroke:var(--mute)" stroke-width="3"/>';
 var d1='',d2='',n=90;
 for(i=0;i<=n;i++){q=pAt(K.T*i/n,K);d1+=(i?'L':'M')+X(q.x).toFixed(1)+' '+Y(q.y).toFixed(1)}
 o+='<path d="'+d1+'" fill="none" style="stroke:var(--mute)" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/>';
 if(tp>0){for(i=0;i<=n;i++){q=pAt(tp*i/n,K);d2+=(i?'L':'M')+X(q.x).toFixed(1)+' '+Y(q.y).toFixed(1)}o+='<path d="'+d2+'" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'}
 if(K.H>pp.h0+1e-6){var ax=X(K.vx*K.tH),ay=Y(K.H);o+='<line x1="'+ox+'" y1="'+ay+'" x2="'+ax+'" y2="'+ay+'" style="stroke:var(--acc)" stroke-dasharray="4 5" opacity=".6"/><circle cx="'+ax+'" cy="'+ay+'" r="4.5" fill="#f59e0b"/>'+lbl(ox+8,ay-8,'H = '+f2(K.H)+' m','start','var(--acc)')}
 o+='<circle cx="'+X(K.R)+'" cy="'+oy+'" r="5" fill="#14b8a6"/>'+lbl(X(K.R),oy-12,'R = '+f2(K.R)+' m','end','var(--n)');
 if(tp>=K.T&&tp>0)o+='<circle cx="'+X(K.R)+'" cy="'+oy+'" r="6" fill="none" stroke="#14b8a6" stroke-width="3"><animate attributeName="r" from="6" to="40" dur=".9s" fill="freeze"/><animate attributeName="opacity" from=".9" to="0" dur=".9s" fill="freeze"/></circle>';
 var bx=X(c.x),by=Y(c.y),vmax=Math.max(pp.v0,pAt(K.T,K).v,1),kv=0.2*Math.min(w,h)/vmax,inv=c.v>1e-6?1/c.v:0,items=[];
 function fit(dx,dy){var s=1;if(dx>0)s=Math.min(s,(w-6-bx)/dx);if(dx<0)s=Math.min(s,(bx-6)/-dx);if(dy>0)s=Math.min(s,(h-6-by)/dy);if(dy<0)s=Math.min(s,(by-6)/-dy);s=Math.max(s,0.15);return [dx*s,dy*s]}
 function add(key,val,dx,dy,col,tx,op){var ea=1-Math.pow(1-Math.min(1,tp/0.4),3);if(ea<0.03||!pv[key]||Math.abs(val)<1e-3)return;items.push({dx:dx*ea,dy:dy*ea,col:col,txt:tx,op:(op===undefined?1:op)*ea})}
 var lv=Math.max(26,c.v*kv),lx=Math.max(26,Math.abs(c.vx)*kv),ly=Math.abs(c.vy)*kv;
 add('v',c.v,c.vx*inv*lv,-c.vy*inv*lv,'#f59e0b','v = '+f2(c.v)+' m/s');
 add('x',c.vx,(c.vx>=0?1:-1)*lx,0,'#0ea5e9','vx = '+f2(c.vx)+' m/s');
 add('y',c.vy,0,-(c.vy>=0?1:-1)*ly,'#8b5cf6','vy = '+f2(c.vy)+' m/s',Math.min(1,Math.abs(c.vy)/1.5));
 var pos=[];
 items.forEach(function(it){var f=fit(it.dx,it.dy),L=Math.hypot(f[0],f[1]);o+='<g opacity="'+it.op.toFixed(2)+'">'+arrow(bx,by,f[0],f[1],it.col,sw)+'</g>';pos.push({x:bx+f[0]+f[0]/L*10,y:by+f[1]+f[1]/L*(10+fs*0.6),it:it,wd:it.txt.length*fs*0.58})});
 o+='<circle cx="'+bx+'" cy="'+by+'" r="'+(mob?7:9)+'" fill="url(#pb)" stroke="#fff3d6" stroke-width="1.5"/>';
 pos.sort(function(a,b){return a.y-b.y});
 for(i=1;i<pos.length;i++)for(k=0;k<i;k++){if(Math.abs(pos[i].x-pos[k].x)<(pos[i].wd+pos[k].wd)/2&&Math.abs(pos[i].y-pos[k].y)<fs+4)pos[i].y=pos[k].y+fs+4}
 pos.forEach(function(p2){var x=Math.max(p2.wd/2+6,Math.min(w-p2.wd/2-6,p2.x)),y=Math.max(fs+4,Math.min(h-6,p2.y));o+='<g opacity="'+p2.it.op.toFixed(2)+'">'+lbl(x,y,p2.it.txt,'middle',p2.it.col)+'</g>'});
 svg.innerHTML=o;
 pPanels(K,c);
 gplot('pg3',K.T,function(){return K.vx},'#0ea5e9','vx (m/s)',tp);
 gplot('pg1',K.T,function(t){return K.vy0-G*t},'#8b5cf6','vy (m/s)',tp);
 gplot('pg2',K.T,function(t){return Math.hypot(K.vx,K.vy0-G*t)},'#f59e0b','v (m/s)',tp);
}
$('pctls').innerHTML=pd.map(function(d){return '<div class="ctl"><label for="p_'+d[0]+'">'+d[1]+'</label><output id="po_'+d[0]+'" for="p_'+d[0]+'"></output><input type="range" id="p_'+d[0]+'" min="'+d[2]+'" max="'+d[3]+'" step="'+d[4]+'" value="'+pp[d[0]]+'"></div>'}).join('');
pd.forEach(function(d){
 var i=$('p_'+d[0]),o=$('po_'+d[0]);o.textContent=pp[d[0]];
 var pc=function(){i.style.setProperty('--pct',((i.value-d[2])/(d[3]-d[2])*100)+'%')};pc();i.addEventListener('input',pc);
 i.oninput=function(){pp[d[0]]=parseFloat(i.value);o.textContent=i.value;if(d[0]!=='speed'){tp=0;pStop()}pDraw()};
});
$('ptog').innerHTML=[['v','السرعة v','#f59e0b'],['x','المركّبة vx','#0ea5e9'],['y','المركّبة vy','#8b5cf6']].map(function(v){return '<label><input type="checkbox" data-pv="'+v[0]+'" checked><span class="sw" style="background:'+v[2]+'"></span>'+v[1]+'</label>'}).join('');
document.querySelectorAll('[data-pv]').forEach(function(c){c.onchange=function(){pv[c.dataset.pv]=c.checked;pDraw()}});
$('pGo').onclick=function(){
 if(prun){prun=false;this.textContent='متابعة';document.body.dataset.run=0;return}
 if(tp>=pK().T)tp=0;
 prun=true;this.textContent='إيقاف مؤقت';document.body.dataset.run=1;last=performance.now();
};
$('pReset').onclick=function(){tp=0;pStop();pDraw()};
function redraw(){mode==='p'?pDraw():draw()}
function setMode(m){
 mode=m;$('mainI').hidden=m!=='i';$('mainP').hidden=m!=='p';
 $('tI').setAttribute('aria-selected',m==='i');$('tP').setAttribute('aria-selected',m==='p');
 running=false;$('bGo').textContent='تشغيل';pStop();document.body.dataset.run=0;
 redraw();
}
$('tI').onclick=function(){setMode('i')};$('tP').onclick=function(){setMode('p')};
var tb=$('bTheme'),mq=window.matchMedia('(prefers-color-scheme: light)');
function eff(){return document.documentElement.dataset.theme||(mq.matches?'light':'dark')}
function lab(){var d=eff()==='dark';tb.textContent=d?'☀ الوضع الفاتح':'🌙 الوضع الداكن';tb.setAttribute('aria-label',d?'التبديل إلى الوضع الفاتح':'التبديل إلى الوضع الداكن')}
try{var sv=localStorage.getItem('nx-theme');if(sv==='dark'||sv==='light')document.documentElement.dataset.theme=sv}catch(e){}
lab();
tb.onclick=function(){
 var n=eff()==='dark'?'light':'dark',de=document.documentElement;
 var apply=function(){de.dataset.theme=n;try{localStorage.setItem('nx-theme',n)}catch(e){}lab();redraw()};
 if(document.startViewTransition&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  var r=tb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,window.innerWidth-x),Math.max(y,window.innerHeight-y));
  var vt=document.startViewTransition(apply);
  vt.ready.then(function(){de.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+R+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.22,.8,.24,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){});
 }else{if(de.classList){de.classList.add('tt');setTimeout(function(){de.classList.remove('tt')},600)}apply()}
};
window.addEventListener('resize',redraw);
try{$('yr').textContent=new Date().getFullYear()}catch(e){}
reset();requestAnimationFrame(function(t){last=t;frame(t)});
})();
