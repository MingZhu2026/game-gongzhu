'use strict';
const CPU=((g)=>{
  const {suit,rank,ten,ace,sheep,pig,random,cards,bySeat,shuffle,special,seats,scores,tally,legal,winner,sum}=g;
  const pick=(a,r)=>a[Math.floor(a.length*r())];
  const rng=v=>random(JSON.stringify([v.hand,v.s,v.n,v.shown,v.led,v.pile,v.taken,v.enter]));
  function expose(v,level=2){
    const r=rng(v),h=v.hand,eligible=h.filter(c=>special.includes(c));
    const chase=Math.max(...v.enter)-v.enter[v.s]>v.limit*.36;
    const choice=eligible.filter(c=>{
      if(level===0)return r()<.5;
      if(level===1&&r()<.27)return r()<.5;
      const same=h.filter(x=>suit(x)===suit(c)),len=same.length;
      const crowns=h.filter(x=>rank(x)>=13).length;
      if(c===pig)return len>=(chase?4:5)&&same.filter(x=>x<c).length>=3;
      if(c===sheep)return same.some(x=>x>=24)||len>=5||chase;
      if(c===ace)return (len>=6&&same.includes(50)&&crowns>=3)||len<=2||chase;
      return (h.includes(sheep)&&h.includes(25))||crowns<=1||len===1||chase;
    });
    return {choice,reason:chase?'chase':'exposure'};
  }
  function base(v,c){
    const {hand:h,pile:p,s,shown,taken}=v, n=rank(c), led=p.length?suit(p[0].c):suit(c);
    const same=led===suit(c),top=p.length?winner(p):null;
    const wins=!top||(same&&c>top.c),last=p.length===3;
    const live=x=>!taken.some(a=>a.includes(x))&&!p.some(a=>a.c===x);
    const risk=c===pig?155:c===sheep?-110:c===ten?32:c>=39?-g.heart(c)+4:suit(c)===2&&n>12&&live(pig)?50:0;
    const mine=taken[s], red=mine.filter(x=>x>=39).length;
    const sweep=red>=4&&!taken.some((a,i)=>i!==s&&a.some(x=>x>=39));
    const control=h.filter(x=>x>=48).length;
    if(!p.length){
      const count=h.filter(x=>suit(x)===led).length;
      if(sweep&&led===3)return 32+n;
      if(c===sheep)return n===Math.max(...h.filter(x=>suit(x)===1).map(rank))&&v.led.filter(x=>x===1).length>=2?6:-55;
      if(c===pig||c===ten)return -risk;
      if(led===1&&live(sheep)&&n>=13&&h.includes(sheep))return 14;
      return -n-risk*.7+(count===1?5:0)+(led===2&&live(pig)&&!h.includes(pig)?6:0)+(led===3&&control>=3?3:0);
    }
    const loot=p.map(x=>x.c).concat(c).filter(scores);
    if(!wins){
      const target=taken[top.s];
      const feeding=target.filter(x=>x>=39).length>=5&&!taken.some((a,i)=>i!==top.s&&a.some(x=>x>=39));
      return n+(!same?4:0)+risk*(shown.includes(c)?1.6:1)-
        (c>=39&&(feeding||sweep)?80:0)-(c===ten&&target.includes(sheep)&&!target.includes(pig)?105:0);
    }
    let gain=tally(mine.concat(loot),shown,v.grand).total-tally(mine,shown,v.grand).total;
    if(sweep&&loot.some(x=>x>=39))gain+=95;
    if(!last&&c===sheep)gain-=74;
    if(!last&&c===ten)gain-=54;
    if(!last&&led===2&&n>12&&live(pig))gain-=60;
    if(last)return gain+n-(h.length>2?4:0);
    return gain+(gain>0?n:-n)-6;
  }
  function medium(v,r){
    if(v.moves.length===1)return v.moves[0];
    let best=-Infinity,move;
    for(const c of v.moves){
      const val=base(v,c)+r()*2;
      if(val>best){best=val;move=c}
    }
    return move;
  }
  function evidence(v){
    const voids=bySeat(()=>new Set()),spent=new Set(v.hand);
    for(const plays of [...v.tricks.map(t=>t.plays),v.pile]){
      for(const {s,c} of plays){
        spent.add(c);
        if(suit(c)!==suit(plays[0].c))voids[s].add(suit(plays[0].c));
      }
    }
    const owners=bySeat(i=>v.exposures[i].filter(c=>!spent.has(c)));
    const unseen=cards.filter(c=>!spent.has(c)&&!v.shown.includes(c));
    const capacity=bySeat(i=>i===v.s?0:13-v.tricks.length-Number(v.pile.some(p=>p.s===i))-owners[i].length);
    const candidates=bySeat(u=>seats.filter(i=>capacity[i]&&!voids[i].has(u)));
    return {unseen,owners,capacity,candidates};
  }
  // Sample hypothetical distributions constrained by exposed cards and failure to follow suit.
  function sample(v,e,r){
    const order=shuffle(e.unseen.slice(),r).sort((a,b)=>e.candidates[suit(a)].length-e.candidates[suit(b)].length);
    const room=e.capacity.slice(), hands=bySeat(i=>i===v.s?v.hand.slice():e.owners[i].slice());
    for(const c of order){
      const options=e.candidates[suit(c)],total=sum(options.map(i=>room[i]));
      if(!total)return null;
      let ticket=r()*total;
      for(const i of options)if((ticket-=room[i])<0){room[i]--;hands[i].push(c);break}
    }
    return hands;
  }
  function rollout(v,hands,first,r){
    const {shown,grand,limit,enter}=v, h=hands.map(a=>a.slice()),taken=v.taken.map(a=>a.slice()),led=v.led.slice();
    let pile=v.pile.slice(),s=v.s,c=first;
    while(true){
      h[s].splice(h[s].indexOf(c),1);
      pile.push({s,c});s=(s+1)%4;
      if(pile.length===4){
        s=winner(pile).s;taken[s].push(...pile.map(x=>x.c));led.push(suit(pile[0].c));pile=[];
        if(!h[s].length)break;
      }
      const moves=legal(h[s],pile,shown,led,false);
      c=medium({s,hand:h[s],moves,shown,led,pile,taken,grand},r);
    }
    const finals=bySeat(i=>enter[i]+tally(taken[i],shown,grand).total);
    const us=finals[v.s],others=finals.filter((_,i)=>i!==v.s);
    const won=g.result(finals,limit);
    const gap=us-Math.max(...others);
    const utility=.56*gap+.44*(us-sum(others)/3);
    const scale=Math.min(400,Math.max(120,limit*.42));
    return won.length?(won.includes(v.s)?scale*2/won.length:-scale*1.6)+.08*utility:
      scale*Math.tanh(utility/scale);
  }
  function play(v,level=2){
    const r=rng(v),a=v.moves;
    if(!a.length)throw Error('No legal action');
    if(a.length===1)return {choice:a[0],reason:'forced'};
    if(level===0)return {choice:pick(a,r)};
    if(level===1)return {choice:r()<.18?pick(a,r):medium(v,r)};
    const e=evidence(v),values=a.map(()=>0);
    let samples=0;
    const rounds=v.hand.length<=6?22:10;
    for(let k=0;k<rounds*3&&samples<rounds;k++){
      const h=sample(v,e,r);
      if(!h)continue;
      const seed=String(r());
      for(let i=0;i<a.length;i++)values[i]+=rollout(v,h,a[i],random(seed));
      samples++;
    }
    const weights=a.map((c,i)=>values[i]/Math.max(samples,1)+Math.max(-90,Math.min(90,base(v,c)))*.38);
    const choice=a[weights.indexOf(Math.max(...weights))];
    const takes=!v.pile.length||winner(v.pile.concat({s:v.s,c:choice})).s===v.s;
    const reason=!v.pile.length?(rank(choice)<=8?'low':'lead'):
      !takes?(scores(choice)&&choice!==sheep?'dump':'under'):
      v.pile.some(p=>p.c===sheep)||choice===sheep?'sheep':'take';
    return {choice,reason};
  }
  const reveal=(m,human)=>g.commit(m.deals.at(-1),bySeat(i=>i===0&&human!==undefined?human:expose(g.view(m,i),m.options.levels[i]).choice));
  function step(m){
    const d=m.deals.at(-1);
    if(d.totals)return g.next(m);
    if(!d.exposures)return reveal(m);
    return g.play(m,d.turn,play(g.view(m,d.turn),m.options.levels[d.turn]).choice);
  }
  return {expose,play,step,reveal};
})(typeof module!=='undefined'?require('./engine.js'):Game);
if(typeof module!=='undefined')module.exports=CPU;
