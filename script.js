let unlocked = {1:true, 2:false, 3:false, 4:false, 5:false, 6:false}




function showStage(n){
  
  if(unlocked[n]) return
  unlocked[n] = true
  document.getElementById('s' + n).classList.remove('locked')
  document.getElementById('prog').textContent = 'Stage ' + n + ' of 6 unlocked'
}

var c1 = document.getElementById('c1')
var ctx1 = c1.getContext('2d')
let ox=0, oy=0, dragging=false, lx=0, ly=0, dist=0


function drawLines(ctx, w, h, gap, thick, col) {
  let diag = Math.hypot(w, h) + 60
  
  ctx.strokeStyle = col
  ctx.lineWidth = thick
  ctx.beginPath()
  for (let x = -diag; x <= diag; x += gap) {
    ctx.moveTo(x, -diag)
    ctx.lineTo(x, diag)
  }
  ctx.stroke()
}

function draw1(){
  ctx1.clearRect(0, 0, c1.width, c1.height)
  ctx1.save()
  ctx1.translate(c1.width/2, c1.height/2)
  drawLines(ctx1, c1.width, c1.height, 10, 3, '#000')
  ctx1.restore()

  ctx1.save()
  ctx1.translate(c1.width/2 + ox, c1.height/2 + oy)
  ctx1.rotate(6 * Math.PI/180)
  drawLines(ctx1, c1.width, c1.height, 10, 3, 'rgba(0,0,0,0.88)')
  ctx1.restore()
}

c1.addEventListener('pointerdown', e => {
  dragging = true
  lx = e.clientX; ly = e.clientY
  c1.setPointerCapture(e.pointerId)
})
c1.addEventListener('pointermove', e => {
  if(!dragging) return
  let dx = e.clientX - lx
  let dy = e.clientY - ly
  ox += dx; oy += dy
  dist += Math.hypot(dx, dy)
  lx = e.clientX; ly = e.clientY
  draw1()
  if(dist > 45 && !unlocked[2]){
    document.getElementById('msg1').innerHTML = '<span class="ok">You found it. Scroll down to see why it happens.</span>'
    showStage(2)
  }
})
c1.addEventListener('pointerup', () => dragging = false)
c1.addEventListener('pointercancel', () => dragging = false)

var c2 = document.getElementById('c2')
var ctx2 = c2.getContext('2d')
let p2El = document.getElementById('p2')
let saved = new Set()




function draw2() {
  let p1 = 16
  let p2 = parseFloat(p2El.value)
  document.getElementById('vp2').textContent = p2
  ctx2.clearRect(0, 0, c2.width, c2.height)
  ctx2.font = '12px monospace'
  ctx2.fillStyle = '#000'
  ctx2.fillText('Layer A', 8, 16)
  ctx2.fillText('Layer B', 8, 72)
  ctx2.fillText('Overlap', 8, 128)

  for(let x=0; x<c2.width; x++){
    let a = (x % p1) < p1/2
    let b = (x % p2) < p2/2
    if(a){ ctx2.fillStyle='#000'; ctx2.fillRect(x,22,1,32) }
    if(b){ ctx2.fillStyle='#000'; ctx2.fillRect(x,78,1,32) }
    if(a || b){ ctx2.fillStyle=(a && b) ? '#000' : '#777'; ctx2.fillRect(x,134,1,44) }
  }
}
p2El.oninput = draw2
document.getElementById('saveBtn').onclick = function(){
  let p1 = 16
  let p2 = parseFloat(p2El.value)

  
  saved.add(p2)
  let beat = Math.abs(p1-p2) < 0.01 ? 'infinite' : ((p1*p2)/Math.abs(p1-p2)).toFixed(1) + ' px'
  if(saved.size < 3){
    document.getElementById('msg2').textContent = 'Saved ' + saved.size + ' of 3 observations. Try a different spacing.'


    
  } else {
    document.getElementById('msg2').innerHTML = '<span class="ok">All 3 saved. Next stage unlocked below.</span>'
    let box = document.getElementById('ruleBox')
    box.style.display = 'block'
    box.textContent = 'Notice the closer Layer B gets to 16 px, the wider the big wave grows. At ' + p2 + ' px the wave width is ' + beat + '.'
    showStage(3)
  }
}

