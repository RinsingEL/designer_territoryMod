const $=id=>document.getElementById(id), page=$('page'),pop=$('pop'),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let T,K,F,S,doc,dirty=false,route='',query='',scope='all',active,timeout,fromTree='sky/all',loadNum=0
const labels={},groups={},city=['城市规划','建筑阵列','乡野片区','路网','景观','城墙'],ci=[[0,1,2,3,4],[5,6,7],[14],[8,9,10],[12,13],[11,15]]
const tips=['决定一座城能容下哪些功能区，建筑如何在地形上落位。','让商铺隔街相望，让教室围成庭院。','农舍先落位，麦田顺着山坡铺开。','道路穿过街区，台地衔接不同高度的地面。','在城市里留出独立绿地，也让树木沿着街道生长。','确定城墙经过的边界，检查城市最终如何落地。']
function toast(s){$('toast').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',3000)}
async function api(url,data){let r=await fetch('/'+url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});if(!r.ok)throw Error(r.status==409?'另一窗口已经保存，请先导出再刷新。':'本地读取或写入失败，请检查工作台与文件。');return r.json()}
function go(r){if(location.hash.slice(1)==r)return;location.hash=r}
function btn(t,r,cls=''){return '<button class="'+cls+'" onclick="go(\''+r+'\')">'+esc(t)+'</button>'}
function index(p){return F.indexOf(p)}
function docBtn(p,t=labels[p],cls=''){return index(p)<0?'<small>文件已移动</small>':btn(t,'doc/'+encodeURIComponent(p).replaceAll("'","%27"),cls)}
function title(p){return labels[p]||p.split('/').at(-1)}
function dialog(html){pop.innerHTML='<button style="float:right" onclick="pop.close()">关闭 ×</button>'+html;pop.showModal()}
function summary(p){let [d,n]=S[p]||[false,[]];return (d?'✎ 草稿　':'')+[...new Set(n)].join(' · ')}
function world(){
page.innerHTML='<div class="shell"><div class="label">GEOMANTIA　 /　 世界构筑手册</div><h1>故事是由玩家来书写的，我们只是提供一个舞台。</h1><div class="world">'+T.map(([l],i)=>'<button class="pin" onfocus="intro('+i+')" onmouseenter="intro('+i+')" style="left:'+[20,49,19,80,83][i]+'%;top:'+[25,45,70,22,69][i]+'%" onclick="go(\'world/'+i+'\')">✦　'+l+'</button>').join('')+'</div><div id="intro" class="row"></div><hr style="border:0;border-top:1px solid var(--line);margin:22px 0"><div class="row">'+docBtn(K['c:乡野片区'],'阅读乡野片区')+docBtn(K['n:半年计划'],'半年计划')+'<small>本机文档 '+F.length+' 篇　·　'+Object.keys(S).filter(p=>summary(p)).length+' 篇有草稿或未结批注</small></div></div>';intro(0)
}
function intro(i){$('intro').innerHTML='<b>'+T[i][0]+'</b>　'+T[i][2]+'　'+btn('查看章节 →','world/'+i)}

