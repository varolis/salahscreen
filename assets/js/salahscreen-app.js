"use strict";

/* ------------------------------------------------------------------ */
/* Vollbild                                                            */
/* ------------------------------------------------------------------ */

function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function isFullscreenSupported() {
    const root = document.documentElement;
    return !!(
        (document.fullscreenEnabled && root.requestFullscreen) ||
        (document.webkitFullscreenEnabled && root.webkitRequestFullscreen)
    );
}

// läuft die Seite schon als installierte App im Vollbild, ist der Button überflüssig
function isInstalledApp() {
    // Im per Button ausgelösten Vollbild meldet der Browser selbst
    // "display-mode: fullscreen" - das zählt nicht als installierte App
    return (
        (!getFullscreenElement() && window.matchMedia("(display-mode: fullscreen)").matches) ||
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
    );
}

async function toggleFullscreen() {
    try {
        if (getFullscreenElement()) {
            if (document.exitFullscreen) await document.exitFullscreen();
            else document.webkitExitFullscreen();
        } else {
            const root = document.documentElement;
            if (root.requestFullscreen) await root.requestFullscreen();
            else root.webkitRequestFullscreen();
        }
    } catch (error) {
        console.warn("Tam ekran açılamadı:", error);
    }
}

// eingebettet: Zustand, den die Elternseite meldet
let parentFullscreen = false;

/* Im Vollbild bleiben auf der Hauptseite nur die Inhalte: Zahnrad und WLAN aus */
function syncFullscreenState() {
    const active = !!(getFullscreenElement() || parentFullscreen);
    const root = document.documentElement;

    if (root.dataset.fullscreen !== String(active)) hideFullscreenControls();

    root.dataset.fullscreen = active ? "true" : "false";
}

function updateFullscreenButton() {
    syncFullscreenState();
    $("fullscreenInfo").textContent = t(parentFullscreen || getFullscreenElement() ? "on" : "off");
}

function setupFullscreen() {
    const button = $("fullscreenButton");

    syncFullscreenState();

    // nach dem Umschalten soll die Anzeige frei sein
    button.addEventListener("click", closeModal);

    // Eingebettet: Die Elternseite löst das Vollbild aus, damit die
    // gesamte Anzeige sichtbar bleibt
    if (window.parent !== window) {
        window.addEventListener("message", event => {
            if (event.source !== window.parent || event.origin !== location.origin) return;

            const data = event.data;
            if (!data || data.type !== "fullscreenState") return;

            button.classList.toggle("hidden", !data.supported);
            parentFullscreen = !!data.active;
            updateFullscreenButton();
        });

        button.addEventListener("click", () => {
            window.parent.postMessage({ type: "toggleFullscreen" }, location.origin);
        });

        window.parent.postMessage({ type: "fullscreenReady" }, location.origin);
        return;
    }

    // Button zeigen, wenn der Browser Vollbild kann (auch in der installierten App)
    if (!isFullscreenSupported()) return;

    button.classList.remove("hidden");
    button.addEventListener("click", toggleFullscreen);

    document.addEventListener("fullscreenchange", updateFullscreenButton);
    document.addEventListener("webkitfullscreenchange", updateFullscreenButton);
    updateFullscreenButton();
}

/* --- Bedienung im Vollbild (Maus, Touch, Fernbedienung) --- */

const CONTROLS_TIMEOUT = 8000;      // ms ohne Eingabe, dann wieder ausblenden
let controlsTimer = null;
let lastPointer = "";

const isFullscreenActive = () => document.documentElement.dataset.fullscreen === "true";
const areControlsVisible = () => document.documentElement.dataset.controls === "true";

function hideFullscreenControls() {
    clearTimeout(controlsTimer);
    delete document.documentElement.dataset.controls;
}

function showFullscreenControls() {
    if (!isFullscreenActive()) return;

    document.documentElement.dataset.controls = "true";
    clearTimeout(controlsTimer);
    controlsTimer = setTimeout(hideFullscreenControls, CONTROLS_TIMEOUT);
}

/* Oberster offener Dialog, null ohne Dialog */
function topDialog() {
    for (const id of ["helpModal", "qiblaModal", "cityConfirm", "settingsModal"]) {
        if (!$(id).classList.contains("hidden")) return $(id).querySelector(".modal");
    }

    return null;
}

/* Inhalte zugeklappter Bereiche zählen nicht */
function isReachable(element) {
    const closed = element.closest("details:not([open])");
    if (closed && closed.querySelector(":scope > summary") !== element) return false;

    const outer = closed && closed.parentElement.closest("details:not([open])");
    return !outer && element.getClientRects().length > 0;
}

const centerOf = element => {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width };
};

const SAME_ROW = 16;        // px, so weit dürfen Mitten einer Zeile abweichen