var c3 = document.getElementById('c3')
var ctx3 = c3.getContext('2d')
let ang3El = document.getElementById('ang3')

function draw3(){
  let deg = parseInt(ang3El.value, 10)
  document.getElementById('vAng3').textContent = deg
  ctx3.clearRect(0, 0, c3.width, c3.height)

  
  ctx3.save()
  ctx3.translate(c3.width/2, c3.height/2)
  drawLines(ctx3, c3.width, c3.height, 10, 3, '#000')
  ctx3.restore()

  ctx3.save()
  
  ctx3.translate(c3.width/2, c3.height/2)
  ctx3.rotate(deg * Math.PI/180)
  drawLines(ctx3, c3.width, c3.height, 10, 3, 'rgba(0,0,0,0.85)')
  ctx3.restore()

  if(deg >= 42 && deg <= 48){
    document.getElementById('msg3').innerHTML = '<span class="ok">Clean diamond weave near 45 degrees. Next stage unlocked.</span>'
    showStage(4)
  } else {
    document.getElementById('msg3').textContent = 'Currently at ' + deg + ' degrees. Aim near 45 degrees to calm the bands.'
  }
}
ang3El.oninput = draw3

var c4 = document.getElementById('c4')
var ctx4 = c4.getContext('2d')
let stripeEl = document.getElementById('stripe')
let pxEl = document.getElementById('px')
let avg = false
let broke = false



function draw4() {
  let s = parseFloat(stripeEl.value)
  let px = parseFloat(pxEl.value)
  document.getElementById('vStripe').textContent = s
  document.getElementById('vPx').textContent = px

  ctx4.clearRect(0, 0, c4.width, c4.height)
  ctx4.fillStyle = '#000'
  ctx4.font = '12px monospace'
  ctx4.fillText('True stripes', 8, 16)
  ctx4.fillText(avg ? 'Captured with area averaging' : 'Captured with raw pixels', 8, 108)

  for(let x=0; x<c4.width; x++){
    let v = Math.sin((2*Math.PI*x)/s) >= 0 ? 0 : 255
    ctx4.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
    ctx4.fillRect(x, 24, 1, 60)
  }
  for(let x=0; x<c4.width; x+=px){
    let g = 255
    
    if(!avg){
      g = Math.sin((2*Math.PI*(x + px*0.5))/s) >= 0 ? 0 : 255
    } else {
      let sum = 0
      for(let i=0; i<16; i++){
        sum += Math.sin((2*Math.PI*(x + (i+0.5)*(px/16)))/s) >= 0 ? 0 : 255
      }
      g = Math.round(sum / 16)
    }
    ctx4.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'
    ctx4.fillRect(x, 116, px, 68)
  }

  if(s < px * 1.5) broke = true
  if(broke && avg){
    document.getElementById('msg4').innerHTML = '<span class="ok">Averaging blends away the fake stripes. Next stage unlocked.</span>'
    showStage(5)
  } else if(broke) {
    document.getElementById('msg4').innerHTML = '<span class="bad">Fake bars appeared. Now click Area averaging to soften them.</span>'
  }
}
document.getElementById('aaOff').onclick = function(){
  avg = false
  document.getElementById('aaOff').classList.add('active')
  document.getElementById('aaOn').classList.remove('active')
  draw4()
}
document.getElementById('aaOn').onclick = function(){
  avg = true
  
  document.getElementById('aaOn').classList.add('active')
  document.getElementById('aaOff').classList.remove('active')
  draw4()
}
stripeEl.oninput = draw4
pxEl.oninput = draw4

var c5 = document.getElementById('c5')
var ctx5 = c5.getContext('2d')
let shiftEl = document.getElementById('shift')
let target = 4.2

