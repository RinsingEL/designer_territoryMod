const $=id=>document.getElementById(id),v=$('view')
function btn(id,label){return '<a target="_top" href="/#sky/'+(id?'city':'all')+'">'+label+'</a>'}
let paths={}
function linkDoc(k){return '<p><a target="_top" href="/#doc/'+encodeURIComponent(paths[k])+'">在工作台中阅读当前原案 ↗</a></p>'}

const photos=[["学院岛 · 离线布局图 02", "array-1.png"], ["学院岛 · 离线布局图 03", "array-2.png"], ["设计参考 · 工整建筑群与住宅群", "array-3.jpg"]]
const A={m:0,n:9,d:17,w:5,j:2,seed:27,step:99,road:true,arrow:true,box:false,halo:false,edits:{},tab:1}
let ticker,drag,localPhoto=''
const modes=['直线街带 · LINEAR','网格 · GRID','庭院 · COURTYARD','中心对称 · CENTER','沿岸 · 地形线']
const why=['先把主楼放在街端，再沿同一条轴线交替安排两侧店铺。试着加宽街道，看看门面怎么向两边退。','从中心按方形螺旋逐格向外找位置。增大格距，观察相邻建筑之间给街巷留了多少空地。','先占北侧，再补东西两翼。把数量调到七栋，看看南侧为什么还留着一个入口。','主楼居中，两侧成对生长。拖走其中一栋，再看原来的对称关系。','每栋房子都要在陆地上。加大随机偏移，观察靠水的位置如何往岸上退。']
const tabs=['概览','互动演示','实机画廊','设计正文','设计回顾','技术实现']
const tick=(k,t)=>'<label><input type="checkbox" '+(A[k]?'checked':'')+' onchange="A[\''+k+'\']=this.checked;draw()"> '+t+'</label>'
const slider=(k,t,l,h,s=1)=>`<label>${t}<output id="out${k}">${A[k]}</output><input type="range" min="${l}" max="${h}" step="${s}" value="${A[k]}" oninput="adjust('${k}',+this.value)"></label>`
function stopLab(){clearInterval(ticker);ticker=null;drag=null;if($('play'))$('play').textContent='▶ 播放'}
function adjust(k,value){stopLab();A[k]=value;A.edits={};A.step=99;$('out'+k).textContent=value;draw()}
function changeMode(m){A.m=m;A.n=[9,9,7,9,9][m];A.edits={};A.step=99;lab(1)}
function lab(t){
stopLab();A.tab=t
v.innerHTML=`<div class="crumb">${btn('','全树','')}　/　${btn('0-2','城市生成 City','')}　/　建筑阵列</div><div class="labhead"><h1>建筑阵列</h1><span class="badge">City　·　排布规则</span><small>GEOMANTIA　 /　01　　2026.12.16</small></div>
<div class="tabs">${tabs.map((l,i)=>`<button class="${i==t?'sel':''}" onclick="lab(${i})">${l}</button>`).join('')}</div><div id="panel"></div>`
let P=$('panel')
if(t==1){
P.innerHTML=`<div class="board"><div><div class="stage"><svg id="land" viewBox="0 0 960 500" aria-label="俯视阵列沙盘"></svg>
<div class="row bar"><button class="pill solid" id="play" onclick="playLab()">▶ 播放</button><button id="prev" class="pill" onclick="seek(A.step-1)">上一步</button><input id="seek" type="range" aria-label="生成进度" min="0" oninput="seek(+this.value)"><button id="next" class="pill" onclick="seek(A.step+1)">下一步</button><b id="counter"></b></div>
<div class="caption" id="caption"></div></div>
<div class="note"><b>${A.m<3?'候选位置模拟':'概念演示'}　·　${modes[A.m]}</b><p>${why[A.m]}</p><small>拖动屋顶可试摆。红框提示占地冲突、侵入街带或临水越界。道路和门向是示意，未运行游戏落地检查。</small></div></div>
<div class="controls"><select aria-label="排布方式" onchange="changeMode(+this.value)">${modes.map((l,i)=>'<option value="'+i+'" '+(i==A.m?'selected':'')+'>'+l+'</option>').join('')}</select>
${slider('n','建筑数量 · 栋',A.m==2?5:3,[13,17,7,13,13][A.m],A.m==3?2:1)}
${slider('d','中心间距 · 格',14,25)}
${A.m==0?slider('w','街带宽度 · 格',3,11):A.m==4?slider('j','随机偏移上限 · 格',0,10):''}
<hr>${tick('road','道路与预留空间')}${tick('arrow','入口朝向')}${tick('box','建筑占地')}${tick('halo','碰撞范围 · 外扩一格')}<hr>
<div class="row"><button class="pill solid" onclick="A.seed++;adjust('n',A.n)">↻ 重新生成</button><button class="pill" onclick="A.edits={};draw()">还原摆放</button></div><small>种子 <span id="seed"></span> · ${A.m==4?'改变岸线与偏移':'固定排布，换屋顶与林木'}</small></div></div>`
let el=$('land')
el.onpointerdown=e=>{let g=e.target.closest('[data-i]');if(!g)return;e.preventDefault();stopLab();el.setPointerCapture(e.pointerId);let p=point(e),i=+g.dataset.i;drag=[i,scene[i][0]-p.x,scene[i][1]-p.y]}
el.onpointermove=e=>{if(!drag)return;let p=point(e),[i,x,y]=drag;A.edits[i]=[Math.round(Math.max(-460/scale+5,Math.min(460/scale-5,p.x+x))),Math.round(Math.max(-227/scale+5,Math.min(227/scale-5,p.y+y)))];draw()}
el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>drag=null
draw();return}
const note=(h,s)=>'<div class="note"><h3>'+h+'</h3><p>'+s+'</p></div>'
if(t==0)P.innerHTML=note('同样一批房子，怎么排成不同的街区？','建筑阵列规定一组建筑彼此怎么站、门朝哪里、哪里要留给人走。比如学院的教室围出院子，商铺隔街相望，港口仓库则跟着岸线转弯。')+'<div class="gallery">'+modes.map((l,i)=>note(l,why[i]+'<br><br><button class="pill" onclick="changeMode('+i+')">试试这种排法 →</button>')).join('')+'</div>'
if(t==2)P.innerHTML=note('本机实机截图','尚未附入已核实的游戏截图。选一张截图和下方离线图比较，关闭页面即清除。<input type="file" accept="image/*" onchange="pickPhoto(this)"><img class="demoimg" id="localPhoto" onclick="zoom(this)" '+(localPhoto?'src="'+localPhoto+'"':'hidden')+'>')+'<div class="gallery">'+photos.map(([l,u])=>note(l,'<img alt="'+l+'" onclick="zoom(this)" src="'+u+'">')).join('')+'</div>'
if(t==3)P.innerHTML='<div class="row">'+['普通阵列','嵌套阵列','地形线阵列','乡野片区'].map((l,i)=>'<button class="pill" onclick="articleLab('+i+')">'+l+'</button>').join('')+'</div><div id="article"></div>'
if(t==3)articleLab(A.m==4?2:0)
if(t==4)P.innerHTML=note('先给街巷留位置','如果把建筑全部摆完再找路，入口可能被邻居堵住。普通阵列先保留共享街带，再根据实际入口确定哪些路要留下。')+note('为什么中心阵列偏向十字？','9 月 21 日的反馈指出，放射状排布很容易出现米字形。于是主楼保持居中，周围建筑成对围绕它生长。这里选了十字来说明这个取舍。')+note('为什么把沿岸排布单独拆出？','码头和仓库要跟着岸线弯曲，还要检查整个地块是否干燥。统一格距解决不了这些问题。地形线案记载岸线防落水修复已合入，仍待实机验收。')+note('学院岛留下了什么？','2026 年 10 月 8 日的实验保存了 Java 离线几何诊断。可以到画廊看课堂庭院与生活区的排布，文件标记为 generationReady = false。')
if(t==5)P.innerHTML=note('候选点和最终落位有多远？','沙盘统一用 10 × 10 格的地块，固定局部轴向。直线按序号交替分边，网格按 squareSpiral 前进，庭院使用 COURTYARD_RING 前七个偏移。街带、入口、素材和林木仅用于示意。')+note('两种概念演示','中心对称使用十字镜像。沿岸使用合成曲线，取占地范围内最靠陆侧的岸线，再留退距。随机偏移只用于沿岸，避免误导普通阵列也会随机打散。')+note('检查范围','红框检查可见建筑占地、岸线和图中的街带。显示碰撞范围后也检查双方外扩一格的间隔。手动试摆不检查对称性、寻路、坡度、模板和真实世界碰撞。')+note('对应源码',['CityBlueprintGroupLayoutPlanner','CityStructureArrayCandidatePlanner','CityArrayVisualQualityGate'].map(x=>x+'.java').join('<br>'))
}
function articleLab(i){$('article').innerHTML=linkDoc(['c:阵列主从','c:嵌套阵列','c:地形线阵列','c:乡野片区'][i])}
function pickPhoto(input){if(!input.files[0])return;if(localPhoto)URL.revokeObjectURL(localPhoto);localPhoto=URL.createObjectURL(input.files[0]);$('localPhoto').src=localPhoto;$('localPhoto').hidden=false}
function zoom(im){let d=document.createElement('dialog');d.innerHTML='<button class="pill">关闭 ×</button><br><img src="'+im.src+'">';document.body.append(d);d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()}
function seek(n){stopLab();A.step=n;draw()}
function playLab(){if(ticker)return stopLab();if(A.step==A.n)A.step=0;draw();$('play').textContent='Ⅱ 暂停';ticker=setInterval(()=>{A.step++;draw();if(A.step==A.n)stopLab()},650)}
let scene,scale
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform($('world').getScreenCTM().inverse())}
function draw(){
let {m,n,d,w,j,seed,edits}=A,N=A.step=Math.max(0,Math.min(n,A.step)),s=seed,r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
let shore=x=>9+6*Math.sin(x/17+seed)+2*Math.sin(x/8),edge=x=>Math.min(...Array.from({length:11},(_,i)=>shore(x+i-5)))
let slots=[],roads=[],x=0,y=0,dx=1,dy=0,len=1,left=1,turn=0
for(let i=0;i<n;i++){
 if(!m){let a=Math.ceil((n-1)/2);slots.push([(Math.ceil(i/2)-a/2)*d,i?(i%2?-1:1)*(w/2+6):0,i?(i%2?90:-90):0])}
 if(m==1){slots.push([x*d,y*d,x<=0?0:180]);x+=dx;y+=dy;if(!--left){[dx,dy]=[-dy,dx];if(++turn%2==0)len++;left=len}}
 if(m==2){let [b,a]=[[-1,0],[0,1],[1,1],[0,-1],[1,-1],[-1,1],[-1,-1]][i];slots.push([a*d,b*d,a? -90+90*a:90])}
 if(m==3){let a=Math.ceil(i/2),z=Math.ceil(a/2)*d*(i%2?1:-1);slots.push(i==0?[0,0,90]:a%2?[z,0,z>0?180:0]:[0,z,z>0?-90:90])}
 if(m==4){let a=(i-(n-1)/2)*d;slots.push([a,Math.min(shore(a)-12+Math.round(j*(r()*2-1)),edge(a)-11),90])}
}
if(m==0)roads.push([slots[0][0]+5,-w/2,slots[n-1][0]-slots[0][0]+4,w])
if(m==1){for(let a of new Set(slots.map(p=>p[0]+(p[0]<=0?1:-1)*d/2))){let ys=slots.map(p=>p[1]);roads.push([a-1.5,Math.min(...ys)-6,3,Math.max(...ys)-Math.min(...ys)+12])}
roads.push([Math.min(...slots.map(p=>p[0]))-5,d/2-1.5,Math.max(...slots.map(p=>p[0]))-Math.min(...slots.map(p=>p[0]))+10,3])}
if(m==2)roads.push([-2,0,4,d+10])
scale=Math.min(10,425/(Math.max(...slots.map(p=>Math.abs(p[0])))+7),201/(Math.max(...slots.map(p=>Math.abs(p[1])))+8))
if(m==4)scale=Math.min(scale,5.5);let W=480/scale,H=250/scale
scene=slots.map(([x,y,t],i)=>[...(edits[i]||[x,y]),t])
let bad=new Set,visible=scene.slice(0,N)
visible.forEach(([x,y],i)=>{
if(roads.some(([a,b,c,d])=>x+5>a&&x-5<a+c&&y+5>b&&y-5<b+d)||m==4&&y+5>edge(x)-4)bad.add(i)
visible.forEach(([a,b],k)=>{if(k!=i&&Math.max(Math.abs(x-a),Math.abs(y-b))<(A.halo?12:10))bad.add(i)})
})
let h=`<defs><pattern id="grass" width="31" height="27" patternUnits="userSpaceOnUse"><path d="M2 5l2 -3m0 3 3 -2M20 17l-1 -3m2 3 2 -2" stroke="#879f64" opacity=".4"/><circle cx="12" cy="22" r="1" fill="#fcf2c2"/></pattern><linearGradient id="meadow" x2=".5" y2="1"><stop stop-color="#acc592"/><stop offset=".6" stop-color="#dce0a7"/><stop offset="1" stop-color="#a0be90"/></linearGradient></defs><rect width="960" height="500" fill="url(#meadow)"/><rect width="960" height="500" fill="url(#grass)"/><g id="world" transform="translate(480 250) scale(${scale})">`
for(let i=0;i<480;i++){
 let x=(r()*2-1)*W,y=(r()*2-1)*H,u=1.4+r()*2.2
 if(Math.abs(x)<W*.83&&Math.abs(y)<H*.77||m==4&&y>shore(x)-4)continue
 h+=`<g transform="translate(${x} ${y}) scale(${u})"><ellipse cx=".3" cy=".4" rx="1" ry=".86" fill="#354d394f"/><circle r="1" fill="${['#356951','#467657','#688648','#9caa51'][i%4]}"/><circle cx="-.22" cy="-.26" r=".68" fill="#e8f99b" opacity=".32"/></g>`
}
if(m==4){
let line=Array.from({length:241},(_,i)=>{let a=(i/120-1)*W;return a+','+shore(a)}).join(' ')
h+=`<polygon points="${line} ${W},${H} ${-W},${H}" fill="#6fb4b2" stroke="#efdca2" stroke-width="1.6"/><polyline points="${line}" transform="translate(0 2)" fill="none" stroke="#bfe4d7" stroke-width=".45"/>`
if(A.road)h+=`<polyline points="${line}" transform="translate(0 -3)" fill="none" stroke="#e7c38a" stroke-width="2"/>`
}
if(A.road)for(let [x,y,w,l] of roads)h+=`<rect x="${x}" y="${y}" width="${w}" height="${l}" fill="#eac68e" stroke="#b79560" stroke-width=".22"/>`
slots.forEach(([x,y],i)=>{if(i>=N||edits[i])h+=`<rect x="${x-5}" y="${y-5}" width="10" height="10" stroke="#486955" stroke-width=".3" fill="#ffffff40" stroke-dasharray="1 .7"/>`})
visible.forEach(([x,y,t],i)=>{
let roof=!i?'#426477':['#a95738','#874836','#bc7047','#846240','#596e72'][Math.floor(r()*5)]
h+=`<g data-i="${i}" transform="translate(${x} ${y})"><title>第 ${i+1} 栋 · 拖动试摆</title><rect x="-5" y="-5" width="10" height="10" fill="#dec68f" stroke="#99875b" stroke-width=".15"/><g transform="rotate(${t})"><rect x="-3.4" y="-3.6" width="8.6" height="8.5" rx=".4" fill="#52483270"/><rect x="-4" y="-4.1" width="8" height="8.2" fill="#f7e8bf" stroke="#684837" stroke-width=".25"/><rect x="3" y="-.85" width="1.9" height="1.7" fill="#754f37"/><rect x="-4.4" y="-4.4" width="7.8" height="8.8" fill="${roof}" stroke="#503d2e" stroke-width=".24"/><path d="M-.5 -4.4H3.4V4.4H-.5Z" fill="#231525" opacity=".24"/><path d="M-4.3 -3H3.4M-4.3 -1.5H3.4M-4.3 0H3.4M-4.3 1.5H3.4M-4.3 3H3.4" stroke="#ffe7bd" opacity=".35" stroke-width=".14"/><path d="M-.5 -4.5V4.5" stroke="#f2cb96" stroke-width=".36"/><rect x="-3" y="-3.3" width="1.3" height="1.4" stroke="#f1d5a5" stroke-width=".3" fill="#574944"/>${A.arrow?'<path d="M4.4 -1L6.3 0 4.4 1Z" fill="white" stroke="#284d40" stroke-width=".2"/>':''}</g>`
if(A.halo)h+='<rect x="-6" y="-6" width="12" height="12" stroke="#a2622b" stroke-dasharray=".8 .5" stroke-width=".25" fill="#f7b54122"/>'
if(A.box||bad.has(i))h+=`<rect x="-5" y="-5" width="10" height="10" fill="none" stroke="${bad.has(i)?'#e22e23':'#17483e'}" stroke-width=".48"/>`
h+='</g>'
})
$('land').innerHTML=h+`</g><g fill="#224a3c" font-size="16"><rect x="18" y="17" width="160" height="40" rx="9" fill="#fffef3ed"/><text x="34" y="43">↑ 北　·　俯视沙盘</text><rect x="18" y="442" width="${scale*10+88}" height="40" rx="8" fill="#fffef3ed"/><path d="M32 456v8h${scale*10}v-8" stroke="#224a3c" stroke-width="2" fill="none"/><text x="${42+scale*10}" y="468">10 格</text></g>`
$('seed').textContent=seed;$('seek').max=n;$('seek').value=N;$('prev').disabled=!N;$('next').disabled=N==n;$('counter').textContent=N+' / '+n
$('caption').textContent=bad.size?'有 '+bad.size+' 栋需要调整，拖动红框里的房子试试。':(!N?'虚线标出候选地块。':N<n?'第 '+N+' 栋已放下 · 虚线为剩余候选位。':'已摆放 '+N+' 栋 · '+(Object.keys(edits).length?'手动试摆中，调整参数会还原。':'拖动屋顶试摆，或播放排布过程。'))
}

fetch('/index').then(r=>r.json()).then(data=>{paths=data[1];lab(1)})
