(() => {
  'use strict';
  const KEY = 'nanfeng_rail_transit_v1';
  const stations = {
    nanfengSouth:{name:'南风南站',lines:['1号线']}, hospital:{name:'市人民医院',lines:['1号线','3号线']}, xialiao:{name:'下寮站',lines:['1号线','2号线']}, dongning:{name:'东宁',lines:['1号线']}, xinluogang:{name:'新萝港站',lines:['1号线']}, wanxiang:{name:'万象站',lines:['1号线','3号线']}, yunduan:{name:'云端站',lines:['1号线','3号线']}, yunduanRail:{name:'云端火车站',lines:['1号线']}, nancheng:{name:'南城街道',lines:['2号线']}, hongmu:{name:'红木站',lines:['2号线']}, hedong:{name:'河东站',lines:['2号线','3号线']}, miaoning:{name:'喵宁公园',lines:['2号线']}, dongcheng:{name:'东城街道',lines:['2号线']}, yuanmei:{name:'元美站',lines:['3号线']}, jindou:{name:'金都站',lines:['3号线']}, wanxiangHub:{name:'万象枢庭',lines:['3号线']}
  };
  const lines = {
    '1号线':['nanfengSouth','hospital','xialiao','dongning','xinluogang','wanxiang','yunduan','yunduanRail'],
    '2号线':['nancheng','hongmu','hedong','miaoning','dongcheng','xialiao'],
    '3号线':['hospital','yuanmei','hedong','jindou','wanxiangHub','yunduan','wanxiang','hospital']
  };
  const adjacency = {};
  Object.keys(stations).forEach(id => adjacency[id] = []);
  Object.entries(lines).forEach(([line, ids]) => ids.slice(1).forEach((id,i) => {
    const prev=ids[i]; adjacency[prev].push({to:id,line}); adjacency[id].push({to:prev,line});
  }));
  let saved={day:1,departures:0,passengers:0,origin:'nanfengSouth',destination:'yunduanRail',mode:'origin',trainStep:0,events:[]};
  try { saved={...saved,...JSON.parse(localStorage.getItem(KEY)||'{}')}; } catch (_) {}
  const $=id=>document.getElementById(id);
  const origin=$('railOrigin'), destination=$('railDestination'), routeResult=$('railRouteResult'), status=$('railStatus');
  if(!origin || !destination) return;
  const options=Object.entries(stations).map(([id,s])=>`<option value="${id}">${s.name}</option>`).join('');
  origin.innerHTML=options; destination.innerHTML=options; origin.value=saved.origin; destination.value=saved.destination;
  const fmt=n=>Number(n).toLocaleString('zh-CN');
  function persist(){ localStorage.setItem(KEY,JSON.stringify(saved)); }
  function bfs(start,end){
    const q=[[start,[]]], seen=new Set([start]);
    while(q.length){const [at,path]=q.shift(); if(at===end)return path.concat(at); for(const e of adjacency[at]) if(!seen.has(e.to)){seen.add(e.to);q.push([e.to,path.concat(at)]);} }
    return null;
  }
  function route(){
    saved.origin=origin.value; saved.destination=destination.value;
    if(saved.origin===saved.destination){routeResult.textContent='起点和终点相同，请重新选择。';return;}
    const ids=bfs(saved.origin,saved.destination); if(!ids){routeResult.textContent='暂时无法规划路线。';return;}
    const parts=[]; let currentLine=null, transfers=0;
    for(let i=0;i<ids.length-1;i++){
      const edge=adjacency[ids[i]].find(e=>e.to===ids[i+1]);
      if(edge.line!==currentLine){if(currentLine)transfers++;parts.push(edge.line);currentLine=edge.line;}
    }
    const unique=ids.map(id=>stations[id].name);
    routeResult.innerHTML=`<strong>推荐路线</strong><div class="rail-route-lines">${parts.map(l=>`<span class="rail-line-chip line-${l.replace('号线','')} ">${l}</span>`).join('')}</div><p>${unique.join('　›　')}</p><small>共 ${ids.length-1} 站 · ${transfers} 次换乘 · 预计 ${Math.max(3,(ids.length-1)*3+transfers*5)} 分钟</small>`;
    persist();
  }
  $('railPlan').addEventListener('click',route);
  origin.addEventListener('change',()=>{saved.origin=origin.value;persist();});
  destination.addEventListener('change',()=>{saved.destination=destination.value;persist();});
  document.querySelectorAll('[data-rail-station]').forEach(node=>node.addEventListener('click',()=>{
    const id=node.dataset.railStation;
    if(saved.mode==='origin'){origin.value=id;saved.origin=id;saved.mode='destination';status.textContent=`已选择起点：${stations[id].name}。再点击一个车站选择终点。`;}
    else{destination.value=id;saved.destination=id;saved.mode='origin';status.textContent=`已选择终点：${stations[id].name}。点击「查询路线」查看方案。`;}
    persist();
  }));
  $('railModeOrigin').addEventListener('click',()=>{saved.mode='origin';status.textContent='地图点选模式：请点击一个车站作为起点。';});
  $('railModeDestination').addEventListener('click',()=>{saved.mode='destination';status.textContent='地图点选模式：请点击一个车站作为终点。';});
  function update(){
    $('railDay').textContent=`运营日 ${saved.day}`; $('railDepartures').textContent=fmt(saved.departures); $('railPassengers').textContent=fmt(saved.passengers); $('railTrainCount').textContent='3 列模拟列车';
    const coords={nanfengSouth:[80,430],hospital:[240,360],xialiao:[430,360],dongning:[555,360],xinluogang:[490,620],wanxiang:[340,750],yunduan:[500,835],yunduanRail:[500,885],nancheng:[125,180],hongmu:[250,100],hedong:[600,125],miaoning:[710,300],dongcheng:[470,475],yuanmei:[340,145],jindou:[800,500],wanxiangHub:[690,665]};
    document.querySelectorAll('.rail-train-marker').forEach((el,i)=>{const seq=lines[el.dataset.line];const id=seq[(saved.trainStep*(i+1)+i*2)%seq.length];el.setAttribute('cx',coords[id][0]);el.setAttribute('cy',coords[id][1]);el.setAttribute('aria-label',`${el.dataset.line}列车，当前位于${stations[id].name}`);});
    persist();
  }
  $('railAdvance').addEventListener('click',()=>{saved.trainStep++;saved.departures+=3;saved.passengers+=Math.round(180+Math.random()*240);saved.day+=saved.trainStep%6===0?1:0;status.textContent='已完成一轮发车模拟：三条线路列车前进，客流数据已更新。';update();});
  $('railReset').addEventListener('click',()=>{if(!confirm('确定重置轨道交通模拟数据吗？'))return;saved={day:1,departures:0,passengers:0,origin:'nanfengSouth',destination:'yunduanRail',mode:'origin',trainStep:0,events:[]};origin.value=saved.origin;destination.value=saved.destination;routeResult.textContent='选择起点和终点后，点击查询路线。';status.textContent='模拟数据已重置。';update();});
  $('railPlan').click(); update();
})();
