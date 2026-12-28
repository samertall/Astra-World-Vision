'use strict';
const $=id=>document.getElementById(id);const buttons=[...document.querySelectorAll('.mode')];
const modes={discover:{title:'A richer view of the street.',insight:'A lively market scene with warm storefront lighting, pedestrians in the distance and a vehicle at the roadside. Annotations are simulated.',markers:[{x:23,y:54,title:'Vehicle',sub:'Illustrative roadside object',detail:'A vehicle is shown along the roadside. The exact category and occupancy are not verified.'},{x:77,y:40,title:'Storefront',sub:'Public environment',detail:'Warm shop lighting and signage suggest a commercial area. This is a sample scene.'},{x:56,y:70,title:'Walking area',sub:'Scene context',detail:'A path is visible through the street. This is not a navigation or safety assessment.'}]},navigate:{title:'Orient yourself in context.',insight:'The sample highlights a possible walking area and visible street features. This is a wayfinding concept, not live turn-by-turn navigation.',markers:[{x:53,y:66,title:'Walking area',sub:'Sample route context',detail:'This illustrative marker is not a live direction or clearance signal.'},{x:25,y:43,title:'Street edge',sub:'Illustrative landmark',detail:'The side of the street provides visual context, not a verified safe route.'}]},translate:{title:'Context beyond language.',insight:'The sample highlights a public storefront sign. Select the label to see an Arabic translation of “Night Market”.',markers:[{x:70,y:34,title:'Night Market',sub:'سوق ليلي',detail:'“Night Market” translates to “سوق ليلي” in Arabic. This example is prewritten.'}]},access:{title:'An audible view of the scene.',insight:'You are looking at a sample night market street, with warmly lit shops, a parked vehicle and pedestrians visible in the distance. This description is scripted, not live accessibility guidance.',markers:[{x:54,y:57,title:'Scene description',sub:'Tap to explore',detail:'A sample urban environment: lighted shops, the road, and distant anonymous pedestrians. Use the Listen button to hear the description.'}]}};
let mode='discover',source='simulation',stream=null,overlays=true,busy=false,request=0,lastDescription='',timer=null;
function status(text){$('scanStatus').textContent=text}function state(text){$('scanState').textContent=text}
function setInsight(title,description){$('insightTitle').textContent=title;$('insight').textContent=description;lastDescription=description;}
function render(){buttons.forEach(b=>{let a=b.dataset.mode===mode;b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)});$('markers').replaceChildren();if(source==='simulation'){setInsight(modes[mode].title,modes[mode].insight);if(overlays)for(const marker of modes[mode].markers){const b=document.createElement('button');b.className='marker';b.style.left=marker.x+'%';b.style.top=marker.y+'%';const t=document.createElement('strong'),sub=document.createElement('small');t.textContent=marker.title;sub.textContent=marker.sub;b.append(t,sub);b.onclick=()=>{document.querySelectorAll('.marker').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');setInsight(marker.title,marker.detail);status('Sample annotation selected.')};$('markers').append(b)}}else{setInsight('Local camera preview.','Camera frames remain on this device. Run a scene scan to measure brightness only. Live object detection, translation and route guidance are not connected.')}}
function cancelScan(){if(timer){clearTimeout(timer);timer=null;}busy=false;$('analyze').disabled=false;$('scanline').classList.remove('scanning');state('Ready')}
function stopTracks(){if(stream){for(const track of stream.getTracks())track.stop();stream=null;}$('camera').srcObject=null;$('camera').hidden=true}
function setSource(next){source=next;document.querySelector('.mode-list').hidden=next==='camera';document.querySelector('.panel-caption').hidden=next==='camera';$('cameraSource').textContent=next==='camera'?'Stop camera':'Start camera';$('simSource').classList.toggle('active',next==='simulation');$('cameraSource').classList.toggle('active',next==='camera');$('simSource').setAttribute('aria-pressed',next==='simulation');$('cameraSource').setAttribute('aria-pressed',next==='camera');$('sourceBadge').textContent=next==='camera'?'LOCAL CAMERA':'SIMULATION';$('sceneTitle').textContent=next==='camera'?'Your local camera':'Urban night market';$('sceneSubtitle').textContent=next==='camera'?'Device only · no upload':'Sample environment · illustrative';$('liveLabel').innerHTML='<i></i> '+(next==='camera'?'LOCAL PREVIEW':'SAMPLE FEED');$('privacyStatus').textContent=next==='camera'?'Camera stays on this device':'Sample imagery · no personal data';$('demoPhoto').hidden=next==='camera';$('cameraMessage').hidden=true;$('analyze').textContent=next==='camera'?'Measure frame light ✦':'Run scene scan ✦';render();}
function simulation(){request++;cancelScan();stopTracks();setSource('simulation');status('Sample scene ready.');}
async function camera(){$('filmVideo').pause();if(source==='camera'&&stream)return;const id=++request;cancelScan();status('Waiting for camera permission…');$('cameraSource').disabled=true;try{if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera requires a secure supported browser.');const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(id!==request){s.getTracks().forEach(t=>t.stop());return;}stream=s;setSource('camera');$('camera').srcObject=s;$('camera').hidden=false;await $('camera').play();if(id!==request)return;status('Local camera active.');state('Camera on');}catch(e){if(id===request){stopTracks();setSource('simulation');status(e.name==='NotAllowedError'?'Camera permission not granted. You can still use the sample.':'Camera unavailable. The sample is still ready.');}}finally{$('cameraSource').disabled=false;}}
function scan(){if(busy)return;if(source==='camera'&&(!$('camera').videoWidth||!stream)){status('Camera is not ready yet.');return;}busy=true;$('analyze').disabled=true;state('Scanning…');status(source==='simulation'?'Running illustrative scene scan…':'Measuring local frame brightness…');$('scanline').classList.remove('scanning');void $('scanline').offsetWidth;$('scanline').classList.add('scanning');timer=setTimeout(()=>{timer=null;if(source==='simulation'){render();status('Illustrative scan complete.');}else{try{const c=$('analysisCanvas'),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage($('camera'),0,0,c.width,c.height);let d=ctx.getImageData(0,0,c.width,c.height).data,sum=0;for(let i=0;i<d.length;i+=4)sum+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];let level=Math.round(sum/(d.length/4)/255*100);const label=level<30?'Low light':level>67?'Bright frame':'Moderate light';setInsight(label,`Average frame brightness: ${level}%. This is a local pixel measurement, not an AI interpretation. No footage is saved or transmitted.`);status('Local measurement complete.');}catch{status('Could not read the current frame. Try again.')}}busy=false;state('Scan complete');$('analyze').disabled=false;},950);}
buttons.forEach(b=>b.addEventListener('click',()=>{cancelScan();mode=b.dataset.mode;render();status(source==='simulation'?'Mode selected.':'Live AI mode is not connected.')}));$('simSource').onclick=simulation;$('cameraSource').onclick=()=>source==='camera'?simulation():camera();$('analyze').onclick=scan;$('overlayToggle').onclick=()=>{overlays=!overlays;$('overlayToggle').textContent=overlays?'Overlays on':'Overlays off';$('overlayToggle').setAttribute('aria-pressed',overlays);document.querySelector('.camera-hud').hidden=!overlays;$('markers').hidden=!overlays;if(source==='simulation')render();};$('speak').onclick=()=>{if(!('speechSynthesis' in window)){status('Speech synthesis is unavailable in this browser.');return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(lastDescription);utterance.rate=.88;utterance.lang='en-US';utterance.onstart=()=>status('Speaking description…');utterance.onend=()=>status('Description complete.');utterance.onerror=()=>status('Audio unavailable in this browser.');window.speechSynthesis.speak(utterance)};$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('viewport').requestFullscreen)await $('viewport').requestFullscreen();else status('Fullscreen is not supported on this browser.')}catch{status('Fullscreen unavailable.')}};
function theme(value){document.documentElement.dataset.theme=value;$('theme').textContent=value==='dark'?'☀':'☾';$('theme').setAttribute('aria-label',value==='dark'?'Switch to light theme':'Switch to dark theme');try{localStorage.setItem('astra-world-theme',value)}catch{}}let initial='dark';try{initial=localStorage.getItem('astra-world-theme')==='light'?'light':'dark'}catch{}theme(initial);$('theme').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');$('year').textContent=new Date().getFullYear();window.addEventListener('pagehide',()=>{simulation();if('speechSynthesis'in window)window.speechSynthesis.cancel()});render();
const film=$('filmVideo'), playButton=$('inlinePlay'), sound=$('sound'), message=$('playStatus');
let switched=false, loadingTimer;
function syncFilm(){
  $('watch').textContent=film.paused?'▷ Watch film':'Ⅱ Pause film';
  sound.textContent=film.muted?'Sound on':'Mute';
  playButton.hidden=!film.paused;
}
let preparing=false,localFilm;
async function retryFilm(){
  if(preparing)return;
  clearTimeout(loadingTimer);
  if(switched){
    message.textContent='Video unavailable. Tap Retry to reload.';
    playButton.hidden=false;
    playButton.textContent='↻ Retry';
    return;
  }
  switched=true;
  preparing=true;
  message.textContent='Preparing video…';
  playButton.hidden=true;
  const controller=new AbortController();
  const stop=setTimeout(()=>controller.abort(),25000);
  try{
    const response=await fetch('/assets/bangkok-mobile.mp4',{signal:controller.signal});
    if(!response.ok)throw Error();
    const blob=await response.blob();
    if(blob.size!==6733759)throw Error();
    if(localFilm)URL.revokeObjectURL(localFilm);
    localFilm=URL.createObjectURL(new Blob([blob],{type:'video/mp4'}));
    film.loop=false;film.src=localFilm;
    film.load();
    message.textContent='';
    playButton.hidden=false;
    if(!document.hidden)startFilm();
  }catch{
    message.textContent='Video unavailable. Tap Retry to reload.';
    playButton.textContent='↻ Retry';
    playButton.hidden=false;
  }finally{preparing=false;clearTimeout(stop)}
}
function startFilm(){
  if(film.error){retryFilm();return}
  film.play().catch(err=>{
    if(err.name==='NotSupportedError'&&!switched) retryFilm();
    else if(err.name!=='AbortError')syncFilm();
  });
}
playButton.onclick=()=>{
  if(switched&&(film.error||playButton.textContent.includes('Retry'))){switched=false;retryFilm();return}
  startFilm();
};
$('watch').onclick=()=>{
  if(film.paused)playButton.click();else film.pause();
  $('film').scrollIntoView({block:'center'});
};
sound.onclick=()=>{film.muted=!film.muted;if(film.paused)startFilm();syncFilm()};
film.onvolumechange=syncFilm;
film.onplaying=()=>{
  clearTimeout(loadingTimer);
  message.textContent='';
  playButton.textContent='▶ Play film';
  if(source==='camera')simulation();
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
  syncFilm();
};
film.onwaiting=()=>{
  clearTimeout(loadingTimer);
  loadingTimer=setTimeout(()=>{if(!film.paused&&film.readyState<3)retryFilm()},9000);
};
film.onpause=()=>{clearTimeout(loadingTimer);syncFilm()};
film.onerror=retryFilm;
$('speak').addEventListener('click',()=>film.pause());
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){film.pause();if(stream||$('cameraSource').disabled)simulation();}
});
syncFilm();
if(film.error)retryFilm();
else if(film.paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)startFilm();
else if(matchMedia('(prefers-reduced-motion: reduce)').matches){film.autoplay=false;film.pause()}
