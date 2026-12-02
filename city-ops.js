/* 南风市城市运营中心 · 独立模拟模块
 * 不修改 MC_DATA，不参与原网站 collectData/exportDataJS。
 */
(function(){
  'use strict';
  var KEY='nanfeng_city_ops_v1';
  var $=function(id){return document.getElementById(id)};
  if(!$('city-ops')) return;
  var districts=[
    {name:'元美镇',role:'绿色 CBD · 生态办公',activity:88,living:91},
    {name:'南风街道',role:'科技 CBD · 创新产业',activity:94,living:82},
    {name:'河东镇',role:'舒适住宅 · 生活服务',activity:73,living:94},
    {name:'新萝港镇',role:'老城更新 · 新兴商业',activity:79,living:84},
    {name:'金都镇',role:'经典中心 · 商贸服务',activity:81,living:86},
    {name:'喵宁镇',role:'大学城 · 教育科研',activity:85,living:89},
    {name:'云端镇',role:'城市新区 · 综合开发',activity:76,living:80},
    {name:'万象镇',role:'市政核心 · 行政服务',activity:78,living:88}
  ];
  var initial={day:1,gdp:2860,pop:595.5,budget:86.4,happy:82.6,employment:94.2,environment:78.5,history:[],events:[],last:{gdp:0,pop:0,budget:0,happy:0},policy:{tax:8,infra:30,welfare:35,green:15},districts:districts.map(function(d){return {activity:d.activity,living:d.living};}),flows:{infra:30,welfare:35,green:15,industry:20}};
  var state=load();
  function clone(o){return JSON.parse(JSON.stringify(o));}
  function load(){try{var v=JSON.parse(localStorage.getItem(KEY));if(v&&v.day&&v.policy&&v.districts&&v.history)return Object.assign(clone(initial),v);}catch(e){}return clone(initial);}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){notice('本地存储不可用，本次模拟仅在当前页面有效。');}}
  function n(v,d){return Number(v).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});}
  function signed(v,d){return (v>=0?'+':'')+n(v,d)+'%';}
  function notice(s){var h=$('policyHint');if(h)h.textContent=s;if(window.NANFENG_TOAST)window.NANFENG_TOAST(s);}
  function publish(){var snapshot={day:state.day,gdp:state.gdp,population:state.pop,budget:state.budget,happiness:state.happy,employment:state.employment,environment:state.environment,policy:clone(state.policy),flows:clone(state.flows),latestEvent:state.events[state.events.length-1]||null};try{window.dispatchEvent(new CustomEvent('nanfeng:economy-update',{detail:snapshot}));}catch(e){}}
  window.NANFENG_ECONOMY={getSnapshot:function(){return {day:state.day,gdp:state.gdp,population:state.pop,budget:state.budget,happiness:state.happy,employment:state.employment,environment:state.environment,policy:clone(state.policy),flows:clone(state.flows),latestEvent:state.events[state.events.length-1]||null};},subscribe:function(fn){if(typeof fn!=='function')return function(){};var listener=function(e){fn(e.detail);};window.addEventListener('nanfeng:economy-update',listener);return function(){window.removeEventListener('nanfeng:economy-update',listener);};}};
  function setText(id,v){if($(id))$(id).textContent=v;}
  function setMetric(id,value,unit){if($(id))$(id).innerHTML=n(value,1)+' <small>'+unit+'</small>'; }
  function render(){
    setText('opsDay','第 '+String(state.day).padStart(2,'0')+' 日');setText('opsDate','模拟第 '+state.day+' 日');
    setMetric('kpiGdp',state.gdp,'亿元');setMetric('kpiPop',state.pop,'万人');if($('kpiBudget'))$('kpiBudget').innerHTML=n(state.budget,2)+' <small>亿元</small>';if($('kpiHappy'))$('kpiHappy').innerHTML=n(state.happy,1)+' <small>/ 100</small>';
    setText('kpiGdpDelta',signed(state.last.gdp,2));setText('kpiPopDelta',signed(state.last.pop,3));setText('kpiBudgetDelta',(state.last.budget>=0?'+':'')+n(state.last.budget,2)+' 亿元');setText('kpiHappyDelta',(state.last.happy>=0?'+':'')+n(state.last.happy,2)+' 点');
    ['tax','infra','welfare','green'].forEach(function(k){var el=$(k==='tax'?'taxRate':k==='infra'?'infraBudget':k==='welfare'?'welfareBudget':'greenBudget');if(el)el.value=state.policy[k];setText(k==='tax'?'taxRateVal':k==='infra'?'infraBudgetVal':k==='welfare'?'welfareBudgetVal':'greenBudgetVal',state.policy[k]+(k==='tax'?'%':'%'));});
    renderChart();renderFlows();renderDistricts();renderEvents();
    var health=Math.max(0,Math.min(100,Math.round(state.budget/100*75+state.happy*.25)));setText('fiscalHealth',health>=75?'良好':health>=55?'关注':'预警');if($('riskFill'))$('riskFill').style.width=health+'%';
  }
  function renderChart(){var h=state.history.slice(-18);if(h.length<2)h=[{gdp:state.gdp*.97,happy:state.happy-1}, {gdp:state.gdp,happy:state.happy}];var W=680,H=210,p=18,lo=Math.min.apply(null,h.map(function(x){return x.gdp;}))*.995,hi=Math.max.apply(null,h.map(function(x){return x.gdp;}))*1.005;function pts(key,min,max){return h.map(function(x,i){var val=key==='gdp'?x.gdp:x.happy;var v=key==='gdp'?(val-lo)/(hi-lo||1):(val-min)/(max-min);return (p+i*(W-2*p)/(h.length-1))+','+(H-p-v*(H-2*p));}).join(' ');}var g=pts('gdp',0,100),m=pts('happy',0,100);$('opsChart').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="presentation"><defs><linearGradient id="gdpArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4bb7a5" stop-opacity=".28"/><stop offset="1" stop-color="#4bb7a5" stop-opacity="0"/></linearGradient></defs>'+[0,1,2,3].map(function(i){var y=p+i*(H-2*p)/3;return '<line x1="'+p+'" y1="'+y+'" x2="'+(W-p)+'" y2="'+y+'" stroke="rgba(160,190,210,.15)" stroke-dasharray="3 5"/>';}).join('')+'<polyline points="'+g+'" fill="none" stroke="#4bb7a5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+m+'" fill="none" stroke="#e6b85c" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/><circle cx="'+(W-p)+'" cy="'+g.split(' ').pop().split(',')[1]+'" r="4" fill="#4bb7a5"/><circle cx="'+(W-p)+'" cy="'+m.split(' ').pop().split(',')[1]+'" r="4" fill="#e6b85c"/></svg>';}
  function renderFlows(){var f=state.flows,total=state.budget*(f.infra+f.welfare+f.green+f.industry)/100/365;setText('fiscalTotal',n(total,2)+' 亿元');var rows=[['基础设施',f.infra,'#4bb7a5'],['民生服务',f.welfare,'#e6b85c'],['生态环境',f.green,'#78a9df'],['产业扶持',f.industry,'#b19ad9']];$('fiscalBars').innerHTML=rows.map(function(r){return '<div class="fiscal-row"><div><span>'+r[0]+'</span><b>'+r[1]+'%</b></div><div class="fiscal-track"><i style="width:'+r[1]+'%;background:'+r[2]+'"></i></div></div>';}).join('');}
  function renderDistricts(){$('districtRows').innerHTML=districts.map(function(d,i){var v=state.districts[i],delta=v.activity-d.activity,level=v.activity>=88?'活跃':v.activity>=78?'平稳':'培育';return '<tr><td><b>'+d.name+'</b></td><td>'+d.role+'</td><td><div class="district-meter"><i style="width:'+v.activity+'%"></i></div><small>'+n(v.activity,1)+'</small></td><td>'+n(v.living,1)+'</td><td><span class="district-state '+(level==='活跃'?'good':level==='培育'?'watch':'')+'">'+level+(delta? ' · '+(delta>0?'+':'')+n(delta,1):'')+'</span></td></tr>';}).join('');}
  function renderEvents(){var es=state.events.slice(-5).reverse();$('opsEvents').innerHTML=es.length?es.map(function(e){return '<div class="event-item"><time>DAY '+String(e.day).padStart(2,'0')+'</time><div><b>'+e.title+'</b><p>'+e.body+'</p></div></div>';}).join(''):'<div class="event-item"><time>DAY 01</time><div><b>模拟系统已初始化</b><p>城市经济数据已载入，等待首次政策决策。</p></div></div>';}
  function simulate(){var p=state.policy;var infra=p.infra,welfare=p.welfare,green=p.green,tax=p.tax;var budgetUsed=(infra+welfare+green)*.012;var growth=.12+(infra-30)*.008+(8-tax)*.018+(welfare-35)*.002;var happyDelta=(welfare-30)*.025+(green-15)*.035-(tax-8)*.04+(Math.random()-.5)*.35;var event;
    if(infra>=40){event={title:'重点基建项目进入施工高峰',body:'交通与市政工程带动短期投资，后续产业承载能力提升。',gdp:.22,happy:-.05};}
    else if(welfare>=50){event={title:'公共服务覆盖率提升',body:'教育、社区与医疗服务投入增加，居民满意度获得改善。',gdp:.03,happy:.35};}
    else if(green>=25){event={title:'绿色城区专项计划启动',body:'绿化与环境治理投入提升，宜居指数出现正向变化。',gdp:.02,happy:.25};}
    else if(tax>=13){event={title:'财政收入增长，企业成本承压',body:'较高税负增加财政收入，但部分市场主体扩张意愿减弱。',gdp:-.12,happy:-.2};}
    else if(tax<=6){event={title:'低税负政策释放市场活力',body:'企业经营成本下降，短期招商与消费预期改善。',gdp:.16,happy:.08};}
    else{event={title:'城市运行保持平稳',body:'产业、公共服务与基础设施维持均衡发展，未出现显著波动。',gdp:.05,happy:.04};}
    var prev={gdp:state.gdp,pop:state.pop,budget:state.budget,happy:state.happy};state.day++;state.gdp*=1+(growth+event.gdp)/100;state.pop*=1+(.006+Math.max(0,state.happy-80)*.0002)/100;state.happy=Math.max(45,Math.min(99,state.happy+happyDelta+event.happy));state.budget=Math.max(5,state.budget+tax*.006-budgetUsed+(Math.random()-.45)*.08);state.employment=Math.max(85,Math.min(99,state.employment+(growth>0?.08:-.12)));state.environment=Math.max(45,Math.min(99,state.environment+(green-15)*.018));state.last={gdp:(state.gdp/prev.gdp-1)*100,pop:(state.pop/prev.pop-1)*100,budget:state.budget-prev.budget,happy:state.happy-prev.happy};
    state.flows={infra:infra,welfare:welfare,green:green,industry:Math.max(5,100-infra-welfare-green)};
    state.districts=state.districts.map(function(d,i){
      var focus=i===1?growth*.8:i===0?green*.012:i===2?welfare*.008:i===5?welfare*.006:i===6?infra*.012:growth*.5;
      return {activity:Math.max(45,Math.min(99,d.activity+focus+(Math.random()-.5)*.8)),living:Math.max(50,Math.min(99,d.living+(i===2?welfare*.012:i===0?green*.012:happyDelta*.25)))};
    });
    event.day=state.day;state.events.push(event);state.history.push({gdp:state.gdp,happy:state.happy});if(state.history.length>30)state.history.shift();if(state.events.length>30)state.events.shift();save();render();publish();notice('政策已执行：'+event.title+'。经济、财政与区域指标已同步更新。');
  }
  ['taxRate','infraBudget','welfareBudget','greenBudget'].forEach(function(id){$(id).addEventListener('input',function(){var key=id==='taxRate'?'tax':id==='infraBudget'?'infra':id==='welfareBudget'?'welfare':'green';state.policy[key]=Number(this.value);setText(key==='tax'?'taxRateVal':key==='infra'?'infraBudgetVal':key==='welfare'?'welfareBudgetVal':'greenBudgetVal',this.value+'%');});});
  $('applyPolicy').addEventListener('click',simulate);
  $('resetPolicy').addEventListener('click',function(){state.policy={tax:8,infra:30,welfare:35,green:15};render();notice('已恢复建议配置。确认后再执行下一日模拟。');});
  $('resetOps').addEventListener('click',function(){if(!window.confirm('确定清空城市运营中心的本地模拟进度？原网站内容不会受到影响。'))return;state=clone(initial);save();render();publish();notice('模拟档案已重置。');});
  state.history=state.history&&state.history.length?state.history:[{gdp:state.gdp*.97,happy:state.happy-1},{gdp:state.gdp*.985,happy:state.happy-.4},{gdp:state.gdp,happy:state.happy}];render();save();publish();
})();
