const hopForm = document.getElementById('hop-form');
const hopName = document.getElementById('hop-name');
const hopRtt = document.getElementById('hop-rtt');
const hopLoss = document.getElementById('hop-loss');
const hopList = document.getElementById('hop-list');
const hopSummary = document.getElementById('hop-summary');

const STORAGE_KEY = 'subnetscope_topology_v1';

function loadHops() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const data = JSON.parse(raw);
        return Array.isArray(data.hops) ? data.hops : [];
    } catch {
        return [];
    }
}

function saveHops() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, hops }));
}

let hops = loadHops();

function renderHops() {
    hopList.innerHTML = '';
    let totalRtt = 0;
    let survival = 1;

    hops.forEach((hop, idx) => {
        totalRtt += Number(hop.rtt) || 0;
        survival *= 1 - Math.min(100, Math.max(0, Number(hop.loss) || 0)) / 100;

        const li = document.createElement('li');
        const text = document.createElement('span');
        text.textContent = `${idx + 1}. ${hop.name} - ${hop.rtt} ms, ${hop.loss}% loss`;

        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = 'x';
        del.addEventListener('click', () => {
            hops.splice(idx, 1);
            renderHops();
        });

        li.append(text, del);
        hopList.appendChild(li);
    });

    const lossPct = ((1 - survival) * 100).toFixed(1);
    hopSummary.textContent = hops.length
        ? `Total RTT: ${totalRtt.toFixed(1)} ms | Estimated path loss: ${lossPct}%`
        : 'No hops added yet.';
}

saveHops();

hopForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hops.push({
        name: hopName.value.trim(),
        rtt: Number(hopRtt.value),
        loss: Number(hopLoss.value),
    });
    hopName.balue = '';
    renderHops();
});

renderHops();