/* Nächstes Feld in Pfeilrichtung, nach der Lage auf dem Bildschirm */
function findNeighbour(dialog, current, direction) {
    const from = centerOf(current);
    const others = getFocusable(dialog)
        .filter(element => element !== current && isReachable(element))
        .map(element => ({ element, ...centerOf(element) }));

    if (direction === "Left" || direction === "Right") {
        const sign = direction === "Right" ? 1 : -1;
        const row = others
            .filter(item => Math.abs(item.y - from.y) <= SAME_ROW && (item.x - from.x) * sign > 0)
            .sort((a, b) => (a.x - b.x) * sign);

        return row.length ? row[0].element : null;
    }

    const sign = direction === "Down" ? 1 : -1;
    const beyond = others
        .filter(item => (item.y - from.y) * sign > SAME_ROW)
        .sort((a, b) => (a.y - b.y) * sign);

    if (!beyond.length) return null;

    // von einer breiten Zeile zum ersten Feld, sonst zum darunter liegenden
    const row = beyond.filter(item => Math.abs(item.y - beyond[0].y) <= SAME_ROW);
    const wide = from.width > dialog.clientWidth * 0.6;
    const start = document.documentElement.dir === "rtl" ? -1 : 1;
    row.sort((a, b) => wide
        ? (a.x - b.x) * start
        : Math.abs(a.x - from.x) - Math.abs(b.x - from.x));

    return row[0].element;
}

function scrollDialog(dialog, sign) {
    dialog.scrollTop += sign * dialog.clientHeight * 0.6;
}

let openSelect = null;      // aufgeklappte Auswahlliste, Pfeile gehören dann ihr

/* Pfeiltasten und OK in Einstellungen, Hilfe und Kıble-Dialog */
function handleDialogKey(event, dialog) {
    const target = document.activeElement;
    const arrow = /^Arrow(Left|Right|Up|Down)$/.exec(event.key);

    if (event.key === "Enter") {
        if (target === openSelect) {
            openSelect = null;
        } else if (target.tagName === "SELECT" && target.showPicker) {
            event.preventDefault();
            try {
                target.showPicker();
                openSelect = target;
            } catch (error) {
                console.warn("Auswahlliste konnte nicht geöffnet werden:", error);
            }
        } else if (target.type === "checkbox") {
            // OK schaltet um, der Browser tut das nur mit der Leertaste
            event.preventDefault();
            if (!event.repeat) target.click();
        }
        return;
    }

    if (!arrow || target === openSelect) return;

    const direction = arrow[1];
    const vertical = direction === "Up" || direction === "Down";

    // Cursor im Textfeld und Lautstärke: links/rechts behält der Browser
    if (!vertical && (isTextInput(target) || target.type === "range")) return;

    event.preventDefault();

    let next;

    if (dialog.contains(target) && target !== dialog) {
        next = findNeighbour(dialog, target, direction);
    } else {
        // noch nichts gewählt: erstes sichtbares Feld, möglichst nicht "Schließen"
        const area = dialog.getBoundingClientRect();
        const visible = getFocusable(dialog).filter(element => {
            const y = centerOf(element).y;
            return isReachable(element) && y >= area.top && y <= area.bottom;
        });
        next = visible.find(element => !/^(closeModal|helpClose|qiblaClose)$/.test(element.id)) || visible[0];
    }

    if (next) {
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "center" });
    } else if (vertical) {
        scrollDialog(dialog, direction === "Down" ? 1 : -1);
    }
}

/* Große Knöpfe neben dem Dialog: für Fernseher, deren Mauszeiger im
   Fenster nicht scrollen kann. Auf schmalen Bildschirmen ausgeblendet (CSS). */
function setupDialogScroll() {
    ["settingsModal", "qiblaModal", "helpModal"].forEach(id => {
        const overlay = $(id);
        const dialog = overlay.querySelector(".modal");
        const bar = document.createElement("div");
        bar.className = "dialogScroll hidden";

        const [up, down] = [["▲", "Scroll up", -1], ["▼", "Scroll down", 1]].map(([text, label, sign]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.tabIndex = -1;       // mit der Tastatur scrollen die Pfeiltasten
            button.textContent = text;
            button.dataset.tLabel = label;
            button.addEventListener("click", () => scrollDialog(dialog, sign));
            bar.append(button);
            return button;
        });

        overlay.append(bar);

        const update = () => {
            const rest = dialog.scrollHeight - dialog.clientHeight;
            bar.classList.toggle("hidden", rest <= 4);
            up.classList.toggle("atEnd", dialog.scrollTop <= 2);
            down.classList.toggle("atEnd", dialog.scrollTop >= rest - 2);
        };

        dialog.addEventListener("scroll", update);
        dialog.addEventListener("toggle", update, true);
        window.addEventListener("resize", update);
        new MutationObserver(update).observe(overlay, { attributes: true, attributeFilter: ["class"] });
        new MutationObserver(update).observe(dialog, { childList: true, subtree: true });
    });

    // aufgeklappten Bereich ganz ins Bild holen
    $("settingsModal").addEventListener("toggle", event => {
        if (event.target.open) event.target.scrollIntoView({ block: "nearest" });
    }, true);

    ["change", "focusout"].forEach(name => {
        document.addEventListener(name, () => { openSelect = null; });
    });
}

