// ==UserScript==
// @name         YouTube Mod Menu (Unbreakable Ultimate)
// @namespace    http://tampermonkey.net/
// @version      11.0
// @description  Permanent button, Tabs, Themes, Keybinds, and Auto-Save!
// @author       Gemini
// @match        *://*.youtube.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // ==========================================
    //         SAVE SYSTEM & SETTINGS
    // ==========================================
    const defaultPrefs = {
        theme: { bg: '#111111', accent: '#ff0000', btn: '#333333' },
        keys: {},
        toggles: { autoLike: false, autoRandom: false, hideShorts: false }
    };

    let prefs = JSON.parse(localStorage.getItem('ytGeminiMods')) || defaultPrefs;
    prefs.theme = { ...defaultPrefs.theme, ...prefs.theme };
    prefs.keys = { ...defaultPrefs.keys, ...prefs.keys };
    prefs.toggles = { ...defaultPrefs.toggles, ...prefs.toggles };

    function savePrefs() {
        localStorage.setItem('ytGeminiMods', JSON.stringify(prefs));
    }

    const keyActions = {};

    // Listen for custom keybinds
    window.addEventListener('keydown', (e) => {
        if (e.target.matches('input, textarea, [contenteditable]')) return;
        if (keyActions[e.key]) {
            e.preventDefault();
            keyActions[e.key]();
        }
    });

    function injectMenu() {
        if (document.getElementById('gemini-shadow-host')) return;

        // 1. Host & Shadow DOM Setup
        const host = document.createElement('div');
        host.id = 'gemini-shadow-host';
        host.style.cssText = 'position: fixed; top: 15px; left: 60px; z-index: 2147483647;';

        function applyTheme() {
            host.style.setProperty('--mod-bg', prefs.theme.bg);
            host.style.setProperty('--mod-accent', prefs.theme.accent);
            host.style.setProperty('--mod-btn', prefs.theme.btn);
        }
        applyTheme();

        document.documentElement.appendChild(host);
        const shadow = host.attachShadow({mode: 'closed'});

        // 2. The Unbreakable Toggle Button
        const toggleBtn = document.createElement('button');
        toggleBtn.textContent = '⚙️ YT MODS';
        toggleBtn.style.cssText = 'background: var(--mod-accent); color: white; border: 2px solid white; border-radius: 5px; padding: 10px 15px; cursor: pointer; font-weight: bold; font-family: sans-serif; box-shadow: 0 4px 6px rgba(0,0,0,0.5); transition: background 0.3s;';
        shadow.appendChild(toggleBtn);

        // 3. Menu Container
        const menu = document.createElement('div');
        menu.style.cssText = 'display: none; background: var(--mod-bg); border: 2px solid var(--mod-accent); padding: 15px; margin-top: 10px; border-radius: 8px; flex-direction: column; gap: 10px; width: 250px; font-family: sans-serif; max-height: 85vh; overflow-y: auto; transition: background 0.3s, border-color 0.3s; color: white;';
        shadow.appendChild(menu);

        // Click the red button to open/close the menu
        toggleBtn.onclick = () => menu.style.display = menu.style.display === 'none' ? 'flex' : 'none';

        // --- TAB SYSTEM ---
        const tabHeader = document.createElement('div');
        tabHeader.style.cssText = 'display: flex; gap: 2px; border-bottom: 2px solid #444; padding-bottom: 5px; flex-wrap: wrap;';
        menu.appendChild(tabHeader);

        const tabContent = document.createElement('div');
        tabContent.style.cssText = 'display: flex; flex-direction: column; gap: 8px;';
        menu.appendChild(tabContent);

        function createPanel() {
            const panel = document.createElement('div');
            panel.style.cssText = 'display: none; flex-direction: column; gap: 8px;';
            tabContent.appendChild(panel);
            return panel;
        }

        const panelVideo = createPanel();
        const panelAudio = createPanel();
        const panelAuto  = createPanel();
        const panelTools = createPanel();
        const panelTheme = createPanel();

        const tabBtns = [];
        function createTabBtn(text, targetPanel, isActive = false) {
            const btn = document.createElement('button');
            btn.textContent = text;
            btn.style.cssText = `flex: 1 1 30%; padding: 5px; font-size: 11px; font-weight: bold; cursor: pointer; border: none; border-radius: 4px; background: ${isActive ? 'var(--mod-accent)' : '#222'}; color: white; transition: 0.2s; margin-bottom: 2px;`;
            if (isActive) targetPanel.style.display = 'flex';

            btn.onclick = () => {
                [panelVideo, panelAudio, panelAuto, panelTools, panelTheme].forEach(p => p.style.display = 'none');
                tabBtns.forEach(b => b.style.background = '#222');
                targetPanel.style.display = 'flex';
                btn.style.background = 'var(--mod-accent)';
            };
            tabBtns.push(btn);
            tabHeader.appendChild(btn);
        }

        createTabBtn('🎥 Video', panelVideo, true);
        createTabBtn('🔊 Audio', panelAudio, false);
        createTabBtn('🤖 Auto', panelAuto, false);
        createTabBtn('🛠️ Tools', panelTools, false);
        createTabBtn('🎨 Theme', panelTheme, false);

        // --- HELPER FUNCTIONS ---
        function updateBtnText(btn, text) {
            btn.textContent = text + ' ';
            const gear = document.createElement('span');
            gear.textContent = '⚙️';
            gear.style.cssText = 'float:right; font-size:10px; opacity:0.5;';
            btn.appendChild(gear);
        }

        function addFeature(name, onClickAction, parentPanel, settingsBuilder) {
            const container = document.createElement('div');
            container.style.cssText = 'display: flex; flex-direction: column; background: #222; border: 1px solid #444; border-radius: 4px; overflow: hidden;';

            const btn = document.createElement('button');
            updateBtnText(btn, name);
            btn.style.cssText = 'background: var(--mod-btn); color: white; border: none; padding: 10px; cursor: pointer; font-weight: bold; transition: filter 0.2s, background 0.3s; text-align: left; font-size: 12px;';
            btn.onmouseover = () => btn.style.filter = 'brightness(1.3)';
            btn.onmouseout = () => btn.style.filter = 'brightness(1)';

            const settingsPanel = document.createElement('div');
            settingsPanel.style.cssText = 'display: none; padding: 8px; background: rgba(0,0,0,0.3); border-top: 1px solid #444; flex-direction: column; gap: 6px;';

            btn.onclick = onClickAction;
            btn.oncontextmenu = (e) => {
                e.preventDefault();
                settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'flex' : 'none';
            };

            container.appendChild(btn);
            container.appendChild(settingsPanel);
            parentPanel.appendChild(container);

            if (settingsBuilder) settingsBuilder(settingsPanel, btn);
            return { btn, settingsPanel };
        }

        function addKeybindUI(panel, actionId, actionFunc) {
            const wrap = document.createElement('div');
            wrap.style.cssText = 'display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#ccc;';
            const spanText = document.createElement('span');
            spanText.textContent = 'Hotkey:';
            wrap.appendChild(spanText);

            const bindBtn = document.createElement('button');
            bindBtn.style.cssText = 'background:#444; color:white; border:none; padding:3px 6px; border-radius:3px; cursor:pointer; font-size:10px; font-weight:bold; min-width: 40px;';

            let currentKey = prefs.keys[actionId] || null;
            bindBtn.textContent = currentKey ? currentKey.toUpperCase() : 'None';

            if (currentKey) keyActions[currentKey] = actionFunc;

            bindBtn.onclick = () => {
                bindBtn.textContent = 'Press...';
                bindBtn.style.background = '#ffaa00';

                const listener = (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    if (currentKey) {
                        delete keyActions[currentKey];
                        delete prefs.keys[actionId];
                    }

                    if (e.key === 'Escape') {
                        currentKey = null;
                        bindBtn.textContent = 'None';
                    } else {
                        currentKey = e.key;
                        prefs.keys[actionId] = currentKey;
                        keyActions[currentKey] = actionFunc;
                        bindBtn.textContent = e.key.toUpperCase();
                    }

                    savePrefs();
                    bindBtn.style.background = '#444';
                    window.removeEventListener('keydown', listener, true);
                };
                window.addEventListener('keydown', listener, true);
            };
            wrap.appendChild(bindBtn);
            panel.appendChild(wrap);
        }

        function addToggleUI(panel, labelText, toggleId, onToggleCallback) {
            const wrap = document.createElement('label');
            wrap.style.cssText = 'display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#ccc; cursor:pointer;';
            const spanText = document.createElement('span');
            spanText.textContent = labelText;
            wrap.appendChild(spanText);

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';

            checkbox.checked = prefs.toggles[toggleId] || false;
            if (checkbox.checked) onToggleCallback(true, true);

            checkbox.onchange = (e) => {
                prefs.toggles[toggleId] = e.target.checked;
                savePrefs();
                onToggleCallback(e.target.checked, false);
            };

            wrap.appendChild(checkbox);
            panel.appendChild(wrap);
            return checkbox;
        }

        // ==========================================
        //         MOD ACTIONS & LOGIC
        // ==========================================

        const doPause = () => { const v = document.querySelector('video'); if(v) v.paused ? v.play() : v.pause(); };
        addFeature('⏯ Pause/Play', doPause, panelVideo, p => addKeybindUI(p, 'pausePlay', doPause));

        let speedBtnRef;
        const doSpeed = () => {
            const v = document.querySelector('video');
            if(v) {
                v.playbackRate = v.playbackRate >= 3 ? 1 : v.playbackRate + 1;
                if(speedBtnRef) updateBtnText(speedBtnRef, `⏩ Speed: ${v.playbackRate}x`);
            }
        };
        speedBtnRef = addFeature('⏩ Speed: 1x', doSpeed, panelVideo, p => addKeybindUI(p, 'speedToggle', doSpeed)).btn;

        let loopBtnRef;
        const doLoop = () => {
            const v = document.querySelector('video');
            if(v) {
                v.loop = !v.loop;
                if(loopBtnRef) {
                    updateBtnText(loopBtnRef, `🔁 Loop: ${v.loop ? 'ON' : 'OFF'}`);
                    loopBtnRef.style.color = v.loop ? '#0f0' : 'white';
                }
            }
        };
        loopBtnRef = addFeature('🔁 Loop: OFF', doLoop, panelVideo, p => addKeybindUI(p, 'loopToggle', doLoop)).btn;

        const doPiP = () => {
            const v = document.querySelector('video');
            if(v) {
                if (document.pictureInPictureElement) document.exitPictureInPicture();
                else v.requestPictureInPicture();
            }
        };
        addFeature('📺 Picture-in-Picture', doPiP, panelVideo, p => addKeybindUI(p, 'pipToggle', doPiP));

        let isMirrored = false;
        const doMirror = () => {
            isMirrored = !isMirrored;
            const v = document.querySelector('video');
            if(v) v.style.transform = isMirrored ? 'scaleX(-1)' : 'scaleX(1)';
        };
        addFeature('🪞 Mirror Video', doMirror, panelVideo, p => addKeybindUI(p, 'mirrorToggle', doMirror));

        const volContainer = document.createElement('div');
        volContainer.style.cssText = 'display: flex; flex-direction: column; background: #222; border: 1px solid #444; padding: 10px; border-radius: 4px; gap: 8px;';
        const volLabel = document.createElement('div');
        volLabel.textContent = '🔊 Volume: 100%';
        volLabel.style.cssText = 'color: white; font-weight: bold; font-size: 13px; text-align: center;';
        const volSlider = document.createElement('input');
        volSlider.type = 'range'; volSlider.min = '0'; volSlider.max = '500'; volSlider.value = '100';

        volContainer.appendChild(volLabel);
        volContainer.appendChild(volSlider);
        panelAudio.appendChild(volContainer);

        let audioCtx, gainNode;
        volSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            volLabel.style.color = val > 100 ? '#ffaa00' : 'white';
            volLabel.textContent = `🔊 Volume: ${val}%`;
            const v = document.querySelector('video');
            if (!v) return;
            if (!audioCtx) {
                try {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    const source = audioCtx.createMediaElementSource(v);
                    gainNode = audioCtx.createGain();
                    source.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                } catch (err) {
                    if (val/100 <= 1) v.volume = val/100;
                    return;
                }
            }
            if (gainNode) gainNode.gain.value = val / 100;
        });

        let autoLike = false, lastLikedVideoId = '', likeInterval, likeBtnRef;
        const setAutoLikeState = (state) => {
            autoLike = state;
            updateBtnText(likeBtnRef, `👍 Auto-Like: ${autoLike ? 'ON' : 'OFF'}`);
            likeBtnRef.style.color = autoLike ? '#0f0' : 'white';
            prefs.toggles['autoLike'] = autoLike;
            savePrefs();

            if (autoLike) {
                if(!likeInterval) likeInterval = setInterval(() => {
                    const currentId = new URLSearchParams(window.location.search).get('v');
                    if (!currentId || currentId === lastLikedVideoId) return;
                    const v = document.querySelector('video');
                    if (v && !v.paused && v.currentTime > 5) {
                        const ytLikeBtn = document.querySelector('like-button-view-model button[aria-pressed="false"], button[aria-pressed="false"][title^="Like"]');
                        if (ytLikeBtn) { ytLikeBtn.click(); lastLikedVideoId = currentId; }
                    }
                }, 2000);
            } else {
                clearInterval(likeInterval); likeInterval = null; lastLikedVideoId = '';
            }
        };

        const doLikeToggle = () => setAutoLikeState(!autoLike);
        likeBtnRef = addFeature('👍 Auto-Like: OFF', doLikeToggle, panelAuto, p => { addKeybindUI(p, 'likeToggle', doLikeToggle); }).btn;
        if(prefs.toggles['autoLike']) setAutoLikeState(true);

        const doRandomVideo = () => {
            const vids = Array.from(document.querySelectorAll('a[href^="/watch?v="]')).filter(a => a.offsetParent !== null && !a.href.includes(window.location.search));
            if(vids.length > 0) vids[Math.floor(Math.random() * vids.length)].click();
        };

        let autoRandomEnabled = prefs.toggles['autoRandom'] || false;
        addFeature('🎲 Random Video', doRandomVideo, panelAuto, (panel) => {
            addKeybindUI(panel, 'randomToggle', doRandomVideo);
            addToggleUI(panel, 'Auto-Random on video end', 'autoRandom', (isChecked) => autoRandomEnabled = isChecked);
        });

        setInterval(() => {
            if (autoRandomEnabled) {
                const v = document.querySelector('video');
                if (v && v.ended) doRandomVideo();
            }
        }, 1500);

        const doScreenshot = () => {
            const v = document.querySelector('video');
            if(!v) return;
            const canvas = document.createElement('canvas');
            canvas.width = v.videoWidth; canvas.height = v.videoHeight;
            canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `YT_Screenshot_${Math.floor(Date.now() / 1000)}.png`;
            a.click();
        };
        addFeature('📸 Screenshot Video', doScreenshot, panelTools, p => addKeybindUI(p, 'screenshot', doScreenshot));

        let hideShorts = false, shortsInterval, shortsBtnRef;
        const setHideShortsState = (state) => {
            hideShorts = state;
            updateBtnText(shortsBtnRef, `🚫 Hide Shorts: ${hideShorts ? 'ON' : 'OFF'}`);
            shortsBtnRef.style.color = hideShorts ? '#0f0' : 'white';
            prefs.toggles['hideShorts'] = hideShorts;
            savePrefs();

            if (hideShorts) {
                if(!shortsInterval) shortsInterval = setInterval(() => {
                    document.querySelectorAll('ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts]').forEach(el => el.style.display = 'none');
                }, 1000);
            } else {
                clearInterval(shortsInterval); shortsInterval = null;
                document.querySelectorAll('ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts]').forEach(el => el.style.display = '');
            }
        };

        const doHideShortsToggle = () => setHideShortsState(!hideShorts);
        shortsBtnRef = addFeature('🚫 Hide Shorts: OFF', doHideShortsToggle, panelTools, p => { addKeybindUI(p, 'shortsToggle', doHideShortsToggle); }).btn;
        if(prefs.toggles['hideShorts']) setHideShortsState(true);

        function addColorPicker(label, keyPath, parentPanel) {
            const wrap = document.createElement('label');
            wrap.style.cssText = 'display:flex; justify-content:space-between; align-items:center; font-size:12px; color:white; font-weight:bold; background:#222; padding:8px 10px; border-radius:4px; border:1px solid #444; cursor:pointer;';
            wrap.textContent = label;

            const input = document.createElement('input');
            input.type = 'color';
            input.value = prefs.theme[keyPath];
            input.style.cssText = 'cursor:pointer; background:none; border:none; width:24px; height:24px; padding:0;';

            input.oninput = (e) => {
                prefs.theme[keyPath] = e.target.value;
                applyTheme();
                savePrefs();
            };

            wrap.appendChild(input);
            parentPanel.appendChild(wrap);
        }

        const themeWarning = document.createElement('div');
        themeWarning.textContent = 'Changes auto-save instantly!';
        themeWarning.style.cssText = 'text-align:center; font-size:10px; color:#aaa; margin-bottom:5px;';
        panelTheme.appendChild(themeWarning);

        addColorPicker('Background Color', 'bg', panelTheme);
        addColorPicker('Accent / Borders', 'accent', panelTheme);
        addColorPicker('Button Backgrounds', 'btn', panelTheme);

        const resetBtn = document.createElement('button');
        resetBtn.textContent = '🔄 Reset to Default Theme';
        resetBtn.style.cssText = 'margin-top:10px; background:#444; color:white; border:none; padding:8px; border-radius:4px; cursor:pointer; font-weight:bold;';
        resetBtn.onclick = () => {
            prefs.theme = { bg: '#111111', accent: '#ff0000', btn: '#333333' };
            applyTheme();
            savePrefs();
            const inputs = panelTheme.querySelectorAll('input[type="color"]');
            if(inputs.length === 3) {
                inputs[0].value = prefs.theme.bg;
                inputs[1].value = prefs.theme.accent;
                inputs[2].value = prefs.theme.btn;
            }
        };
        panelTheme.appendChild(resetBtn);
    }

    // Force inject the button repeatedly just in case YouTube tries to delete it
    setInterval(() => {
        if (!document.getElementById('gemini-shadow-host')) {
            injectMenu();
        }
    }, 1000);

})();