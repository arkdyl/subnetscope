const form = document.getElementById('calc-form');
const input = document.getElementById('cidr-input');
const result = document.getElementById('result');

function parseCidr(raw) {
    const parts = raw.trim().split('/');
    if (parts.length !== 2) return null;

    const perfix = Number(parts[1]);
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

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = parseCidr(input.value);
    if (!parsed) {
        result.textContent = 'Invalid IPv4/CIDR format.';
        return;
    }
    result.textContent = `Parsed prefix /${parsed.prefix}`;
});