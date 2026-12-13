'use strict';
const Game=(()=>{
  const cards=Array.from({length:52},(_,i)=>i), seats=[0,1,2,3], version='1.0';
  const suit=c=>Math.floor(c/13), rank=c=>c%13+2, pip=c=>'♣♦♠♥'[suit(c)], name=c=>('23456789TJQKA'[c%13].replace('T','10'))+pip(c);
  const pig=36,sheep=22,ace=51,ten=8,special=[pig,sheep,ace,ten];
  const scores=c=>c>=39||special.includes(c);
  const heart=c=>-[0,0,0,10,10,10,10,10,10,20,30,40,50][c-39];
  const bySeat=fn=>seats.map(fn), sum=a=>a.reduce((x,y)=>x+y,0);
  function random(seed){
    let h=2166136261;
    for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);
    return ()=>{
      h=(h+0x6D2B79F5)|0;
      let t=Math.imul(h^h>>>15,1|h);
      t=t+Math.imul(t^t>>>7,61|t)^t;
      return ((t^t>>>14)>>>0)/4294967296;
    }
  }
  function shuffle(pool,rng){
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    return pool;
  }
  function hands(seed,n){
    const deck=shuffle(cards.slice(),random(JSON.stringify([version,String(seed),n])));
    return bySeat(s=>deck.filter((_,i)=>i%4===s).sort((a,b)=>a-b));
  }
  function tally(taken,shown=[],grand=false){
    const points=taken.filter(scores), hearts=points.filter(c=>c>=39);
    const full=hearts.length===13, sweep=grand&&points.length===16;
    const factor=c=>shown.includes(c)?2:1;
    const red=(full?200:sum(hearts.map(heart)))*factor(ace);
    const black=points.includes(pig)?(sweep?100:-100)*factor(pig):0;
    const diamond=points.includes(sheep)?100*factor(sheep):0;
    const sub=red+black+diamond, transform=points.includes(ten);
    const alone=transform&&points.length===1?50*factor(ten):0;
    const mult=transform&&!alone?2*factor(ten):1;
    return {points,full,sweep,red,black,diamond,sub,alone,mult,total:alone||sub*mult};
  }
  function result(totals,limit){
    const top=Math.max(...totals);
    return totals.some(x=>Math.abs(x)>=limit)?seats.filter(s=>totals[s]===top):[];
  }
  function start(options,seed,n=1,enter=[0,0,0,0],leader=null){
    if(!Number.isFinite(options.limit)||options.limit<=0)throw Error('Invalid limit');
    const m={version,options:structuredClone(options),seed:String(seed),simulated:[!!options.auto,true,true,true],deals:[],winners:[]};
    next(m,n,enter,leader);
    return m;
  }
  function next(m,n,enter,leader){
    const last=m.deals.at(-1);
    if(last){
      if(!last.totals||m.winners.length)return false;
      n=last.n+1;enter=last.totals;leader=last.taken.findIndex(a=>a.includes(pig));
    }
    const h=hands(m.seed,n);
    if(n===1)leader=h.findIndex(a=>a.includes(0));
    if(!seats.includes(leader))throw Error('Missing opening leader');
    m.deals.push({n,enter:enter.slice(),leader,hand:h,turn:leader,exposures:m.options.expose?null:bySeat(()=>[]),
      shown:[],led:[],tricks:[],pile:[],taken:bySeat(()=>[])});
    return true;
  }
  function commit(d,choices){
    if(d.exposures!==null||!Array.isArray(choices)||choices.length!==4||
       !seats.every(s=>Array.isArray(choices[s])&&new Set(choices[s]).size===choices[s].length&&choices[s].every(c=>special.includes(c)&&d.hand[s].includes(c))))return false;
    d.exposures=bySeat(s=>choices[s].slice());
    d.shown=choices.flat();
    return true;
  }
  function legal(hand,pile,shown,led,opening){
    if(opening)return hand.includes(0)?[0]:[];
    let moves=hand.slice();
    if(pile.length){
      moves=moves.filter(c=>suit(c)===suit(pile[0].c));
      if(!moves.length)return hand.slice();
    }
    return moves.filter(c=>!shown.includes(c)||led.includes(suit(c))||moves.every(x=>x===c||suit(x)!==suit(c)));
  }
  const winner=pile=>pile.reduce((a,b)=>suit(b.c)===suit(a.c)&&b.c>a.c?b:a);
  const opening=d=>d.n===1&&!d.pile.length&&!d.tricks.length;
  const allowed=(d,s)=>d.exposures&&!d.totals&&d.turn===s?legal(d.hand[s],d.pile,d.shown,d.led,opening(d)):[];
  function play(m,s,c){
    const d=m.deals.at(-1);
    if(!allowed(d,s).includes(c))return false;
    d.hand[s].splice(d.hand[s].indexOf(c),1);
    d.pile.push({s,c});
    d.turn=(s+1)%4;
    if(d.pile.length===4){
      d.turn=winner(d.pile).s;
      d.taken[d.turn].push(...d.pile.map(x=>x.c));
      d.tricks.push({plays:d.pile,win:d.turn});
      d.led.push(suit(d.pile[0].c));d.pile=[];
      if(d.tricks.length===13){
        d.lines=bySeat(i=>tally(d.taken[i],d.shown,m.options.grand));
        d.totals=bySeat(i=>d.enter[i]+d.lines[i].total);
        m.winners=result(d.totals,m.options.limit);
      }
    }
    return true;
  }
  // Strategy inputs contain no deal generator, replay object or other private hands.
  function view(m,s){
    const d=m.deals.at(-1);
    const {n,enter,leader,turn,exposures,shown,led,tricks,pile,taken}=d;
    return structuredClone({n,enter,leader,turn,exposures,shown,led,tricks,pile,taken,s,hand:d.hand[s],
      grand:m.options.grand,limit:m.options.limit,moves:allowed(d,s)});
  }
  // Build an independent position using only the recorded sequence.
  function seek(m,index,count){
    const source=m.deals[index];
    const replay=start(m.options,m.seed,source.n,source.enter,source.leader);
    const d=replay.deals[0];
    if(count>=0&&source.exposures&&m.options.expose)commit(d,source.exposures);
    const seq=source.tricks.flatMap(t=>t.plays).concat(source.pile);
    for(const p of seq.slice(0,Math.max(count,0)))if(!play(replay,p.s,p.c))throw Error('Replay mismatch');
    return replay;
  }
  return {cards,seats,version,suit,rank,pip,name,pig,sheep,ace,ten,special,scores,heart,bySeat,sum,random,shuffle,hands,tally,result,start,next,commit,legal,winner,allowed,play,view,seek};
})();
if(typeof module!=='undefined')module.exports=Game;
