"use strict";

/* ------------------------------------------------------------------ */
/* Aktionen je Gebetszeit (Töne und Smartswitch-Aufrufe)               */
/* ------------------------------------------------------------------ */

/*
 * Jede Gebetszeit hat eine Liste von Aktionen:
 *   { id, type: "sound" | "switch", on, offset, file, url }
 * offset: Minuten zur Gebetszeit (negativ = vorher, 0 = zur Zeit)
 * file:   Name der eigenen Audiodatei, leer = ezan.mp3. Die Datei selbst
 *         liegt in IndexedDB unter "audio_" + id.
 */
const ACTIONS_KEY = "prayerActions";
const FIRED_KEY = "firedActions";
const MAX_OFFSET = 120;                      // Minuten vor bzw. nach der Zeit
const DEFAULT_AUDIO = "ezan.mp3";
const DEFAULT_AUDIO_URL = "assets/audio/" + DEFAULT_AUDIO;
const SWITCH_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const SWITCH_TIMEOUT_DEFAULT = 10;      // Sekunden
const SWITCH_TIMEOUT_MIN = 1;
const SWITCH_TIMEOUT_MAX = 120;
const SOUND_MAX_DELAY = 20 * 1000;           // mehr als 20 s zu spät: kein Ton mehr
const MAX_AUDIO_SIZE = 25 * 1024 * 1024;     // 25 MB pro eigener Datei

let actionSettings = loadActionSettings();
const actionEdits = new Map();               // id → Zeitpunkt der letzten Änderung
let firedActions = loadFiredActions();

function cleanAction(action) {
    const offset = Math.round(Number(action.offset)) || 0;
    const method = String(action.method || "GET").toUpperCase();
    const timeout = Math.round(Number(action.timeout)) || SWITCH_TIMEOUT_DEFAULT;

    return {
        id: String(action.id),
        type: action.type === "switch" ? "switch" : "sound",
        on: !!action.on,
        offset: Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, offset)),
        file: typeof action.file === "string" ? action.file : "",
        url: typeof action.url === "string" ? action.url : "",
        method: SWITCH_METHODS.includes(method) ? method : "GET",
        headers: Array.isArray(action.headers)
            ? action.headers.filter(isTextObject).map(header => ({
                name: String(header.name || ""),
                value: String(header.value || "")
            }))
            : [],
        authType: action.authType === "bearer" ? "bearer" : "none",
        token: typeof action.token === "string" ? action.token : "",
        body: typeof action.body === "string" ? action.body : "",
        timeout: Math.max(SWITCH_TIMEOUT_MIN, Math.min(SWITCH_TIMEOUT_MAX, timeout))
    };
}

function readStoredObject(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return isTextObject(value) ? value : null;
    } catch {
        return null;
    }
}

function loadActionSettings() {
    const stored = readStoredObject(ACTIONS_KEY);
    const items = {};

    if (stored && isTextObject(stored.items)) {
        PRAYER_NAMES.forEach(({ key }) => {
            const list = Array.isArray(stored.items[key]) ? stored.items[key] : [];
            items[key] = list.filter(isTextObject).map(cleanAction);
        });

        return { volume: typeof stored.volume === "number" ? stored.volume : 1, items };
    }

    return migrateOldSettings();
}

/*
 * Erster Start mit dieser Fassung: Einstellungen der früheren Bereiche
 * "Ezan-Ton" und "Smartswitch" übernehmen. Die Kennung des Tons ist der Name
 * der Gebetszeit, damit die gespeicherte Audiodatei ("audio_Imsak") weiter passt.
 */
function migrateOldSettings() {
    const audio = readStoredObject("audioSettings") || {};
    const switches = readStoredObject("switchSettings") || {};
    const items = {};

    PRAYER_NAMES.forEach(({ key }) => {
        items[key] = [];

        if (key !== "Gunes") {
            items[key].push(cleanAction({
                id: key,
                type: "sound",
                on: audio.enabled && audio.enabled[key],
                file: audio.names && audio.names[key]
            }));
        }

        if (switches.urls && switches.urls[key]) {
            items[key].push(cleanAction({
                id: key + "_switch",
                type: "switch",
                on: switches.enabled && switches.enabled[key],
                url: switches.urls[key]
            }));
        }
    });

    return { volume: typeof audio.volume === "number" ? audio.volume : 1, items };
}

function saveActionSettings() {
    try {
        localStorage.setItem(ACTIONS_KEY, JSON.stringify(actionSettings));
    } catch (error) {
        console.warn("Vakit ayarları kaydedilemedi:", error);
    }
}

function createAction(type) {
    return cleanAction({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        type,
        on: true,
        method: "GET"
    });
}

