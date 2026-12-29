const form = document.getElementById('calc-form');
const input = document.getElementById('cidr-input');
const result = document.getElementById('result');
let lastIp = null;
let lastPrefix = null;

function parseCidr(raw) {
    const parts = raw.trim().split('/');
    if (parts.length !== 2) return null;

    const prefix = Number(parts[1]);
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;

    const octets = parts[0].split('.').map(Number);
    if (octets.length !== 4) return null;

    for (const n of octets) {
        if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    }

    const ip =
        ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;

        return {ip, prefix };
}

function intToIp(num) {
    return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255,
    ].join('.');
}

function maskFromPrefix(prefix) {
    if (prefix === 0) return 0;
    return (0xffffffff << (32 - prefix)) >>> 0;
}

function renderSummary(ip, prefix) {
    lastIp = ip;
    lastPrefix = prefix;
    const mask = maskFromPrefix(prefix);
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const hostCount = prefix >= 31 ? 0 : Math.pow(2, 32 - prefix) - 2;
    const firstHost = prefix >= 31 ? '-' : intToIp((network + 1) >>> 0);
    const lastHost = prefix >= 31 ? '-' : intToIp((broadcast - 1) >>> 0);

    result.innerHTML = `
        <div>Network: ${intToIp(network)}/${prefix}</div>
        <div>Mask: ${intToIp(mask)}</div>
        <div>Broadcast: ${intToIp(broadcast)}</div>
        <div>Host range: ${firstHost} - ${lastHost}</div>
        <div>Usable hosts: ${hostCount}</div>
        <div class="bin">IP bin: ${intToBinary(ip)}</div>
        <div class="bin">Mask bin: ${intToBinary(mask)}</div>
    `;
}

function intToBinary(num) {
    return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255,
    ]
        .map((n) => n.toString(2).padStart(8, '0'))
        .join('.');
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseCidr(input.value);
    if (!parsed) {
        result.textContent = 'Invalid IPv4/CIDR format.';
        return;
    }
    renderSummary(parsed.ip, parsed.prefix);
});

const copyBtn = document.getElementById('copy-btn');

copyBtn.addEventListener('click', () => {
    const text = result.innerText.trim();
    if (!text) return;
    navigator.clipboard?.writeText(text);
});

const subnetsBox = document.getElementById('subnets');

function splitNetwork(ip, prefix, parts) {
    const extraBits = Math.log2(parts);
    const newPrefix = prefix + extraBits;
    if (newPrefix > 30) return null;

    const mask = maskFromPrefix(prefix);
    const baseNet = (ip & mask) >>> 0;
    const blockSize = Math.pow(2, 32 - newPrefix);
    const list = [];

    for (let i = 0; i < parts; i++) {
        const net = (baseNet + i * blockSize) >>> 0;
        const broadcast = (net + blockSize - 1) >>> 0;
        const first = intToIp((net + 1) >>> 0);
        const last = intToIp((broadcast - 1) >>> 0);
        list.push({ net: intToIp(net), newPrefix, first, last});
    }
    return list;
}

document.querySelectorAll('#split-controls button[data-parts]').forEach((btn) => {
    btn.addEventListener('click', () => {
        if (lastIp === null || lastPrefix === null) return;
        const parts = Number(btn.dataset.parts);
        const rows = splitNetwork(lastIp, lastPrefix, parts);
        if (!rows) {
            subnetsBox.textContent = 'Prefix too large to split.';
            return;
        }
        subnetsBox.innerHTML = rows
            .map((r) => `<div>${r.net}/${r.newPrefix} (${r.first} - ${r.last})</div>`)
            .join('');
    });
});