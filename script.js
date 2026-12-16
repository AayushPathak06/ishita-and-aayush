(() => {
"use strict";

const STORY_PASSWORD = "26092025";
const lockScreen = document.getElementById("lockScreen");
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("storyPassword");
const lockError = document.getElementById("lockError");
const envelopeButton = document.getElementById("unlockEnvelope");

if (envelopeButton) {
  envelopeButton.addEventListener("click", () => {
    envelopeButton.classList.toggle("opened");
    passwordInput.focus();
  });
}
if (passwordForm) {
  passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const entered = passwordInput.value.trim();
    if (entered !== STORY_PASSWORD) {
      lockError.textContent = "Hmm... this little secret is meant for someone special. Try our special day again. 🙈❤️";
      passwordInput.value = "";
      passwordInput.focus();
      return;
    }
    lockError.textContent = "";
    document.body.classList.remove("is-locked");
    lockScreen.classList.add("leaving");
    window.setTimeout(() => {
      lockScreen.remove();
      document.getElementById("beginning")?.scrollIntoView({behavior:"smooth"});
    }, 780);
  });
}

const $ = id => document.getElementById(id);
$("beginBtn").addEventListener("click", () => $("beginning").scrollIntoView({behavior:"smooth"}));
$("surpriseBtn").addEventListener("click", () => {
  const panel=$("surprise"); panel.hidden=!panel.hidden;
  $("surpriseBtn").textContent=panel.hidden?"One last little surprise ✨":"Keep this little promise close ♥";
  if(!panel.hidden) panel.scrollIntoView({behavior:"smooth",block:"center"});
});

// A quiet, original piano-like ambient loop made with Web Audio. It starts only after her tap.
let ctx=null, master=null, timer=null, playing=false, step=0;
const chords=[
 [261.63,329.63,392.00,523.25],
 [220.00,261.63,329.63,440.00],
 [174.61,220.00,261.63,392.00],
 [196.00,246.94,293.66,392.00]
];
function chord(){
 if(!playing||!ctx||!master)return;
 const now=ctx.currentTime, notes=chords[step++%chords.length];
 notes.forEach((freq,i)=>{
   const osc=ctx.createOscillator(), gain=ctx.createGain(), filter=ctx.createBiquadFilter();
   osc.type=i===0?"sine":"triangle"; osc.frequency.value=freq;
   filter.type="lowpass"; filter.frequency.value=1100;
   gain.gain.setValueAtTime(.0001,now);
   gain.gain.linearRampToValueAtTime(i===0?.045:.018,now+1.1);
   gain.gain.setTargetAtTime(.0001,now+4.1,.55);
   osc.connect(filter);filter.connect(gain);gain.connect(master);
   osc.start(now);osc.stop(now+6);
 });
}
async function startMusic(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext){$("musicLabel").textContent="Audio unavailable";return}
 try{
  if(!ctx)ctx=new AudioContext();
  await ctx.resume();
  master=ctx.createGain(); master.gain.value=.7; master.connect(ctx.destination);
  playing=true; $("musicBtn").setAttribute("aria-pressed","true"); $("musicLabel").textContent="Pause our music";
  chord(); timer=setInterval(chord,4300);
 }catch(e){$("musicLabel").textContent="Tap to try music again"}
}
async function stopMusic(){
 playing=false;clearInterval(timer);timer=null;
 if(master){const old=master;master=null;try{old.gain.setTargetAtTime(.0001,ctx.currentTime,.04);setTimeout(()=>old.disconnect(),250)}catch(e){}}
 if(ctx&&ctx.state==="running"){try{await ctx.suspend()}catch(e){}}
 $("musicBtn").setAttribute("aria-pressed","false");$("musicLabel").textContent="Play our music";
}
$("musicBtn").addEventListener("click",()=>playing?stopMusic():startMusic());

// Tiny drifting hearts; kept subtle so the photographs and words stay central.
const holder=$("petals");
function petal(){
 const el=document.createElement("span");el.className="petal";el.textContent=Math.random()>.45?"♥":"✦";
 el.style.left=(Math.random()*100)+"%";el.style.animationDuration=(11+Math.random()*10)+"s";
 el.style.fontSize=(10+Math.random()*12)+"px";holder.appendChild(el);
 setTimeout(()=>el.remove(),22000);
}
for(let i=0;i<12;i++)setTimeout(petal,i*550);
setInterval(petal,1700);
})();