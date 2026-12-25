"use strict";

/* --- Smartswitch (Adressaufruf) -------------------------------------- */

const SWITCH_RETRY_DELAY = 3 * 1000;    // ein zweiter Versuch nach 3 s
const HEADER_NAME_PATTERN = /^[A-Za-z0-9-]+$/;

function parseSwitchUrl(value) {
    try {
        const url = new URL(String(value).trim());

        return (url.protocol === "http:" || url.protocol === "https:") ? url : null;
    } catch {
        return null;
    }
}

/* https-Seiten dürfen keine http-Adressen aufrufen (außer localhost) */
function isMixedContent(url, pageProtocol = location.protocol) {
    if (pageProtocol !== "https:" || url.protocol !== "http:") return false;

    return !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

function updateSwitchWarning() {
    const risky = PRAYER_NAMES.some(prayer =>
        activeActions(prayer.key, "switch").some(action => isMixedContent(parseSwitchUrl(action.url)))
    );

    $("switchWarning").classList.toggle("hidden", !risky);
}

/* Ohne Zusatzoptionen bleibt die Anfrage wie bisher: GET, "no-cors" */
function isSimpleSwitch(action) {
    return action.method === "GET" && !action.body.trim() &&
        action.authType !== "bearer" && action.headers.length === 0;
}

/* Platzhalter im Body: {prayer}, {time}, {city}, {date} */
function expandSwitchText(text, key) {
    const prayer = PRAYER_NAMES.find(item => item.key === key);
    const city = findCity(getStoredCityId());
    const values = {
        prayer: prayer ? prayerName(prayer) : "",
        time: todayData && todayData[key] ? todayData[key] : "",
        city: city ? city.city : "",
        date: getTodayString()
    };

    return text.replace(/\{(prayer|time|city|date)\}/g, (match, name) => values[name]);
}

function switchRequestOptions(action, key) {
    if (isSimpleSwitch(action)) {
        return { method: "GET", mode: "no-cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" };
    }

    const headers = {};
    action.headers.forEach(header => {
        const name = header.name.trim();
        if (HEADER_NAME_PATTERN.test(name)) headers[name] = header.value;
    });
    if (action.authType === "bearer" && action.token) {
        headers.Authorization = "Bearer " + action.token;
    }

    const options = {
        method: action.method,
        mode: "cors",
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers
    };

    if (action.method !== "GET" && action.body.trim()) {
        options.body = expandSwitchText(action.body, key);
    }

    return options;
}

/*
 * Der Aufruf läuft im Hintergrund (fetch, keine Navigation). Einfache
 * Aufrufe sind "no-cors": Sie werden gesendet, auch ohne CORS-Header, die
 * Antwort ist dann nicht lesbar. Erweiterte Aufrufe brauchen lesbares CORS.
 */
async function sendSwitchRequest(action, key) {
    const address = action.url.trim();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), action.timeout * 1000);
    const simple = isSimpleSwitch(action);

    try {
        const response = await fetch(address, { ...switchRequestOptions(action, key), signal: controller.signal });

        return simple || response.ok;
    } catch (error) {
        console.warn("Smartswitch isteği gönderilemedi:", error.name);
        return false;
    } finally {
        clearTimeout(timer);
    }
}

async function sendSwitchWithRetry(action, key) {
    if (await sendSwitchRequest(action, key)) return true;

    await new Promise(resolve => setTimeout(resolve, SWITCH_RETRY_DELAY));

    return sendSwitchRequest(action, key);
}

async function triggerSwitch(action, prayer) {
    const ok = await sendSwitchWithRetry(action, prayer.key);

    showTemporaryStatus(
        ok ? "{prayer}: Smart switch request sent." : "{prayer}: Smart switch request failed.",
        { prayer: prayerName(prayer) },
        ok ? "⚡ " : "⚠ "
    );
}

/* --- Einstellungen: Liste der Aktionen je Gebetszeit ------------------ */

