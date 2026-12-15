'use strict';

// 1. Modelo matemático: BigInt conserva exactamente los conteos grandes.
const POLICIES = {
    A: { name: 'PIN de 6 dígitos', k: 10, L: 6, N: 10n ** 6n, formula: '10⁶', description: 'Cada una de las seis posiciones admite 10 dígitos, incluido el cero inicial.' },
    B: { name: '8 letras minúsculas', k: 26, L: 8, N: 26n ** 8n, formula: '26⁸', description: 'Cada una de las ocho posiciones admite 26 letras minúsculas.' },
    C: { name: '10 caracteres mixtos', k: 62, L: 10, N: 62n ** 10n - 52n ** 10n, formula: '62¹⁰ − 52¹⁰', description: 'Se restan las cadenas formadas exclusivamente por las 52 letras para exigir al menos un dígito.' }
};
const WITHOUT_REPEAT = 10n * 9n * 8n * 7n * 6n * 5n;
const DEFAULT_SPEED = 1e9;
const SECONDS_DAY = 86400;
const SECONDS_YEAR = 31536000;
const $ = id => document.getElementById(id);
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const decimal = (n, digits = 4) => n.toLocaleString('es-EC', { maximumFractionDigits: digits });

function scientific(n) {
    if (n === 0) return '0';
    const [mantissa, exponent] = n.toExponential(5).split('e');
    return `${decimal(Number(mantissa), 5)} × 10<sup>${Number(exponent)}</sup>`;
}
function readable(n) {
    if (n === 0) return '0';
    return Math.abs(n) < .0001 || Math.abs(n) >= 1e9 ? scientific(n) : decimal(n, 6);
}
function probability(N, attempts) {
    // Intentos distintos: el número efectivo no supera el espacio válido.
    const tried = BigInt(attempts) > N ? N : BigInt(attempts);
    return Number(tried) / Number(N);
}
function timeFor(N, speed) {
    const seconds = Number(N) / speed;
    return { seconds, days: seconds / SECONDS_DAY, years: seconds / SECONDS_YEAR };
}