function draw5(){
  let guess = parseFloat(shiftEl.value)
  document.getElementById('vShift').textContent = guess.toFixed(1)
  let net = guess - target
  let pA = 10, pB = 10.6
  ctx5.clearRect(0, 0, c5.width, c5.height)
  
  for(let x=0; x<c5.width; x++){
    let a = (x % pA) < pA/2
    let b = (((x - net) % pB) + pB) % pB < pB/2
    if(a || b){
      ctx5.fillStyle = (a && b) ? '#000' : '#666'
      ctx5.fillRect(x, 18, 1, 124)
    }
  }
  ctx5.fillStyle = '#d00'
  ctx5.fillRect(c5.width/2 - 1, 0, 2, c5.height)
}
shiftEl.oninput = draw5
document.getElementById('chkBtn').onclick = () => {
  let err = Math.abs(parseFloat(shiftEl.value) - target)
  let m = document.getElementById('msg5')
  if(err <= 0.35){
    m.innerHTML = '<span class="ok">Spot on. You were within ' + err.toFixed(1) + ' px of the hidden target. Final sandbox unlocked.</span>'
    showStage(6)
  } else {
    m.innerHTML = '<span class="bad">Off by ' + err.toFixed(1) + ' px. Keep sliding until the bright band sits on the red line.</span>'
  }
}
document.getElementById('newBtn').onclick = () => {
  target = Math.round((Math.random()*14 - 7)*10)/10
  shiftEl.value = 0
  document.getElementById('msg5').textContent = ''
  draw5()
}



var c6 = document.getElementById('c6')
var ctx6 = c6.getContext('2d')
let angC = document.getElementById('angC')
let angM = document.getElementById('angM')
let angK = document.getElementById('angK')
let spEl = document.getElementById('sp')

function drawDots(deg, sp, col){
  let diag = Math.hypot(c6.width, c6.height) + 40
  ctx6.save()
  ctx6.translate(c6.width/2, c6.height/2)
  ctx6.rotate(deg * Math.PI/180)
  ctx6.fillStyle = col
  let r = sp * 0.24
  for(let y=-diag/2; y<=diag/2; y+=sp){
    for(let x=-diag/2; x<=diag/2; x+=sp){
      ctx6.beginPath()
      ctx6.arc(x, y, r, 0, Math.PI*2)
      ctx6.fill()
    }
  }
  ctx6.restore()
}

function diff90(a, b){
  let d = Math.abs(a - b) % 90
  return Math.min(d, 90 - d)
}



function draw6(){
  let C = parseInt(angC.value, 10)
  let M = parseInt(angM.value, 10)
  let K = parseInt(angK.value, 10)
  let sp = parseInt(spEl.value, 10)

  
  document.getElementById('vC').textContent = C
  document.getElementById('vM').textContent = M
  document.getElementById('vK').textContent = K
  document.getElementById('vSp').textContent = sp

  ctx6.clearRect(0, 0, c6.width, c6.height)

  
  ctx6.globalCompositeOperation = 'multiply'
  drawDots(C, sp, 'rgba(0,180,235,0.9)')
  drawDots(M, sp, 'rgba(225,0,130,0.9)')
  drawDots(K, sp, 'rgba(20,20,20,0.85)')
  ctx6.globalCompositeOperation = 'source-over'

  let sep = Math.min(diff90(C, M), diff90(C, K), diff90(M, K))
  let st = document.getElementById('msg6')
  if(sep >= 25){
    st.innerHTML = 'Smallest gap between inks is ' + sep + ' degrees. <span class="ok">Clean rosette, ready for print.</span>'
    
  } else {
    st.innerHTML = 'Smallest gap between inks is ' + sep + ' degrees. <span class="bad">The dots are clashing. Keep them at least 25 degrees apart.</span>'
  }
}
document.getElementById('badBtn').onclick = () => { angC.value=10; angM.value=18; angK.value=45; draw6() }

document.getElementById('goodBtn').onclick = () => { angC.value=15; angM.value=75; angK.value=45; draw6() }
angC.oninput = draw6
angM.oninput = draw6

angK.oninput = draw6
spEl.oninput = draw6

draw1()
draw2()
draw3()
draw4()
draw5()
draw6()