const actionGroups = {};        // Gebetszeit → { time, info, rows }
let pickTarget = null;          // Ton, für den gerade eine Datei gewählt wird

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function makeActionButton(text, label, onClick) {
    const button = makeElement("button", "", text);
    button.type = "button";
    button.dataset.tLabel = label;
    if (onClick) button.addEventListener("click", onClick);
    return button;
}

/* Klick = 1 Minute, gedrückt halten = schnell weiterzählen */
function makeStepButton(text, label, step) {
    const button = makeActionButton(text, label);
    let timer = null;
    let repeated = false;

    const stop = () => {
        clearTimeout(timer);
        timer = null;
    };

    const repeat = () => {
        repeated = true;
        step();
        timer = setTimeout(repeat, 90);
    };

    button.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        stop();
        repeated = false;
        timer = setTimeout(repeat, 500);
    });

    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(name => {
        button.addEventListener(name, stop);
    });

    button.addEventListener("contextmenu", event => event.preventDefault());

    button.addEventListener("click", () => {
        if (!repeated) step();
        repeated = false;
    });

    return button;
}

function offsetText(offset) {
    if (offset === 0) return t("At the time");

    return t(offset < 0 ? "{count} min before" : "{count} min after", { count: Math.abs(offset) });
}

function offsetClock(key, offset) {
    if (!todayData) return "";

    const date = new Date(prayerDate(todayData[key]).getTime() + offset * 60000);

    return pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function updateActionInfo(key) {
    const group = actionGroups[key];
    const sounds = activeActions(key, "sound").length;
    const switches = activeActions(key, "switch").length;

    group.time.textContent = todayData ? todayData[key] : "";
    group.info.textContent = [
        sounds ? "🔊 " + sounds : "",
        switches ? "⚡ " + switches : ""
    ].filter(Boolean).join("   ") || t("off");
}

/* nach jeder Änderung: speichern und alle Anzeigen nachziehen */
function actionChanged(key, action) {
    actionEdits.set(action.id, Date.now());
    saveActionSettings();
    updateActionInfo(key);
    updateSwitchWarning();
    updateAudioHint();
    updateSectionSummaries();
}

function soundFields(key, action) {
    const name = makeElement("span", "actionFile", action.file || DEFAULT_AUDIO);
    name.title = name.textContent;

    const pick = makeActionButton("📁", "Choose your own audio file", () => {
        pickTarget = { key, action };
        $("audioFile").value = "";
        $("audioFile").click();
    });

    const fields = [name, pick];

    if (action.file) {
        fields.push(makeActionButton("↺", "Use the default file", async () => {
            action.file = "";
            actionChanged(key, action);
            renderActionGroup(key);

            try {
                await audioDbDelete("audio_" + action.id);
            } catch (error) {
                console.warn(error);
            }
        }));
    }

    fields.push(makeActionButton("▶", "Test the sound", () => {
        if (isAudioMuted()) {
            showTemporaryStatus("The sound is muted. Turn off “Mute audio” to test it.", {}, "🔇 ");
            return;
        }

        stopSound();
        playSound(action);
    }));

    return fields;
}

function switchFields(key, action, checkbox) {
    const input = makeElement("input", "switchUrl");
    input.type = "url";
    input.placeholder = "https://...";
    input.value = action.url;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.inputMode = "url";
    input.dataset.tLabel = "Smart switch address";

    const check = () => {
        const valid = !!parseSwitchUrl(input.value);

        input.classList.toggle("invalid", !valid && !!input.value.trim());
        return valid;
    };

    const showInvalid = () => {
        input.classList.add("invalid");
        showTemporaryStatus("Enter a valid address (it must start with http:// or https://).");
    };

    // schon beim Tippen speichern, damit beim Schließen nichts verloren geht
    input.addEventListener("input", () => {
        input.classList.remove("invalid");
        action.url = input.value.trim();
        actionChanged(key, action);
    });

    input.addEventListener("change", () => {
        if (!check() && input.value.trim()) showInvalid();
    });

    checkbox.addEventListener("change", () => {
        if (checkbox.checked && !input.value.trim()) input.focus();
    });

    check();

    const test = makeActionButton("▶", "Test the address", async () => {
        if (!check()) {
            showInvalid();
            return;
        }

        const ok = await sendSwitchRequest(action, key);
        const prayer = PRAYER_NAMES.find(item => item.key === key);

        showTemporaryStatus(
            ok ? "{prayer}: Test request sent." : "{prayer}: Smart switch request failed.",
            { prayer: prayerName(prayer) },
            ok ? "⚡ " : "⚠ "
        );
    });

    return [input, test];
}

/* Erweiterte Optionen einer Smartswitch-Adresse: Methode, Header, Token, Body */
function switchAdvanced(key, action) {
    const panel = makeElement("div", "advancedSwitch hidden");
    panel.id = "advanced_" + action.id;
    const changed = () => actionChanged(key, action);

    const select = (labelText, options, value, onChange) => {
        const field = makeElement("label", "advancedField");
        const text = makeElement("span");
        text.dataset.t = labelText;
        const list = makeElement("select");
        options.forEach(([optionValue, optionText]) => {
            const option = makeElement("option");
            option.value = optionValue;
            if (optionText.startsWith("!")) {
                option.dataset.t = optionText.slice(1);
            } else {
                option.textContent = optionText;
            }
            list.append(option);
        });
        list.value = value;
        list.addEventListener("change", () => onChange(list.value));
        field.append(text, list);
        return field;
    };

    const methods = SWITCH_METHODS.map(method => [method, method]);
    const method = select("Method", methods, action.method, value => {
        action.method = value;
        changed();
    });

    const timeoutField = makeElement("label", "advancedField");
    const timeoutText = makeElement("span");
    timeoutText.dataset.t = "Timeout (seconds)";
    const timeout = makeElement("input");
    timeout.type = "number";
    timeout.min = String(SWITCH_TIMEOUT_MIN);
    timeout.max = String(SWITCH_TIMEOUT_MAX);
    timeout.value = String(action.timeout);
    timeout.addEventListener("change", () => {
        const value = Math.round(Number(timeout.value)) || SWITCH_TIMEOUT_DEFAULT;
        action.timeout = Math.max(SWITCH_TIMEOUT_MIN, Math.min(SWITCH_TIMEOUT_MAX, value));
        timeout.value = String(action.timeout);
        changed();
    });
    timeoutField.append(timeoutText, timeout);

    const tokenField = makeElement("label", "advancedField");
    const tokenText = makeElement("span");
    tokenText.dataset.t = "Token";
    const token = makeElement("input");
    token.type = "password";
    token.autocomplete = "off";
    token.spellcheck = false;
    token.value = action.token;
    token.dataset.tLabel = "Token";
    token.addEventListener("input", () => {
        action.token = token.value.trim();
        changed();
    });
    const tokenNote = makeElement("small", "advancedNote");
    tokenNote.dataset.t = "The token is stored unencrypted on this device.";
    tokenField.append(tokenText, token, tokenNote);

    const auth = select("Authentication", [
        ["none", "!No authentication"],
        ["bearer", "!Bearer token"]
    ], action.authType, value => {
        action.authType = value;
        tokenField.classList.toggle("hidden", value !== "bearer");
        changed();
    });
    tokenField.classList.toggle("hidden", action.authType !== "bearer");

    const headersBox = makeElement("div", "advancedHeaders");
    const headersTitle = makeElement("span", "advancedTitle");
    headersTitle.dataset.t = "Headers";
    const headerRows = makeElement("div");
    const addHeader = makeActionButton("+", "Add header", () => {
        action.headers.push({ name: "", value: "" });
        renderHeaders();
        headerRows.lastElementChild.querySelector(".headerName").focus();
        changed();
    });
    const addText = makeElement("span");
    addText.dataset.t = "Add header";
    addHeader.replaceChildren("+ ", addText);

    const renderHeaders = () => {
        headerRows.replaceChildren(...action.headers.map((header, index) => {
            const row = makeElement("div", "headerRow");

            const name = makeElement("input", "headerName");
            name.value = header.name;
            name.dataset.tPlaceholder = "Header name";
            name.dataset.tLabel = "Header name";
            name.spellcheck = false;
            name.autocomplete = "off";

            const value = makeElement("input", "headerValue");
            value.value = header.value;
            value.dataset.tPlaceholder = "Header value";
            value.dataset.tLabel = "Header value";
            value.spellcheck = false;
            value.autocomplete = "off";

            const invalid = makeElement("small", "advancedNote");
            invalid.dataset.t = "Invalid header name: letters, digits and hyphens only. It is not sent.";
            invalid.hidden = true;

            const check = () => {
                const bad = name.value.trim() !== "" && !HEADER_NAME_PATTERN.test(name.value.trim());
                name.setAttribute("aria-invalid", bad ? "true" : "false");
                invalid.hidden = !bad;
            };

            name.addEventListener("input", () => {
                header.name = name.value.trim();
                check();
                changed();
            });
            value.addEventListener("input", () => {
                header.value = value.value;
                changed();
            });

            const remove = makeActionButton("✕", "Remove header", () => {
                action.headers.splice(index, 1);
                renderHeaders();
                changed();
            });
            remove.classList.add("actionRemove");

            check();
            row.append(name, value, remove, invalid);
            return row;
        }));
    };
    renderHeaders();
    headersBox.append(headersTitle, headerRows, addHeader);

    const bodyField = makeElement("label", "advancedField advancedWide");
    const bodyText = makeElement("span");
    bodyText.dataset.t = "Body (for POST, PUT, PATCH and DELETE)";
    const body = makeElement("textarea");
    body.rows = 3;
    body.spellcheck = false;
    body.value = action.body;
    body.dataset.tPlaceholder = 'e.g. {"prayer":"{prayer}","time":"{time}"}';
    body.addEventListener("input", () => {
        action.body = body.value;
        changed();
    });
    const bodyNote = makeElement("small", "advancedNote");
    bodyNote.dataset.t = "Placeholders: {prayer}, {time}, {city}, {date}";
    bodyField.append(bodyText, body, bodyNote);

    panel.append(method, timeoutField, auth, tokenField, headersBox, bodyField);
    return panel;
}

function makeActionRow(key, action) {
    const row = makeElement("div", "actionRow");
    row.dataset.id = action.id;

    const checkbox = makeElement("input", "actionCheck");
    checkbox.type = "checkbox";
    checkbox.checked = action.on;
    checkbox.dataset.tLabel = "Active";

    const syncState = () => row.classList.toggle("inactive", !action.on);
    syncState();

    checkbox.addEventListener("change", () => {
        action.on = checkbox.checked;
        syncState();
        actionChanged(key, action);
    });

    const icon = makeElement("span", "actionIcon", action.type === "sound" ? "🔊" : "⚡");
    icon.setAttribute("aria-hidden", "true");

    const main = makeElement("div", "actionMain");
    const fields = action.type === "sound" ? soundFields : switchFields;
    main.append(checkbox, icon, ...fields(key, action, checkbox));

    let advanced = null;
    if (action.type === "switch") {
        advanced = switchAdvanced(key, action);
        const gear = makeActionButton("⚙", "Advanced settings");
        gear.setAttribute("aria-expanded", "false");
        gear.setAttribute("aria-controls", advanced.id);
        gear.addEventListener("click", () => {
            const open = advanced.classList.toggle("hidden") === false;
            gear.setAttribute("aria-expanded", open ? "true" : "false");
            if (open) advanced.querySelector("select, input, textarea").focus();
        });
        main.append(gear);
    }

    const label = makeElement("span");
    const clock = makeElement("small");
    const value = makeElement("div", "actionOffset");
    value.setAttribute("aria-live", "polite");
    value.append(label, clock);

    const showOffset = () => {
        label.textContent = offsetText(action.offset);
        clock.textContent = offsetClock(key, action.offset);
    };
    showOffset();

    const step = minutes => () => {
        const next = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, action.offset + minutes));
        if (next === action.offset) return;

        action.offset = next;
        showOffset();
        actionChanged(key, action);
    };

    const remove = makeActionButton("✕", "Remove", async () => {
        actionSettings.items[key] = actionSettings.items[key].filter(item => item !== action);
        actionChanged(key, action);
        renderActionGroup(key);

        if (action.file) {
            try {
                await audioDbDelete("audio_" + action.id);
            } catch (error) {
                console.warn(error);
            }
        }
    });
    remove.classList.add("actionRemove");

    const timing = makeElement("div", "actionTiming");
    timing.append(
        makeStepButton("−", "One minute earlier", step(-1)),
        value,
        makeStepButton("+", "One minute later", step(1)),
        remove
    );

    row.append(main, ...(advanced ? [advanced] : []), timing);
    return row;
}

