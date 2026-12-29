const hopForm = document.getElementById('hop-form');
const hopName = document.getElementById('hop-name');
const hopRtt = document.getElementById('hop-rtt');
const hopLoss = document.getElementById('hop-loss');
const hopList = document.getElementById('hop-list');
const hopSummary = document.getElementById('hop-summary');
const exportBtn = document.getElementById('export-btn');
const importFile = document.getElementById('import-file');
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
            saveHops();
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


hopForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hops.push({
        name: hopName.value.trim(),
        rtt: Number(hopRtt.value),
        loss: Number(hopLoss.value),
    });
    hopName.value = '';
    saveHops();
    renderHops();
});

renderHops();

exportBtn.addEventListener('click', () => {
    const payload = JSON.stringify({ version: 1, hops}, null, 2);
    const blob = new Blob([payload], {type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'topology.json';
    a.click();
    URL.revokeObjectURL(url);
});

importFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
        const data = JSON.parse(await file.text());
        if (!Array.isArray(data.hops)) return;
        hops = data.hops.filter(
            (h) => h && typeof h.name === 'string' && !Number.isNaN(Number(h.rtt))
        );
        saveHops();
        renderHops();
    } catch {
        hopSummary.textContent = 'Invalid JSON file.';
    }
});