function chapter(i){
 const number=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][i]
 page.innerHTML=`<div class="shell"><div class="world" style="background-position:${[12,50,5,92,94][i]}% ${[18,50,89,14,92][i]}%;background-size:165% auto;min-height:310px;background-color:#182535;background-repeat:no-repeat">
 <div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;border-radius:inherit;background:linear-gradient(#10183355,#101831bc,#10183189);color:#fff5d7">
 <div style="font:18px Georgia;letter-spacing:5px;color:#ffdb92">CHAPTER　${number}</div>
 <h1 style="margin:16px 0;letter-spacing:3px;font-weight:400">${T[i][0]}</h1>
 <div style="color:#ffe5ac;letter-spacing:6px">✦　敬请期待　✦</div></div></div>
 <div class="row">${btn('← 返回世界总览','world')}</div></div>`
}
let skyMemory
function sky(key,sub){
let abort=new AbortController();window.destroySky=()=>abort.abort();let previous=skyMemory,nodes=[],galaxies=[],focus=null,cam={x:0,y:0,z:1},anim=0,ratio=1,ww,hh,fit,hot=null,selected=null,restore=skyMemory&&route==skyMemory.route
const colors=['#77e4cf','#f7bf72','#efa5a0','#a8b6ff','#db9efa'],inks=['#007769','#975208','#ae483d','#374ea1','#8844a0']
const layout=[
[-342,-14,[[-112,-186],[-167,78],[181,17],[-13,191]]],
[119,-200,[[-107,41],[26,-74],[143,-4],[66,107]]],
[428,12,[[85,-134],[-119,0],[75,104]]],
[205,217,[[-112,36],[127,7]]],
[-55,200,[[-60,85],[58,-83]]]]
function add(name,x,y,parent,k,p,tip){
let n={id:nodes.length,name,x,y,parent,k,p,tip,depth:parent?parent.depth+1:0,kids:[]}
nodes.push(n);if(parent)parent.kids.push(n);return n}
T.forEach(([l,ph,d,gs],k)=>{
let [x,y,pts]=layout[k],root=add(l,x,y,null,k,null,d);galaxies.push(root)
gs.forEach(([label,desc,it],j)=>{
let [dx,dy]=pts[j],g=add(label,x+dx,y+dy,root,k,null,desc)
function moons(n,items,r,angle){
items.forEach(([l,ref],i)=>{let t=angle+(i-(items.length-1)/2)*Math.min(1.65,5/items.length);add(l,n.x+Math.cos(t)*r,n.y+Math.sin(t)*r,n,k,K[ref],'')})}
if(!k&&j==2){
city.forEach((l,i)=>{let a=[-2.15,.54,-.44,1.52,-1.35,2.68][i],b=add(l,g.x+Math.cos(a)*86,g.y+Math.sin(a)*86,g,k,null,tips[i]);moons(b,ci[i].map(t=>it[t]),30,a)})
}else moons(g,it,k==0?56:44,Math.atan2(dy,dx))
})})
let cityRoot=galaxies[0].kids[2]
page.innerHTML=`<div class="cosmos" id="cosmos"><canvas id="dust"></canvas><canvas id="orbits"></canvas><div id="points"></div>
<div class="sgtitle"><div>✧　G E O M A N T I A　 /　 ATLAS</div><div id="where"></div></div>
<div class="sgtools"><button id="up">↑ 上一层</button><button id="fit">全景</button><button id="minus">−</button><small id="pct"></small><button id="plus">＋</button></div>
<div class="sghelp">单击查看　·　双击靠近　·　拖动漫游　·　滚轮缩放</div>
<aside class="sgpanel" id="info" hidden></aside></div>`
let area=$('cosmos'),c=$('orbits').getContext('2d'),bg=$('dust').getContext('2d'),light=()=>document.body.dataset.t!='night'
let color=n=>(light()?inks:colors)[n.k]
let small=()=>ww<780
let px=n=>ww/2+(n.x-cam.x)*fit*cam.z,py=n=>hh/2+(n.y-cam.y)*fit*cam.z
function glow(ctx,x,y,r,col,alpha){let gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col+'00');ctx.globalAlpha=alpha;ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1}
function stars(){
let seed=264,random=()=>((seed=seed*16807%2147483647)/2147483647)
bg.clearRect(0,0,ww,hh)
for(let j=0;j<600;j++){
let x=random()*ww,y=hh*(.56+Math.sin(x/ww*5+1)*.19+(random()+random()-1)*.48)
glow(bg,x,y,(.04+random()*.22)*hh,j%3?'#4963ae':'#a861c8',light()?.005:.019)}
for(let i=0;i<ww*hh/290;i++){
let x=random()*ww,y=random()*hh,r=random()**6*.98+.21
bg.fillStyle=light()?'#253565':i%7?'#d1dffa':'#ffd79e';bg.globalAlpha=.12+random()*.55;bg.beginPath();bg.arc(x,y,r,0,7);bg.fill()
if(i%83==0){bg.fillRect(x-3,y-.28,6,.55);bg.fillRect(x-.28,y-3,.55,6)}}
bg.globalAlpha=1}
function resize(){for(let n of nodes)n.w=n.h=null;
area.style.height=Math.max(480,innerHeight-document.querySelector('header').offsetHeight)+'px'
ww=area.clientWidth;hh=area.clientHeight;fit=Math.min((ww-34)/1240,(hh-85)/690);ratio=Math.max(1,Math.min(2,devicePixelRatio||1))
for(let ctx of [bg,c]){ctx.canvas.width=ww*ratio;ctx.canvas.height=hh*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)}
stars();paint()}
nodes.forEach(n=>{
let el=n.el=document.createElement('button');el.className='spark '+(!n.depth?'sun':n.p?'moon':'planetary')
el.setAttribute('aria-label',n.name);el.dataset.node=n.id;el.style.setProperty('--hue',colors[n.k]);el.style.setProperty('--ink2',inks[n.k]);el.style.setProperty('--delay',(-n.id*.41)+'s')
el.innerHTML='<i></i><span>'+esc(n.name)+'</span>'
$('points').append(el)
el.onpointerenter=()=>{hot=n;paint()};el.onpointerleave=()=>{if(hot==n){hot=null;paint()}}
let lastClick=-1000
el.onclick=e=>{if(moved)return;let now=performance.now(),twice=e.detail==2||now-lastClick<345;lastClick=twice?-1000:now;choose(n);if(twice)fly(n)}
el.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();choose(n);fly(n)}}
})
function paint(){
c.clearRect(0,0,ww,hh);let scale=fit*cam.z
let trail=new Set;for(let n=hot||selected;n;n=n.parent)trail.add(n)
function ring(n,r,ry,opacity,dashes){
if(r*scale>ww*2)return
c.beginPath();c.setLineDash(dashes);c.ellipse(px(n),py(n),r*scale,ry*scale,-.22,0,Math.PI*2);c.strokeStyle=color(n);c.globalAlpha=opacity;c.lineWidth=.8;c.stroke();c.setLineDash([]);c.globalAlpha=1}
for(let n of galaxies){
glow(c,px(n),py(n),Math.min(ww,scale*(n.k?205:300)),color(n),light()?.09:.13)
ring(n,n.k?180:250,n.k?132:187,.18,[2,5]);ring(n,n.k?186:257,n.k?136:193,.09,[])
ring(n,54,54,.24,[1,4])}
for(let n of nodes){
if(n.kids.length)ring(n,n.p?0:n.kids[0].p?(n.depth>1?30:n.k?44:56):n.depth?86:37,n.kids[0].p?(n.depth>1?30:n.k?44:56):n.depth?86:37,.18,[])
let par=n.parent;if(!par)continue
let x=px(n),y=py(n),u=px(par),v=py(par)
c.beginPath();c.moveTo(u,v);c.quadraticCurveTo((x+u)/2+(v-y)*.13,(y+v)/2+(x-u)*.13,x,y);c.strokeStyle=color(n);c.globalAlpha=trail.has(n)?.98:n.p?.42:.58;c.lineWidth=trail.has(n)?1.7:.85;c.stroke();c.globalAlpha=1
}
let busy=[]
for(let n of nodes){
let x=px(n),y=py(n),el=n.el
el.hidden=x<-120||y<-80||x>ww+120||y>hh+80;if(el.hidden)continue
let d=n.depth==0?22:n.p?6:n.depth==1?14:10
d*=Math.min(1.45,Math.max(.65,Math.sqrt(scale)))
el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--d',d+'px')
el.classList.toggle('chosen',selected==n);el.classList.toggle('lit',hot==n||selected==n)
busy.push([x-d/2-3,y-d/2-3,x+d/2+3,y+d/2+3])
}
for(let n of [...nodes].sort((a,b)=>priority(a)-priority(b))){
let el=n.el;if(el.hidden)continue
let label=el.lastChild,main=n==selected||n==hot,show=main||!n.depth||(!n.p&&scale>.62&&(n.depth<2||scale>1.32))||(n.p&&scale>1.68)
label.hidden=!show
if(!show)continue
let w=n.w??=label.offsetWidth,h=n.h??=label.offsetHeight,x=px(n),y=py(n),d=parseFloat(el.style.getPropertyValue('--d'))/2+9
let opts=[[-w/2,d],[-w/2,-d-h],[d, -h/2],[-w-d,-h/2]]
let pair=opts.find(([a,b])=>x+a>=3&&y+b>=0&&x+a+w<ww-3&&y+b+h<hh-3&&!busy.some(([l,t,r,s])=>x+a<r&&x+a+w>l&&y+b<s&&y+b+h>t))
if(!pair&&!main&&n.depth){label.hidden=true;continue}
let [a,b]=pair||opts[0];label.style.left='calc(50% + '+a+'px)';label.style.top='calc(50% + '+b+'px)';busy.push([x+a-3,y+b-3,x+a+w+3,y+b+h+3])
}
function priority(n){return n==hot?-2:n==selected?-1:n.p?4:n.depth}
$('pct').textContent=Math.round(cam.z*100)+'%'
$('where').textContent=focus?focus.name:'五大星系　·　'+nodes.filter(n=>n.p).length+' 个案子入口'
remember()
}
function remember(){skyMemory={route,left:$('info').classList.contains('left'),above:$('info').classList.contains('above'),focus:focus?.id,selected:selected?.id,cam:{...cam}}}
function animate(to){
cancelAnimationFrame(anim);let start=performance.now(),old={...cam},duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:680
function tick(t){if(!area.isConnected)return;let f=Math.min(1,Math.max(0,(t-start)/duration)),u=f*f*(3-2*f)
for(let k of ['x','y','z'])cam[k]=old[k]+(to[k]-old[k])*u
paint();if(f<1)anim=requestAnimationFrame(tick)}
anim=requestAnimationFrame(tick)}
function choose(n){
selected=n
let panel=$('info');panel.hidden=!n;panel.scrollTop=0
if(n){
let routeNames=[];for(let t=n.parent;t;t=t.parent)routeNames.unshift(t.name)
panel.classList.toggle('left',!small()&&px(n)>ww-355)
panel.classList.toggle('above',small()&&py(n)>hh*.56)
let path=n.p,more=path&&summary(path)
panel.innerHTML='<button id="closeStar" aria-label="关闭详情">×</button><small>'+esc(routeNames.join(' / ')||'系统星系')+'</small><h2>'+esc(n.name)+'</h2>'+(n==cityRoot.kids[1]?'<div class="art street"></div>':n==cityRoot.kids[2]?'<div class="art farm"></div>':'')+'<p>'+esc(n.tip||n.parent.tip)+'</p>'+(path?'<small>'+esc(path)+'</small><p>'+esc(more||'')+'</p>'+docBtn(path,'阅读完整案子 ↗','hot'):'<button id="enterStar" class="hot">靠近这一层　◎</button>'+n.kids.map(t=>t.p?docBtn(t.p,t.name+'　↗'):'<button data-fly="'+t.id+'">'+t.name+'　›</button>').join(''))+((n==cityRoot.kids[1]||n.parent==cityRoot.kids[1])?btn('▶　互动演示','lab'):'')
$('closeStar').onclick=()=>choose(null)
if($('enterStar'))$('enterStar').onclick=()=>fly(n)
panel.querySelectorAll('[data-fly]').forEach(b=>b.onclick=()=>{let t=nodes[b.dataset.fly];choose(t);fly(t)})
}
paint()}
function fly(n){
focus=n
if(!n){choose(null);animate({x:0,y:0,z:1});return}
let room=small()?ww:ww-340
let z=Math.min(room,hh-96)/(n.p?98:n.depth==2?150:n.depth==1?(n==cityRoot?313:205):n.k?459:608)/fit
z=Math.min(15,Math.max(z,n.p?6:n.depth==2?4:n.depth?2.25:1.28))
animate({x:n.x+(small()?0:$('info').classList.contains('left')?-165:165)/(z*fit),y:n.y+(small()?($('info').classList.contains('above')?-95:95):0)/(z*fit),z})
}
function zoom(k,x=0,y=0){cancelAnimationFrame(anim);let z=Math.min(18,Math.max(.48,cam.z*k));cam.x+=x/fit*(1/cam.z-1/z);cam.y+=y/fit*(1/cam.z-1/z);cam.z=z;paint()}
let drag,moved=false
area.onwheel=e=>{if(e.target.closest('aside'))return;e.preventDefault();let b=area.getBoundingClientRect();zoom(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.0017),e.clientX-b.left-ww/2,e.clientY-b.top-hh/2)}
area.onpointerdown=e=>{moved=false;if(e.target.closest('aside,.sgtools,button'))return;cancelAnimationFrame(anim);drag=[e.clientX,e.clientY,cam.x,cam.y];area.setPointerCapture(e.pointerId)}
area.onpointermove=e=>{if(!drag)return;let x=e.clientX-drag[0],y=e.clientY-drag[1];if(Math.hypot(x,y)>4)moved=true;cam.x=drag[2]-x/(fit*cam.z);cam.y=drag[3]-y/(fit*cam.z);paint()}
area.onpointerup=area.onpointercancel=()=>{if(drag&&!moved)choose(null);drag=null}
$('minus').onclick=()=>zoom(.8);$('plus').onclick=()=>zoom(1.25);$('fit').onclick=()=>fly(null)
$('up').onclick=()=>{let n=(focus||selected)?.parent;choose(n);fly(n)}
window.onresize=resize;resize();$('theme').addEventListener('change',resize,{signal:abort.signal})
if(restore){let old=previous;cam=old.cam;focus=nodes[old.focus];choose(nodes[old.selected]);$('info').classList.toggle('left',old.left);$('info').classList.toggle('above',old.above);remember()}
else if(key!='all'){let n=key=='city'?cityRoot:galaxies[+key];if(sub!=null)n=n.kids[+sub]||n;choose(n);fly(n)}
fromTree=route
}

