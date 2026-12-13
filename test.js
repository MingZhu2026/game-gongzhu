'use strict';
const assert=require('node:assert/strict'),G=require('./engine'),CPU=require('./strategy');
const {ten,pig,sheep,ace,special,cards}=G,hearts=cards.slice(39),opts={levels:[1,1,1,1],expose:true,grand:false,limit:1000,auto:true};
for(const [captures,shown,grand,total] of [
  [[ten],[ten],false,100],[[ten,39],[ten],false,0],[hearts.slice(1),[],false,-200],
  [hearts.concat(ten),[ace,ten],false,1600],[[pig,ten],[pig,ten],false,-800],
  [cards,[],false,400],[cards,[],true,800],[cards,special,true,3200],
  [[ten],[],false,50],[[ten,pig,sheep],[],false,0],[[],[],true,0],
  [[ace,50,49,48,47],[],false,-150],[hearts,[ace],false,400]
])assert.equal(G.tally(captures,shown,grand).total,total);
assert.deepEqual(G.result([-1000,40,40,25],1000),[1,2]);
assert.deepEqual(G.result([1000,1050,-1350,999],1000),[1]);
assert.deepEqual(G.result([999,-999,0,0],1000),[]);
const lead=[{s:2,c:26}];
assert.deepEqual(G.legal([pig,28,5],lead,[pig],[],false),[28]);
assert.deepEqual(G.legal([pig,28,5],[],[pig],[],false),[28,5]);
assert.deepEqual(G.legal([pig,5],lead,[pig],[],false),[pig]);
assert.deepEqual(G.legal([pig,28,ace],[{s:2,c:0}],[pig],[],false),[pig,28,ace]);
assert.deepEqual(G.legal([pig,28],lead,[pig],[2],false),[pig,28]);
assert.deepEqual(G.legal([0,ace,3],[],[],[],true),[0]);
assert.equal(G.winner(lead.concat({s:3,c:51},{s:0,c:28},{s:1,c:13})).s,0);
const first=G.start(opts,'selftest'),d=first.deals[0],copy=structuredClone(first);
assert.equal(G.play(first,d.turn,0),false);
assert.equal(G.commit(d,[[0],[],[],[]]),false);
assert.deepEqual(first,copy);
assert.ok(CPU.reveal(first));
const snap=structuredClone(first);
assert.equal(G.play(first,(d.turn+1)%4,0),false);
assert.equal(G.play(first,d.turn,1),false);
assert.deepEqual(first,snap);
const view=G.view(first,d.turn);
assert.equal(view.seed,undefined);assert.equal(view.hand.length,13);assert.deepEqual(view.moves,[0]);
let deals=0;
for(let i=0;i<24;i++){
  const options={...opts,grand:i%3===0,expose:i%2===0,limit:i<2?300:1000,levels:i<2?[2,2,2,2]:[0,1,0,1]};
  const m=G.start(options,'match-'+i),repeat=G.start(options,'match-'+i);
  let n=0;
  while(!m.winners.length){
    assert.ok(CPU.step(m));assert.ok(CPU.step(repeat));assert.ok(++n<20000);
  }
  assert.deepEqual(m,repeat);
  assert.equal(G.next(m),false);
  for(const [j,x] of m.deals.entries()){
    deals++;
    assert.deepEqual(x.taken.flat().sort((a,b)=>a-b),cards);
    assert.equal(x.tricks.length,13);assert.equal(x.exposures.length,4);
    if(j)assert.equal(x.leader,m.deals[j-1].taken.findIndex(a=>a.includes(pig)));
    else assert.equal(x.tricks[0].plays[0].c,0);
    assert.deepEqual(G.seek(m,j,52).deals[0],x);
    assert.deepEqual(G.seek(m,j,0).deals[0].hand,G.hands(m.seed,x.n));
  }
}
console.log('PASS • scoring, restrictions, ties, information boundaries and deterministic replay of '+deals+' deals');
