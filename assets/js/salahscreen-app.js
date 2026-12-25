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
    document.documentElement.dataset.fullscreen = active ? "true" : "false";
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
