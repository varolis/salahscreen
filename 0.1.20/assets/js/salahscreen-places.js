"use strict";

/* ------------------------------------------------------------------ */
/* Stadtkoordinaten (weatherCity) für Kıble und Wetter                 */
/* ------------------------------------------------------------------ */

/*
 * Die Stadtliste enthält keine Koordinaten. Sie werden deshalb so bestimmt:
 * 1. Aus Sonnenauf- und -untergang der geladenen Gebetszeiten ergibt sich
 *    die ungefähre Lage (Fehler meist um 10 km).
 * 2. data/stadt_koordinaten.json (Daten: GeoNames, CC BY 4.0) enthält je Stadt-ID
 *    alle gleichnamigen Orte. Der nächstgelegene davon wird übernommen.
 *    Gibt es keinen in der Nähe, gilt die berechnete Lage.
 */

const WEATHER_CITY_KEY = "weatherCity";     // gespeicherte Koordinaten der Stadt
const PLACE_MAX_DISTANCE = 50;              // km
const NEARBY_MAX_DISTANCE = 200;            // km, weiter entfernte Städte gelten nicht als Standort
const NEARBY_CHECKS = 8;                    // so viele Städte werden höchstens geprüft
const SUN_CHECK_TOLERANCE = 3;              // Minuten zwischen berechneten und gelieferten Sonnenzeiten
const CITY_CONFIRM_TIME = 60000;            // ms, danach schließt die Rückfrage von selbst
const RAD = Math.PI / 180;

let placeList = null;

/* Deklination (rad) und Zeitgleichung (Minuten) für einen Zeitpunkt */
function sunPosition(time) {
    const days = time / 86400000 - 10957.5;  // Tage seit 1.1.2000, 12 Uhr UTC
    const anomaly = (357.529 + 0.98560028 * days) * RAD;
    const meanLongitude = 280.459 + 0.98564736 * days;
    const longitude = (
        meanLongitude + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)
    ) * RAD;
    const tilt = 23.439 * RAD;
    const ascension = Math.atan2(
        Math.cos(tilt) * Math.sin(longitude),
        Math.cos(longitude)
    ) / RAD;

    return {
        declination: Math.asin(Math.sin(tilt) * Math.sin(longitude)),
        equation: 4 * normalizeDegrees(meanLongitude - ascension)
    };
}

/* Winkel in den Bereich -180 bis 180 Grad bringen */
function normalizeDegrees(value) {
    return ((value + 180) % 360 + 360) % 360 - 180;
}

function parseMinutes(text) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(text || "");
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
}

/* Lage aus den Sonnenzeiten; null, wenn es keine gibt (z. B. Polarnacht) */
function estimatePosition(data) {
    const longitudes = [];
    const days = [];

    data.forEach(item => {
        const date = /^(\d{4})-(\d{2})-(\d{2})T.*([+-])(\d{2}):(\d{2})$/
            .exec(item.MiladiTarihUzunIso8601 || "");
        const sunrise = parseMinutes(item.GunesDogus);
        let sunset = parseMinutes(item.GunesBatis);

        if (!date || isNaN(sunrise) || isNaN(sunset) || sunrise === sunset) return;
        if (sunset < sunrise) sunset += 24 * 60;

        const offset = (date[4] === "-" ? -1 : 1) * (Number(date[5]) * 60 + Number(date[6]));
        const noon = (sunrise + sunset) / 2 - offset;   // Minuten UTC
        const sun = sunPosition(
            Date.UTC(Number(date[1]), Number(date[2]) - 1, Number(date[3])) + noon * 60000
        );

        longitudes.push(normalizeDegrees((720 - noon - sun.equation) / 4));
        days.push({ declination: sun.declination, halfDay: (sunset - sunrise) / 8 * RAD });
    });

    if (days.length < 5) return null;

    // Breitengrad suchen, der am besten zu allen Tageslängen passt
    const error = latitude => days.reduce((sum, day) => {
        const cosine = (Math.sin(-0.833 * RAD) - Math.sin(latitude * RAD) * Math.sin(day.declination)) /
            (Math.cos(latitude * RAD) * Math.cos(day.declination));
        const halfDay = Math.acos(Math.min(1, Math.max(-1, cosine)));

        return sum + (halfDay - day.halfDay) ** 2;
    }, 0);

    let lat = 0;

    for (let test = -72; test <= 72; test += 0.5) {
        if (error(test) < error(lat)) lat = test;
    }

    for (let step = 0.25; step > 0.005; step /= 2) {
        if (error(lat - step) < error(lat)) lat -= step;
        else if (error(lat + step) < error(lat)) lat += step;
    }

    longitudes.sort((a, b) => a - b);

    return { lat, lon: longitudes[Math.floor(longitudes.length / 2)] };
}

