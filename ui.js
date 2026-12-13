'use strict';
const $=q=>document.querySelector(q),G=Game,dlg=$('dialog'),html=(q,v)=>$(q).innerHTML=v;
const key='gongzhu-v1-',read=(k,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key+k))??defaultValue}catch{return defaultValue}};
let warning=false;
const write=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{warning=true;return false}};
let cn=read('zh',navigator.language.startsWith('zh')),sound=read('sound',true),speed=read('speed',1);
const t=(a,b)=>cn?b:a,who=i=>t(['You','Rui','Bao','Yue'][i],['你','小睿','阿宝','月儿'][i]),level=i=>t(['Easy','Medium','Hard'][i],['简单','中等','困难'][i]);
const signed=n=>n>0?'+'+n:String(n).replace('-','−'),num=n=>String(n).padStart(2,'0'),esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const points=n=>`<b class="${n>0?'good':n<0?'bad':''}">${signed(n)}</b>`;
const button=(action,label,cls='ghost',ic='',attrs='')=>`<button class="${cls}" data-do="${action}" ${attrs}>${ic?icon(ic):''}${label}</button>`;
const round=(action,ic,label,cls='round')=>button(action,'',cls,ic,`aria-label="${label}" title="${label}"`);
const token=(c,lit=false)=>`<span class="token ${G.suit(c)%2?'hot':''} ${lit?'lit':''}">${lit?'✦ ':''}${G.name(c)}</span>`;
const makeSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6,'0');
let options=read('options',{limit:1000,levels:[1,1,1,1],expose:true,grand:false,auto:false}),seed=makeSeed();
let live=read('active',null),mode=live?'live':'setup',m=live||G.start(options,seed),d,selected=[],hint=null,last=false,paused=false,delay=0;
let archived=null,idx=0,pos=0,playing=false,previous=null,busy=false;
let audio=null;
function tone(kind='tap'){
  if(!sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    const seq={tap:[470],play:[225,168],reveal:[440,554,659],win:[392,523,659,784],trick:[494,659]}[kind];
    seq.forEach((hz,i)=>{
      const a=audio.currentTime+i*(kind==='play'?.035:.09),o=audio.createOscillator(),gain=audio.createGain();
      o.type=kind==='play'?'triangle':'sine';o.frequency.value=hz;gain.gain.setValueAtTime(.001,a);
      gain.gain.exponentialRampToValueAtTime(.07,a+.008);gain.gain.exponentialRampToValueAtTime(.0001,a+(kind==='play'?.09:.45));
      o.connect(gain).connect(audio.destination);o.start(a);o.stop(a+.5);
    });
  }catch{}
}
let noteTimer;
function notify(text,ms=3800){clearTimeout(noteTimer);$('#note').textContent=text;noteTimer=setTimeout(()=>$('#note').textContent='',ms)}
function persist(){
  if(!write('active',m))notify(t('Local storage full or blocked. Export your replay.','存储空间不足或被禁用，请导出回放。'));
  live=m;
}
function saveMatch(){
  const id=m.id;
  if(write('match-'+id,m)){
    const list=read('list',[]).filter(x=>x.id!==id);
    list.unshift({id,seed:m.seed,n:m.deals.length,winners:m.winners,auto:m.options.auto});
    write('list',list);
  }
}
function optionsHTML(i){
  return [0,1,2].map(j=>`<option value="${j}" ${j===i?'selected':''}>${level(j)}</option>`).join('');
}
const emotion=delta=>delta>0?'laugh':delta<0?'cry':'';
function trickMood(deal,i){
  const trick=deal.tricks.at(-1);
  if(!i||trick?.win!==i)return '';
  const cards=deal.taken[i];
  const score=cs=>G.tally(cs,deal.shown,m.options.grand).total;
  return emotion(score(cards)-score(cards.slice(0,-4)));
}
const avatar=(i,mood='')=>`<div aria-hidden="true" class="portrait ${mood}">${animal(i,mood)}</div>`;
function backs(n){
  return `<div class="back">${Array.from({length:n},(_,i)=>`<i style="--i:${i-(n-1)/2};--j:${Math.abs(i-(n-1)/2)}"></i>`).join('')}</div>`;
}
function chips(i){
  const captured=d.taken[i].filter(G.scores),red=captured.filter(c=>c>=39);
  const exposed=d.exposures?.[i].filter(c=>d.hand[i].includes(c))||[];
  return `<div class="badges">${exposed.map(c=>token(c,true)).join('')}${red.length?`<span class="token hot">♥${red.length}</span>`:''}${captured.filter(c=>c<39).map(c=>token(c)).join('')}</div>`;
}
const myTurn=()=>mode==='live'&&!m.options.auto&&!d.totals&&!last&&d.turn===0&&d.exposures;
const showing=()=>!d.exposures&&mode==='live'&&!m.options.auto;
const pileNow=()=>last?d.tricks.at(-1).plays:d.pile;
function render(fresh=false){
  clearTimeout(delay);
  d=m.deals.at(-1);
  const setup=mode==='setup',replay=mode==='replay',sc=d.totals||d.enter;
  const current=last?d.tricks.length:Math.min(13,d.tricks.length+1);
  document.documentElement.lang=cn?'zh-Hans':'en';
  const stat=setup?`${t('Target','目标')} <b>±${m.options.limit.toLocaleString()}</b><i></i>${t('Exposure','亮牌')} <b>${m.options.expose?t('On','开'):t('Off','关')}</b>`:
    `<span>${t('Deal','第')} <b>${num(d.n)}</b>${t('',' 局')}</span><i></i><span>${t('Trick','轮次')} <b>${num(current)}</b> / 13</span><i></i><b>±${m.options.limit.toLocaleString()}</b>`;
  html('header',`<div class="row brand">${animal(0)} Gongzhu <span>拱猪</span></div><div class="stat">${stat}</div>
    <nav>${button('lang',cn?'EN':'中','')}${round('sound',sound?'audio':'mute',sound?t('Mute','静音'):t('Enable sound','打开声音'))}
    ${button('rules','<span>'+t('Rules','规则')+'</span>','texted','book',`aria-label="${t('Rules','规则')}"`)}
    ${round('library','history',t('Replays','回放'))}${round('settings','settings',t('Settings','设置'))}</nav>`);
  html('#players',[1,2,3].map(i=>`<div class="seat s${i} ${!setup&&!d.totals&&d.exposures&&d.turn===i?'active':''}">
    ${backs(d.hand[i].length)}${avatar(i,last?trickMood(d,i):"")}<button class="who" data-do="${setup?'settings':'log'}">${who(i)}${setup?'':`<strong>${signed(sc[i])}</strong>`}</button>
    ${setup?`<label class="level">${level(options.levels[i])} ${icon('down',14)}<select class="overlay" aria-label="${who(i)}" data-level="${i}">${optionsHTML(options.levels[i])}</select></label>`:chips(i)}</div>`).join(''));
  let middle='',cmd='',tools='';
  const help=button('hint',`<span>${t('Hint','提示')}</span>`,'wide','bulb',`aria-label="${t('Hint','提示')}"`);
  const log=round('log','list',t('Moves & scores','牌局记录'));
  if(setup){
    middle=`<div class="center"><div class="showcase">${[36,22,8,51].map((c,i)=>card(c,'',`disabled style="--i:${i-1.5};--j:${Math.abs(i-1.5)}"`)).join('')}</div>
    ${button('start',t('Start match','开始比赛')+icon('right'),'cta start')}${button('settings',t('Match setup','比赛设置'),'link','settings')}</div>`;
    cmd=`<div class="gold">${t('Your hand','你的手牌')} <small>${t('Set each opponent’s level above','点击对手下方的难度即可调整')}</small></div>`;
    tools=button('simulate',t('Simulate','模拟比赛'),'wide','play');
  }else{
    if(showing()){
      const special=d.hand[0].filter(c=>G.special.includes(c));
      middle=`<div class="center intro"><h2>${t('Exposure','亮牌')}</h2><p>${special.length?t('Select cards to double their effect for everyone.','选择要亮出的牌，效果对所有人翻倍。'):t('No special cards in your hand. See what the others reveal.','你没有可以亮出的牌。查看其他人的选择。')}</p><div class="row">
        ${special.map(c=>card(c,selected.includes(c)?'chosen':'',`data-do="pick-${c}"`)).join('')}</div>
        ${button('expose',selected.length?t('Expose ','亮牌 ')+selected.map(G.name).join(' '):special.length?t('Pass','不亮牌'):t('Reveal','查看亮牌'),'cta')}</div>`;
      cmd=t('Choose any, or pass','任选亮牌或跳过');tools=(special.length?help:'')+log;
    }else{
      const p=pileNow();
      const xy=[[0,63,-5],[-91,0,-9],[0,-63,5],[91,0,9]];
      middle=`<div class="pile"><div class="mark">${animal(0)}</div>${p.map(({s,c},i)=>{
        const [x,y,r]=xy[s];return card(c,(last&&s===d.turn?'win ':'')+(fresh&&i===p.length-1?'arrive ':'')+(d.shown.includes(c)?'exposed':''),`disabled style="--x:${x}%;--y:${y}%;--r:${r}deg"`);
      }).join('')}</div>`;
      const lead=p[0]?.c,follow=lead!==undefined&&d.hand[0].some(c=>G.suit(c)===G.suit(lead));
      const info=last?t(who(d.turn)+(d.turn?' wins':' win')+' the trick',who(d.turn)+' 赢得本轮'):
        d.totals?t('Deal complete','本局结束'):!d.exposures?t('Before exposure','亮牌前'):
        myTurn()?lead===undefined?(d.n===1&&!d.tricks.length?t('Open with 2♣','请先出 2♣'):t('Lead any legal card','请领出任意合法牌')):follow?t('Follow ','请跟 ')+G.pip(lead):t('Discard any card','可垫任意牌'):
        t(who(d.turn)+' to play',who(d.turn)+' 出牌');
      const detail=lead!==undefined?t('Lead ','领出 ')+G.pip(lead)+' · '+t('Winning ','领先 ')+G.name(G.winner(p).c):
        d.shown.length?t('Exposed ','已亮 ')+d.shown.map(G.name).join(' '):t('No exposed cards','无人亮牌');
      cmd=`<div class="gold">${info}<small>${detail}</small></div>`;
      tools=(myTurn()&&G.allowed(d,0).length>1?help:'')+log;
      if(d.totals&&!last&&!replay)cmd=button('result',m.winners.length?t('Match result','比赛结果'):t('Deal result','本局得分'),'cta','trophy');
      if(m.options.auto&&!d.totals&&!replay)tools=button('fast',t('Finish','快进到底'),'wide','right')+log;
    }
    if(replay){
      const end=idx===archived.deals.length-1&&pos===52;
      cmd=`<div class="replay"><div class="row">${round('back','left',t('Previous','上一步'))}${round('watch',playing?'pause':end?'replay':'play',t('Play or pause','播放或暂停'))}${round('forward','right',t('Next','下一步'))}
        <input type="range" aria-label="Replay" min="${archived.options.expose?-1:0}" max="52" value="${pos}" id="timeline">
        <select id="deal" aria-label="Deal">${archived.deals.map((x,j)=>`<option value="${j}" ${j===idx?'selected':''}>${t('Deal ','局 ')+x.n}</option>`).join('')}</select></div>
        <small>${pos<0?t('Exposure pending','亮牌前'):pos===0?t('Revealed ','亮牌 ')+(d.shown.map(G.name).join(' ')||t('None','无')):last?t('Won by ','本轮赢家 ')+who(d.turn):t('Lead ','领出 ')+G.pip(d.pile[0].c)} · ${Math.max(pos,0)}/52</small></div>`;
      tools=log+round('exit','x',t('Exit replay','退出回放'));
      if(d.totals)middle=`<div class="center">${button('result',t('Scores','得分'),'cta','trophy')}${button('repeat',t('Repeat this deal','重玩本局'),'dark','replay')}</div>`;
    }
  }
  html('#middle',middle);
  html('#rail',`<button class="row me" data-do="${setup?'settings':'log'}">${avatar(0)}<div>${m.options.auto?t('Bot','电脑'):who(0)} ${setup?'':`<strong class="gold">${signed(sc[0])}</strong>${chips(0)}`}</div></button><div class="command" aria-live="polite">${cmd}</div><div class="tools">${tools}</div>`);
  const legal=myTurn()?G.allowed(d,0):[],hand=d.hand[0];
  html('#hand',hand.map((c,i)=>{
    const active=showing()?G.special.includes(c):legal.includes(c);
    const chosen=selected.includes(c),lit=d.shown.includes(c);
    return card(c,[!active&&(myTurn()||showing())?'locked':'',lit?'exposed':'',chosen?'chosen':'',hint?.includes(c)?'tip':''].join(' '),
      `${active?'data-do="'+(showing()?'pick':'play')+'-'+c+'"':'disabled'} style="--i:${i-(hand.length-1)/2};--j:${(i-(hand.length-1)/2)**2}"`);
  }).join(''));
  queue();
}
function queue(){
  clearTimeout(delay);
  if(dlg.open||busy||mode==='setup')return;
  if(mode==='replay'){
    if(playing)delay=setTimeout(()=>advance(1),speed*(last?1250:640));
    return;
  }
  if(last){
    delay=setTimeout(()=>{last=false;render();if(d.totals){tone('win');resultPanel()}},speed*1400);
  }else if(!d.totals&&!showing()&&!myTurn()){
    delay=setTimeout(()=>{
      CPU.step(m);afterAction();
    },speed*(d.exposures&&d.tricks.length===0&&d.pile.length===0?1350:680));
  }
}
function afterAction(){
  hint=null;selected=[];last=!d.pile.length&&!!d.tricks.length;
  tone(last?'trick':d.pile.length?'play':'reveal');
  persist();if(m.winners.length)saveMatch();
  render(true);
}
function begin(auto=false,source=null){
  closePanel();mode='live';selected=[];hint=null;last=false;
  if(source){
    const [record,index]=source,a=record.deals[index];
    m=G.start({...record.options,auto:false},record.seed,a.n,a.enter,a.leader);
  }else{
    options.auto=auto;
    m=G.start(options,seed);write('options',{...options,auto:false});
    options.auto=false;
  }
  m.id=Date.now();persist();render();tone('reveal');
  if(auto)fast();
}
async function fast(){
  clearTimeout(delay);busy=true;
  show(t('Simulating match','正在模拟比赛'),'<p id="progress"></p><progress></progress>');
  while(!m.winners.length){
    if($('#progress'))$('#progress').textContent=t('Playing deal ','正在进行第 ')+m.deals.at(-1).n;
    await new Promise(r=>setTimeout(r,14));
    do{CPU.step(m)}while(!m.deals.at(-1).totals);
    persist();
  }
  saveMatch();busy=false;last=false;closePanel();render();tone('win');resultPanel();
}
function closePanel(){dlg.close();queue()}
function show(title,body){
  clearTimeout(delay);
  html('#panel',`<div class="head"><h2>${title}</h2>${busy?'':round('close','x',t('Close','关闭'))}</div>${body}`);
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}
function settings(){
  const setup=mode==='setup',o=setup?options:m.options;
  const setting=(label,control)=>`<label class="setting">${label}${control}</label>`;
  const check=(id,val)=>`<input id="${id}" type="checkbox" ${val?'checked':''}>`;
  show(t('Match setup','比赛设置'),`
    ${setup?`<form id="settings">
    ${setting(t('Match seed','比赛种子'),`<input id="seed" value="${esc(seed)}" maxlength="80" required>`)}
    ${setting(t('Score limit ±','分数界限 ±'),`<input id="limit" type="number" min="1" step="1" value="${o.limit}" required>`)}
    ${setting(t('Exposure','亮牌'),check('expose',o.expose))}
    ${setting(t('Grand Collection','大满贯'),check('grand',o.grand))}
    <h3>${t('Player levels','玩家难度')}</h3>
    ${[1,2,3,0].map(i=>setting(i?who(i):t('You in simulation','模拟时你的难度'),`<select id="level${i}">${optionsHTML(o.levels[i])}</select>`)).join('')}`:
    `<p>${t('Seed','种子')} · ${esc(m.seed)}　±${o.limit}</p><p>${t('Exposure','亮牌')} ${o.expose?'✓':'—'}　${t('Grand Collection','大满贯')} ${o.grand?'✓':'—'}</p>
     ${G.seats.map(i=>setting(who(i),m.simulated[i]?level(o.levels[i]):t('Human','真人'))).join('')}`}
    ${setting(t('Pace','速度'),`<select id="speed">${[1.7,1,.5,.24].map((n,i)=>`<option value="${n}" ${n===speed?'selected':''}>${t(['Slow','Normal','Fast','Turbo'][i],['慢速','普通','快速','极速'][i])}</option>`).join('')}</select>`)}
    <div class="actions">${setup?`<button class="cta" type="submit">${t('Apply settings','保存设置')}</button></form>`:
      mode==='replay'?button('repeat',t('Repeat this deal','重玩本局'),'cta'):button('new',t('New match','新比赛'),'ghost')+button('restart',t('Restart deal','重开本局'),'ghost')}</div>
    <small>Gongzhu · v${G.version} · ${t('Saved on this device','保存在本设备')}</small>`);
}
function logPanel(){
  const rec=mode==='replay'?archived:m;
  const lastIndex=mode==='replay'?idx:m.deals.length-1;
  const plays=arr=>arr.map(p=>`<span>${who(p.s)} ${token(p.c,d.shown.includes(p.c))}</span>`).join(' ');
  show(t('Table record','牌局记录'),`
    <p>${t('Deal ','第 ')+d.n+t('',' 局')} · ${t('Opening lead','首家')} ${who(d.leader)}</p>
    <h3>${t('Captured scoring cards','已收分牌')}</h3>
    ${G.seats.map(i=>`<div class="entry"><b>${who(i)}</b> ${d.taken[i].filter(G.scores).map(c=>token(c,d.shown.includes(c))).join(' ')||'—'}</div>`).join('')}
    <h3>${t('Exposures','亮牌')}</h3><p>${d.exposures?d.exposures.map((arr,i)=>who(i)+' '+(arr.map(c=>token(c,true)).join(' ')||'—')).join('　'):t('Pending','尚未公布')}</p>
    <h3>${t('Moves in clockwise order','顺时针出牌记录')}</h3>
    ${d.pile.length?`<div class="entry">${plays(d.pile)}</div>`:''}
    ${d.tricks.map((tr,i)=>`<div class="entry"><b>${num(i+1)}</b> ${plays(tr.plays)} <b class="gold">→ ${who(tr.win)}</b></div>`).reverse().join('')||'—'}
    <h3>${t('Standings by deal','每局累计分')}</h3>
    <table><tr><th>#</th>${G.seats.map(i=>'<th>'+who(i)+'</th>').join('')}</tr>
    ${rec.deals.slice(0,lastIndex).concat(d).filter(x=>x.totals).map(x=>`<tr><td>${x.n}</td>${x.totals.map(n=>'<td>'+points(n)+'</td>').join('')}</tr>`).join('')}</table>`);
}
function resultPanel(){
  const won=m.winners,finished=won.length>0;
  const line=(l,i)=>{
    const parts=[];
    if(l.points.some(c=>c>=39))parts.push((l.full?t('Full Hearts','全红'):'♥')+' '+signed(l.red));
    if(l.black)parts.push((l.sweep?t('Grand Collection','大满贯')+' ':'')+'Q♠ '+signed(l.black));
    if(l.diamond)parts.push('J♦ '+signed(l.diamond));
    if(l.alone)parts.push(t('Single Transformer','单变')+' '+signed(l.alone));
    const mood=won.includes(i)?'laugh':emotion(l.total);
    return `<div class="breakdown"><div class="row"><strong class="scorer">${i?avatar(i,mood):''}${who(i)} ${won.includes(i)?'♛':''}</strong>
    <b>${signed(d.enter[i])}　${points(l.total)}　→　${points(d.totals[i])}</b></div>
    <div>${l.points.map(c=>token(c,d.shown.includes(c))).join(' ')||t('No scoring cards','没有分牌')}</div>
    <small>${parts.join(' · ')||'0'} ${l.mult>1?' → '+signed(l.sub)+' × '+l.mult:''} = ${signed(l.total)}</small></div>`;
  };
  show(finished?t('Match complete','比赛结束'):t('Deal ','第 ')+d.n+t(' complete',' 局结束'),`
    ${finished?`<h3>${icon('trophy',22)} ${won.map(who).join(' & ')} ${won.length>1?t('share the win','并列获胜'):t(won[0]?'wins!':'win!','获胜！')}</h3>`:''}
    <p>${t('Deal ','第 ')+d.n+t('',' 局')} · ±${m.options.limit} · ${t('Exposed','亮牌')} ✦ ${d.shown.map(G.name).join(' ')||'—'}</p>
    <small>${t('Entering score　 Deal　 →　 Total','原分　 本局　 →　 总分')}</small>
    ${G.seats.slice().sort((a,b)=>d.totals[b]-d.totals[a]).map(i=>line(d.lines[i],i)).join('')}
    <div class="actions">${mode==='replay'?button('repeat',t('Repeat deal','重玩本局'),'ghost','replay')+button('exit',t('Exit replay','退出回放'),'cta'):
    finished?button('review',t('Replay','回放'),'ghost','replay')+button('new',t('New match','新比赛'),'cta','right'):
    button('log',t('Review plays','查看出牌'),'ghost','list')+button('next',t('Next deal','下一局'),'cta','right')}</div>
    ${warning?'<p class="bad">'+t('Local save failed. Download this match.','本地保存失败，请下载比赛。')+'</p>':''}
    ${finished?button('export',t('Download match record','下载比赛记录'),'link','save'):''}`);
}
function advice(){
  const v=G.view(m,0),ex=showing(),{choice,reason}=ex?CPU.expose(v):CPU.play(v);
  hint=ex?choice:[choice];render();
  const reasons={
    chase:t('You trail the leader. A larger swing can close the gap, though a bad capture also costs more.','你落后较多，可考虑冒险翻倍追分，也要留意负分。'),
    forced:t('This is your only legal move.','这是唯一合法的出牌。'),
    low:t('A low lead lets another player take control, reducing your chance of collecting penalties.','领小牌更容易让出牌权，减少收负分的风险。'),
    lead:t('Leading this card can draw out opposing cards and make later tricks easier to control.','领出这张牌能消耗对手的同花牌，为后面控制牌权创造机会。'),
    dump:t('This card cannot win the trick. Let someone else take its scoring risk.','这张牌无法赢得本轮，把分牌的风险留给对手。'),
    under:t('This card stays below the current winner. Save your other cards for later.','这张牌不会压过当前领先者，保留其他牌。'),
    take:t('This takes the lead for now. Keeping control can be worth more than the current trick costs.','这张牌暂时领先，掌握牌权可能比本轮的代价更重要。'),
    sheep:t('Try to secure the positive Sheep while you can beat the current lead.','尝试拿下羊的正分。')
  };
  const effects={
    36:t('A long spade suit gives the Pig cover. Short suits make −200 risky.','黑桃多时更容易保护猪，短套时 −200 风险大。'),
    22:t('High diamonds help catch the +200 Sheep. Without them an opponent may benefit.','大方块有利于收下 +200 的羊，否则对手可能受益。'),
    51:t('Double hearts if you can escape hearts early or control the whole suit.','能尽早断红桃或控制全红时可考虑翻倍。'),
    8:t('×4 rewards a clean hand or a Sheep capture, but magnifies every penalty.','单变或拿羊时四倍有利，负分也会放大。')
  };
  show(t('Suggested move','出牌建议'),`<h3>${ex?(choice.length?t('Expose ','亮出 ')+choice.map(G.name).join(' '):t('Pass','不亮牌')):G.name(choice)}</h3>
    ${reasons[reason]?'<p>'+reasons[reason]+'</p>':''}
    ${ex?v.hand.filter(c=>G.special.includes(c)).map(c=>'<p>'+token(c)+' '+effects[c]+'</p>').join(''):''}
    <small>${t('Based on your hand and public play. You decide.','只依据你的手牌和公开信息，请自行决定。')}</small><div class="actions">${button('close',t('Back to table','回到牌桌'),'cta')}</div>`);
}
function rules(){
  show(t('How to play','玩法说明'),`
    <p>${t('Finish with the highest total. Avoid the Pig and most hearts. Catch the Sheep. The Transformer can make either choice decisive.','总分最高者获胜。通常应避开猪和红桃，争取拿羊。变压器可能改变胜负。')}</p>
    <div class="specials">${[36,22,51,8].map((c,i)=>`<div>${card(c,'','disabled')}<b>${t(['Pig','Sheep','Hearts','Transformer'][i],['猪','羊','红桃','变压器'][i])}</b><small>${['−100 → −200','+100 → +200','×1 → ×2','×2 → ×4'][i]}</small></div>`).join('')}</div>
    <h3>${t('Before play','开局')}</h3><p>${t('Everyone gets 13 cards. If exposure is on, privately select any of the four special cards you hold, or pass. All decisions appear together. ✦ marks exposed cards. They stay in hand and enhance the effect for whoever captures them, for this deal only.','每人发 13 张牌。开启亮牌时，各家秘密选择手中的特殊牌，可多选或不亮。选择一起公布。✦ 表示亮牌，仍留在手中，本局谁收取谁承担翻倍效果。')}</p>
    <h3>${t('Each trick','行牌')}</h3><p>${t('2♣ opens the first deal. Later, whoever caught the Pig leads any legal card. Play clockwise and follow the led suit. If void, discard anything, even a scoring card on trick one. Hearts can lead anytime. Highest of the led suit wins and leads next. Ace high, 2 low, no trump.','首局由 2♣ 先出，此后由上局收猪者领出任意合法牌。顺时针跟同花色，无此花色可垫任意牌，包括首轮垫分牌。可随时领红桃。首引花色最大者收下本轮并领下一轮。A 最大，2 最小，无将牌。')}</p>
    <p>${t('On the first lead of each suit, an exposed card must wait if its holder has another card of that suit. This applies to leader and followers. Singletons and off-suit discards are allowed. A discard does not count as a lead.','每种花色首次领出时，亮牌者若还有该花色其他牌，必须先出其他牌。领牌与跟牌都适用。单张或垫牌不限，垫牌不算领出。')}</p>
    <h3>${t('Scoring after 13 tricks','13 轮后计分')}</h3>
    <p>♥ A −50　K −40　Q −30　J −20<br>♥ 10–5 −10　4–2 0</p>
    <p>${t('All 13 hearts, including 2–4, replace the penalty with +200. Exposed A♥ doubles the penalty or reward. With Grand Collection on, taking all 16 scoring cards also turns the Pig positive. Add Pig and Sheep to hearts, then multiply the signed subtotal if you took 10♣.','收齐 13 张红桃（含 2–4）即全红，负分改为 +200。亮 A♥ 后奖惩都翻倍。开启大满贯时，收齐全部 16 张分牌可使猪变正分。红桃加上猪羊再按 10♣ 的倍数计算。')}</p>
    <p>${t('10♣ alone earns +50, or +100 exposed. Even 2♥ cancels this award. A zero subtotal stays zero. No scoring cards means zero.','只有 10♣ 一张分牌为单变，得 +50，亮出则 +100。即使收了 2♥ 也不算单变。零分乘倍仍为零，无分牌得零分。')}</p>
    <p>${t('Add all scores together at deal end. If anyone reaches or crosses either limit, highest total wins. All tied leaders share victory.','局末同时结算。任意玩家达到或越过正负界限即结束比赛，总分最高者获胜，并列共享胜利。')}</p>
    <h3>${t('Table controls','操作')}</h3>
    <p>${t('Tap a bright card to play. Dark cards are unavailable. Tap a player for captured cards, exposures and public moves. Hint only suggests. History stores completed matches locally. Simulation plays a full match for all seats.','点击亮色手牌直接出牌，暗牌不可用。点击玩家可查看收牌、亮牌和公开出牌。提示不替你做决定。历史记录保存在本机，模拟会自动打完整场比赛。')}</p>`);
}
function library(){
  const list=read('list',[]);
  show(t('Match replays','比赛回放'),`<p>${t('Completed matches saved in this browser. Use the timeline to review cards or replay a deal from its starting scores.','本浏览器保存的已结束比赛。可拖动时间轴查看或从某局初始得分重玩。')}</p>
    ${list.map(a=>`<div class="breakdown row"><div><b>${a.winners.map(who).join(' & ')} ♛ · ${a.n} ${t('deals','局')}</b><br><small>${a.auto?t('Simulated','模拟'):t('Played','真人')} · ${esc(a.seed)} · ${new Date(a.id).toLocaleDateString()}</small></div>${button('watch-'+a.id,t('Replay','回放'),'dark','play')}</div>`).join('')||`<p>${t('No finished matches yet.','尚无已结束比赛。')}</p>`}`);
}
function review(record){
  if(!record)return;
  closePanel();
  if(mode!=='replay')previous={m,mode,last};
  archived=record;mode='replay';idx=0;pos=mStart();playing=false;seek();
}
const mStart=()=>archived.options.expose?-1:0;
function seek(){
  m=G.seek(archived,idx,pos);last=pos>0&&pos%4===0;selected=[];hint=null;
  if(pos===52&&idx===archived.deals.length-1)playing=false;
  render();
}
function advance(n){
  if(n>0&&pos===52){if(idx===archived.deals.length-1)return;idx++;pos=mStart()}
  else if(n<0&&pos===mStart()){if(!idx)return;idx--;pos=52}
  else pos+=n;
  seek();tone('play');
}
function setup(){
  closePanel();playing=false;last=false;selected=[];hint=null;
  mode='setup';seed=makeSeed();m=G.start(options,seed);write('active',null);live=null;render();
}
function replace(action){
  const active=mode==='replay'?previous.m:m;
  if((mode==='replay'?previous.mode:mode)==='live'&&!active.winners.length){
    show(t('Leave this match?','离开当前比赛？'),`<p>${t('This will replace the unfinished match on this device.','这将替换本机尚未结束的比赛。')}</p><div class="actions">${button('close',t('Cancel','取消'))}${button('yes-'+action,t('Continue','继续'),'cta')}</div>`);return;
  }
  confirmed(action);
}
function confirmed(action){
  playing=false;
  if(action==='new')setup();else if(action==='restart')begin(false,[m,m.deals.length-1]);else begin(false,[archived,idx]);
}
function download(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(mode==='replay'?archived:m)],{type:'application/json'}));
  a.download='gongzhu-'+(mode==='replay'?archived.id:m.id)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||busy)return;
  const [action,arg]=b.dataset.do.split('-'),c=Number(arg);
  if(action!=='sound'&&action!=='play')tone();
  switch(action){
    case 'close':closePanel();break;
    case 'lang':cn=!cn;write('zh',cn);render();break;
    case 'sound':sound=!sound;write('sound',sound);tone();render();break;
    case 'rules':rules();break;
    case 'library':library();break;
    case 'settings':settings();break;
    case 'start':begin();break;
    case 'simulate':begin(true);break;
    case 'fast':fast();break;
    case 'hint':advice();break;
    case 'pick':hint=null;selected=selected.includes(c)?selected.filter(x=>x!==c):selected.concat(c);render();break;
    case 'expose':if(showing()&&CPU.reveal(m,selected))afterAction();break;
    case 'play':if(myTurn()&&G.play(m,0,c))afterAction();break;
    case 'log':logPanel();break;
    case 'next':if(G.next(m)){closePanel();last=false;persist();render();tone('reveal')}break;
    case 'result':resultPanel();break;
    case 'new':case 'restart':case 'repeat':replace(action);break;
    case 'yes':confirmed(arg);break;
    case 'review':review(m);break;
    case 'watch':
      if(arg){review(read('match-'+arg,null));break}
      if(pos===52&&idx===archived.deals.length-1){idx=0;pos=mStart()}
      playing=!playing;seek();break;
    case 'forward':case 'back':playing=false;advance(action==='back'?-1:1);break;
    case 'exit':
      closePanel();playing=false;m=previous.m;mode=previous.mode;last=previous.last;hint=null;selected=[];render();break;
    case 'export':download();break;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.level){options.levels[+el.dataset.level]=+el.value;m.options.levels=options.levels.slice();render()}
  if(el.id==='speed'){speed=+el.value;write('speed',speed)}
  if(el.id==='deal'){idx=+el.value;pos=mStart();playing=false;seek()}
  if(el.id==='timeline'){pos=+el.value;playing=false;seek()}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  options={expose:$('#expose').checked,grand:$('#grand').checked,limit:+$('#limit').value,levels:G.bySeat(i=>+$('#level'+i).value),auto:false};
  seed=$('#seed').value.trim()||makeSeed();
  m=G.start(options,seed);write('options',options);closePanel();render();
});
dlg.addEventListener('cancel',e=>{e.preventDefault();if(!busy)closePanel()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!busy)closePanel()});
html('#sky',scenery());render();
if(live?.winners.length)resultPanel();
