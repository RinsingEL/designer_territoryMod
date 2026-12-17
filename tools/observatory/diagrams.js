(()=>{
// Render diagrams as images so SVG markup never enters the reader DOM.
let library, serial=0, timer
function loadMermaid(){
  if(!library) library=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='mermaid.min.js'
    script.onerror=reject
    script.onload=()=>resolve(window.mermaid)
    document.head.append(script)
  }).then(m=>{
    m.initialize({startOnLoad:false,securityLevel:'strict',suppressErrorRendering:true,
      htmlLabels:false,flowchart:{htmlLabels:false,useMaxWidth:false},theme:'base',fontFamily:'Microsoft YaHei, sans-serif',
      themeVariables:{primaryColor:'#f8e7c2',primaryTextColor:'#392f27',primaryBorderColor:'#ae7b36',
        lineColor:'#506959',secondaryColor:'#dbebdf',tertiaryColor:'#fff6e3',edgeLabelBackground:'#fff6e3'}})
    return m
  })
  return library
}
function renderDiagrams(blocks){
  clearTimeout(timer)
  if(!blocks.length)return
  timer=setTimeout(async()=>{
    for(const code of blocks){
      if(!code.isConnected)return
      const pre=code.parentElement
      try{
        const m=await loadMermaid()
        if(!code.isConnected)return
        const {svg}=await m.render('obsGraph'+(++serial),code.textContent)
        const img=new Image()
        img.alt='Mermaid 流程图'
        img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
        await img.decode()
        if(!code.isConnected)return
        const box=document.createElement('div')
        box.className='diagram'
        box.innerHTML='<div><button>查看源码</button> <button>放大查看</button></div>'
        const [toggle,expand]=box.querySelectorAll('button')
        pre.replaceWith(box)
        box.append(img,pre)
        pre.hidden=true
        toggle.onclick=()=>{
          pre.hidden=!pre.hidden
          img.hidden=expand.hidden=!pre.hidden
          toggle.textContent=pre.hidden?'查看源码':'返回图示'
        }
        img.onclick=expand.onclick=()=>inspectDiagram(img)
      }catch(error){
        const hint=document.createElement('small')
        hint.textContent='流程图暂时无法显示，已保留源码。'
        hint.title=String(error)
        pre.before(hint)
      }
    }
  },editing?350:0)
}
function inspectDiagram(img){
  const modal=document.createElement('dialog')
  modal.className='diagram-view'
  modal.innerHTML='<div><button aria-label="缩小">−</button> <button>适应窗口</button> <button aria-label="放大">＋</button> <button>关闭</button></div><section></section>'
  const area=modal.querySelector('section'), copy=img.cloneNode()
  area.append(copy)
  document.body.append(modal)
  modal.onclose=()=>modal.remove()
  modal.showModal()
  const [minus,fit,plus,close]=modal.querySelectorAll('button')
  let scale=1,drag,x=0,y=0
  function zoom(factor){
    scale=factor?Math.min(12,Math.max(1,scale*factor)):1
    if(!factor)x=y=0
    const bounds={width:copy.offsetWidth*scale,height:copy.offsetHeight*scale}
    const clamp=(n,size)=>Math.sign(n)*Math.min(Math.abs(n),Math.max(0,size/2))
    x=clamp(x,bounds.width-area.clientWidth)
    y=clamp(y,bounds.height-area.clientHeight)
    copy.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  }
  area.onpointerdown=e=>{
      area.setPointerCapture(e.pointerId)
      drag=[e.clientX-x,e.clientY-y]
    }
  area.onpointermove=e=>{
    if(!drag)return
    x=e.clientX-drag[0]
    y=e.clientY-drag[1]
    zoom(1)
  }
  area.onlostpointercapture=()=>drag=null
  area.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2)}
  minus.onclick=()=>zoom(.75)
  fit.onclick=()=>zoom(0)
  plus.onclick=()=>zoom(1.4)
  close.onclick=()=>modal.close()
  zoom(0)
}

window.renderDiagrams=renderDiagrams
})()