/* Schalter ohne gültige Adresse zählen nicht als aktiv */
function isActionActive(action) {
    return action.on && (action.type === "sound" || !!parseSwitchUrl(action.url));
}

function activeActions(key, type) {
    return actionSettings.items[key].filter(action =>
        isActionActive(action) && (!type || action.type === type)
    );
}

/* --- Auslösen ------------------------------------------------------- */

function loadFiredActions() {
    try {
        const list = JSON.parse(sessionStorage.getItem(FIRED_KEY));
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

function markFired(id) {
    firedActions = [...firedActions, id].slice(-300);

    try {
        sessionStorage.setItem(FIRED_KEY, JSON.stringify(firedActions));
    } catch { /* ignorieren */ }
}

/*
 * Prüft jede Sekunde, ob eine Aktion fällig ist. Auch gestern und morgen
 * zählen: "Yatsı + 60 Minuten" kann erst nach Mitternacht fällig sein.
 */
function runDueActions(now) {
    const due = [];

    [-1, 0, 1].forEach(day => {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day);
        const dateString = formatDate(date);

        // fehlt der Nachbartag, sind die heutigen Zeiten nah genug
        const data = prayerData.find(item => item.MiladiTarihKisa === dateString) || todayData;

        PRAYER_NAMES.forEach(prayer => {
            const begin = prayerDate(data[prayer.key], day).getTime();

            activeActions(prayer.key).forEach(action => {
                const fireAt = begin + action.offset * 60000;
                const elapsed = now - fireAt;

                if (elapsed < 0 || elapsed >= ALERT_WINDOW) return;

                // beim Verstellen darf eine schon vergangene Uhrzeit nichts auslösen
                if (fireAt < (actionEdits.get(action.id) || 0)) return;

                const id = [dateString, action.id, action.offset].join("_");
                if (firedActions.includes(id)) return;

                markFired(id);
                due.push({ action, prayer, elapsed });
            });
        });
    });

    due.forEach(({ action, prayer, elapsed }) => {
        if (action.type === "switch") {
            triggerSwitch(action, prayer);
        } else if (elapsed < SOUND_MAX_DELAY) {
            queueSound(action);
        }
    });
}

/* --- Töne ----------------------------------------------------------- */

const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const AUDIO_HINT = "The adhan sound is on. Please tap the screen once so that it can play.";

const adhanAudio = new Audio();
adhanAudio.preload = "auto";

let currentBlobUrl = null;
let audioUnlocked = false;
let soundQueue = [];            // warten, bis der laufende Ton zu Ende ist
let soundStarting = false;
let soundRequest = 0;           // nur der letzte Start gilt
let audioMuted = readAudioMuted();

function readAudioMuted() {
    try {
        return localStorage.getItem(AUDIO_MUTED_KEY) === "on";
    } catch {
        return false;
    }
}

function isAudioMuted() {
    return audioMuted;
}

function updateMuteUi() {
    const indicator = $("muteIndicator");
    if (indicator) indicator.classList.toggle("hidden", !audioMuted);

    const toggle = $("audioMuteToggle");
    if (toggle) toggle.checked = audioMuted;
}

function setAudioMuted(muted) {
    audioMuted = !!muted;

    try {
        localStorage.setItem(AUDIO_MUTED_KEY, audioMuted ? "on" : "off");
    } catch (error) {
        console.warn("Stumm-Einstellung nicht gespeichert:", error);
    }

    if (audioMuted) stopSound();
    updateMuteUi();
    updateAudioHint();
}

/* Eigene Audiodateien liegen in IndexedDB (zu groß für localStorage) */
function openAudioDb() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("praytime", 1);

        request.onupgradeneeded = () => request.result.createObjectStore("files");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function audioDbRun(mode, action) {
    const db = await openAudioDb();

    return new Promise((resolve, reject) => {
        const tx = db.transaction("files", mode);
        const request = action(tx.objectStore("files"));

        tx.oncomplete = () => resolve(request.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    }).finally(() => db.close());
}

const audioDbGet = key => audioDbRun("readonly", store => store.get(key));
const audioDbSet = (key, value) => audioDbRun("readwrite", store => store.put(value, key));
const audioDbDelete = key => audioDbRun("readwrite", store => store.delete(key));

function showTemporaryStatus(text, vars, icon) {
    showStatus(text, vars, icon);
    statusElement.classList.add("temporary");

    const shown = currentStatus;

    setTimeout(() => {
        if (currentStatus && currentStatus.text === shown.text) hideStatus();
    }, 8000);
}

function anyAudioEnabled() {
    return PRAYER_NAMES.some(prayer => activeActions(prayer.key, "sound").length > 0);
}

/* Hinweis, solange der Browser den Ton noch nicht freigegeben hat */
function updateAudioHint() {
    const needsHint = anyAudioEnabled() && !audioUnlocked && !isAudioMuted();

    if (needsHint && statusElement.classList.contains("hidden")) {
        showStatus(AUDIO_HINT, {}, "🔔 ");
    } else if (!needsHint && currentStatus && currentStatus.text === AUDIO_HINT) {
        hideStatus();
    }
}

/* Browser erlauben Ton erst nach einer Berührung: beim ersten Tippen freischalten */
function unlockAudio() {
    if (audioUnlocked || soundStarting || !adhanAudio.paused || isAudioMuted()) return;

    adhanAudio.src = SILENT_WAV;
    adhanAudio.muted = true;

    adhanAudio.play()
        .then(() => {
            if (adhanAudio.src === SILENT_WAV) {
                adhanAudio.pause();
                adhanAudio.muted = false;
            }

            audioUnlocked = true;
            updateAudioHint();
        })
        .catch(() => {
            adhanAudio.muted = false;
        });
}

function releaseBlobUrl() {
    if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
        currentBlobUrl = null;
    }
}

function isSoundPlaying() {
    return soundStarting || (!adhanAudio.paused && adhanAudio.src !== SILENT_WAV);
}

function syncStopButton() {
    const playing = !adhanAudio.paused && adhanAudio.src !== SILENT_WAV;
    $("stopAudioButton").classList.toggle("hidden", !playing);
}

/* Hält den laufenden Ton an und verwirft auch die wartenden */
function stopSound() {
    soundQueue = [];
    soundRequest++;
    soundStarting = false;
    adhanAudio.pause();

    try {
        adhanAudio.currentTime = 0;
    } catch { /* ohne Quelle nicht möglich */ }

    syncStopButton();
}

function queueSound(action) {
    if (isAudioMuted()) return;
    soundQueue.push(action);

    if (!isSoundPlaying()) playNextSound();
}

function playNextSound() {
    const action = soundQueue.shift();

    if (action) playSound(action);
}

async function playSound(action) {
    if (isAudioMuted()) return;
    const request = ++soundRequest;
    let source = DEFAULT_AUDIO_URL;
    let blob = null;

    soundStarting = true;

    if (action.file) {
        try {
            blob = await audioDbGet("audio_" + action.id);
        } catch (error) {
            console.warn("Kendi ses dosyası okunamadı:", error);
        }

        // inzwischen gestoppt oder ein anderer Ton gestartet
        if (request !== soundRequest) return;
    }

    releaseBlobUrl();

    if (blob) {
        currentBlobUrl = URL.createObjectURL(blob);
        source = currentBlobUrl;
    }

    adhanAudio.src = source;
    adhanAudio.muted = false;
    adhanAudio.volume = actionSettings.volume;

    try {
        await adhanAudio.play();
        if (request === soundRequest) soundStarting = false;
        audioUnlocked = true;
        updateAudioHint();
    } catch (error) {
        if (request !== soundRequest) return;

        soundStarting = false;
        console.warn("Ses başlatılamadı:", error);

        if (error.name === "NotAllowedError") {
            soundQueue = [];
            showTemporaryStatus("The browser is blocking the sound. Please tap the screen once.");
            return;
        }

        if (error.name === "NotSupportedError") {
            showTemporaryStatus("The audio file was not found or cannot be played. Choose a file in the settings.");
        }

        playNextSound();
    }
}

function setupAudio() {
    const volumeInput = $("audioVolume");

    volumeInput.value = actionSettings.volume;

    volumeInput.addEventListener("input", () => {
        actionSettings.volume = parseFloat(volumeInput.value);
        adhanAudio.volume = actionSettings.volume;
        saveActionSettings();
    });

    $("audioMuteToggle").addEventListener("change", event => {
        setAudioMuted(event.target.checked);
    });

    $("muteIndicator").addEventListener("click", () => setAudioMuted(false));

    $("stopAudioButton").addEventListener("click", stopSound);

    ["play", "pause", "ended", "emptied"].forEach(name => {
        adhanAudio.addEventListener(name, syncStopButton);
    });

    // "error": Abbruch mitten im Abspielen, der nächste Ton soll trotzdem kommen
    ["ended", "error"].forEach(name => {
        adhanAudio.addEventListener(name, () => {
            if (soundStarting || adhanAudio.src === SILENT_WAV) return;

            releaseBlobUrl();
            playNextSound();
        });
    });

    // erste Berührung schaltet den Ton im Browser frei
    document.addEventListener("pointerdown", unlockAudio);

    updateMuteUi();
    updateAudioHint();
}

