(() => {
    'use strict';

    const REPO = 'parthmohril/kharcha';
    const FALLBACK_VERSION = 'v1.0.0';
    const FALLBACK_URL = `https://github.com/${REPO}/releases/latest`;

    const toastEl = document.getElementById('toast');
    let toastTimer;
    function toast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2000);
    }

    // 1. Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
        else document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem('kharcha-theme', next); } catch (e) {}
    });

    // 2. rAF-throttled scroll progress + sticky living phone
    const tapeFill = document.getElementById('tapeProgress');
    const stickyPhone = document.getElementById('stickyPhone');
    const spScreen = document.getElementById('spScreen');
    const storyWrapper = document.getElementById('story');
    const chapters = Array.from(document.querySelectorAll('.chapter[data-chapter]'));
    let scrollTicking = false;

    function updateScrollUI() {
        scrollTicking = false;
        if (tapeFill) {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            tapeFill.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
        }
        if (!stickyPhone || !storyWrapper || window.innerWidth < 920) {
            stickyPhone?.classList.remove('is-visible');
            return;
        }
        const rect = storyWrapper.getBoundingClientRect();
        const inStory = rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.45;
        stickyPhone.classList.toggle('is-visible', inStory);

        if (inStory) {
            let active = chapters[0]?.dataset.chapter;
            const mid = window.innerHeight * 0.5;
            for (const ch of chapters) {
                const cr = ch.getBoundingClientRect();
                if (cr.top <= mid && cr.bottom >= mid) {
                    active = ch.dataset.chapter;
                    break;
                }
            }
            if (active && spScreen && spScreen.dataset.mode !== active) {
                spScreen.dataset.mode = active;
            }
        }
    }

    function onScroll() {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateScrollUI);
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollUI();

    // 3. Scroll-triggered chapter entrances + live chart draws
    if ('IntersectionObserver' in window) {
        const chObs = new IntersectionObserver((entries, obs) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add('is-inview');
                    obs.unobserve(e.target);
                }
            });
        }, { threshold: 0.14 });
        chapters.forEach((ch) => chObs.observe(ch));
    } else {
        chapters.forEach((ch) => ch.classList.add('is-inview'));
    }

    // 4. Chapter 01 — Add Expense Mockup (Expense/Income + Voice Cycle)
    const amTabs = document.querySelectorAll('.am-tab');
    const amLabel = document.getElementById('amLabel');
    const amAmount = document.getElementById('amAmount');
    amTabs.forEach((t) => {
        t.addEventListener('click', () => {
            const isInc = t.dataset.atype === 'income';
            amTabs.forEach((x) => x.classList.toggle('is-active', x === t));
            if (amLabel) amLabel.textContent = isInc ? 'INFLOW AMOUNT' : 'OUTFLOW AMOUNT';
            if (amAmount) amAmount.innerHTML = isInc ? '<span>₹</span>65,000' : '<span>₹</span>450';
        });
    });

    const VOICE_EXAMPLES = [
        '“paid <del>500</del> sorry <b>450</b> chai”',
        '“rent <b>twelve thousand</b> via HDFC”',
        '“auto <b>120</b> cash yesterday”',
    ];
    let vIdx = 0;
    document.getElementById('voiceCycleBtn')?.addEventListener('click', () => {
        vIdx = (vIdx + 1) % VOICE_EXAMPLES.length;
        const el = document.getElementById('voicePhrase');
        if (el) el.innerHTML = VOICE_EXAMPLES[vIdx];
    });

    // 5. Chapter 02 — Real Notched Review Deck (Accept / Ignore / Undo / Add All)
    const DRAFTS = [
        { ico: '🎬', title: 'Subscription - Netflix', cat: 'Subscriptions', merch: 'Netflix', pay: 'UPI', time: 'Jan 1, 6:33 pm', amt: '₹649', isInc: false },
        { ico: '🚗', title: 'Ride with Uber', cat: 'Transport', merch: 'Uber', pay: 'UPI', time: 'Jan 1, 6:23 pm', amt: '₹320', isInc: false },
        { ico: '🏦', title: 'Salary Credit', cat: 'Income', merch: 'Employer', pay: 'NEFT', time: 'Dec 30, 10:15 am', amt: '+₹65,000', isInc: true },
    ];
    const stackEl = document.getElementById('cardStack');
    const controlsEl = document.getElementById('deckControls');
    const undoRow = document.getElementById('deckUndoRow');
    const addAllBtn = document.getElementById('addAllBtn');
    const remCount = document.getElementById('remCount');
    const doneEl = document.getElementById('deckDone');
    const counterEl = document.getElementById('deckCounter');
    let idx = 0;
    let added = 0;
    let skipped = 0;
    let history = [];
    let busy = false;

    function renderDeck() {
        if (!stackEl) return;
        const left = DRAFTS.slice(idx);
        if (undoRow) undoRow.hidden = history.length === 0;
        if (!left.length) {
            stackEl.hidden = true;
            if (controlsEl) controlsEl.hidden = true;
            if (addAllBtn) addAllBtn.hidden = true;
            if (doneEl) doneEl.hidden = false;
            if (counterEl) counterEl.textContent = 'DONE';
            const aEl = document.getElementById('addedCount');
            const sEl = document.getElementById('skippedCount');
            if (aEl) aEl.textContent = String(added);
            if (sEl) sEl.textContent = String(skipped);
            return;
        }
        stackEl.hidden = false;
        if (controlsEl) controlsEl.hidden = false;
        if (addAllBtn) addAllBtn.hidden = false;
        if (remCount) remCount.textContent = String(left.length);
        if (doneEl) doneEl.hidden = true;
        if (counterEl) counterEl.textContent = `${idx + 1} / ${DRAFTS.length}`;

        stackEl.innerHTML = left.slice(0, 3).map((d, i) => `
            <div class="review-card stack-${i}">
                <span class="stamp stamp-add">CONFIRM</span>
                <span class="stamp stamp-skip">IGNORE</span>
                <div class="rc-head">
                    <div class="rc-icon-sq">${d.ico}</div>
                    <span class="rc-type-pill ${d.isInc ? 'inc' : ''}">${d.isInc ? 'INCOME' : 'EXPENSE'}</span>
                </div>
                <div class="rc-amt-big ${d.isInc ? 'c-sage' : ''}">${d.amt}</div>
                <div class="rc-desc-bar"><span>${d.title}</span><span>✎</span></div>
                <div class="rc-perf"></div>
                <div class="rc-grid">
                    <div><small>CATEGORY</small>${d.cat}</div>
                    <div><small>MERCHANT</small>${d.merch}</div>
                    <div><small>PAYMENT</small>${d.pay}</div>
                    <div><small>DATE</small>${d.time}</div>
                </div>
                <div class="rc-foot"><span>📱 HDFC SMS</span><b>Swipe ← Ignore · Add →</b></div>
            </div>`).join('');

        const top = stackEl.querySelector('.stack-0');
        if (top) bindDrag(top);
    }

    function commit(accept) {
        if (busy || idx >= DRAFTS.length) return;
        const top = stackEl?.querySelector('.stack-0');
        if (!top) return;
        busy = true;
        const st = top.querySelector(accept ? '.stamp-add' : '.stamp-skip');
        if (st) st.style.opacity = '1';
        top.style.transform = `translate(${accept ? 125 : -125}%, -12px) rotate(${accept ? 12 : -12}deg)`;
        top.style.opacity = '0';
        history.push(accept ? 'add' : 'skip');
        if (accept) added++; else skipped++;
        toast(accept ? `✓ Added ${DRAFTS[idx].merch}` : `✕ Ignored ${DRAFTS[idx].merch}`);
        setTimeout(() => { idx++; busy = false; renderDeck(); }, 250);
    }

    function bindDrag(card) {
        let sx = 0; let dx = 0; let down = false;
        const sa = card.querySelector('.stamp-add');
        const ss = card.querySelector('.stamp-skip');
        card.addEventListener('pointerdown', (e) => {
            if (busy) return;
            down = true; sx = e.clientX; dx = 0;
            card.classList.add('is-dragging');
            card.setPointerCapture(e.pointerId);
        });
        card.addEventListener('pointermove', (e) => {
            if (!down) return;
            dx = e.clientX - sx;
            card.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
            const r = Math.min(1, Math.abs(dx) / 72);
            if (sa) sa.style.opacity = dx > 10 ? String(r) : '0';
            if (ss) ss.style.opacity = dx < -10 ? String(r) : '0';
        });
        const finish = () => {
            if (!down) return;
            down = false;
            card.classList.remove('is-dragging');
            if (Math.abs(dx) > 70) commit(dx > 0);
            else {
                card.style.transform = '';
                if (sa) sa.style.opacity = '0';
                if (ss) ss.style.opacity = '0';
            }
        };
        card.addEventListener('pointerup', finish);
        card.addEventListener('pointercancel', finish);
    }

    document.getElementById('acceptBtn')?.addEventListener('click', () => commit(true));
    document.getElementById('declineBtn')?.addEventListener('click', () => commit(false));
    document.getElementById('editHintBtn')?.addEventListener('click', () => toast('Tap any draft in-app to edit full details'));
    document.getElementById('speakHintBtn')?.addEventListener('click', () => toast('Say "change category to Food" or "confirm"'));
    document.getElementById('undoBtn')?.addEventListener('click', () => {
        if (!history.length || idx === 0) return;
        const last = history.pop();
        idx--;
        if (last === 'add') added = Math.max(0, added - 1);
        else skipped = Math.max(0, skipped - 1);
        renderDeck();
        toast('↺ Undid last card');
    });
    document.getElementById('addAllBtn')?.addEventListener('click', () => {
        const rem = DRAFTS.length - idx;
        if (rem <= 0) return;
        added += rem;
        idx = DRAFTS.length;
        history = DRAFTS.map(() => 'add');
        toast(`⚡ Added ${rem} remaining`);
        renderDeck();
    });
    document.getElementById('replayDeckBtn')?.addEventListener('click', () => {
        idx = 0; added = 0; skipped = 0; history = [];
        renderDeck();
    });
    renderDeck();

    // 6. Chapter 03 — Transactions Filter Tabs
    const txPills = document.querySelectorAll('.tx-pill');
    const txRows = document.querySelectorAll('.tx-row');
    txPills.forEach((p) => {
        p.addEventListener('click', () => {
            const f = p.dataset.tfilter;
            txPills.forEach((x) => x.classList.toggle('is-active', x === p));
            txRows.forEach((r) => { r.hidden = f !== 'all' && r.dataset.kind !== f; });
        });
    });

    // 7. Chapter 04 — Insights Treemap Switch (Category / Payment)
    const INS_MODES = {
        cat: { left: ['54%', 'Bills', '₹3,837'], food: ['20%', 'Food', '₹1,397'], s: ['Shop', '11%'], h: ['Home', '9%'], tip: '💡 Bills is your largest expense at 54% of total spend.' },
        pay: { left: ['61%', 'UPI', '₹4,340'], food: ['24%', 'Card', '₹1,708'], s: ['Cash', '9%'], h: ['Bank', '6%'], tip: '💡 UPI makes up 61% of your December spending.' },
    };
    const iswBtns = document.querySelectorAll('.isw-btn');
    iswBtns.forEach((b) => {
        b.addEventListener('click', () => {
            const d = INS_MODES[b.dataset.imode];
            if (!d) return;
            iswBtns.forEach((x) => x.classList.toggle('is-active', x === b));
            const tm = document.getElementById('realTreemap');
            if (tm) {
                tm.querySelector('.rtm-left').innerHTML = `<span class="rtm-pct">${d.left[0]}</span><strong class="rtm-name">${d.left[1]}</strong><small class="rtm-val">${d.left[2]}</small>`;
                tm.querySelector('.rtm-food').innerHTML = `<span class="rtm-pct">${d.food[0]}</span><strong class="rtm-name">${d.food[1]}</strong><small class="rtm-val">${d.food[2]}</small>`;
                tm.querySelector('.rtm-shop').innerHTML = `<strong>${d.s[0]}</strong><span>${d.s[1]}</span>`;
                tm.querySelector('.rtm-home').innerHTML = `<strong>${d.h[0]}</strong><span>${d.h[1]}</span>`;
            }
            const tip = document.getElementById('insTip');
            if (tip) tip.textContent = d.tip;
        });
    });

    // 8. Chapter 06 — HiDPI Air-Gap Vault <canvas> (pauses off-screen / hidden tab)
    const canvas = document.getElementById('vaultCanvas');
    const ctx = canvas?.getContext('2d');
    const vaultPerms = document.getElementById('vaultPerms');
    const LOGICAL_W = 520;
    const LOGICAL_H = 150;
    let vaultMode = 'kharcha';
    let vaultVisible = false;
    let vaultRafId = null;
    const packets = Array.from({ length: 6 }, (_, i) => ({ x: 100 + i * 28, y: 42 + (i % 3) * 32, vx: 1.5 + (i % 2) * 0.45, state: 'go' }));

    function setupCanvasDpr() {
        if (!canvas || !ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = LOGICAL_W * dpr;
        canvas.height = LOGICAL_H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setupCanvasDpr();

    function renderVaultPerms() {
        if (!vaultPerms) return;
        const list = vaultMode === 'kharcha'
            ? [['no', '✕ NO INTERNET'], ['no', '✕ NO NOTIFICATIONS'], ['no', '✕ NO SMS HISTORY'], ['yes', '✓ NEW ALERTS (OPT · RAM)'], ['yes', '✓ PAY ALERTS (OPT)'], ['yes', '✓ LOCK / MIC (OPT)']]
            : [['risk', '! INTERNET'], ['risk', '! NOTIFICATIONS'], ['risk', '! FULL SMS INBOX'], ['risk', '! AD_ID'], ['risk', '! ANALYTICS'], ['risk', '! CLOUD ACCOUNT']];
        vaultPerms.innerHTML = list.map(([c, t]) => `<span class="vp-badge ${c}">${t}</span>`).join('');
    }

    document.querySelectorAll('.v-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
            vaultMode = btn.dataset.vmode;
            document.querySelectorAll('.v-tab').forEach((x) => x.classList.toggle('is-active', x === btn));
            packets.forEach((p) => { p.vx = Math.abs(p.vx) || 1.6; p.state = 'go'; });
            renderVaultPerms();
            if (!vaultRafId) drawVaultFrame(true);
        });
    });

    function drawVaultFrame(singleShot = false) {
        if (!ctx || !canvas) return;
        const w = LOGICAL_W;
        const h = LOGICAL_H;
        ctx.clearRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(245, 232, 216, 0.06)';
        ctx.lineWidth = 1;
        for (let gx = 40; gx < w; gx += 40) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }

        ctx.fillStyle = '#FBF8EE'; ctx.strokeStyle = '#FFA726'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(18, 30, 74, 90, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#261910'; ctx.font = 'bold 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText('PHONE', 55, 79);

        ctx.fillStyle = vaultMode === 'kharcha' ? '#2E2A27' : '#B84A39';
        ctx.strokeStyle = vaultMode === 'kharcha' ? '#6FB58F' : '#FFB4AA';
        ctx.beginPath(); ctx.roundRect(w - 94, 30, 76, 90, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF8EE';
        ctx.fillText(vaultMode === 'kharcha' ? '0 KB' : 'CLOUD', w - 56, 79);

        if (vaultMode === 'kharcha') {
            ctx.fillStyle = '#6FB58F'; ctx.fillRect(w / 2 - 6, 16, 12, h - 32);
            ctx.font = 'bold 10px JetBrains Mono, monospace'; ctx.fillText('ANDROID OS WALL', w / 2, h - 4);
        }

        for (const p of packets) {
            if (!singleShot) p.x += p.vx;
            if (vaultMode === 'kharcha') {
                if (p.x >= w / 2 - 14) { p.vx = -Math.abs(p.vx); p.state = 'bounce'; }
                if (p.x <= 98) { p.vx = Math.abs(p.vx); p.state = 'go'; }
                ctx.fillStyle = p.state === 'bounce' ? '#FFB74D' : '#6FB58F';
            } else {
                if (p.x > w - 102) p.x = 98;
                ctx.fillStyle = '#FFB4AA';
            }
            ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
        }

        if (!singleShot && vaultVisible && !document.hidden) {
            vaultRafId = requestAnimationFrame(() => drawVaultFrame(false));
        } else {
            vaultRafId = null;
        }
    }

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function syncVaultLoop() {
        if (!ctx || reduceMotion) { drawVaultFrame(true); return; }
        if (vaultVisible && !document.hidden && !vaultRafId) {
            vaultRafId = requestAnimationFrame(() => drawVaultFrame(false));
        }
    }
    if (canvas && 'IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            vaultVisible = entries[0]?.isIntersecting || false;
            syncVaultLoop();
        }, { threshold: 0.05 }).observe(canvas);
    } else {
        vaultVisible = true;
        syncVaultLoop();
    }
    document.addEventListener('visibilitychange', syncVaultLoop);
    drawVaultFrame(true);

    // 9. Live GitHub Release + SHA-256
    let latestUrl = FALLBACK_URL;
    (async () => {
        const controller = 'AbortController' in window ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;
        try {
            const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
                headers: { Accept: 'application/vnd.github+json' },
                signal: controller?.signal,
            });
            if (!res.ok) return;
            const data = await res.json();
            const tag = data.tag_name || FALLBACK_VERSION;
            document.querySelectorAll('.js-version-pill, .js-version-text').forEach((el) => { el.textContent = tag; });
            const assets = Array.isArray(data.assets) ? data.assets : [];
            const apk = assets.find((a) => a.name && a.name.endsWith('.apk'));
            const sha = assets.find((a) => a.name && a.name.endsWith('.sha256'));
            if (apk && typeof apk.browser_download_url === 'string' && apk.browser_download_url.startsWith(`https://github.com/${REPO}/releases/download/`)) {
                latestUrl = apk.browser_download_url;
                document.querySelectorAll('.js-download-btn').forEach((b) => { b.href = latestUrl; });
                document.querySelectorAll('.js-apk-size').forEach((el) => { el.textContent = `${(apk.size / (1024 * 1024)).toFixed(1)} MB`; });
            }
            if (sha && typeof sha.browser_download_url === 'string' && sha.browser_download_url.startsWith(`https://github.com/${REPO}/releases/download/`)) {
                const sr = await fetch(sha.browser_download_url, { signal: controller?.signal });
                if (sr.ok) {
                    const hash = (await sr.text()).trim().split(/\s+/)[0];
                    if (/^[a-fA-F0-9]{64}$/.test(hash)) {
                        const shaVal = document.getElementById('shaValue');
                        const shaBox = document.getElementById('shaBox');
                        if (shaVal) shaVal.textContent = hash;
                        if (shaBox) shaBox.hidden = false;
                    }
                }
            }
        } catch (e) {}
        finally { if (timer) clearTimeout(timer); }
    })();

    // 10. Expand/collapse extra FAQs
    const toggleFaqsBtn = document.getElementById('toggleFaqsBtn');
    const extraFaqs = document.querySelectorAll('.faq-extra');
    toggleFaqsBtn?.addEventListener('click', () => {
        const expanded = toggleFaqsBtn.getAttribute('aria-expanded') === 'true';
        const next = !expanded;
        extraFaqs.forEach((item) => { item.hidden = !next; });
        toggleFaqsBtn.setAttribute('aria-expanded', String(next));
        toggleFaqsBtn.textContent = next ? 'Show fewer FAQs −' : 'Show all 10 FAQs +';
    });

    // 11. Copy helpers
    document.querySelectorAll('.js-copy-link').forEach((btn) => {
        btn.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(latestUrl); toast('APK link copied!'); }
            catch (e) { toast('Open on Android to download'); }
        });
    });
    document.getElementById('copyShaBtn')?.addEventListener('click', async () => {
        const val = document.getElementById('shaValue')?.textContent?.trim();
        if (!val) return;
        try { await navigator.clipboard.writeText(val); toast('SHA-256 copied!'); } catch (e) {}
    });
})();
