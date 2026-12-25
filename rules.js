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
