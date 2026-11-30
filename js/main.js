/* main.js — boot order + loader ♡ */
import { $, $$, pick, reduce, on, emit, remeasure } from './core.js';
import { initNav, initProgress, initReveal, initSky, initRibbons, initDepth, initHero } from './scroll.js';
import { initTyping, initCountUps, initTilt, initMagnetic, initTrail, initTaps, initParty, initBats, kuromiParty } from './fun.js';
import { initKuromi } from './kuromi.js';

const root = document.documentElement;
root.classList.add('booted');
window.__aimanBooted = true;

/* ---------- loader: real progress from images + fonts (+ three.js later) ---------- */
const LINES = ['sharpening skulls…', 'tying bows…', 'compiling cuteness.cpp…', 'feeding the bats…',
    'polishing sparkles ✦', 'waking up kuromi…', 'counting hearts ♡', 'untangling ribbons…'];
const loader = $('.loader');
const jobs = new Map();
export function loadJob(name, promise) {
    jobs.set(name, false);
    renderLoad();
    return Promise.resolve(promise).catch(() => {}).finally(() => { jobs.set(name, true); renderLoad(); });
}
function renderLoad() {
    if (!loader) return;
    const done = [...jobs.values()].filter(Boolean).length;
    loader.style.setProperty('--load', Math.max(0.05, done / Math.max(1, jobs.size)).toFixed(2));
}
if (loader) {
    $('.loader-line').textContent = pick(LINES);
    const lineTimer = setInterval(() => { $('.loader-line').textContent = pick(LINES); }, 700);
    $$('img').forEach((im, i) => {
        if (im.complete) return;
        loadJob('img' + i, new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }));
    });
    loadJob('fonts', document.fonts ? document.fonts.ready : null);
    loadJob('page', new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const t0 = performance.now();
    const hide = () => {
        clearInterval(lineTimer);
        loader.classList.add('done');
        setTimeout(() => { loader.remove(); emit('loaded'); }, reduce ? 0 : 650);
    };
    const waitAll = () => Promise.all([...jobs.keys()].map(k => new Promise(r => {
        const check = () => jobs.get(k) ? r() : setTimeout(check, 60);
        check();
    })));
    Promise.race([waitAll(), new Promise(r => setTimeout(r, 3500))])
        .then(() => setTimeout(hide, reduce ? 0 : Math.max(0, 900 - (performance.now() - t0))));
} else queueMicrotask(() => emit('loaded'));

/* ---------- boot everything ---------- */
initNav();
initProgress();
initSky();
initRibbons();
initDepth();
initHero();
initTyping();
initCountUps();
initTilt();
initMagnetic();
initTrail();
initTaps();
initParty();
initBats();
initKuromi();
initReveal();

on('kuromi-caught', n => { if (n === 5) kuromiParty('catch'); });
remeasure();