function library(){
page.innerHTML='<div class="shell"><h1>案子书架</h1><div class="library"><div class="shelf">'+['全部文档','我的草稿','未结批注','格式待整理','与实现不符','待核实','收藏',...T.map(t=>t[0])].map((l,i)=>'<button data-s="'+i+'">'+l+'</button>').join('')+'</div><div><div class="row"><input style="flex:1" type=search id="q" placeholder="按标题或仓库路径搜索"><small id="num"></small></div><div id="books"></div></div></div></div>'
$('q').value=query;$('q').oninput=e=>{query=e.target.value;list()}
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{scope=+b.dataset.s;list()});list()
}
function list(){
document.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s==scope))
let books=F.filter(p=>{let [draft,n]=S[p]||[false,[]];return (scope>=7?groups[p]?.includes(scope-7):[true,draft,n.length,n.includes('格式待整理'),n.includes('与实现不符'),n.includes('待核实'),localStorage['fav'+p]][scope])&&(title(p)+p).toLowerCase().includes(query.toLowerCase())})
$('num').textContent=books.length+' 篇';$('books').innerHTML=books.map(p=>docBtn(p,title(p),'listitem').replace('</button>','　<em>'+esc(summary(p))+'</em><small>'+esc(p)+'</small></button>')).join('')||'<p>没有匹配的文档。</p>'
}
let editing=false,version='draft',quote='',pending=false
function resolve(url){
try{let x=new URL(url,'http://docs/'+doc.path);return x.origin=='http://docs'?decodeURIComponent(x.pathname.slice(1)):''}catch{return ''}
}
function renderText(raw){
let tmp=document.createElement('template')
tmp.innerHTML=marked.parse(raw)
const diagrams=tmp.content.querySelectorAll('pre > code.language-mermaid')
let tags='p h1 h2 h3 h4 h5 h6 a img hr br small code pre em strong blockquote ul ol li table thead tbody tr td th del details summary b i s u sub sup'.split(' ')
for(let e of tmp.content.querySelectorAll('*')){
 let t=e.localName
 if(!tags.includes(t)||e.namespaceURI!='http://www.w3.org/1999/xhtml'){e.replaceWith(document.createTextNode(e.textContent));continue}
 let url=e.getAttribute(t=='img'?'src':'href'),alt=e.getAttribute('alt')||''
 for(let a of [...e.attributes])e.removeAttribute(a.name)
 if(t=='img'&&url){let f=resolve(url);if(f){e.src='/asset?p='+encodeURIComponent(f);e.loading='lazy';e.onclick=()=>dialog('<img src="'+esc(e.src)+'">')}e.alt=alt}
 if(t=='a'&&url){let f=resolve(url)
 if(url.startsWith('#')){e.href=url;e.onclick=ev=>{ev.preventDefault();let a=[...$('content').querySelectorAll('h2,h3')].find(h=>h.textContent.trim().replaceAll(' ','-')==decodeURIComponent(url.slice(1)));if(a)a.scrollIntoView()}}
 else if(F.includes(f))e.href='#doc/'+encodeURIComponent(f)
 else if(/^https?:\/\//.test(url)){e.href=url;e.target='_blank';e.rel='noopener noreferrer'}
 else e.title=url}
 if(t=='table'){let wrap=document.createElement('div');wrap.className='table';e.replaceWith(wrap);wrap.append(e)}
}
$('content').replaceChildren(tmp.content)
renderDiagrams(diagrams)
let top=$('content').firstElementChild
if(top?.localName=='h1'){ $('title').textContent=top.textContent;top.remove() }
let heads=[...$('content').querySelectorAll('h2,h3')]
$('toc').innerHTML='<h3>✧　本页目录</h3><button onclick="scrollTo(0,0)">回到开头</button>'+heads.map((e,i)=>'<button onclick="jump('+i+')">'+(e.localName=='h3'?'　':'✦ ')+esc(e.textContent)+'</button>').join('')+'<hr><small>'+esc(doc.path)+'</small>'
$('status').textContent=raw.slice(0,600).match(/案子身份[：:]\s*\**(能力参考|实现当前案|设计中案)/)?.[1]||'未识别案子身份'
}
function jump(i){let h=$('content').querySelectorAll('h2,h3')[i];h.scrollIntoView();if(editing){let t=$('src'),at=t.value.indexOf(h.textContent);if(at>=0){t.selectionStart=t.selectionEnd=at;t.focus();t.scrollTop=t.value.slice(0,at).split('\n').length*25-90;t.scrollIntoView({block:'center'})}}}
function notes(){
$('notes').innerHTML=doc.notes.map((n,i)=>'<div class="note"><small>'+esc(n.kind)+' · '+(n.done?'已核对':'待处理')+'</small>'+(n.quote?'<q onclick="locate('+i+')">'+esc(n.quote)+'</q>':'')+esc(n.text)+'<br><button onclick="toggle('+i+')">'+(n.done?'重新打开':'标为已核对')+'</button></div>').join('')||'<small>选中正文里的原句，在这里写下疑问。也可以直接给整篇留批注。</small>'
}
function locate(i){
let str=doc.notes[i].quote,box=$('content'),walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),node
while(node=walker.nextNode()){let n=node.data.indexOf(str);if(n<0)continue;let r=document.createRange();r.setStart(node,n);r.setEnd(node,n+str.length);let s=getSelection();s.removeAllRanges();s.addRange(r);node.parentElement.scrollIntoView({block:'center'});return}
toast('原句跨越格式或已变化，请按引文核对。')
}
function capture(){
let sel=getSelection(),str=sel.toString().trim()
if(editing&&document.activeElement==$('src'))str=$('src').value.slice($('src').selectionStart,$('src').selectionEnd)
quote=str.slice(0,450);$('quoted').textContent=quote
}
function clearQuote(){quote='';$('quoted').textContent=''}
async function addNote(){if(pending)return;let text=$('comment').value.trim();if(!text)return toast('请先写一点说明');doc.notes.unshift({kind:$('kind').value,text,quote,done:false,at:new Date().toISOString()});$('comment').value='';clearQuote();dirty=true;notes();await save()}
function toggle(i){if(pending)return;doc.notes[i].done=!doc.notes[i].done;dirty=true;notes();save()}
function changed(){doc.draft=$('src').value;dirty=true;$('saved').textContent='尚未保存';renderText(doc.draft)}
function wrap(a,b){
let t=$('src'),i=t.selectionStart,j=t.selectionEnd;t.focus();t.setRangeText(a+t.value.slice(i,j)+b,i,j,'select');t.setSelectionRange(i+a.length,j+a.length);changed()
}
function editor(on){
if(on&&version=='src')version='draft'
editing=on;$('editBox').hidden=!on;$('edit').textContent=on?'返回阅读':'✎ 编辑草稿';$('orig').disabled=on
$('orig').textContent=version=='src'?'查看草稿':'仓库原文'
if(on){$('src').value=doc.draft;$('src').focus({preventScroll:true});$('src').scrollIntoView({block:'center'})}
renderText(version=='src'?doc.src:doc.draft)
}
async function save(){
if(pending)return
pending=true
if(!dirty)return toast('尚无新的修改');let d=doc,body={path:d.path,base:d.base,draft:d.draft,notes:d.notes,rev:d.rev}
try{let r=await api('save',body);d.rev=r.rev;S[d.path]=[d.draft!=d.base,d.notes.filter(n=>!n.done).map(n=>n.kind)]
if(doc==d){dirty=d.draft!==body.draft;$('saved').textContent=dirty?'仍有新修改':'草稿已保存 · '+r.time;if(r.stale)$('stale').hidden=false;toast('已保存到工作台，未修改仓库')}}
catch(e){toast(e.message)}finally{pending=false}
}
async function diff(){try{let a=await api('diff',doc);dialog('<h2>仓库原文 ↔ 我的草稿</h2><pre class="diff">'+(a.map(l=>'<div class="'+(l[0]=='+'?'plus':l[0]=='-'?'minus':'')+'">'+esc(l)+'</div>').join('')||'两版正文一致')+'</pre>')}catch(e){toast(e.message)}}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc.draft],{type:'text/markdown'}));a.download=title(doc.path).replace(/[/\\:*?"<>|]/g,'_').replace(/\.md$/,'')+'-草稿.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function reader(p,d){
doc={path:p,base:d.src,draft:d.src,...d};dirty=false;quote='';version='draft'
let rural=p==K['c:乡野片区'],array=/阵列/.test(p),fav='fav'+p
page.innerHTML=`<div class="reader"><div class="sidebar toc" id="toc"></div><article class="sheet">
<div class="row"><small>GEOMANTIA　 /　 ${esc(title(p))}</small><span id="status" class="tag"></span></div>
<h1 id="title">${esc(title(p))}</h1>
<div id="stale" class="warn" ${doc.base==doc.src?'hidden':''}>原案在建稿后有变化。请查看差异，再决定如何调整草稿。</div>
<div class="bar"><button onclick="go(fromTree)">← 星图</button><button id="edit" onclick="editor(!editing)"></button><button id="orig" onclick="version=version=='src'?'draft':'src';editor(false)"></button><button onclick="diff()">对比</button><button onclick="save()">保存草稿</button><button onclick="download()">导出 MD</button><button id="fav"></button></div>
<small id="saved">${d.time?'本机草稿 · '+d.time:'仓库原文 · 编辑只保存到工作台'}</small>
<div id="editBox"><div class="row" id="format"></div><textarea class="source" id="src" spellcheck="false" aria-label="Markdown 草稿"></textarea><small>下方为实时预览。请保留原话，按功能就近写总结。　Ctrl + S 保存</small></div>
${rural||array?'<div class="art '+(rural?'farm':'street')+'"></div><small>概念插画 · 非实机截图</small>':''}
${array?btn('▶ 进入阵列演示台','lab'):''}
<div id="content"></div><div hidden id="float"></div></article>
<div class="sidebar"><h3>✧　批注</h3><select id="kind"><option>待核实</option><option>格式待整理</option><option>与实现不符</option><option>设计想法</option></select>
<div id="quoted" style="max-height:130px;overflow:auto;color:var(--gold)"></div><button onclick="clearQuote()">清除引文</button>
<textarea id="comment" rows="3" placeholder="写下发现，或贴上实现依据…"></textarea>
<button class="hot" onclick="addNote()">保存批注</button><div id="notes"></div><hr>${docBtn('01_workflows/需求案规则.md','查看需求案规则 ↗')}<small>批注只存本机。身份标签取自正文，不代表实现进度。</small></div></div>`
function updateFav(){$('fav').textContent=localStorage[fav]?'★ 已收藏':'☆ 收藏'}
$('fav').onclick=()=>{if(localStorage[fav])localStorage.removeItem(fav);else localStorage[fav]='1';updateFav()};updateFav()
for(let [name,a,b] of [['粗体','**','**'],['斜体','*','*'],['标题','\n## ','\n'],['引用','\n> ','\n'],['链接','[','](链接地址)'],['图片','![','](assets/文件名.png)'],['原话','\n<small>原话：“','”</small>\n'],['总结','\n**AI 总结：** ','\n']]){
let x=document.createElement('button');x.textContent=name;x.onclick=()=>wrap(a,b);$('format').append(x)}
$('src').oninput=changed;$('src').onselect=capture;$('content').onmouseup=quick;$('content').onkeyup=quick
editor(false);notes()
}

function unsaved(){return dirty||pending||$('comment')?.value.trim()}
async function render(){
let n=++loadNum,newr=location.hash.slice(1)||'sky/all'
if(route&&unsaved()&&!confirm('仍有未保存的草稿或批注，确定离开？')){history.replaceState(null,'','#'+route);return}
route=newr;let [r,key,i]=route.split('/');if(r=='sky'&&i!==undefined&&!/^\d$/.test(i))i=undefined
window.destroySky?.();window.onresize=null;doc=null;dirty=false;pop.close();page.innerHTML='';scrollTo(0,0)
$('nav').innerHTML=[['world','世界总览'],[fromTree,'系统星图'],['books','案子书架'],['lab','阵列演示']].map(([k,t])=>btn(t,k,r==k.split('/')[0]||r=='doc'&&k=='books'?'on':'')).join('')
try{
if(r=='sky'&&['city','all','0','1','2','3','4'].includes(key))sky(key,i)
else if(r=='books')library()
else if(r=='doc'){let p=decodeURIComponent(route.slice(4));let d=await api('read?p='+encodeURIComponent(p));if(n==loadNum)reader(p,d)}
else if(r=='lab')page.innerHTML='<iframe title="阵列演示" style="border:0;width:100%;height:calc(100dvh - 80px)" src="/array.html#lab"></iframe>'
else if(r=='world'&&/^[0-4]$/.test(key))chapter(+key)
else world()
}catch(e){page.textContent=e.message;console.error(e)}
}
window.onbeforeunload=e=>{if(unsaved()){e.preventDefault();e.returnValue=''}}
window.onkeydown=e=>{if(doc&&(e.ctrlKey||e.metaKey)&&e.key=='s'){e.preventDefault();save()}}
$('theme').value=localStorage.obsTheme||'night';$('theme').onchange=()=>{document.body.dataset.t=localStorage.obsTheme=$('theme').value};$('theme').onchange()
api('index').then(a=>{[T,K,F,S]=a;T.forEach(([l,s,b,gs],i)=>gs.forEach(([g,d,items])=>items.forEach(([t,k])=>{labels[K[k]]??=t;(groups[K[k]]??=[]).push(i)})))
F.forEach(p=>{labels[p]??=p.endsWith('/README.md')?p.split('/').at(-2):p.split('/').at(-1).slice(0,-3)})
scope=0;window.onhashchange=render;render()}).catch(e=>page.textContent=e.message)
function quick(){
let s=getSelection()
$('float').hidden=true
if(editing||!s.rangeCount||s.isCollapsed||!$('content').contains(s.anchorNode)||!$('content').contains(s.focusNode))return
capture()
let rg=s.getRangeAt(0),rect=rg.getBoundingClientRect(),txt=s.toString(),i=doc.draft.indexOf(txt)
let ok=version=='draft'&&i>=0&&doc.draft.lastIndexOf(txt)==i&&txt.trim()&&!txt.includes('\n')
let t=$('float');t.hidden=false;t.style.left=Math.max(4,Math.min(innerWidth-289,rect.left))+'px';t.style.top=Math.max(70,rect.top-50)+'px'
t.innerHTML=''
function opt(name,action){let b=document.createElement('button');b.textContent=name;b.onmousedown=e=>e.preventDefault();b.onclick=()=>{t.hidden=true;action()};t.append(b)}
let target=rg.startContainer.parentElement
function apply(v){
let y=target.getBoundingClientRect().top
let order=[...$('content').querySelectorAll('*')].indexOf(target)
doc.draft=doc.draft.slice(0,i)+v+doc.draft.slice(i+txt.length);dirty=true;renderText(doc.draft);clearQuote()
$('saved').textContent='草稿已修改 · Ctrl + S 保存';let dest=$('content').querySelectorAll('*')[order];if(dest)scrollBy(0,dest.getBoundingClientRect().top-y)
}
if(ok){
 opt('改写',()=>{
 dialog('<h2>改写选中的原句</h2><p id="old"></p><textarea rows="5" id="replace"></textarea><div class="row"><button class="hot" id="accept">应用到草稿</button><button onclick="pop.close()">取消</button></div>')
 $('old').textContent=txt;$('replace').value=txt;$('replace').focus();$('accept').onclick=()=>{let v=$('replace').value;pop.close();apply(v)}
 })
 opt('粗体',()=>apply('**'+txt+'**'));opt('斜体',()=>apply('*'+txt+'*'))
}else if(version=='draft')opt('源码编辑',()=>{editor(true);toast('选段重复、跨段或含格式，请在源码中精确修改。')})
opt('批注',()=>{$('comment').focus()})
}
document.addEventListener('pointerdown',e=>{if($('float')&&!e.target.closest('#float'))$('float').hidden=true})
window.addEventListener('scroll',()=>{if($('float'))$('float').hidden=true})
