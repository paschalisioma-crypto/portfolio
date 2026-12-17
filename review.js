function reviewPlayer(host,title,steps,render,credit){
 const box=document.createElement('div')
 box.className='review'
 box.setAttribute('role','group')
 box.setAttribute('aria-label',title)
 box.innerHTML='<div class="review-head"><strong></strong><span></span></div><div class="review-line"><button type="button">Play</button><input type="range" min="0" value="0" step="1"><button type="button" aria-label="Previous step">←</button><button type="button" aria-label="Next step">→</button></div><div class="review-note"></div><details><summary>Source &amp; method</summary><div></div></details>'
 host.append(box)
 box.querySelector('strong').textContent=title
 box.querySelector('details div').textContent=credit
 const [play,prev,next]=box.querySelectorAll('button'),scrub=box.querySelector('input'),note=box.querySelector('.review-note')
 scrub.max=steps.length-1
 scrub.setAttribute('aria-label',title+' step')
 let i=-1,timer=null
 function stop(){clearInterval(timer);timer=null;play.textContent=i===steps.length-1?'Replay':i<0?'Play':'Resume'}
 function show(j){
  i=j;scrub.value=j;scrub.setAttribute('aria-valuetext',steps[j])
  box.querySelector('span').textContent=(j+1)+' / '+steps.length
  note.textContent=steps[j]
  prev.disabled=j===0;next.disabled=j===steps.length-1
  render(j)
  if(j===steps.length-1||!timer)stop()
 }
 function reset(){i=-1;stop();scrub.value=0;scrub.removeAttribute('aria-valuetext');prev.disabled=true;next.disabled=false;box.querySelector('span').textContent=steps.length+' steps';note.textContent=steps[0]+' → '+steps[steps.length-1]}
 play.onclick=()=>{
  if(timer)return stop()
  document.dispatchEvent(new Event('reviewpause'))
  timer=setInterval(()=>show(i+1),2200)
  play.textContent='Pause'
  if(i<0||i===steps.length-1)show(0)
 }
 scrub.oninput=()=>{stop();show(+scrub.value)}
 prev.onclick=()=>{stop();show(Math.max(0,i-1))}
 next.onclick=()=>{stop();show(Math.min(steps.length-1,i+1))}
 const hide=()=>{if(document.hidden)stop()}
 document.addEventListener('visibilitychange',hide)
 document.addEventListener('reviewpause',stop)
 reset()
 return {reset,stop,destroy(){stop();document.removeEventListener('reviewpause',stop);document.removeEventListener('visibilitychange',hide);box.remove()}}
}