/*
 * Fernbedienung auf der Hauptseite. Im Vollbild blendet die erste Taste die
 * Knöpfe ein und wählt "Vollbild beenden". Pfeiltasten wechseln den Knopf,
 * OK (Enter) löst ihn aus.
 */
function handleRemoteKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const fullscreen = isFullscreenActive();
    const wasVisible = !fullscreen || areControlsVisible();
    showFullscreenControls();

    const dialog = topDialog();

    if (!$("prayerAlert").classList.contains("hidden")) return;
    if (dialog) {
        handleDialogKey(event, dialog);
        return;
    }

    const confirm = event.key === "Enter" || event.key === " ";
    const arrow = /^Arrow(Left|Right|Up|Down)$/.exec(event.key);
    if (!confirm && !arrow) return;

    // außerhalb des Vollbilds: auf kleinen Bildschirmen scrollen Pfeile die Seite
    if (!fullscreen) {
        const page = document.scrollingElement;
        if (confirm || page.scrollHeight > page.clientHeight + 2) return;
    }

    const buttons = ["qiblaButton", "muteIndicator", "exitFullscreenButton", "helpButton", "settingsButton"]
        .map($)
        .filter(button => button.getClientRects().length > 0);
    const index = buttons.indexOf(document.activeElement);

    // OK auf einem sichtbaren Knopf: der Browser löst ihn selbst aus
    if (confirm && wasVisible && index >= 0) return;

    event.preventDefault();

    if (confirm || !wasVisible || index < 0) {
        $(fullscreen ? "exitFullscreenButton" : "settingsButton").focus();
        return;
    }

    const rtl = document.documentElement.dir === "rtl";
    const forward = arrow[1] === "Down" || arrow[1] === (rtl ? "Left" : "Right");
    buttons[(index + (forward ? 1 : -1) + buttons.length) % buttons.length].focus();
}

function setupFullscreenControls() {
    $("exitFullscreenButton").addEventListener("click", toggleFullscreenFromButtonOrShortcut);

    document.addEventListener("keydown", handleRemoteKey, true);
    document.addEventListener("pointerdown", showFullscreenControls, true);

    // Beim Umschalten meldet der Browser auch ohne Bewegung ein "pointermove"
    document.addEventListener("pointermove", event => {
        const position = event.screenX + "," + event.screenY;
        const moved = lastPointer && position !== lastPointer;
        lastPointer = position;
        if (moved) showFullscreenControls();
    }, true);

    // Eingaben außerhalb des iFrames (Wetterleiste) meldet die Elternseite
    window.addEventListener("message", event => {
        if (window.parent === window || event.source !== window.parent) return;
        if (event.origin !== location.origin) return;
        if (event.data && event.data.type === "showControls") showFullscreenControls();
    });
}

/* ------------------------------------------------------------------ */
/* Version und Update-Prüfung                                          */
/* ------------------------------------------------------------------ */

let updateCheckTimer = null;
let updateNoticeVersion = null;

function normalizeVersion(value) {
    return String(value || "").trim().replace(/^v/i, "");
}

/* > 0, wenn a neuer als b ist */
function compareVersions(a, b) {
    const left = normalizeVersion(a).split(".").map(part => parseInt(part, 10) || 0);
    const right = normalizeVersion(b).split(".").map(part => parseInt(part, 10) || 0);
    const length = Math.max(left.length, right.length);

    for (let index = 0; index < length; index += 1) {
        const difference = (left[index] || 0) - (right[index] || 0);
        if (difference !== 0) return difference > 0 ? 1 : -1;
    }

    return 0;
}

function isUpdateCheckEnabled() {
    try {
        return localStorage.getItem(VERSION_CHECK_KEY) !== "off";
    } catch {
        return true;
    }
}

function renderUpdateNotice() {
    const notice = $("updateNotice");
    if (!notice) return;

    if (!updateNoticeVersion) {
        notice.classList.add("hidden");
        return;
    }

    $("updateNoticeText").textContent = t("New version {version} available", {
        version: "v" + updateNoticeVersion
    });
    $("updateReloadButton").textContent = t("Reload");
    notice.classList.remove("hidden");
}