// 2. Navegación: una sección visible a la vez, con historial del navegador.
const pages = ['inicio', 'conteo', 'probabilidad', 'complejidad', 'resultados'];
function showPage() {
    const key = location.hash.slice(1);
    const page = pages.includes(key) ? key : 'inicio';
    pages.forEach(id => { $(id).hidden = id !== page; });
    document.querySelectorAll('nav a').forEach(a => {
        if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    $('nav').classList.remove('open');
    $('menu-toggle').setAttribute('aria-expanded', 'false');
    if (key !== 'contenido') window.scrollTo(0, 0);
}
function navigate(page) {
    if (location.hash === '#' + page) showPage();
    else location.hash = page;
}
window.addEventListener('hashchange', showPage);
$('menu-toggle').addEventListener('click', () => {
    const open = $('nav').classList.toggle('open');
    $('menu-toggle').setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('[data-start]').forEach(button => button.addEventListener('click', () => {
    $('count-policy').value = button.dataset.start;
    updateCountFields();
    calculateCount();
    navigate('conteo');
}));

// 3. Conteo: fórmula, sustitución e interpretación.
function updateCountFields() {
    const policy = $('count-policy').value;
    $('repeat-label').hidden = policy !== 'A';
    if (policy !== 'A') $('no-repeat').checked = false;
    $('count-description').textContent = POLICIES[policy].description;
}
function calculateCount() {
    const key = $('count-policy').value;
    const p = POLICIES[key];
    const restricted = key === 'A' && $('no-repeat').checked;
    const N = restricted ? WITHOUT_REPEAT : p.N;
    let details = key === 'A' ? '10 × 10 × 10 × 10 × 10 × 10' : key === 'B' ? '26 × 26 × 26 × 26 × 26 × 26 × 26 × 26' : `${fmt(62n ** 10n)} − ${fmt(52n ** 10n)}`;
    let interpretation = p.description + ' El total representa todas las cadenas válidas según esas reglas.';
    if (restricted) {
        details = '10! / (10 − 6)! = 10 × 9 × 8 × 7 × 6 × 5';
        interpretation = 'Sin repetición se eliminan 848 800 PIN, equivalentes al 84,88 % del espacio inicial. Bajo el modelo uniforme, la restricción reduce el espacio de búsqueda.';
    }
    $('count-result').innerHTML = `<span class="result-heading">POLÍTICA ${key}${restricted ? ' · SIN REPETICIÓN' : ''}</span><span class="metric">${fmt(N)}</span><p>Contraseñas válidas</p><div class="formula"><small>Fórmula y sustitución</small>${restricted ? 'V(10, 6)' : p.formula} = ${details}<br>= ${fmt(N)}</div><h3>¿Qué significa?</h3><p>${interpretation}</p>`;
}
$('count-policy').addEventListener('change', updateCountFields);
$('count-form').addEventListener('submit', event => { event.preventDefault(); calculateCount(); });

// 4. Probabilidad: intentos distintos y bloqueo opcional.
function readAttempts() {
    if (!$('prob-form').reportValidity()) return null;
    const requested = Number($('attempts').value);
    return { requested, effective: $('block').checked ? Math.min(requested, 5) : requested };
}
function calculateProbability() {
    const m = readAttempts();
    if (!m) return;
    const key = $('prob-policy').value;
    const N = POLICIES[key].N;
    const value = probability(N, m.effective);
    const used = BigInt(m.effective) > N ? N : BigInt(m.effective);
    $('prob-result').innerHTML = `<span class="result-heading">POLÍTICA ${key} · ${fmt(used)} CANDIDATOS</span><span class="metric">${readable(value * 100)} %</span><p>Probabilidad de acierto bajo selección uniforme</p><div class="formula"><small>Fórmula y sustitución</small>P = min(m, N) / N<br>P = ${fmt(used)} / ${fmt(N)}<br>P = ${readable(value)}</div><h3>¿Qué significa?</h3><p>${$('block').checked ? 'El bloqueo reduce a un máximo de cinco candidatos por episodio de intentos. ' : ''}${key === 'A' && m.effective === 1000 ? 'En A, 1.000 intentos representan una posibilidad entre mil. ' : ''}El porcentaje expresa la fracción de claves válidas cubierta por los intentos; no mide los hábitos reales de los usuarios.</p>`;
}
$('prob-form').addEventListener('submit', event => { event.preventDefault(); calculateProbability(); });
document.querySelectorAll('[data-attempts]').forEach(button => button.addEventListener('click', () => {
    $('attempts').value = button.dataset.attempts;
}));

// 5. Complejidad y conversiones de tiempo.
function readSpeed() {
    if (!$('time-form').reportValidity()) return null;
    return Number($('speed').value);
}
function calculateTime() {
    const speed = readSpeed();
    if (!speed) return;
    const key = $('time-policy').value;
    const p = POLICIES[key];
    const t = timeFor(p.N, speed);
    $('time-result').innerHTML = `<span class="result-heading">POLÍTICA ${key} · TIEMPO MÁXIMO</span><span class="metric">${readable(t.seconds)} s</span><div class="formula"><small>Complejidad y fórmula</small>O(k<sup>L</sup>) = O(${p.k}<sup>${p.L}</sup>) para la familia de búsquedas<br>T = N / v = ${fmt(p.N)} / ${fmt(speed)}</div><div class="table-wrap"><table><thead><tr><th>Unidad</th><th>Resultado</th></tr></thead><tbody><tr><td>Segundos</td><td>${readable(t.seconds)}</td></tr><tr><td>Días (s / 86 400)</td><td>${readable(t.days)}</td></tr><tr><td>Años (s / 31 536 000)</td><td>${readable(t.years)}</td></tr></tbody></table></div><h3>¿Qué significa?</h3><p>Se supone que la contraseña aparece al final de una búsqueda sin bloqueos. La velocidad real depende del sistema y del costo de cada comprobación.</p>`;
}
$('time-form').addEventListener('submit', event => { event.preventDefault(); calculateTime(); });
$('default-speed').addEventListener('click', () => { $('speed').value = DEFAULT_SPEED; });

// 6. Comparaciones y gráficos, siempre usando los mismos datos.
function table(headers, rows) {
    return `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell,i) => i === 0 ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function compare(kind) {
    const target = $(`${kind}-comparison`);
    let html = '';
    if (kind === 'count') {
        html = '<h2>Comparación de combinaciones</h2>' + table(['Política','Fórmula','Contraseñas válidas'], Object.entries(POLICIES).map(([key,p]) => [key,p.formula,fmt(p.N)]).concat([['A sin repetición','10! / 4!',fmt(WITHOUT_REPEAT)]]));
    } else if (kind === 'prob') {
        const m = readAttempts(); if (!m) return;
        html = `<h2>Comparación con hasta ${fmt(m.effective)} intentos distintos</h2>` + table(['Política','Probabilidad decimal','Porcentaje'], Object.entries(POLICIES).map(([key,p]) => {const v = probability(p.N,m.effective);return [key,readable(v),readable(v*100)+' %'];}));
    } else {
        const speed = readSpeed(); if (!speed) return;
        html = `<h2>Comparación a ${fmt(speed)} intentos/s</h2>` + table(['Política','Segundos','Días','Años'], Object.entries(POLICIES).map(([key,p]) => {const t = timeFor(p.N,speed);return [key,readable(t.seconds),readable(t.days),readable(t.years)];}));
    }
    target.innerHTML = html;
    target.hidden = false;
    target.scrollIntoView({block:'nearest'});
}
document.querySelectorAll('[data-compare]').forEach(button => button.addEventListener('click', () => compare(button.dataset.compare)));
function toggleDetails(button, target, openText, closedText) {
    const open = target.hidden;
    target.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? openText : closedText;
}
$('common-button').addEventListener('click', () => toggleDetails($('common-button'), $('common-result'), 'Ocultar respuesta', 'Mostrar respuesta'));
$('growth-button').addEventListener('click', () => {
    const next = 62n ** 11n - 52n ** 11n;
    const ratio = Number(next) / Number(POLICIES.C.N);
    $('growth-result').innerHTML = `<div class="formula"><small>Política C con 11 caracteres</small>62¹¹ − 52¹¹ = ${fmt(next)}</div><p>El espacio válido aumenta aproximadamente ${decimal(ratio,2)} veces manteniendo la condición de al menos un dígito. Sin esa restricción, cada carácter adicional multiplica el espacio exactamente por 62.</p>`;
    toggleDetails($('growth-button'), $('growth-result'), 'Ocultar ejemplo', 'Ver ejemplo con la política C');
});
function renderSummary() {
    $('summary-cards').innerHTML = Object.entries(POLICIES).map(([key,p]) => {
        const t = timeFor(p.N, DEFAULT_SPEED);
        const text = key === 'A' ? '0,001 s' : key === 'B' ? decimal(t.seconds,2)+' s' : decimal(t.years,2)+' años';
        return `<article class="panel"><span class="eyebrow">POLÍTICA ${key}</span><span class="metric">${text}</span><p>Tiempo máximo teórico</p></article>`;
    }).join('');
    $('summary-table').innerHTML = '<h2>Resultados de la guía</h2>' + table(['Política','Combinaciones','P(1.000 intentos)','Tiempo máximo (s)'],Object.entries(POLICIES).map(([key,p]) => [key,fmt(p.N),readable(probability(p.N,1000)),readable(timeFor(p.N,DEFAULT_SPEED).seconds)]));
    $('chart').innerHTML = Object.entries(POLICIES).map(([key,p]) => {
        const log = Math.log10(Number(p.N));
        return `<div class="chart-row"><span>Política ${key}</span><div class="track"><div class="bar" style="width:${log/18*100}%"></div></div><span>${decimal(log,2)}</span></div>`;
    }).join('');
}
$('print-results').addEventListener('click', () => window.print());

// 7. Ayuda y arranque de la aplicación.
const dialog = $('help-dialog');
function openHelp() { if (!dialog.open) dialog.showModal(); }
$('help-open').addEventListener('click', openHelp);
document.querySelectorAll('[data-help]').forEach(button => button.addEventListener('click', openHelp));
$('help-close').addEventListener('click', () => dialog.close());
$('help-start').addEventListener('click', () => { dialog.close(); navigate('conteo'); });
updateCountFields();
renderSummary();
showPage();
