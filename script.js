let state = JSON.parse(localStorage.getItem('bighit_kombat_save')) || {
    score: 0,
    totalEarned: 0,
    tapPower: 1,
    profitPerHour: 0,
    energy: 1000,
    upgrades: [
        { id: 0, name: "🧢 Кепка с глазами", desc: "+1 к силе тапа", type: "tap", power: 1, cost: 25, lvl: 0 },
        { id: 1, name: "🍈 Биг-Хит Дыня (0.5л)", desc: "+120 Биг-Хитов/час", type: "auto", power: 120, cost: 50, lvl: 0 },
        { id: 2, name: "✌️ Уроки распальцовки", desc: "+3 к силе тапа", type: "tap", power: 3, cost: 150, lvl: 0 },
        { id: 3, name: "🍾 Баклажка 2 литра", desc: "+450 Биг-Хитов/час", type: "auto", power: 450, cost: 300, lvl: 0 },
        { id: 4, name: "⛓️ Цепочка с рынка", desc: "+10 к силе тапа", type: "tap", power: 10, cost: 800, lvl: 0 },
        { id: 5, name: "🏪 Свой ларек у падика", desc: "+2000 Биг-Хитов/час", type: "auto", power: 2000, cost: 1500, lvl: 0 },
        { id: 6, name: "🚛 Фура Биг-Хита", desc: "+10000 Биг-Хитов/час", type: "auto", power: 10000, cost: 6000, lvl: 0 }
    ]
};

const levels = [
    { name: "Лошара", span: 500 },
    { name: "Лох", span: 2000 },
    { name: "Зачем ты тратишь своё время", span: 7500 }
];
const TOTAL_CYCLE = levels.reduce((acc, l) => acc + l.span, 0);

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(freq, type = 'sine', duration = 0.08) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

const flavors = [
    { name: 'BIG HIT\nДЫНЯ', bg: 'linear-gradient(135deg, #c6ff00, #64dd17)', color: '#000' },
    { name: 'BIG HIT\nАПЕЛЬСИН', bg: 'linear-gradient(135deg, #ff9100, #ff3d00)', color: '#fff' },
    { name: 'BIG HIT\nКОЛА', bg: 'linear-gradient(135deg, #4e342e, #1b0000)', color: '#fff' },
    { name: 'BIG HIT\nТАРХУН', bg: 'linear-gradient(135deg, #00e676, #008e76)', color: '#000' }
];

function spawnFallingBigHit() {
    const container = document.getElementById('falling-container');
    if (container.children.length > 35) return;

    const flavor = flavors[Math.floor(Math.random() * flavors.length)];
    const el = document.createElement('div');
    el.className = 'falling-bighit';
    el.innerText = flavor.name;
    el.style.background = flavor.bg;
    el.style.color = flavor.color;
    el.style.left = Math.random() * 92 + 'vw';
    const duration = 1.8 + Math.random() * 1.5;
    el.style.animationDuration = duration + 's';

    container.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
}

const tapBtn = document.getElementById('tap-btn');
tapBtn.addEventListener('pointerdown', (e) => {
    if (state.energy < state.tapPower) return;

    state.score += state.tapPower;
    state.totalEarned += state.tapPower;
    state.energy -= state.tapPower;

    playSound(300 + Math.random() * 150, 'triangle', 0.07);
    spawnFallingBigHit();
    if (state.tapPower >= 5) spawnFallingBigHit();

    const floatEl = document.createElement('div');
    floatEl.className = 'float-text';
    floatEl.innerText = `+${state.tapPower}`;
    floatEl.style.left = (e.clientX - 15) + 'px';
    floatEl.style.top = (e.clientY - 25) + 'px';
    document.body.appendChild(floatEl);
    setTimeout(() => floatEl.remove(), 800);

    updateUI();
});

function buyUpgrade(id) {
    const upg = state.upgrades.find(u => u.id === id);
    if (state.score < upg.cost) return;

    state.score -= upg.cost;
    upg.lvl += 1;
    if (upg.type === 'tap') {
        state.tapPower += upg.power;
    } else {
        state.profitPerHour += upg.power;
    }
    upg.cost = Math.round(upg.cost * 1.65);

    playSound(520, 'sine', 0.15);
    for (let i = 0; i < 6; i++) setTimeout(spawnFallingBigHit, i * 80);

    renderUpgrades();
    updateUI();
}

function renderUpgrades() {
    const container = document.getElementById('tab-mine');
    container.innerHTML = '';
    state.upgrades.forEach(upg => {
        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.innerHTML = `
            <div class="upg-info">
                <h4>${upg.name} (ур. ${upg.lvl})</h4>
                <p>${upg.desc}</p>
            </div>
            <button class="upg-btn" ${state.score < upg.cost ? 'disabled' : ''} onclick="buyUpgrade(${upg.id})">
                🥤 ${upg.cost.toLocaleString()}
            </button>
        `;
        container.appendChild(card);
    });
}

function switchTab(tab, btn) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-tap').style.display = tab === 'tap' ? 'flex' : 'none';
    document.getElementById('tab-mine').style.display = tab === 'mine' ? 'block' : 'none';
    if (tab === 'mine') renderUpgrades();
}

function updateUI() {
    document.getElementById('score').innerText = Math.floor(state.score).toLocaleString();
    document.getElementById('tap-power').innerText = `+${state.tapPower}`;
    document.getElementById('profit-hour').innerText = `+${state.profitPerHour.toLocaleString()}`;
    document.getElementById('energy').innerText = Math.floor(state.energy);

    const loopNumber = Math.floor(state.totalEarned / TOTAL_CYCLE) + 1;
    let posInCycle = state.totalEarned % TOTAL_CYCLE;

    let currentLevel = levels[0];
    for (let lvl of levels) {
        if (posInCycle < lvl.span) {
            currentLevel = lvl;
            break;
        }
        posInCycle -= lvl.span;
    }

    document.getElementById('loop-count').innerText = loopNumber;
    document.getElementById('league-name').innerText = currentLevel.name;
    document.getElementById('league-progress-text').innerText = `${Math.floor(posInCycle)} / ${currentLevel.span}`;
    document.getElementById('progress-fill').style.width = `${(posInCycle / currentLevel.span) * 100}%`;

    if (document.getElementById('tab-mine').style.display === 'block') {
        const btns = document.querySelectorAll('.upg-btn');
        state.upgrades.forEach((upg, idx) => {
            if (btns[idx]) btns[idx].disabled = state.score < upg.cost;
        });
    }
}

setInterval(() => {
    if (state.energy < 1000) {
        state.energy = Math.min(1000, state.energy + 3);
    }
    if (state.profitPerHour > 0) {
        const perSec = state.profitPerHour / 3600;
        state.score += perSec;
        state.totalEarned += perSec;
    }
    localStorage.setItem('bighit_kombat_save', JSON.stringify(state));
    updateUI();
}, 1000);

updateUI();
