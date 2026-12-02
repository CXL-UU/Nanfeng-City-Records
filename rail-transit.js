(() => {
  'use strict';
  const KEY='nanfeng_rail_dashboard_v2';
  const $=id=>document.getElementById(id);
  if(!$('railTrain1')) return;
  const state={tick:0,day:1,daily:126840};
  try{Object.assign(state,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(_){}
  const lines=[
    {id:1,period:48,base:2840,departures:96},
    {id:2,period:62,base:1960,departures:82},
    {id:3,period:55,base:3626,departures:90}
  ];
  const fmt=n=>Math.round(n).toLocaleString('zh-CN');
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
  function update(){
    state.tick++;
    const phase=state.tick;
    let total=0;
    lines.forEach((line,i)=>{
      const pos=((phase*line.period/100+i*31)%100);
      const load=Math.max(400,line.base+Math.sin(phase/8+i*1.7)*180+Math.cos(phase/15+i)*95);
      total+=load;
      const train=$('railTrain'+line.id),progress=$('railProgress'+line.id);
      if(train)train.style.left=pos+'%'; if(progress)progress.style.width=pos+'%';
      set('railLine'+line.id+'Load','客流 '+fmt(load)+' 人');
      set('railLine'+line.id+'Interval',['行车间隔 4分30秒','行车间隔 6分钟','行车间隔 5分钟'][i]);
      set('railLine'+line.id+'Departures',`今日开行 ${line.departures+Math.floor(phase/90)} 班`);
      set('railLine'+line.id+'Status',Math.sin(phase/19+i)>.93?'客流较大 · 加密运行':'运行平稳');
    });
    set('railTrainCount','18 列');set('railPassengers',fmt(total)+' 人');
    state.daily+=Math.round(2+Math.random()*8);set('railDailyPassengers',fmt(state.daily)+' 人次');
    set('railPunctuality',(98.4+Math.sin(phase/23)*.35).toFixed(1)+'%');
    set('railEntryFlow',fmt(3200+Math.sin(phase/11)*260)+' 人');
    set('railTransferRate',(26.8+Math.sin(phase/17)*1.2).toFixed(1)+'%');
    set('railWaitTime',(3.8+Math.sin(phase/13)*.35).toFixed(1)+' 分钟');
    set('railEnergy',(18.6+Math.sin(phase/21)*1.1).toFixed(1)+' MWh');
    set('railNetworkStatus',Math.sin(phase/29)>.985?'局部客流偏高':'全部正常');
    const stations=[
      {p:'yd',a:48,d:52,w:1286,b:68,train:'G1028 · 预计 08:42 发车'},
      {p:'hd',a:36,d:38,w:842,b:52,train:'D216 · 预计 08:49 到达'},
      {p:'hdn',a:24,d:26,w:426,b:34,train:'K738 · 预计 09:03 到达'}
    ];
    stations.forEach((s,i)=>{
      const wave=Math.sin(phase/14+i*1.9);
      set(s.p+'Arrivals',s.a+Math.floor(phase/80));set(s.p+'Departures',s.d+Math.floor(phase/85));
      set(s.p+'Waiting',fmt(s.w+wave*95));const busy=Math.max(15,Math.min(94,s.b+wave*8));
      set(s.p+'Platform',Math.round(busy)+'%');const bar=$(s.p+'PlatformBar');if(bar)bar.style.width=busy+'%';
      set(s.p+'NextTrain',s.train.replace('08:42',`08:${String(42+Math.floor(phase/60)%15).padStart(2,'0')}`).replace('08:49',`08:${String(49+Math.floor(phase/60)%10).padStart(2,'0')}`).replace('09:03',`09:${String(3+Math.floor(phase/60)%20).padStart(2,'0')}`));
    });
    set('railwayTrains',12+Math.round(Math.sin(phase/20)*2)+' 列');
    set('railwayDepartures',fmt(186+Math.floor(phase/75))+' 趟');
    set('railwayPassengers',fmt(42680+phase*3+Math.sin(phase/12)*150)+' 人');
    set('railwayPunctuality',(97.8+Math.sin(phase/24)*.45).toFixed(1)+'%');
    set('railwayHighSpeed',fmt(74+Math.floor(phase/110))+' 趟');set('railwayRegular',fmt(112+Math.floor(phase/95))+' 趟');
    set('railwayDelayed',(Math.max(0,2+Math.round(Math.sin(phase/18))))+' 列');set('railwayFreight',fmt(8420+phase*1.5)+' 吨');
    if(phase%10===0){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}}
  }
  update();setInterval(function(){if(!document.hidden)update();},1000);
})();