/* Sortiert nur beim Aufbau, damit beim Verstellen keine Zeile wegspringt */
function renderActionGroup(key) {
    const list = actionSettings.items[key];
    const { rows } = actionGroups[key];

    list.sort((a, b) => a.offset - b.offset);
    rows.replaceChildren(...list.map(action => makeActionRow(key, action)));
    applyTexts(rows);
    updateActionInfo(key);
}

function renderActions() {
    Object.keys(actionGroups).forEach(renderActionGroup);
}

function setupActions() {
    const container = $("actionGroups");

    PRAYER_NAMES.forEach(prayer => {
        const key = prayer.key;

        const name = makeElement("span");
        name.dataset.t = prayer.name;

        const time = makeElement("span", "actionTime");
        const info = makeElement("span", "summaryInfo");
        const summary = makeElement("summary");
        summary.append(name, time, info);

        const rows = makeElement("div");
        const buttons = makeElement("div", "actionAdd");

        [["sound", "Add sound"], ["switch", "Add switch"]].forEach(([type, text]) => {
            const button = makeElement("button");
            const label = makeElement("span");
            button.type = "button";
            label.dataset.t = text;
            button.append("+ ", label);

            button.addEventListener("click", () => {
                const action = createAction(type);
                actionSettings.items[key].push(action);
                actionChanged(key, action);
                renderActionGroup(key);

                if (type === "switch") {
                    rows.querySelector(`[data-id="${action.id}"] .switchUrl`).focus();
                }
            });

            buttons.append(button);
        });

        const group = makeElement("details", "actionGroup");
        group.name = "actionGroup";     // nur eine Gebetszeit ist aufgeklappt
        group.append(summary, rows, buttons);
        container.append(group);

        actionGroups[key] = { time, info, rows };
    });

    $("audioFile").addEventListener("change", async () => {
        const file = $("audioFile").files[0];
        const target = pickTarget;

        if (!file || !target) return;

        if (file.size > MAX_AUDIO_SIZE) {
            showTemporaryStatus("The file is too large (25 MB at most).");
            return;
        }

        try {
            await audioDbSet("audio_" + target.action.id, file);
        } catch (error) {
            console.error(error);
            showTemporaryStatus("The file could not be saved.");
            return;
        }

        target.action.file = file.name;
        target.action.on = true;
        actionChanged(target.key, target.action);
        renderActionGroup(target.key);
    });

    // übernommene Einstellungen gleich im neuen Aufbau festhalten
    saveActionSettings();
    renderActions();
    updateSwitchWarning();
    updateSectionSummaries();
}

/* Bildschirm wach halten (nur über https oder localhost verfügbar) */
let wakeLock = null;

async function requestWakeLock() {
    if (!("wakeLock" in navigator) || wakeLock) return;

    try {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => {
            wakeLock = null;
        });
    } catch (error) {
        console.warn("Ekran kilidi engellenemedi:", error);
    }
}

/* WLAN-Symbol: durchgestrichen, solange das Gerät offline ist */
function setupNetworkIcon() {
    const update = () => $("networkIcon").classList.toggle("offline", !navigator.onLine);

    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
}

/* Smartphone: beim Zurückkehren in die App sofort aktualisieren */
function setupVisibility() {
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;

        requestWakeLock();
        updateNextPrayer();
        reloadCurrentCity();
    });

    // manche Browser erlauben die Sperre erst nach einer Berührung
    document.addEventListener("pointerdown", requestWakeLock);
}

