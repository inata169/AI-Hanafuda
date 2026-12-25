const months='松 梅 桜 藤 菖蒲 牡丹 萩 芒 菊 紅葉 柳 桐'.split(' ')
const lights=[0,8,28,40,44], animals=[4,12,16,20,24,29,32,36,41], red=[1,5,9], blue=[21,33,37], ribbons=[...red,...blue,13,17,25,42]
const type=c=>lights.includes(c)?'光':animals.includes(c)?'タネ':ribbons.includes(c)?'短冊':'カス'
const month=c=>c>>2
const title=c=>(month(c)+1)+'月・'+months[month(c)]+'（'+type(c)+'）'
function yaku(cards){
 const count=set=>set.filter(c=>cards.includes(c)).length
 const n=count(lights),rain=cards.includes(40),out=[]
 function add(name,v){if(v>0)out.push([name,v])}
 if(n===5)add('五光',10)
 else if(n===4)add(rain?'雨四光':'四光',rain?7:8)
 else if(n===3&&!rain)add('三光',5)
 if(count([20,24,36])===3)add('猪鹿蝶',5)
 if(count(red)===3)add('赤短',5)
 if(count(blue)===3)add('青短',5)
 if(count([8,32])===2)add('花見で一杯',5)
 if(count([28,32])===2)add('月見で一杯',5)
 add('タネ',count(animals)-4)
 add('タン',count(ribbons)-4)
 add('カス',cards.filter(c=>type(c)==='カス'||c===32).length-9)
 return out
}
const points=cards=>yaku(cards).reduce((v,x)=>v+x[1],0)
const face=c=>'<img src="cards/'+c+'.svg" alt="'+title(c)+'" title="'+title(c)+'">'
const back='<span class="back"></span>'
let hands,field,deck,won,turn,stage,pending,called,scores=[0,0],roundNo=1,enabled=true,ctx
function beep(){
 if(!enabled||!window.AudioContext)return
 ctx??=new AudioContext()
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=520
 g.gain.setValueAtTime(.1,ctx.currentTime)
 g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.08)
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.09)
}
function audioIcon(){
 sound.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><path fill="currentColor" d="M2 9h4l5-4v14l-5-4H2Z"/><path d="'+(enabled?'M15 8q4 4 0 8M18 4q8 8 0 16':'M15 9l6 6m0-6-6 6')+'"/></svg>'
 sound.setAttribute('aria-pressed',enabled)
}
sound.onclick=()=>{enabled=!enabled;audioIcon();beep()}
audioIcon()
function deal(){
 do{
 deck=Array.from({length:48},(_,i)=>i)
 for(let i=47;i;i--){
 const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 hands=[deck.splice(0,8).sort((a,b)=>a-b),deck.splice(0,8)]
 field=deck.splice(0,8)
 }while([field,...hands].some(row=>row.some(c=>row.filter(d=>month(d)===month(c)).length===4)))
 won=[[],[]];called=[0,0];turn=(roundNo-1)%2
 round.textContent='第'+'一二三'[roundNo-1]+'局 ／ 全三局'
 begin()
}
const matches=c=>field.filter(x=>month(x)===month(c))
function player(p){
 return '<button class="profile p'+p+'" onclick="collection('+p+')"><i></i><span>'+(p?'AI':'あなた')+'<em>'+scores[p]+' 文</em></span></button><button class="wins w'+p+'" onclick="collection('+p+')">'+(won[p].length?won[p].slice(-4).map(face).join('')+'<small>取り札 '+won[p].length+'枚 ›</small>':'')+'</button>'
}
function render(msg){
 const choosing=stage==='choose', options=choosing?matches(pending):[]
 const active=!turn&&['hand','choose'].includes(stage)&&hands[0].includes(pending)
 const cols=Math.max(4,Math.ceil(field.length/2))
 board.innerHTML=player(1)+'<section class="cpu">'+hands[1].map(()=>back).join('')+'</section><div class="deck">'+(pending!=null&&!active?face(pending):back)+'<small>山札 '+deck.length+'枚</small></div><section class="field" style="--n:'+cols+'">'+field.map(c=>'<button data-field="'+month(c)+'" '+(options.includes(c)?'class="lit" onclick="take('+c+')"':'disabled')+'>'+face(c)+'</button>').join('')+'</section><b class="line" role="status">'+msg+'</b>'+player(0)+'<section class="hand">'+hands[0].map(c=>'<button '+(active?'onclick="play('+c+')" onmouseenter="hint('+c+')" onmouseleave="hint()"':'disabled')+' class="'+(pending===c?'selected':'')+'">'+face(c)+'</button>').join('')+'</section>'
}
function hint(c){
 if(stage==='hand') document.querySelectorAll('[data-field]').forEach(el=>el.classList.toggle('lit',c!=null&&+el.dataset.field===month(c)))
}
const pause=()=>new Promise(resolve=>setTimeout(resolve,650))
function value(c){return c===32?9:lights.includes(c)?6:animals.includes(c)?4:ribbons.includes(c)?3:1}
function rating(c,t){
 const group=matches(c),gain=[c,...(group.length===3?group:[t])]
 return points([...won[1],...gain])*20+gain.reduce((s,x)=>s+value(x),0)
}
function best(c){return matches(c).sort((a,b)=>rating(c,b)-rating(c,a))[0]}
async function begin(){
 pending=null;stage='hand'
 render(turn?'AI の番です':'あなたの番です')
 if(turn){
 await pause()
 const rank=c=>matches(c).length?rating(c,best(c)):-value(c)
 play(hands[1].sort((a,b)=>rank(b)-rank(a))[0])
 }
}
async function play(c){
 pending=c
 if(turn){stage='wait';render('AI が札を出しました');await pause();take(best(c))}
 else if(matches(c).length){stage='choose';render('取る場札を選んでください')}
 else take()
}
async function take(target){
 const c=pending,fromHand=hands[turn].includes(c),same=matches(c)
 stage='wait';pending=null
 if(fromHand)hands[turn].splice(hands[turn].indexOf(c),1)
 if(!same.length)field.push(c)
 else{
 const taken=same.length===3?same:[target]
 won[turn].push(c,...taken);field=field.filter(x=>!taken.includes(x))
 }
 beep()
 if(fromHand){
 pending=deck.pop()
 render('山札から '+title(pending)+' を引きました')
 await pause()
 if(!turn&&matches(pending).length===2){stage='choose';render('取る場札を選んでください')}
 else take(best(pending))
 return
 }
 const v=points(won[turn])
 if(v>called[turn]){
 if(!hands[turn].length||turn&&(v>=3||hands[1].length<=2||called[0]))return finish(v)
 if(!turn){
 render('役ができました')
 return modal(result,'役ができました',details(0),[['上がる（'+v+'文）',()=>finish(v)],['こいこい',continueRound]])
 }
 return continueRound()
 }
 next()
}
async function continueRound(){
 called[turn]=points(won[turn]);render((turn?'AI':'あなた')+' がこいこい！');await pause();next()
}
function next(){
 turn=1-turn
 if(!hands[turn].length)finish(0)
 else begin()
}
function details(p){return yaku(won[p]).map(([name,v])=>name+'　'+v+'文').join('<br>')}
function finish(v){
 scores[turn]+=v;render('局終了')
 const last=roundNo===3
 const verdict=scores[0]===scores[1]?'引き分け':scores[0]>scores[1]?'あなたの勝ち':'AI の勝ち'
 modal(result,v?(turn?'AI':'あなた')+' の上がり':'流局',(v?details(turn):'この局は得点なし')+'<p>あなた '+scores[0]+'文　対　AI '+scores[1]+'文</p>'+(last?'最終結果　'+verdict:''),[[last?'もう一度遊ぶ':'次の局へ',()=>{if(last){roundNo=1;scores=[0,0]}else roundNo++;deal()}]])
}
function modal(el,name,html,buttons=[['閉じる',()=>{}]]){
 el.innerHTML='<h2>'+name+'</h2><div>'+html+'</div>'
 for(const [label,fn] of buttons){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{el.close();fn()};el.append(b)
 }
 el.showModal()
}
result.oncancel=e=>e.preventDefault()
function collection(p){modal(info,(p?'AI':'あなた')+'の取り札',details(p)+'<div class="list">'+(won[p].map(face).join('')||'まだありません')+'</div>')}
function guide(list=false){
 modal(info,list?'役一覧':'遊び方',list?
 [['五光 10文・四光 8文・三光 5文',[0,8,28,44,40]],['猪鹿蝶 5文',[24,36,20]],['赤短 5文',[1,5,9]],['青短 5文',blue],['花見で一杯 5文',[8,32]],['月見で一杯 5文',[28,32]]].map(([s,a])=>s+'<div class="list">'+a.map(face).join('')+'</div>').join('')+'雨（柳の光札）入りは雨四光 7文。雨入りの三光は無効。光役は最上位のみ。<p>タネ5枚・短冊5枚・カス10枚で各1文。以降1枚ごとに1文加算。盃はタネとカスの両方に数えます。</p>':
 '手札を1枚選び、同じ月の場札を選ぶと両方取れます。同じ月が3枚なら全部取れます。合う札がなければ場に出ます。<p>次に山札を1枚引き、同じ方法で取ります。候補が2枚の時だけ選んでください。絵札の月は下の早見表で確認できます。</p><p>名前を押すと取り札を確認できます。役ができたら「上がる」で得点を確定。「こいこい」で続けると、役の合計が増えるまで上がれません。先に上がった人だけが得点します。</p>先手は交代制。手札切れは流局で、全3局の合計を競います。倍付け・手役なし。<h3>月別早見表</h3>'+months.map((m,i)=>(i+1)+'月 '+m+'<div class="list">'+[0,1,2,3].map(j=>face(i*4+j)).join('')+'</div>').join('')+'<small>絵札 © Louie Mantia / <a href="https://github.com/dotty-dev/Hanafuda-Louie-Recolor">dotty-dev</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>')
}
deal()
