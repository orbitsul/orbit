const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
const topbar = document.getElementById('topbar');
const toTop = document.getElementById('toTop');
const coverageBtn = document.getElementById('coverageBtn');
const assistantBtn = document.getElementById('assistantBtn');
const assistantPanel = document.getElementById('assistantPanel');
const assistantClose = document.getElementById('assistantClose');
const fairModeBtn = document.getElementById('fairModeBtn');
const fairOverlay = document.getElementById('fairOverlay');
const fairClose = document.getElementById('fairClose');

menuBtn?.addEventListener('click', () => nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

window.addEventListener('scroll', () => {
  topbar.classList.toggle('scrolled', window.scrollY > 40);
  toTop.classList.toggle('show', window.scrollY > 700);
  setActiveLink();
});

toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
coverageBtn?.addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('simulador-cobertura')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => document.getElementById('simCity')?.focus(), 600);
});

assistantBtn?.addEventListener('click', () => assistantPanel.classList.toggle('open'));
assistantClose?.addEventListener('click', () => assistantPanel.classList.remove('open'));
assistantPanel?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => assistantPanel.classList.remove('open')));

fairModeBtn?.addEventListener('click', () => fairOverlay.classList.add('open'));
fairClose?.addEventListener('click', () => fairOverlay.classList.remove('open'));
fairOverlay?.addEventListener('click', event => {
  if (event.target === fairOverlay) fairOverlay.classList.remove('open');
});
fairOverlay?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => fairOverlay.classList.remove('open')));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('[data-count]').forEach(animateCount);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .14 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('[data-count]').forEach(el => {
  if (el.closest('.reveal') === null) animateCount(el);
});

function animateCount(el) {
  if (el.dataset.done) return;
  el.dataset.done = 'true';
  const target = Number(el.dataset.count);
  const duration = target > 10000 ? 1800 : 1400;
  const start = performance.now();
  const suffix = el.closest('.hero-stats') && target < 100 ? 'ms' : '+';
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(target * eased);
    el.textContent = value.toLocaleString('pt-BR') + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function setActiveLink() {
  const sections = [...document.querySelectorAll('main section[id]')];
  let current = sections[0]?.id;
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 180) current = section.id;
  });
  nav?.querySelectorAll('a').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}
setActiveLink();

const coverageForm = document.getElementById('coverageForm');
const simulationResult = document.getElementById('simulationResult');
const simStatus = document.getElementById('simStatus');
const simTitle = document.getElementById('simTitle');
const simText = document.getElementById('simText');
const simSignal = document.getElementById('simSignal');
const simLatency = document.getElementById('simLatency');
const simPlan = document.getElementById('simPlan');
const mapCard = document.querySelector('.map-card');

coverageForm?.addEventListener('submit', event => {
  event.preventDefault();

  const city = document.getElementById('simCity')?.value.trim() || 'sua cidade';
  const state = document.getElementById('simState')?.value || 'BR';
  const district = document.getElementById('simDistrict')?.value.trim() || 'região informada';
  const place = document.getElementById('simPlace')?.value || 'residencial';
  const use = document.getElementById('simUse')?.value || 'basico';

  const southernStates = ['RS', 'SC', 'PR'];
  const coastalStates = ['RS','SC','PR','SP','RJ','ES','BA','SE','AL','PE','PB','RN','CE','PI','MA','PA','AP'];
  const centerWest = ['GO', 'MT', 'MS'];
  const isSouth = southernStates.includes(state);
  const isCoast = coastalStates.includes(state);
  const isAgro = centerWest.includes(state) || place === 'rural';

  let signal = isSouth ? 98 : 94;
  if (isAgro) signal += 1;
  if (place === 'embarcacao') signal = isCoast ? 92 : 88;
  if (place === 'rural') signal -= 1;
  if (district.length > 18) signal -= 1;
  signal = Math.max(87, Math.min(signal, 99));

  let latency = isSouth ? 24 : 31;
  if (place === 'embarcacao') latency += 7;
  if (place === 'rural') latency += 3;
  if (use === 'profissional') latency += 1;

  const planName = use === 'profissional' || place === 'empresa' || place === 'escola'
    ? 'Empresarial Orion'
    : use === 'streaming'
      ? 'Família Orbit'
      : 'Básico Rural';

  const placeLabel = {
    residencial: 'residência ou sítio',
    rural: 'operação rural',
    empresa: 'empresa',
    escola: 'escola rural',
    embarcacao: 'operação costeira'
  }[place] || 'local';

  simStatus.textContent = signal >= 94 ? 'Cobertura OrbitSul disponível' : 'Cobertura disponível com análise técnica';
  simTitle.textContent = `${city}/${state} possui cobertura estimada`;
  simText.textContent = `Para ${district}, em ${placeLabel}, a simulação indica sinal via satélite compatível com instalação OrbitSul. Plano recomendado: ${planName}.`;
  simSignal.textContent = `${signal}%`;
  simLatency.textContent = `~${latency}ms`;
  simPlan.textContent = planName;

  simulationResult.classList.add('active');
  mapCard?.classList.add('simulated');
  addLog(`Simulação concluída para ${city}/${state} com sinal estimado de ${signal}%.`);
});

const latencyLive = document.getElementById('latencyLive');
const trafficLive = document.getElementById('trafficLive');
const systemLogs = document.getElementById('systemLogs');
const logMessages = [
  'Rota inteligente recalculada para baixa latência.',
  'Satélite OS-27 sincronizado com o Núcleo Orion.',
  'Pacotes priorizados para regiões rurais do Sul.',
  'Datacenter principal confirmou redundância ativa.',
  'Mapa de cobertura atualizado automaticamente.',
  'Link costeiro estabilizado pelo canal orbital reserva.',
  'Conexão escolar rural validada pela rede Orion.',
  'Tráfego nacional distribuído sem incidentes.'
];

setInterval(() => {
  if (latencyLive) latencyLive.textContent = `${22 + Math.floor(Math.random() * 8)} ms`;
  if (trafficLive) trafficLive.textContent = `${(8.1 + Math.random() * 1.4).toFixed(1)} Tb/s`;
}, 2200);

setInterval(() => {
  const msg = logMessages[Math.floor(Math.random() * logMessages.length)];
  addLog(msg);
}, 4200);

function addLog(message) {
  if (!systemLogs) return;
  const now = new Date();
  const time = now.toLocaleTimeString('pt-BR', { hour12:false });
  const li = document.createElement('li');
  li.innerHTML = `<span>${time}</span> ${message}`;
  systemLogs.prepend(li);
  while (systemLogs.children.length > 5) systemLogs.lastElementChild.remove();
}

// Efeito leve de profundidade no hero, sem atrapalhar celulares.
const orbitScene = document.querySelector('.orbit-scene');
document.addEventListener('mousemove', event => {
  if (!orbitScene || window.innerWidth < 900) return;
  const x = (event.clientX / window.innerWidth - .5) * 14;
  const y = (event.clientY / window.innerHeight - .5) * 14;
  orbitScene.style.transform = `perspective(1200px) rotateY(${x * .18}deg) rotateX(${-y * .12}deg)`;
});
