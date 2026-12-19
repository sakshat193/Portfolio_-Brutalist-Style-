const menu = document.querySelector('details')
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) menu.open = false
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
const clock = document.querySelector('.location time')
const india = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function tick(){ clock.textContent = india.format(new Date()) + ' IST' }
tick()
setInterval(tick, 15000)

const track = document.querySelector('.track')
const canvas = document.querySelector('canvas')
const ctx = canvas?.getContext('2d')
const states = [...document.querySelectorAll('.clock li')]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = x => Math.min(1,Math.max(0,x))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
let w,h

// Run a deterministic flow through two counter-rotating vortices.
// Each trajectory ends inside a sampled letter of WORKFLOW.
let words = []
function prepareWords(){
  const sample = document.createElement('canvas')
  sample.width = 600
  sample.height = 130
  const c = sample.getContext('2d')
  c.font = '120px Anton'
  c.textAlign = 'center'
  c.fillText('WORKFLOW',300,120,575)
  const pixels = c.getImageData(0,0,600,130).data
  words = []
  for(let y=20;y<120;y+=7){
    for(let x=14;x<590;x+=16){
      if(pixels[(600*y+x)*4+3]) words.push([x/600, y/130])
    }
  }
}
const vocabulary = ['ONBOARDING','NAVIGATION','WORKFLOW','EXECUTION','DEBUGGING','DOM']
function curl(p){
  const t = smooth(p/.9)
  const drift = Math.sin(t*Math.PI)
  ctx.textAlign = 'center'
  ctx.globalAlpha = smooth(p*8) * (1-smooth((p-.82)*6))
  words.forEach(([u,v],i)=>{
    const side = u<.5 ? -1 : 1
    const a = (u-.5)*2.5 + v*3 + side*t*5 + Math.sin(i*45)*.38
    const r = .12+.26*(1+Math.sin(i*7))/2
    const x = (.5+side*.43)*(1-t)+u*t+drift*(Math.cos(a)*r-side*.1)
    const y = (i%41)/41*(1-t)+(.5+(v-.5)*.21)*t+Math.sin(a)*r*drift
    ctx.save()
    ctx.translate(w*x,h*y)
    ctx.rotate(Math.cos(a)*drift*1.4)
    ctx.fillStyle = i%3 ? '#eeeae0' : '#ff4125'
    ctx.font = 'bold '+ Math.max(8,w*(.009+.004*Math.sin(i))*(1-.4*t))+'px monospace'
    ctx.fillText(vocabulary[i%vocabulary.length],0,0)
    ctx.restore()
  })
  ctx.globalAlpha = 1
}

// The wet front is a sum of narrow drops. It clips the new lettering
// at the same coordinates as the ink, even when scrolling backwards.
function bleed(p){
  const red = '#d82211'
  const size = Math.min(w*.32,h*.4)
  ctx.textAlign = 'center'
  ctx.font = size+'px Anton'
  const width = ctx.measureText('SIGNAL').width
  const baseline = h*.06+size*.86 - smooth((p-.44)*2)*size*.72
  ctx.fillStyle = red
  ctx.fillText('SIGNAL',w/2,baseline)
  const drops = [.065,.165,.235,.32,.39,.46,.56,.69,.79,.86,.95]
  drops.forEach((offset,i)=>{
    const x = (w-width)/2+offset*width
    const r = size*(.012+.012*(1+Math.cos(i*5)))
    const t = smooth((p-.045*(i%5))*2.3)
    const end = baseline+(h*.63-baseline)*t
    if(!t)return
    ctx.beginPath()
    ctx.moveTo(x-r*1.9,baseline-size*.035)
    ctx.bezierCurveTo(x,baseline,x-r*.38,end-r*3,x-r,end)
    ctx.arc(x,end,r,Math.PI,0,true)
    ctx.bezierCurveTo(x+r*.38,end-r*3,x,baseline,x+r*1.9,baseline-size*.035)
    ctx.fill()
  })
  if(p<.39)return
  const spread = smooth((p-.39)/.56)
  const ink = new Path2D()
  for(let j=0;j<=2;j++){
    const y = h*(.46+j*.168)
    for(let k=0;k<9;k++){
      const x = w*(k+.5)/9
      const grow = smooth((spread-.09*j-.1*(1+Math.sin(k*15+j)))*1.6)
      ink.moveTo(x,y)
      ink.ellipse(x,y, w*.18*grow,h*.235*grow,0,0,Math.PI*2)
    }
  }
  ctx.fill(ink)
  ctx.save()
  ctx.clip(ink)
  ctx.fillStyle = '#eeeae0'
  const textSize = Math.min(w*.153,h*.167)
  ctx.font = textSize+'px Anton'
  ;['WHEN SHOULD','A MODEL STAY','SILENT?'].forEach((line,i)=>{
    ctx.fillText(line,w*.5,h*.61+(i-.55)*textSize,w*.93)
  })
  ctx.restore()
}

function draw(){
  queued = false
  if(reduced.matches) return
  const bounds=track.getBoundingClientRect()
  const p=clamp(-bounds.top/Math.max(1,bounds.height-track.firstElementChild.offsetHeight))
  track.style.setProperty('--p',p)
  states.forEach((li,i)=>li.hidden=i!==(p<.38 ? 0 : p<.79 ? 1 : 2))
  if(ctx){
    ctx.clearRect(0,0,w,h)
    if(document.body.classList.contains('signal')) bleed(p)
    else curl(p)
  }
}
let queued=false
function requestDraw(){
  if(!queued){queued=true;requestAnimationFrame(draw)}
}
function setup(){
  document.body.classList.toggle('active',!reduced.matches)
  states.forEach(li=>li.hidden=false)
  if(ctx){
    const ratio=Math.min(devicePixelRatio,2)
    w=canvas.clientWidth
    h=canvas.clientHeight
    canvas.width=w*ratio
    canvas.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    if(document.body.classList.contains('apollo'))prepareWords()
  }
  requestDraw()
}
if(track){
  document.fonts.ready.then(setup)
  addEventListener('scroll',requestDraw,{passive:true})
  addEventListener('resize',setup)
  addEventListener('pageshow',requestDraw)
  reduced.addEventListener('change',setup)
}