function distanceKm(a, b) {
    return 111.2 * Math.hypot(
        a.lat - b.lat,
        normalizeDegrees(a.lon - b.lon) * Math.cos(a.lat * RAD)
    );
}

async function loadAllPlaces() {
    if (!placeList) {
        try {
            const response = await fetch("data/stadt_koordinaten.json");
            if (!response.ok) throw new Error(String(response.status));
            placeList = await response.json();
        } catch (error) {
            console.warn("Koordinatenliste nicht geladen:", error);
        }
    }

    return placeList;
}

async function loadPlaces(cityId) {
    const all = await loadAllPlaces();
    const values = (all && all[cityId]) || [];
    const places = [];

    for (let i = 0; i < values.length; i += 2) {
        places.push({ lat: values[i], lon: values[i + 1] });
    }

    return places;
}

/* Gerätestandort über den Browser; null bei Ablehnung, Fehler oder ohne API */
function readDevicePosition() {
    return new Promise(resolve => {
        if (!("geolocation" in navigator)) {
            resolve(null);
            return;
        }

        try {
            navigator.geolocation.getCurrentPosition(
                position => resolve({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude
                }),
                error => {
                    console.warn("Standort nicht verfügbar:", error && error.code);
                    resolve(null);
                },
                { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
            );
        } catch (error) {
            console.warn("Standort nicht verfügbar:", error);
            resolve(null);
        }
    });
}

/* Städte in der Nähe, nach Entfernung sortiert. Gleichnamige Orte können
   mehrere Punkte haben; gezählt wird je Stadt nur der nächste. */
async function findNearbyCities(position) {
    const points = await loadAllPlaces();
    if (!points || !Array.isArray(cityList)) return [];

    const found = [];

    cityList.forEach(city => {
        const values = points[city.id] || [];
        let best = null;

        for (let i = 0; i + 1 < values.length; i += 2) {
            const place = { lat: values[i], lon: values[i + 1] };
            const distance = distanceKm(position, place);
            if (!best || distance < best.distance) best = { city, place, distance, unique: values.length === 2 };
        }

        if (best && best.distance <= NEARBY_MAX_DISTANCE) found.push(best);
    });

    return found.sort((a, b) => a.distance - b.distance).slice(0, NEARBY_CHECKS);
}

/* Mittlere Abweichung (Minuten) der gelieferten Sonnenzeiten von den für den
   Ort berechneten; null, wenn es keine gibt (z. B. Polarnacht) */
function sunDeviation(data, place) {
    let sum = 0;
    let count = 0;

    data.forEach(item => {
        const date = /^(\d{4})-(\d{2})-(\d{2})T.*([+-])(\d{2}):(\d{2})$/
            .exec(item.MiladiTarihUzunIso8601 || "");
        const sunrise = parseMinutes(item.GunesDogus);
        const sunset = parseMinutes(item.GunesBatis);
        if (!date || isNaN(sunrise) || isNaN(sunset) || sunrise === sunset) return;

        const offset = (date[4] === "-" ? -1 : 1) * (Number(date[5]) * 60 + Number(date[6]));
        const noon = 720 - 4 * place.lon;       // mittlerer Mittag in Minuten UTC
        const sun = sunPosition(
            Date.UTC(Number(date[1]), Number(date[2]) - 1, Number(date[3])) + noon * 60000
        );
        const cosine = (Math.sin(-0.833 * RAD) - Math.sin(place.lat * RAD) * Math.sin(sun.declination)) /
            (Math.cos(place.lat * RAD) * Math.cos(sun.declination));
        if (Math.abs(cosine) > 1) return;

        const halfDay = Math.acos(cosine) / RAD * 4;
        const middle = noon - sun.equation + offset;

        [[middle - halfDay, sunrise], [middle + halfDay, sunset]].forEach(([expected, given]) => {
            // Differenz über Mitternacht hinweg
            sum += Math.abs(((expected - given + 720) % 1440 + 1440) % 1440 - 720);
            count += 1;
        });
    });

    return count ? sum / count : null;
}

/* Zeiten einer Stadt zum Prüfen, ohne die Anzeige zu ändern. Sie landen im
   Cache, die gewählte Stadt wird also nicht zweimal geladen. */
async function readCityData(cityId) {
    const cached = readCache(cityId);
    if (cached && (Date.now() - cached.savedAt) < CACHE_MAX_AGE) return cached.data;

    const data = await fetchPrayerData(cityId);
    writeCache(cityId, data);
    return data;
}

/*
 * Nächstgelegene Stadt. Ein Ortsname allein genügt nicht (Aksaray gibt es in
 * Istanbul und in Anatolien). Deshalb müssen die Sonnenzeiten der Stadt zu dem
 * gefundenen Punkt passen, sonst kommt die nächste an die Reihe.
 */
async function findNearestCity(position) {
    const nearby = await findNearbyCities(position);

    for (const { city, place, unique } of nearby) {
        let data;

        try {
            data = await readCityData(String(city.id));
        } catch (error) {
            console.warn("Stadt konnte nicht geprüft werden:", error);
            // ohne Daten nur annehmen, wenn der Name eindeutig ist
            if (unique) return city;
            continue;
        }

        const deviation = sunDeviation(data, place);
        if (deviation === null ? unique : deviation <= SUN_CHECK_TOLERANCE) return city;
    }

    return null;
}

async function locateNearestCity() {
    const position = await readDevicePosition();
    if (!position) return null;

    return findNearestCity(position);
}

/* ------------------------------------------------------------------ */
/* Rückfrage nach der Standorterkennung                                */
/* ------------------------------------------------------------------ */

let cityConfirmTimer = null;

function cityConfirmOpen() {
    return !$("cityConfirm").classList.contains("hidden");
}

function openCityConfirm(city) {
    $("cityConfirmName").textContent = formatPlace(city.city, city.country) + ", " + countryName(city.country);
    $("cityConfirm").classList.remove("hidden");
    $("cityConfirmYes").focus();

    // Anzeige ohne Bedienung nicht dauerhaft verdecken
    cityConfirmTimer = setTimeout(closeCityConfirm, CITY_CONFIRM_TIME);
}

function closeCityConfirm() {
    clearTimeout(cityConfirmTimer);
    $("cityConfirm").classList.add("hidden");
}

function setupCityConfirm() {
    $("cityConfirmYes").addEventListener("click", closeCityConfirm);
    $("cityConfirmOther").addEventListener("click", () => {
        closeCityConfirm();
        openModal();
        $("citySettings").open = true;
        searchElement.focus();
    });
}

async function findPosition(cityId, data) {
    if (data.length === 0) return null;

    const places = await loadPlaces(cityId);
    const estimate = estimatePosition(data);

    if (!estimate) {
        // Polargebiet ohne Sonnenauf-/untergang: nur bei eindeutigem Ort
        const polar = places.filter(place => Math.abs(place.lat) > 60);
        return polar.length === 1 ? polar[0] : null;
    }

    places.sort((a, b) => distanceKm(estimate, a) - distanceKm(estimate, b));

    return places.length && distanceKm(estimate, places[0]) <= PLACE_MAX_DISTANCE
        ? places[0]
        : estimate;
}

function readWeatherCity() {
    try {
        return JSON.parse(localStorage.getItem(WEATHER_CITY_KEY));
    } catch {
        return null;
    }
}

/* Stadtkoordinaten für Kıble und Wetter speichern */
async function updateWeatherCity(city) {
    const id = String(city.id);
    const known = readWeatherCity();
    let position = known && known.id === id && known.lat !== null ? known : null;

    if (!position) position = await findPosition(id, prayerData);

    // inzwischen wurde eine andere Stadt gewählt
    if (getStoredCityId() !== id) return;

    const weatherCity = {
        id,
        city: formatPlace(city.city, city.country),
        lat: position ? Number(position.lat.toFixed(2)) : null,
        lon: position ? Number(position.lon.toFixed(2)) : null
    };

    try {
        localStorage.setItem(WEATHER_CITY_KEY, JSON.stringify(weatherCity));
    } catch (error) {
        console.warn("Hava durumu şehri kaydedilemedi:", error);
    }

    // eingebettet in indexweather.html: Stadt sofort an die Wetterleiste melden
    if (window.parent !== window) {
        window.parent.postMessage({ type: "setCity", ...weatherCity }, location.origin);
    }
}

/* ------------------------------------------------------------------ */
/* Kıble-Richtung und Kompass                                          */
/* ------------------------------------------------------------------ */

/*
 * Peilung vom Standort zur Kaaba. Der Standort kommt aus der gespeicherten
 * Wetter-Stadt (siehe updateWeatherCity) oder aus findPosition().
 * Der Live-Kompass nutzt die Geräteausrichtung und läuft nur, solange der
 * Dialog offen ist.
 */

const KAABA = { lat: 21.422487, lon: 39.826206 };
const KAABA_RADIUS = 88;                    // Abstand des Kaaba-Symbols zur Mitte der Rose
const LIVE_TIMEOUT = 2500;                  // ms ohne Sensorwert
const QIBLA_BUTTON_KEY = "qiblaButton";     // "off", wenn der Kompass ausgeblendet ist

let qiblaBearing = null;
let qiblaCityId = null;
let qiblaReturnFocus = null;
let liveActive = false;
let liveHeading = null;
let liveReceived = false;
let liveError = false;
let liveTimeout = null;

function qiblaBearingFor(lat, lon) {
    const p1 = lat * RAD;
    const p2 = KAABA.lat * RAD;
    const delta = (KAABA.lon - lon) * RAD;
    const bearing = Math.atan2(
        Math.sin(delta),
        Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(delta)
    ) / RAD;

    return (bearing + 360) % 360;
}

function hasQiblaBearing() {
    return typeof qiblaBearing === "number" && isFinite(qiblaBearing);
}

function liveCompassSupported() {
    return typeof window.DeviceOrientationEvent !== "undefined";
}

/* Nadel und Kaaba stehen auf der Peilung; im Live-Modus dreht sich die
   Scheibe um die negative Geräteausrichtung. */
function setCompassTransforms() {
    const bearing = hasQiblaBearing() ? qiblaBearing : null;
    const containers = [$("qiblaButton"), $("qiblaModal").querySelector(".qiblaContent"), $("alertCompass")];

    containers.forEach(container => {
        const needle = container.querySelector(".qiblaNeedle");
        const dial = container.querySelector(".qiblaDial");

        if (needle) {
            if (bearing !== null) needle.setAttribute("transform", "rotate(" + bearing.toFixed(1) + " 100 100)");
            else needle.removeAttribute("transform");
        }

        const shape = container.querySelector(".qiblaKaabaShape");
        if (shape) {
            // Das Symbol bleibt waagerecht und sitzt außen auf der Peilung
            const angle = (bearing !== null ? bearing : 0) * RAD;
            const x = 100 + KAABA_RADIUS * Math.sin(angle);
            const y = 100 - KAABA_RADIUS * Math.cos(angle);
            shape.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(2)");
        }

        if (dial) {
            if (container === $("qiblaModal").querySelector(".qiblaContent") && liveActive && liveHeading !== null) {
                dial.setAttribute("transform", "rotate(" + (-liveHeading).toFixed(1) + " 100 100)");
            } else {
                dial.removeAttribute("transform");
            }
        }
    });
}

function qiblaCityName() {
    const city = findCity(qiblaCityId);

    return city ? formatPlace(city.city, city.country) + ", " + countryName(city.country) : "";
}

function renderQibla() {
    const hasBearing = hasQiblaBearing();
    const degree = hasBearing ? String(Math.round(qiblaBearing)) : "";
    const modalContent = $("qiblaModal").querySelector(".qiblaContent");

    setCompassTransforms();

    $("qiblaButton").classList.toggle("no-bearing", !hasBearing);
    modalContent.classList.toggle("no-bearing", !hasBearing);
    $("alertCompass").classList.toggle("no-bearing", !hasBearing);

    $("qiblaBearing").textContent = hasBearing ? t("Direction to the Kaaba: {degree}°", { degree }) : "";
    $("qiblaCity").textContent = hasBearing ? qiblaCityName() : "";
    $("qiblaInfo").textContent = hasBearing ? degree + "°" : "—";

    const kibleTime = todayData && todayData.KibleSaati ? String(todayData.KibleSaati).trim() : "";
    $("qiblaTime").textContent = kibleTime ? t("Sun in Qibla direction: {time}", { time: kibleTime }) : "";
    $("qiblaTime").classList.toggle("hidden", !kibleTime);

    $("qiblaUnavailable").classList.toggle("hidden", hasBearing);
    $("qiblaHint").classList.toggle("hidden", !hasBearing);

    renderLiveUi();
}

function renderLiveUi() {
    const hasBearing = hasQiblaBearing();
    const button = $("qiblaLiveButton");

    button.classList.toggle("hidden", !(hasBearing && liveCompassSupported()));
    button.setAttribute("aria-pressed", liveActive ? "true" : "false");
    button.textContent = t(liveActive ? "Stop live compass" : "Live compass");

    const status = $("qiblaLiveStatus");

    if (liveError) {
        status.textContent = t("Device orientation not available or not permitted. The static compass stays active.");
    } else if (liveActive && liveHeading !== null) {
        status.textContent = t("Device heading: {degree}° from north", { degree: String(Math.round(liveHeading)) });
    } else {
        status.textContent = "";
    }

    if (hasBearing) {
        $("qiblaHint").textContent = t(liveActive
            ? "Turn the device until the needle points up."
            : "North is at the top. The needle points to the Kaaba in Mecca.");
    }
}

function updateQibla(city) {
    qiblaCityId = city ? String(city.id) : null;
    qiblaBearing = null;
    renderQibla();

    if (!city) return;

    const known = readWeatherCity();
    if (known && known.id === qiblaCityId && known.lat !== null && known.lon !== null) {
        qiblaBearing = qiblaBearingFor(known.lat, known.lon);
        renderQibla();
        return;
    }

    const cityId = qiblaCityId;

    findPosition(cityId, prayerData).then(position => {
        if (qiblaCityId !== cityId || !position) return;
        qiblaBearing = qiblaBearingFor(position.lat, position.lon);
        renderQibla();
    }).catch(error => {
        console.warn("Kıble-Richtung konnte nicht berechnet werden:", error);
    });
}

function handleOrientation(event) {
    if (!liveActive) return;

    let heading = null;

    if (typeof event.webkitCompassHeading === "number" && isFinite(event.webkitCompassHeading)) {
        heading = event.webkitCompassHeading;
    } else if (typeof event.alpha === "number" && isFinite(event.alpha) &&
        (event.type === "deviceorientationabsolute" || event.absolute === true)) {
        heading = (360 - event.alpha) % 360;
    }

    if (heading === null) return;

    liveHeading = ((heading % 360) + 360) % 360;
    liveReceived = true;
    clearTimeout(liveTimeout);
    liveTimeout = null;
    setCompassTransforms();
    renderLiveUi();
}

function stopLiveCompass() {
    window.removeEventListener("deviceorientationabsolute", handleOrientation);
    window.removeEventListener("deviceorientation", handleOrientation);
    clearTimeout(liveTimeout);
    liveTimeout = null;
    liveActive = false;
    liveHeading = null;
    liveReceived = false;
    liveError = false;
}

function startLiveCompass() {
    if (!liveCompassSupported() || !hasQiblaBearing()) return;

    liveActive = true;
    liveError = false;
    liveHeading = null;
    liveReceived = false;
    renderQibla();

    const attach = () => {
        if (!liveActive) return;

        window.addEventListener("deviceorientationabsolute", handleOrientation);
        window.addEventListener("deviceorientation", handleOrientation);
        clearTimeout(liveTimeout);
        liveTimeout = setTimeout(() => {
            if (!liveActive || liveReceived) return;
            stopLiveCompass();
            liveError = true;
            renderQibla();
        }, LIVE_TIMEOUT);
    };

    const failLive = () => {
        liveActive = false;
        liveError = true;
        renderQibla();
    };

    const orientationEvent = window.DeviceOrientationEvent;

    if (orientationEvent && typeof orientationEvent.requestPermission === "function") {
        orientationEvent.requestPermission()
            .then(result => (result === "granted" ? attach() : failLive()))
            .catch(failLive);
    } else {
        attach();
    }
}

function qiblaOpen() {
    return !$("qiblaModal").classList.contains("hidden");
}

function openQibla() {
    if (helpOpen()) closeHelp();

    qiblaReturnFocus = document.activeElement;
    stopLiveCompass();
    renderQibla();
    $("qiblaModal").classList.remove("hidden");
    $("qiblaClose").focus();
}

function closeQibla() {
    if (!qiblaOpen()) return;
    stopLiveCompass();
    renderQibla();
    $("qiblaModal").classList.add("hidden");
    if (qiblaReturnFocus && qiblaReturnFocus.isConnected) qiblaReturnFocus.focus();
    qiblaReturnFocus = null;
}

function applyQiblaButtonSetting(visible) {
    document.documentElement.dataset.qibla = visible ? "on" : "off";
    $("qiblaShowButton").checked = visible;
}

function setQiblaButtonVisible(visible) {
    try {
        localStorage.setItem(QIBLA_BUTTON_KEY, visible ? "on" : "off");
    } catch (error) {
        console.warn("Kompass-Einstellung nicht gespeichert:", error);
    }
    applyQiblaButtonSetting(visible);
}

function toggleQiblaButtonVisible() {
    setQiblaButtonVisible(!readQiblaButtonSetting());
}

function readQiblaButtonSetting() {
    return localStorage.getItem(QIBLA_BUTTON_KEY) !== "off";
}

function setupQibla() {
    // Dieselbe Kompassrose wie im Dialog, für den Gebetsalarm
    const alertCompass = $("alertCompass");
    const rose = $("qiblaModal").querySelector(".qiblaCompass .qiblaRose");
    if (alertCompass && rose && !alertCompass.querySelector(".qiblaRose")) {
        alertCompass.appendChild(rose.cloneNode(true));
    }

    applyQiblaButtonSetting(readQiblaButtonSetting());

    $("qiblaShowButton").addEventListener("change", event => {
        setQiblaButtonVisible(event.target.checked);
    });

    $("qiblaButton").addEventListener("click", openQibla);
    $("settingsQibla").addEventListener("click", openQibla);
    $("qiblaClose").addEventListener("click", closeQibla);

    $("qiblaModal").addEventListener("click", event => {
        if (event.target === $("qiblaModal")) closeQibla();
    });

    $("qiblaLiveButton").addEventListener("click", () => {
        if (liveActive) {
            stopLiveCompass();
            renderQibla();
        } else {
            startLiveCompass();
        }
    });
}

/* ------------------------------------------------------------------ */
/* Ablauf                                                              */
/* ------------------------------------------------------------------ */

function updateCityName() {
    const city = findCity(getStoredCityId());

    cityNameElement.textContent = city
        ? formatPlace(city.city, city.country) + ", " + countryName(city.country)
        : t("No city selected");
}

async function initializeApp() {
    let cityId = getStoredCityId();
    let wasLocated = false;

    // alte Anzeige leeren
    prayerData = [];
    todayData = null;
    tomorrowData = null;
    renderPrayerCards();
    updateDates();
    resetCountdown();

    updateQibla(findCity(cityId));

    // Erster Start ohne Stadt: Standort erfragen und nächste Stadt wählen
    if (!cityId) {
        updateCityName();

        if (!("geolocation" in navigator)) {
            showStatus("Please choose a city.");
            openModal();
            return;
        }

        showStatus("Determining your location …");
        let located = null;

        try {
            located = await locateNearestCity();
        } catch (error) {
            console.warn("Standort nicht verfügbar:", error);
        }

        // inzwischen wurde schon eine Stadt gewählt
        if (getStoredCityId()) return;

        if (!located) {
            updateCityName();
            showStatus("Location not available. Please choose a city.");
            openModal();
            return;
        }

        saveCityId(located.id);
        cityId = String(located.id);
        wasLocated = true;
    }

    const city = findCity(cityId);

    if (!city) {
        // gespeicherte Stadt existiert nicht mehr in der Liste
        clearCityId();
        updateCityName();
        showStatus("The saved city was not found. Please choose again.");
        openModal();
        return;
    }

    updateCityName();
    updateSectionSummaries();
    showStatus("Loading prayer times …");

    try {
        await loadPrayerData(cityId);
    } catch (error) {
        console.error(error);
        showStatus("The prayer times could not be loaded. Please check the internet connection.");
        updateWeatherCity(city);
        return;
    }

    hideStatus();
    refreshDay();
    updateAudioHint();
    updateWeatherCity(city);
    updateQibla(city);

    if (wasLocated) openCityConfirm(city);
}

function startPrayerTimer() {
    updateNextPrayer();
    setInterval(updateNextPrayer, 1000);
}

async function reloadCurrentCity() {
    const cityId = getStoredCityId();

    if (!cityId || !findCity(cityId)) return;

    try {
        await loadPrayerData(cityId);
        hideStatus();
        updateWeatherCity(findCity(cityId));
        updateQibla(findCity(cityId));
    } catch (error) {
        console.error("Güncelleme başarısız:", error);
    }

    refreshDay();
}

function scheduleDateChange() {
    const now = new Date();

    const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        1
    );

    setTimeout(async () => {
        await reloadCurrentCity();
        scheduleDateChange();
    }, nextMidnight - now);
}

/* Prüft regelmäßig, ob der Cache veraltet ist (Laden erfolgt nur dann) */
function scheduleBackgroundRefresh() {
    setInterval(reloadCurrentCity, REFRESH_CHECK_INTERVAL);
}

