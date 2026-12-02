(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!$('utilityClock')) return;
  // 虚构的南风市公共事业演示基数；每秒轻微波动，不连接真实设备。
  const state = {
    seconds: 0, paused: false,
    load: 2486, loadRate: 68.4, powerSupply: 4218, green: 38.6, hz: 50.00,
    waterSupply: 186.4, reservoir: 76.8, pressure: 0.36, quality: 99.2
  };
  const fmt = (n, digits=0) => Number(n).toLocaleString('zh-CN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const drift = (v, step, min, max) => Math.max(min,Math.min(max,v+(Math.random()-.5)*step));
  function render(){
    const elapsed = state.seconds;
    const h = 18 + Math.floor(elapsed/3600), m = Math.floor(elapsed/60)%60, sec = elapsed%60;
    $('utilityClock').textContent = `${String(h%24).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
    $('powerLoad').textContent = fmt(state.load); $('powerLoadRate').textContent = `${fmt(state.loadRate,1)}%`; $('powerLoadBar').style.width = `${state.loadRate}%`;
    $('powerSupply').textContent = fmt(state.powerSupply,1); $('powerGreen').textContent = fmt(state.green,1); $('powerHz').textContent = fmt(state.hz,2);
    $('waterSupply').textContent = fmt(state.waterSupply,1); $('waterReservoir').textContent = fmt(state.reservoir,1); $('waterReservoirBar').style.width = `${state.reservoir}%`;
    $('waterPressure').textContent = fmt(state.pressure,2); $('waterQuality').textContent = fmt(state.quality,1);
  }
  function tick(){
    if(state.paused) return;
    state.seconds++;
    state.load=drift(state.load,34,2050,2920); state.loadRate=drift(state.loadRate,.9,55,82);
    state.powerSupply+=Math.max(.2,state.load/3600*.42); state.green=drift(state.green,.24,32,46); state.hz=drift(state.hz,.025,49.96,50.04);
    state.waterSupply+=Math.max(.005,state.loadRate/100*.018); state.reservoir=drift(state.reservoir,.035,68,84); state.pressure=drift(state.pressure,.012,.32,.41); state.quality=drift(state.quality,.12,98.2,99.9);
    render();
  }
  const toggle=$('utilityPause');
  toggle.addEventListener('click',()=>{state.paused=!state.paused;toggle.textContent=state.paused?'恢复数据刷新':'暂停数据刷新';toggle.setAttribute('aria-pressed',String(state.paused));});
  render(); window.setInterval(function(){if(!document.hidden)tick();},1000);
})();