async function checkForUpdate() {
    if (!isInstalledApp() || !isUpdateCheckEnabled()) return;

    try {
        const response = await fetch(VERSION_FILE + "?t=" + Date.now(), { cache: "no-store" });
        if (!response.ok) return;

        const data = await response.json();
        const latest = normalizeVersion(data && data.version);

        if (latest && compareVersions(latest, APP_VERSION) > 0) {
            updateNoticeVersion = latest;
            renderUpdateNotice();
        }
    } catch (error) {
        console.warn("Update-Prüfung fehlgeschlagen:", error);
    }
}

function stopUpdateChecks() {
    if (updateCheckTimer !== null) {
        clearInterval(updateCheckTimer);
        updateCheckTimer = null;
    }
}

function scheduleUpdateChecks() {
    stopUpdateChecks();
    if (!isInstalledApp() || !isUpdateCheckEnabled()) return;

    checkForUpdate();
    updateCheckTimer = setInterval(checkForUpdate, VERSION_CHECK_INTERVAL);
}

function setupVersion() {
    $("appVersion").textContent = "v" + APP_VERSION;

    const toggle = $("updateCheckToggle");
    toggle.checked = isUpdateCheckEnabled();
    toggle.addEventListener("change", () => {
        try {
            localStorage.setItem(VERSION_CHECK_KEY, toggle.checked ? "on" : "off");
        } catch (error) {
            console.warn("Update-Einstellung nicht gespeichert:", error);
        }
        scheduleUpdateChecks();
    });

    $("updateReloadButton").addEventListener("click", () => window.location.reload());

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) checkForUpdate();
    });

    scheduleUpdateChecks();
}

/* ------------------------------------------------------------------ */
/* Hilfe-Dialog                                                        */
/* ------------------------------------------------------------------ */

let helpReturnFocus = null;

function helpOpen() {
    return !$("helpModal").classList.contains("hidden");
}

function openHelp() {
    if (qiblaOpen()) closeQibla();

    helpReturnFocus = document.activeElement;
    $("helpModal").classList.remove("hidden");
    $("helpClose").focus();
}

function closeHelp() {
    if (!helpOpen()) return;

    $("helpModal").classList.add("hidden");
    if (helpReturnFocus && helpReturnFocus.isConnected) helpReturnFocus.focus();
    helpReturnFocus = null;
}

function setupHelp() {
    $("helpButton").addEventListener("click", openHelp);
    $("helpClose").addEventListener("click", closeHelp);

    $("helpModal").addEventListener("click", event => {
        if (event.target === $("helpModal")) closeHelp();
    });
}

/* ------------------------------------------------------------------ */
/* Tastenkürzel: F = Vollbild, M = Ton stumm/an, Q = Kible, H = Hilfe  */
/* ------------------------------------------------------------------ */

function isTextInput(target) {
    if (!target || !target.tagName) return false;

    const tag = target.tagName.toLowerCase();
    if (tag === "textarea" || tag === "select" || target.isContentEditable) return true;
    if (tag !== "input") return false;

    const type = String(target.type || "text").toLowerCase();
    return !["checkbox", "radio", "button", "submit", "reset", "range", "file"].includes(type);
}

function toggleFullscreenFromButtonOrShortcut() {
    if (window.parent !== window) {
        window.parent.postMessage({ type: "toggleFullscreen" }, location.origin);
        return;
    }

    toggleFullscreen();
}

function setupShortcuts() {
    document.addEventListener("keydown", event => {
        if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
        if (isTextInput(event.target)) return;

        const key = String(event.key || "").toLowerCase();

        if (key === "f") {
            event.preventDefault();
            toggleFullscreenFromButtonOrShortcut();
        } else if (key === "m") {
            event.preventDefault();
            setAudioMuted(!audioMuted);
        } else if (key === "q") {
            event.preventDefault();
            toggleQiblaButtonVisible();
        } else if (key === "h") {
            event.preventDefault();
            if (helpOpen()) closeHelp();
            else openHelp();
        }
    });
}

async function main() {
    await initLanguage(refreshTexts);

    setupSearch();
    setupModal();
    window.addEventListener("resize", fitTexts);
    setupFullscreen();
    setupFullscreenControls();
    setupDialogScroll();
    setupVersion();
    setupShortcuts();
    setupVisibility();
    setupNetworkIcon();
    setupAudio();
    setupActions();
    applyTexts();       // auch die eben erzeugten Zeilen
    updateClock();
    requestWakeLock();

    try {
        await loadCities();
    } catch (error) {
        console.error(error);
        showStatus(
            "The city list could not be loaded. For local use, open the page through a web server."
        );
        return;
    }

    await initializeApp();

    startPrayerTimer();
    scheduleDateChange();
    scheduleBackgroundRefresh();
}

/* PWA: Service Worker für den Offline-Betrieb (nur über https oder localhost) */
function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("sw.js").catch(error => {
        console.warn("Service Worker kaydedilemedi:", error);
    });
}

window.addEventListener("load", () => {
    registerServiceWorker();
    main();
});
