const regions={"p":["Setting and water","Cap and metal collar","Glass and shoulders","Amber and lettering"],"c":["Sky and waterfront","Canopy and structure","Glazing and galleries","Plaza and reflections"],"b":["Neutral fill","Forehead highlights","Cheek texture","Nose and lower face"],"o":["Carved door","Stone and tiles","Step and wheel shadows","Bag and paving"]}
const projects={
p:['Fragrance','Luxury product advertising','ORI in bloom','A clear bottle on grey becomes the centre of a hibiscus campaign. The hardest part is the empty glass above the liquid. It has to show the same burgundy as the space around it.',.65,.47,'Separate the ribbed cap from the bevelled glass. Keep the water and hibiscus behind the bottle’s outline.','The central mask controls the amber reservoir and lettering. The shoulder mask carries the dark setting through the clear glass.','Follow the fill line across the bevels, then check that the gold lettering stays legible against the amber liquid.'],
c:['Architecture','Architectural compositing','Lagoon, after six','An abandoned waterfront hall becomes an evening gallery in an imagined future Lagos. The sweep of the old roof sets the perspective for the new skyline.',.65,.65,'Follow the upper roofline and the silhouette of the last column to separate the building from the lagoon.','The gallery windows carry the warm light. A separate plaza layer repeats it below the visitors and planters.','Switch off the plaza. Look at how the change in reflected light affects the weight of the whole building. This is a speculative visualisation.'],
b:['Portrait','Editorial retouching','Cobalt','A green light spills across the temple and cheek. The aim is to bring back warmth without losing the contrast between platinum curls and the blue collar.',.59,.46,'A broad, soft selection follows the spill on the left. It extends into the hair where individual curls pick up the green light.','Separate masks control the forehead, cheek and lower face. The orange background and most of the jacket stay outside the edit.','Compare the fine detail around the eyes and cheek. The green cast fades while the catchlights remain distinct.'],
o:['Object removal','Reconstruction & cleanup','The courtyard','Removing the bin exposes a harder problem. The carving, tiled wall and checkerboard pavement all have to continue through the space it occupied.',.63,.75,'Use the opposite door panel as a reference for the missing carving. Keep the vertical stone edge separate from the wood.','Follow the bin’s shadow beyond its outline. The blue bag and pavement have a separate mask so the step can be checked independently.','Trace the tile repeat and the joints between the steps. Switch to Difference to see how much of the original facade remains untouched.']
}
const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),W=1536,H=1024
const temp=document.createElement('canvas');temp.width=W;temp.height=H
const tool=temp.getContext('2d',{willReadFrequently:true})
let key,assets,serial=0,mode=0,mask=-1,active=[],result,source
const modes=['Compare','Before','After','Detail ×3','Difference']
function button(t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;return b}
function load(url){let img=new Image();img.src='studio/'+url;return img.decode().then(()=>img)}
function pixels(img){tool.drawImage(img,0,0);return tool.getImageData(0,0,W,H)}
function combine(){
 if(!assets)return
 const out=new ImageData(new Uint8ClampedArray(source.data),W,H),x=out.data,y=assets.alt.data
 for(let m=0;m<4;m++)if(active[m]){
 const arr=assets.masks[m].data
 for(let j=0;j<x.length;j+=4){let a=arr[j]/255;if(a===0)continue
 for(let c=j;c<j+3;c++)x[c]=Math.round(x[c]*(1-a)+y[c]*a)}
 }
 tool.putImageData(out,0,0);result=temp
}
function draw(){
 if(!assets)return
 const raw=assets.raw
 ctx.globalCompositeOperation='source-over';ctx.drawImage(raw,0,0)
 if(mask>=0)ctx.drawImage(assets.images[mask],0,0)
 else if(mode===0){
 let x=Math.round(W*$('#slider').value/100)
 $('#divider').style.left=$('#slider').value+'%'
 ctx.save();ctx.beginPath();ctx.rect(x,0,W-x,H);ctx.clip();ctx.drawImage(result,0,0);ctx.restore()
 }else if(mode===3){
 let [x,y]=projects[key].slice(4,6);ctx.drawImage(result,W*(x-1/6),H*(y-1/6),W/3,H/3,0,0,W,H)
 }else if(mode!==1){
 if(mode===4)ctx.globalCompositeOperation='difference'
 ctx.drawImage(result,0,0);ctx.globalCompositeOperation='source-over'
 }
}
function view(i,m=-1){
 mode=i;mask=m
 $('#slider').hidden=$('#divider').hidden=i!==0||m>=0
 $('#caption').textContent=m>=0?'Mask · '+regions[key][m]+' — white reveals the edit.':['Drag the divider. Source on the left, active layers on the right.','Original source','Composite using the enabled layers','Threefold enlargement of the active composite','Absolute difference from the source. Black pixels are unchanged in this preview.'][i]
 document.querySelectorAll('#modes button').forEach((b,j)=>b.setAttribute('aria-pressed',m<0&&i===j))
 document.querySelectorAll('.layer button').forEach((b,j)=>b.setAttribute('aria-pressed',m===3-j))
 draw()
}
function reset(){
 active=[true,true,true,true];$('#slider').value=key==='o'?55:30
 document.querySelectorAll('#list input').forEach(b=>b.checked=true)
 combine();view(0)
}
const techniques={
p:['PSD layer masks separate the ribbed cap, glass, amber liquid and background. Toggle Glass and shoulders to see the burgundy setting through the bottle.','Trace the hard edges with the Pen Tool. Load the glass mask as a selection, then add a Curves adjustment layer to lift the highlights. Restrict a Screen blend to the brightest droplets so the lettering stays crisp.'],
c:['Four masked layers separate the skyline, concrete shell, galleries and plaza. The Difference view reveals where the new glazing meets the original roofline.','Use Perspective Warp to align the glazing with the columns. Apply a clipped Curves adjustment to the windows and use a gradient mask to soften the reflected lights across the paving.'],
b:['Soft-edged masks isolate the coloured spill, forehead, cheek and lower face. Compare the cheek mask with the wider selection around the hairline.','Use a local Camera Raw tint adjustment to counter the green spill. On a separate layer, sample nearby skin with the Healing Brush. Use two masked Curves layers to dodge and burn while keeping texture visible.'],
o:['Separate masks cover the carved door, stonework, step and pavement. Toggle the paving layer to see how far the shadow extends beyond the bag.','Use Content-Aware Fill for the rough opening. Set a plane in Vanishing Point for the pavement, then use the Clone Stamp on a new layer to match the tile joints. Check the edges of the step at full size.']
}
let replay
function mountReplay(k){
 const steps=['Source']
 regions[k].forEach((name,j)=>steps.push('Mask · '+name,'0'+(j+1)+' · '+name))
 replay=reviewPlayer($('#playback'),'Behind the edit',steps,i=>{
  active=regions[k].map((_,j)=>j<Math.floor(i/2))
  document.querySelectorAll('#list input').forEach((b,n)=>b.checked=active[3-n])
  combine()
  if(i%2)view(2,(i-1)/2)
  else view(i===0?1:2)
 },'The PSD contains a base image and four masked copies of a second image. This replay applies the saved masks in layer order to web previews. White reveals the alternate image, black retains the previous composite and grey blends the two. The sequence reconstructs the layer stack, not individual brush strokes.')
}
for(const target of ['#modes','#list','#reset','#slider']){
 $(target).addEventListener(target==='#slider'?'input':'click',()=>replay?.reset())
}
async function openStudy(k){
 replay?.destroy();replay=null
 let request=++serial;key=k;assets=null
 $('#status').textContent='';$('#viewer').classList.add('pending');$('#cover').src='studio/'+k+'2.webp';ctx.clearRect(0,0,W,H)
 let [short,type,title,brief]=projects[k]
 $('#type').textContent=type;$('#title').textContent=title;$('#brief').textContent=brief;$('#full').href='studio/'+k+'2.webp'
 document.querySelectorAll('.projects button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===k))
 $('#notes').innerHTML=projects[k].slice(6).map((v,i)=>'<div><h3>'+['Selection','Layer decisions','Quality check'][i]+'</h3><p>'+v+'</p></div>').join('')
 $('#method').textContent=techniques[k][0]
 $('#ps').textContent=techniques[k][1]
 $('#role').textContent={
 p:'I wanted the gold lettering to remain legible through the water and reflected light. Compare the original packshot with the hibiscus composition at the liquid line.',
 c:'I kept the curved roof as the visual anchor for an imagined Lagos gallery. The original hall and the waterfront concept share the same viewpoint.',
 b:'My priority was to soften the green spill in the portrait while keeping the curls and catchlights distinct.',
 o:'My brief was to clear the doorway and keep the tile pattern intact. The source shows why removing the shadow matters as much as removing the bin.'
 }[k]
 $('#cover').alt=title+' — finished study'
 $('#list').replaceChildren()
 for(let i=3;i>=0;i--){
 const row=document.createElement('div');row.className='layer';row.innerHTML='<label><input type="checkbox">'+regions[k][i]+'</label>'
 row.querySelector('input').onchange=e=>{active[i]=e.target.checked;combine();view(2)}
 let b=button('Mask',()=>mask===i?view(2):view(2,i));b.setAttribute('aria-label','Show mask for '+regions[k][i]);row.append(b);$('#list').append(row)
 }
 reset()
 try{
 const [raw,alternate,...images]=await Promise.all([load(k+'0.webp'),load(k+'1.webp'),...[0,1,2,3].map(j=>load(k+j+'mask.png'))])
 if(request!==serial)return
 source=pixels(raw);assets={raw,alt:pixels(alternate),images,masks:images.map(pixels)}
 combine();draw();mountReplay(k);$('#viewer').classList.remove('pending');$('#status').textContent=''
 }catch(e){if(request===serial)$('#status').textContent='Select the study again to reload its images.'}
}
for(const [i,k] of Object.keys(projects).entries()){
 let b=button('',()=>{history.replaceState(null,'','#study-'+k);openStudy(k)})
 b.dataset.id=k;b.innerHTML='<img alt="" src="studio/'+k+'2.webp"><span>0'+(i+1)+'</span>'+projects[k][0];$('.projects').append(b)
}
modes.forEach((m,i)=>$('#modes').insertBefore(button(m,()=>view(i)),$('#full')))
$('#slider').oninput=draw;$('#reset').onclick=reset
openStudy(/^#study-[pcbo]$/.test(location.hash)?location.hash.slice(-1):'p')
