/* 南风市市民生活系统 · 独立本地模拟 */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id);};
  if(!$('citizen-life'))return;
  var KEY='nanfeng_citizen_life_v1';
  var basePeople=[
    {id:'c01',name:'林知夏',age:28,district:'元美镇',job:'城市规划师',income:12600,savings:38000,mood:86,home:90,work:88,leisure:78,story:'早上乘坐轨道交通前往 CBD 上班，中午在街角餐馆用餐，傍晚沿着绿道散步回家。'},
    {id:'c02',name:'周予安',age:34,district:'河东镇',job:'社区医生',income:10800,savings:56200,mood:89,home:94,work:87,leisure:83,story:'上午在社区卫生服务中心接诊，午休时去附近公园走了一圈，晚上陪家人吃饭。'},
    {id:'c03',name:'陈星野',age:22,district:'喵宁镇',job:'大学生',income:1800,savings:4600,mood:82,home:78,work:84,leisure:91,story:'上午有两节专业课，下午在图书馆做课题，晚饭后和同学去校园商业街。'},
    {id:'c04',name:'许明川',age:41,district:'新萝港镇',job:'老城商铺经营者',income:9200,savings:73500,mood:79,home:82,work:76,leisure:72,story:'一早开门整理货架，午后老街游客多了起来，打烊后盘点当天营业额。'},
    {id:'c05',name:'顾清禾',age:30,district:'南风街道',job:'软件工程师',income:15800,savings:91400,mood:84,home:83,work:89,leisure:75,story:'在科技园区完成项目评审，中午点了附近的简餐，晚上下班后去健身房锻炼。'},
    {id:'c06',name:'唐嘉树',age:37,district:'金都镇',job:'商场招商主管',income:13200,savings:68200,mood:81,home:85,work:82,leisure:79,story:'上午巡查商场店铺，下午协调新店开业，傍晚查看客流数据后搭公交回家。'},
    {id:'c07',name:'沈望舒',age:26,district:'云端镇',job:'新能源项目助理',income:11400,savings:29400,mood:83,home:80,work:85,leisure:80,story:'上午到新区项目现场查看施工进度，下午整理环保数据，晚上在小区附近买菜。'},
    {id:'c08',name:'陆远舟',age:45,district:'万象镇',job:'市政服务人员',income:9800,savings:108000,mood:85,home:88,work:90,leisure:74,story:'上午处理市民办事窗口的业务，午后参加社区协调会议，傍晚沿广场散步。'}
  ];
  var voices=[
    ['河东镇居民','最近社区公园的照明改善了，晚饭后散步更方便。'],
    ['喵宁镇学生','希望大学城到万象枢庭的晚间班次再密一点。'],
    ['新萝港镇店主','老街周末人流不错，如果停车更方便就好了。'],
    ['云端镇居民','新区生活配套越来越齐全，期待再开一家社区诊所。'],
    ['金都镇上班族','商业街选择很多，午休时间也能快速解决吃饭问题。'],
    ['元美镇居民','绿道很舒服，希望沿线再增加一些休息座椅。']
  ];
  var state=load();
  function clone(v){return JSON.parse(JSON.stringify(v));}
  function load(){try{var v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.people)&&v.people.length===basePeople.length)return v;}catch(e){}return {day:1,selected:'c01',people:clone(basePeople),logs:[]};}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  function fmt(v){return Number(v).toLocaleString('zh-CN',{maximumFractionDigits:0});}
  function clamp(v){return Math.max(35,Math.min(99,v));}
  function current(){return state.people.find(function(p){return p.id===state.selected;})||state.people[0];}
  function render(){var eco=window.NANFENG_ECONOMY&&window.NANFENG_ECONOMY.getSnapshot?window.NANFENG_ECONOMY.getSnapshot():null;var day=eco?eco.day:state.day;state.day=day;$('citizenDay').textContent='第 '+String(day).padStart(2,'0')+' 日';$('citizenCount').textContent=state.people.length+' 人';var avg=state.people.reduce(function(a,p){return a+p.mood;},0)/state.people.length,inc=state.people.reduce(function(a,p){return a+p.income;},0)/state.people.length;$('citizenAvgMood').textContent=avg.toFixed(1);$('citizenAvgIncome').textContent='¥'+fmt(inc);$('citizenEmployment').textContent=eco&&eco.employment<90?'就业承压':'整体稳定';
    $('citizenList').innerHTML=state.people.map(function(p){return '<button type="button" class="citizen-person-row '+(p.id===state.selected?'active':'')+'" data-citizen="'+p.id+'"><span class="citizen-mini-avatar">'+p.name.charAt(0)+'</span><span><b>'+p.name+'</b><small>'+p.district+' · '+p.job+'</small></span><em>'+p.mood+'</em></button>';}).join('');
    var p=current();$('citizenAvatar').textContent=p.name.charAt(0);$('citizenName').textContent=p.name;$('citizenMeta').textContent=p.age+' 岁 · '+p.district+' · '+p.job;$('citizenIncome').textContent='¥'+fmt(p.income);$('citizenSavings').textContent='¥'+fmt(p.savings);$('citizenDistrict').textContent=p.district;$('citizenMood').textContent=p.mood+' / 100';$('citizenStory').textContent=p.story;$('citizenHomeBar').style.width=p.home+'%';$('citizenWorkBar').style.width=p.work+'%';$('citizenLeisureBar').style.width=p.leisure+'%';$('citizenMoodTag').textContent=p.mood>=88?'生活舒心':p.mood>=78?'生活平稳':'近期略有压力';
    $('citizenVoices').innerHTML=voices.slice(0,4).map(function(v,i){return '<div class="citizen-voice"><span>市民建议 · '+(i+1)+'</span><b>'+v[0]+'</b><p>'+v[1]+'</p></div>';}).join('');
    var bullets=[];if(eco){if(eco.happiness>=85)bullets.push(['城市幸福感保持高位','公共服务与生活环境整体评价较好。']);else if(eco.happiness<78)bullets.push(['部分居民反映生活压力','建议关注公共服务与就业支持。']);if(eco.environment>=82)bullets.push(['绿色出行热度上升','公园、绿道和公共交通获得更多关注。']);if(eco.employment<90)bullets.push(['就业市场出现波动','部分行业招聘节奏放缓，居民消费更谨慎。']);if(eco.latestEvent)bullets.push([eco.latestEvent.title,eco.latestEvent.body]);}if(!bullets.length)bullets=[['城市生活运行平稳','市民照常工作、学习与休闲，等待下一次城市模拟更新。'],['社区服务持续开放','公共交通、商业设施与社区服务保持日常运行。']];$('citizenBulletin').innerHTML=bullets.slice(0,4).map(function(b){return '<div class="citizen-bulletin-item"><b>'+b[0]+'</b><p>'+b[1]+'</p></div>';}).join('');
  }
  function updateDay(e){var d=e&&e.detail?e.detail:(window.NANFENG_ECONOMY&&window.NANFENG_ECONOMY.getSnapshot?window.NANFENG_ECONOMY.getSnapshot():null);if(!d)return;if(d.day<state.day){state.day=d.day;state.logs.unshift({day:d.day,text:'城市模拟日期已重置；市民档案保留独立进度。'});state.logs=state.logs.slice(0,20);save();render();return;}if(d.day===state.day)return;var delta=d.happiness-82.6,jobFactor=(d.employment-94.2)*.05,green=(d.environment-78.5)*.035;state.people.forEach(function(p,i){var drift=delta*.06+jobFactor+green+(Math.random()-.5)*1.8;p.mood=clamp(Math.round(p.mood+drift));p.home=clamp(Math.round(p.home+green+(Math.random()-.5)*.7));p.work=clamp(Math.round(p.work+jobFactor+(Math.random()-.5)*.8));p.leisure=clamp(Math.round(p.leisure+green*.5+(Math.random()-.5)*1.2));p.savings=Math.max(0,p.savings+p.income/30*(.12+(p.mood-80)*.003));if(i===0&&d.latestEvent)p.story='今天城市发生了「'+d.latestEvent.title+'」。'+d.latestEvent.body;} );state.day=d.day;state.logs.unshift({day:d.day,text:'城市进入第 '+d.day+' 日，居民生活状态已根据经济与公共服务变化更新。'});state.logs=state.logs.slice(0,20);save();render();}
  $('citizenList').addEventListener('click',function(e){var b=e.target.closest('[data-citizen]');if(!b)return;state.selected=b.getAttribute('data-citizen');save();render();});
  $('citizenShuffle').addEventListener('click',function(){var pool=state.people.filter(function(p){return p.id!==state.selected;});state.selected=pool[Math.floor(Math.random()*pool.length)].id;save();render();});
  $('citizenReset').addEventListener('click',function(){if(!confirm('确定重置市民生活模拟？不会影响城市运营中心、证券账户和原网站内容。'))return;try{localStorage.removeItem(KEY);}catch(e){}state={day:1,selected:'c01',people:clone(basePeople),logs:[]};save();render();});
  $('citizenExport').addEventListener('click',function(){var blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='nanfeng-citizen-save.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1500);});
  window.addEventListener('nanfeng:economy-update',updateDay);render();save();
})();