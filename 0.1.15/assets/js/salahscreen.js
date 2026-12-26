"use strict";

/* ------------------------------------------------------------------ */
/* Konfiguration                                                       */
/* ------------------------------------------------------------------ */

const PRAYER_NAMES = [
    { key: "Imsak", name: "Fajr", icon: "sun-fog" },
    { key: "Gunes", name: "Sunrise", icon: "sunrise" },
    { key: "Ogle", name: "Dhuhr", icon: "sun" },
    { key: "Ikindi", name: "Asr", icon: "sun-2" },
    { key: "Aksam", name: "Maghrib", icon: "sunset" },
    { key: "Yatsi", name: "Isha", icon: "moon-stars" }
];

/* Symbole der Kacheln: Solar Icons (CC BY 4.0), Stil Bold Duotone, 24x24 */
const PRAYER_ICONS = {
    "sun-fog": '<path fill="currentColor" fill-rule="evenodd" d="M7.25 22C7.25 21.5858 7.58579 21.25 8 21.25H16C16.4142 21.25 16.75 21.5858 16.75 22C16.75 22.4142 16.4142 22.75 16 22.75H8C7.58579 22.75 7.25 22.4142 7.25 22Z" clip-rule="evenodd"/><path fill="currentColor" fill-rule="evenodd" d="M12 1.25C12.4142 1.25 12.75 1.58579 12.75 2V3C12.75 3.41421 12.4142 3.75 12 3.75C11.5858 3.75 11.25 3.41421 11.25 3V2C11.25 1.58579 11.5858 1.25 12 1.25ZM1.25 12C1.25 11.5858 1.58579 11.25 2 11.25H3C3.41421 11.25 3.75 11.5858 3.75 12C3.75 12.4142 3.41421 12.75 3 12.75H2C1.58579 12.75 1.25 12.4142 1.25 12ZM20.25 12C20.25 11.5858 20.5858 11.25 21 11.25H22C22.4142 11.25 22.75 11.5858 22.75 12C22.75 12.4142 22.4142 12.75 22 12.75H21C20.5858 12.75 20.25 12.4142 20.25 12Z" clip-rule="evenodd"/><path fill="currentColor" fill-rule="evenodd" d="M6.08267 15.25H2C1.58579 15.25 1.25 15.5858 1.25 16C1.25 16.4142 1.58579 16.75 2 16.75H22C22.4142 16.75 22.75 16.4142 22.75 16C22.75 15.5858 22.4142 15.25 22 15.25H17.9173H6.08267Z" clip-rule="evenodd"/><g fill="currentColor" opacity=".5"><path d="M19.0009 18.2499C19.4151 18.2499 19.7509 18.5857 19.7509 18.9999C19.7509 19.4142 19.4151 19.7499 19.0009 19.7499H5.00092C4.58671 19.7499 4.25092 19.4142 4.25092 18.9999C4.25092 18.5857 4.58671 18.2499 5.00092 18.2499H19.0009Z"/><path d="M12.0009 5.24994C15.7288 5.24994 18.7509 8.27202 18.7509 11.9999C18.7509 13.1777 18.4485 14.2858 17.9179 15.2499H6.08393C5.55335 14.2858 5.25092 13.1777 5.25092 11.9999C5.25092 8.27202 8.273 5.24994 12.0009 5.24994Z"/><path d="M18.541 4.39838C18.8338 4.10557 19.3086 4.10575 19.6015 4.39838C19.8944 4.69127 19.8944 5.16603 19.6015 5.45893L19.2089 5.85248C18.9161 6.14507 18.4412 6.14507 18.1484 5.85248C17.8555 5.55959 17.8555 5.08385 18.1484 4.79096L18.541 4.39838Z"/><path d="M4.39936 4.39838C4.69225 4.10549 5.16701 4.10549 5.4599 4.39838L5.85248 4.79096C6.14538 5.08385 6.14538 5.55861 5.85248 5.85151C5.55959 6.1444 5.08483 6.1444 4.79194 5.85151L4.39936 5.45893C4.10646 5.16603 4.10646 4.69127 4.39936 4.39838Z"/></g>',
    sunrise: '<path fill="currentColor" d="M16 21.25C16.4142 21.25 16.75 21.5858 16.75 22C16.75 22.4142 16.4142 22.75 16 22.75H8C7.58579 22.75 7.25 22.4142 7.25 22C7.25 21.5858 7.58579 21.25 8 21.25H16Z"/><path fill="currentColor" d="M19 18.25C19.4142 18.25 19.75 18.5858 19.75 19C19.75 19.4142 19.4142 19.75 19 19.75H5C4.58579 19.75 4.25 19.4142 4.25 19C4.25 18.5858 4.58579 18.25 5 18.25H19Z"/><path fill="currentColor" d="M11.4697 9.46973C11.7626 9.17683 12.2374 9.17683 12.5303 9.46973L14.5303 11.4697C14.8232 11.7626 14.8232 12.2374 14.5303 12.5303C14.2374 12.8232 13.7626 12.8232 13.4697 12.5303L12.75 11.8105V16.75H11.25V11.8105L10.5303 12.5303C10.2374 12.8232 9.76262 12.8232 9.46973 12.5303C9.17683 12.2374 9.17683 11.7626 9.46973 11.4697L11.4697 9.46973Z"/><path fill="currentColor" d="M3 11.25C3.41421 11.25 3.75 11.5858 3.75 12C3.75 12.4142 3.41421 12.75 3 12.75H2C1.58579 12.75 1.25 12.4142 1.25 12C1.25 11.5858 1.58579 11.25 2 11.25H3Z"/><path fill="currentColor" d="M22 11.25C22.4142 11.25 22.75 11.5858 22.75 12C22.75 12.4142 22.4142 12.75 22 12.75H21C20.5858 12.75 20.25 12.4142 20.25 12C20.25 11.5858 20.5858 11.25 21 11.25H22Z"/><path fill="currentColor" d="M12 1.25C12.4142 1.25 12.75 1.58579 12.75 2V3C12.75 3.41421 12.4142 3.75 12 3.75C11.5858 3.75 11.25 3.41421 11.25 3V2C11.25 1.58579 11.5858 1.25 12 1.25Z"/><g fill="currentColor" opacity=".5"><path d="M12 5.24994C15.7279 5.24994 18.75 8.27202 18.75 11.9999C18.75 13.1777 18.4476 14.2858 17.917 15.2499H22C22.4142 15.2499 22.75 15.5857 22.75 15.9999C22.75 16.4142 22.4142 16.7499 22 16.7499H12.75V11.8105L13.4697 12.5302C13.7626 12.8231 14.2374 12.8231 14.5303 12.5302C14.8232 12.2373 14.8232 11.7626 14.5303 11.4697L12.5303 9.46967C12.2374 9.17678 11.7626 9.17678 11.4697 9.46967L9.46973 11.4697C9.17683 11.7626 9.17683 12.2373 9.46973 12.5302C9.76262 12.8231 10.2374 12.8231 10.5303 12.5302L11.25 11.8105V16.7499H2C1.58579 16.7499 1.25 16.4142 1.25 15.9999C1.25 15.5857 1.58579 15.2499 2 15.2499H6.08301C5.55243 14.2858 5.25 13.1777 5.25 11.9999C5.25 8.27202 8.27208 5.24994 12 5.24994Z"/><path d="M18.54 4.39838C18.8328 4.10557 19.3077 4.10575 19.6006 4.39838C19.8935 4.69127 19.8935 5.16603 19.6006 5.45893L19.208 5.85248C18.9152 6.14507 18.4403 6.14507 18.1475 5.85248C17.8546 5.55959 17.8546 5.08385 18.1475 4.79096L18.54 4.39838Z"/><path d="M4.39844 4.39838C4.69133 4.10549 5.16609 4.10549 5.45898 4.39838L5.85156 4.79096C6.14446 5.08385 6.14446 5.55861 5.85156 5.85151C5.55867 6.1444 5.08391 6.1444 4.79102 5.85151L4.39844 5.45893C4.10554 5.16603 4.10554 4.69127 4.39844 4.39838Z"/></g>',
    sun: '<path fill="currentColor" d="M18 12C18 15.3137 15.3137 18 12 18C8.68629 18 6 15.3137 6 12C6 8.68629 8.68629 6 12 6C15.3137 6 18 8.68629 18 12Z"/><path fill="currentColor" fill-rule="evenodd" d="M12 1.25C12.4142 1.25 12.75 1.58579 12.75 2V3C12.75 3.41421 12.4142 3.75 12 3.75C11.5858 3.75 11.25 3.41421 11.25 3V2C11.25 1.58579 11.5858 1.25 12 1.25ZM1.25 12C1.25 11.5858 1.58579 11.25 2 11.25H3C3.41421 11.25 3.75 11.5858 3.75 12C3.75 12.4142 3.41421 12.75 3 12.75H2C1.58579 12.75 1.25 12.4142 1.25 12ZM20.25 12C20.25 11.5858 20.5858 11.25 21 11.25H22C22.4142 11.25 22.75 11.5858 22.75 12C22.75 12.4142 22.4142 12.75 22 12.75H21C20.5858 12.75 20.25 12.4142 20.25 12ZM12 20.25C12.4142 20.25 12.75 20.5858 12.75 21V22C12.75 22.4142 12.4142 22.75 12 22.75C11.5858 22.75 11.25 22.4142 11.25 22V21C11.25 20.5858 11.5858 20.25 12 20.25Z" clip-rule="evenodd"/><g fill="currentColor" opacity=".5"><path d="M4.39936 4.39838C4.69225 4.10549 5.16712 4.10549 5.46002 4.39838L5.85285 4.79122C6.14575 5.08411 6.14575 5.55898 5.85285 5.85188C5.55996 6.14477 5.08509 6.14477 4.79219 5.85188L4.39936 5.45904C4.10646 5.16615 4.10646 4.69127 4.39936 4.39838Z"/><path d="M19.6019 4.39864C19.8948 4.69153 19.8948 5.16641 19.6019 5.4593L19.209 5.85214C18.9161 6.14503 18.4413 6.14503 18.1484 5.85214C17.8555 5.55924 17.8555 5.08437 18.1484 4.79148L18.5412 4.39864C18.8341 4.10575 19.309 4.10575 19.6019 4.39864Z"/><path d="M18.1484 18.1474C18.4413 17.8545 18.9161 17.8545 19.209 18.1474L19.6019 18.5402C19.8948 18.8331 19.8948 19.308 19.6019 19.6009C19.309 19.8938 18.8341 19.8938 18.5412 19.6009L18.1484 19.2081C17.8555 18.9152 17.8555 18.4403 18.1484 18.1474Z"/><path d="M5.85285 18.1477C6.14575 18.4406 6.14575 18.9154 5.85286 19.2083L5.46002 19.6012C5.16712 19.8941 4.69225 19.8941 4.39936 19.6012C4.10646 19.3083 4.10646 18.8334 4.39936 18.5405L4.79219 18.1477C5.08509 17.8548 5.55996 17.8548 5.85285 18.1477Z"/></g>',
    "sun-2": '<path fill="currentColor" d="M17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12C7 9.23858 9.23858 7 12 7C14.7614 7 17 9.23858 17 12Z"/><path fill="currentColor" fill-rule="evenodd" d="M12 1.25C12.4142 1.25 12.75 1.58579 12.75 2V4C12.75 4.41421 12.4142 4.75 12 4.75C11.5858 4.75 11.25 4.41421 11.25 4V2C11.25 1.58579 11.5858 1.25 12 1.25ZM1.25 12C1.25 11.5858 1.58579 11.25 2 11.25H4C4.41421 11.25 4.75 11.5858 4.75 12C4.75 12.4142 4.41421 12.75 4 12.75H2C1.58579 12.75 1.25 12.4142 1.25 12ZM19.25 12C19.25 11.5858 19.5858 11.25 20 11.25H22C22.4142 11.25 22.75 11.5858 22.75 12C22.75 12.4142 22.4142 12.75 22 12.75H20C19.5858 12.75 19.25 12.4142 19.25 12ZM12 19.25C12.4142 19.25 12.75 19.5858 12.75 20V22C12.75 22.4142 12.4142 22.75 12 22.75C11.5858 22.75 11.25 22.4142 11.25 22V20C11.25 19.5858 11.5858 19.25 12 19.25Z" clip-rule="evenodd"/><g fill="currentColor" opacity=".5"><path d="M3.66919 3.7156C3.94869 3.4099 4.42309 3.38867 4.72879 3.66817L6.95081 5.69975C7.25651 5.97925 7.27774 6.45365 6.99824 6.75935C6.71874 7.06505 6.24434 7.08629 5.93865 6.80679L3.71663 4.7752C3.41093 4.4957 3.38969 4.0213 3.66919 3.7156Z"/><path d="M20.3319 3.7156C20.6114 4.0213 20.5902 4.4957 20.2845 4.7752L18.0624 6.80679C17.7567 7.08629 17.2823 7.06505 17.0028 6.75935C16.7233 6.45365 16.7446 5.97925 17.0503 5.69975L19.2723 3.66817C19.578 3.38867 20.0524 3.4099 20.3319 3.7156Z"/><path d="M17.0261 17.0247C17.319 16.7318 17.7938 16.7319 18.0867 17.0248L20.3087 19.2471C20.6016 19.54 20.6016 20.0148 20.3087 20.3077C20.0158 20.6006 19.5409 20.6006 19.248 20.3076L17.026 18.0854C16.7331 17.7924 16.7332 17.3176 17.0261 17.0247Z"/><path d="M6.97521 17.0249C7.2681 17.3177 7.2681 17.7926 6.97521 18.0855L4.75299 20.3077C4.46009 20.6006 3.98522 20.6006 3.69233 20.3077C3.39943 20.0148 3.39943 19.54 3.69233 19.2471L5.91455 17.0248C6.20744 16.732 6.68232 16.732 6.97521 17.0249Z"/></g>',
    sunset: '<path fill="currentColor" d="M16 21.25C16.4142 21.25 16.75 21.5858 16.75 22C16.75 22.4142 16.4142 22.75 16 22.75H8C7.58579 22.75 7.25 22.4142 7.25 22C7.25 21.5858 7.58579 21.25 8 21.25H16Z"/><path fill="currentColor" d="M22 15.25C22.4142 15.25 22.75 15.5858 22.75 16C22.75 16.4142 22.4142 16.75 22 16.75H2C1.58579 16.75 1.25 16.4142 1.25 16C1.25 15.5858 1.58579 15.25 2 15.25H22Z"/><path fill="currentColor" d="M11.25 5.29102C11.5637 5.26247 12.3028 5.2225 12.75 5.29102V10.5L13.4697 9.78027C13.7626 9.48746 14.2374 9.48746 14.5303 9.78027C14.8231 10.0731 14.8231 10.5479 14.5303 10.8408L12.5303 12.8408C12.2374 13.1337 11.7626 13.1337 11.4697 12.8408L9.46973 10.8408C9.17689 10.5479 9.17685 10.0731 9.46973 9.78027C9.76261 9.48746 10.2374 9.48746 10.5303 9.78027L11.25 10.5V5.29102Z"/><path fill="currentColor" d="M3 11.25C3.41421 11.25 3.75 11.5858 3.75 12C3.75 12.4142 3.41421 12.75 3 12.75H2C1.58579 12.75 1.25 12.4142 1.25 12C1.25 11.5858 1.58579 11.25 2 11.25H3Z"/><path fill="currentColor" d="M22 11.25C22.4142 11.25 22.75 11.5858 22.75 12C22.75 12.4142 22.4142 12.75 22 12.75H21C20.5858 12.75 20.25 12.4142 20.25 12C20.25 11.5858 20.5858 11.25 21 11.25H22Z"/><path fill="currentColor" d="M12 1.25C12.4142 1.25 12.75 1.58579 12.75 2V3C12.75 3.41421 12.4142 3.75 12 3.75C11.5858 3.75 11.25 3.41421 11.25 3V2C11.25 1.58579 11.5858 1.25 12 1.25Z"/><g fill="currentColor" opacity=".5"><path d="M19.0009 18.2499C19.4151 18.2499 19.7509 18.5857 19.7509 18.9999C19.7509 19.4142 19.4151 19.7499 19.0009 19.7499H5.00092C4.58671 19.7499 4.25092 19.4142 4.25092 18.9999C4.25092 18.5857 4.58671 18.2499 5.00092 18.2499H19.0009Z"/><path d="M12.7509 5.29096C16.1259 5.66404 18.7509 8.52553 18.7509 11.9999C18.7509 13.1776 18.4485 14.2858 17.9179 15.2499H6.08393C5.55338 14.2858 5.25095 13.1776 5.25092 11.9999C5.25092 8.52553 7.87596 5.66404 11.2509 5.29096H12.7509Z"/><path d="M18.541 4.39838C18.8338 4.10557 19.3086 4.10575 19.6015 4.39838C19.8944 4.69127 19.8944 5.16603 19.6015 5.45893L19.2089 5.85248C18.9161 6.14507 18.4412 6.14507 18.1484 5.85248C17.8555 5.55959 17.8555 5.08385 18.1484 4.79096L18.541 4.39838Z"/><path d="M4.39936 4.39838C4.69225 4.10549 5.16701 4.10549 5.4599 4.39838L5.85248 4.79096C6.14538 5.08385 6.14538 5.55861 5.85248 5.85151C5.55959 6.1444 5.08483 6.1444 4.79194 5.85151L4.39936 5.45893C4.10646 5.16603 4.10646 4.69127 4.39936 4.39838Z"/></g>',
    "moon-stars": '<path fill="currentColor" d="M19.9001 2.30719C19.7392 1.8976 19.1616 1.8976 19.0007 2.30719L18.5703 3.40247C18.5212 3.52752 18.4226 3.62651 18.298 3.67583L17.2067 4.1078C16.7986 4.26934 16.7986 4.849 17.2067 5.01054L18.298 5.44252C18.4226 5.49184 18.5212 5.59082 18.5703 5.71587L19.0007 6.81115C19.1616 7.22074 19.7392 7.22074 19.9001 6.81116L20.3305 5.71587C20.3796 5.59082 20.4782 5.49184 20.6028 5.44252L21.6941 5.01054C22.1022 4.849 22.1022 4.26934 21.6941 4.1078L20.6028 3.67583C20.4782 3.62651 20.3796 3.52752 20.3305 3.40247L19.9001 2.30719Z"/><path fill="currentColor" d="M16.0328 8.12967C15.8718 7.72009 15.2943 7.72009 15.1333 8.12967L14.9764 8.52902C14.9273 8.65407 14.8287 8.75305 14.7041 8.80237L14.3062 8.95987C13.8981 9.12141 13.8981 9.70107 14.3062 9.86261L14.7041 10.0201C14.8287 10.0694 14.9273 10.1684 14.9764 10.2935L15.1333 10.6928C15.2943 11.1024 15.8718 11.1024 16.0328 10.6928L16.1897 10.2935C16.2388 10.1684 16.3374 10.0694 16.462 10.0201L16.8599 9.86261C17.268 9.70107 17.268 9.12141 16.8599 8.95987L16.462 8.80237C16.3374 8.75305 16.2388 8.65407 16.1897 8.52902L16.0328 8.12967Z"/><path fill="currentColor" d="M12 22C17.5228 22 22 17.5228 22 12C22 11.5373 21.3065 11.4608 21.0672 11.8568C19.9289 13.7406 17.8615 15 15.5 15C11.9101 15 9 12.0899 9 8.5C9 6.13845 10.2594 4.07105 12.1432 2.93276C12.5392 2.69347 12.4627 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" opacity=".5"/>',
};

const API_BASE = "https://ezanvakti.emushaf.net/vakitler/";
const APP_VERSION = "0.1.15";                  // gleiche Version wie in version.json
const VERSION_FILE = "version.json";
const VERSION_CHECK_KEY = "versionCheck";   // "off" schaltet die automatische Prüfung ab
const VERSION_CHECK_INTERVAL = 5 * 60 * 1000; // alle 5 Minuten
const AUDIO_MUTED_KEY = "audioMuted";       // "on" schaltet alle Gebetstöne stumm
const CACHE_MAX_AGE = 24 * 60 * 60 * 1000;      // Cache gilt 24 Stunden
const REFRESH_CHECK_INTERVAL = 6 * 60 * 60 * 1000; // alle 6 Std. prüfen
const ALERT_DURATION = 60 * 1000;               // Alarm 60 Sekunden sichtbar
const ALERT_WINDOW = 60 * 1000;                 // Toleranz für den Alarm

/* Ländernamen der Stadtliste → Ländercode, damit der Browser sie übersetzen kann */
const COUNTRY_CODES = {
    "ABD": "US", "AFGANISTAN": "AF", "ALMANYA": "DE", "ANDORRA": "AD", "ANGOLA": "AO",
    "ANGUILLA": "AI", "ANTIGUA VE BARBUDA": "AG", "ARJANTIN": "AR", "ARNAVUTLUK": "AL",
    "ARUBA": "AW", "AVUSTRALYA": "AU", "AVUSTURYA": "AT", "AZERBAYCAN": "AZ",
    "BAHAMALAR": "BS", "BAHREYN": "BH", "BANGLADES": "BD", "BARBADOS": "BB", "BELARUS": "BY",
    "BELCIKA": "BE", "BELIZE": "BZ", "BENIN": "BJ", "BERMUDA": "BM",
    "BIRLESIK ARAP EMIRLIGI": "AE", "BOLIVYA": "BO", "BOSNA HERSEK": "BA", "BOTSVANA": "BW",
    "BREZILYA": "BR", "BRUNEI": "BN", "BULGARISTAN": "BG", "BURKINA FASO": "BF",
    "MYANMAR": "MM", "BURUNDI": "BI", "BUTAN": "BT", "CAD": "TD", "CEK CUMHURIYETI": "CZ",
    "CEZAYIR": "DZ", "CIBUTI": "DJ", "CIN": "CN", "DANIMARKA": "DK",
    "DEMOKRATIK KONGO CUMHURIYETI": "CD", "DOGU TIMOR": "TL", "DOMINIK": "DM",
    "DOMINIK CUMHURIYETI": "DO", "EKVATOR": "EC", "EKVATOR GINESI": "GQ", "EL SALVADOR": "SV",
    "ENDONEZYA": "ID", "ERITRE": "ER", "ERMENISTAN": "AM", "ESTONYA": "EE", "ETYOPYA": "ET",
    "FAS": "MA", "FIJI": "FJ", "FILDISI SAHILI": "CI", "FILIPINLER": "PH", "FILISTIN": "PS",
    "FINLANDIYA": "FI", "FRANSA": "FR", "GABON": "GA", "GAMBIYA": "GM", "GANA": "GH",
    "GINE": "GN", "GRANADA": "GD", "GRONLAND": "GL", "GUADELOPE": "GP", "GUAM ADASI": "GU",
    "GUATEMALA": "GT", "GUNEY AFRIKA": "ZA", "GUNEY KORE": "KR", "GURCISTAN": "GE",
    "GUYANA": "GY", "HAITI": "HT", "HINDISTAN": "IN", "HIRVATISTAN": "HR", "HOLLANDA": "NL",
    "HONDURAS": "HN", "HONG KONG": "HK", "INGILTERE": "GB", "IRAK": "IQ", "IRAN": "IR",
    "IRLANDA": "IE", "ISPANYA": "ES", "ISRAIL": "IL", "ISVEC": "SE", "ISVICRE": "CH",
    "ITALYA": "IT", "IZLANDA": "IS", "JAMAIKA": "JM", "JAPONYA": "JP", "KAMBOCYA": "KH",
    "KAMERUN": "CM", "KANADA": "CA", "KARADAG": "ME", "KATAR": "QA", "KAZAKISTAN": "KZ",
    "KENYA": "KE", "KIRGIZISTAN": "KG", "KOLOMBIYA": "CO", "KOMORLAR": "KM", "KOSOVA": "XK",
    "KOSTARIKA": "CR", "KUBA": "CU", "KUVEYT": "KW", "KUZEY KORE": "KP", "LAOS": "LA",
    "LESOTO": "LS", "LETONYA": "LV", "LIBERYA": "LR", "LIBYA": "LY", "LIECHTENSTEIN": "LI",
    "LITVANYA": "LT", "LUBNAN": "LB", "LUKSEMBURG": "LU", "MACARISTAN": "HU",
    "MADAGASKAR": "MG", "MAKAO": "MO", "MAKEDONYA": "MK", "MALAVI": "MW", "MALDIVLER": "MV",
    "MALEZYA": "MY", "MALI": "ML", "MALTA": "MT", "MARTINIK": "MQ", "MAURITIUS ADASI": "MU",
    "MAYOTTE": "YT", "MEKSIKA": "MX", "MIKRONEZYA": "FM", "MISIR": "EG", "MOGOLISTAN": "MN",
    "MOLDAVYA": "MD", "MONAKO": "MC", "U.K.": "GB", "MORITANYA": "MR", "MOZAMBIK": "MZ",
    "NAMBIYA": "NA", "NEPAL": "NP", "NIJER": "NE", "NIJERYA": "NG", "NIKARAGUA": "NI",
    "NIUE": "NU", "NORVEC": "NO", "ORTA AFRIKA CUMHURIYETI": "CF", "OZBEKISTAN": "UZ",
    "PAKISTAN": "PK", "PALAU": "PW", "PANAMA": "PA", "PAPUA YENI GINE": "PG", "PARAGUAY": "PY",
    "PERU": "PE", "PITCAIRN ADASI": "PN", "POLONYA": "PL", "PORTEKIZ": "PT",
    "PORTO RIKO": "PR", "REUNION": "RE", "ROMANYA": "RO", "RUANDA": "RW", "RUSYA": "RU",
    "S. ARABISTAN": "SA", "SAMOA": "WS", "SENEGAL": "SN", "SEYSEL ADALARI": "SC", "SILI": "CL",
    "SINGAPUR": "SG", "SIRBISTAN": "RS", "SLOVAKYA": "SK", "SLOVENYA": "SI", "SOMALI": "SO",
    "SRI LANKA": "LK", "SUDAN": "SD", "SURINAM": "SR", "SURIYE": "SY", "SVALBARD": "SJ",
    "SVAZILAND": "SZ", "TACIKISTAN": "TJ", "TANZANYA": "TZ", "TAYLAND": "TH", "TAYVAN": "TW",
    "TOGO": "TG", "TONGA": "TO", "TRINIDAT VE TOBAGO": "TT", "TUNUS": "TN",
    "TURKMENISTAN": "TM", "TÜRKİYE": "TR", "UGANDA": "UG", "UKRAYNA": "UA", "UMMAN": "OM",
    "URDUN": "JO", "URUGUAY": "UY", "VANUATU": "VU", "VATIKAN": "VA", "VENEZUELA": "VE",
    "VIETNAM": "VN", "YEMEN": "YE", "YENI KALEDONYA": "NC", "YENI ZELLANDA": "NZ",
    "YESIL BURUN": "CV", "YUNANISTAN": "GR", "ZAMBIYA": "ZM", "ZIMBABVE": "ZW"
};

/* ------------------------------------------------------------------ */
/* Zustand                                                             */
/* ------------------------------------------------------------------ */

let cityList = [];
let prayerData = [];
let todayData = null;
let tomorrowData = null;
let alertTimeout = null;
let currentStatus = null;

/* ------------------------------------------------------------------ */
/* DOM-Elemente (einmal holen)                                         */
/* ------------------------------------------------------------------ */

const $ = id => document.getElementById(id);

const cityNameElement = $("cityName");
const clockTimeElement = $("clockTime");
const clockSecondsElement = $("clockSeconds");
const gregorianDateElement = $("gregorianDate");
const hijriDateElement = $("hijriDate");
const prayerTimesElement = $("prayerTimes");
const nextPrayerNameElement = $("nextPrayerName");
const nextLabelElement = $("nextLabelText");
const countdownElement = $("countdown");
const progressElement = $("progressBar");
const statusElement = $("statusMessage");
const modalElement = $("settingsModal");
const searchElement = $("citySearch");
const resultsElement = $("searchResults");
const alertElement = $("prayerAlert");
const alertNameElement = $("alertPrayerName");
const alertTimeElement = $("alertPrayerTime");

/* ------------------------------------------------------------------ */
/* Hilfsfunktionen                                                     */
/* ------------------------------------------------------------------ */

function pad(value) {
    return String(value).padStart(2, "0");
}

function formatDate(date) {
    return pad(date.getDate()) + "." + pad(date.getMonth() + 1) + "." + date.getFullYear();
}

function getTodayString() {
    return formatDate(new Date());
}

function getTomorrowString() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return formatDate(date);
}

function getYesterdayString() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return formatDate(date);
}

function prayerDate(timeString, offsetDays = 0) {
    const [h, m] = timeString.split(":").map(Number);
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offsetDays,
        h,
        m,
        0,
        0
    );
}

/* Vergleichsform für die Suche: groß, ohne Akzente, İ/ı → I */
function fold(text) {
    return String(text)
        .toLocaleUpperCase("tr-TR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

/* "BERLIN" → "Berlin". Nur türkische Orte unterscheiden in der Liste I und İ. */
function formatPlace(text, country) {
    const lower = country === "TÜRKİYE"
        ? text.toLocaleLowerCase("tr-TR")
        : text.replace(/İ/g, "I").toLowerCase();

    return lower.replace(/(^|[^\p{L}\p{M}'’])(\p{L})/gu, (match, before, letter) =>
        before + (country === "TÜRKİYE" ? letter.toLocaleUpperCase("tr-TR") : letter.toUpperCase())
    );
}

/* Ländername in der gewählten Sprache, sonst wie in der Stadtliste (türkisch) */
function countryName(country) {
    const code = COUNTRY_CODES[country];
    const locale = language ? language.code : "en";

    if (code && locale !== "tr") {
        try {
            if (Intl.DisplayNames.supportedLocalesOf(locale).length) {
                return new Intl.DisplayNames(locale, { type: "region" }).of(code);
            }
        } catch { /* Browser kennt die Sprache nicht */ }
    }

    return formatPlace(country, country);
}

function prayerName(prayer) {
    return t(prayer.name);
}

/* Güneş (Sonnenaufgang) ist kein Gebet, daher ohne "prayer" */
function prayerTitle(prayer) {
    return t(prayer.key === "Gunes" ? prayer.name : prayer.name + " prayer");
}

/* text: englischer Text (Schlüssel der Sprachdatei), icon: Symbol davor */
function showStatus(text, vars = {}, icon = "") {
    currentStatus = { text, vars, icon };
    statusElement.textContent = icon + t(text, vars);
    statusElement.classList.remove("temporary");
    statusElement.classList.remove("hidden");
}

function hideStatus() {
    currentStatus = null;
    statusElement.classList.add("hidden");
}

/* ------------------------------------------------------------------ */
/* Speicher                                                            */
/* ------------------------------------------------------------------ */

function getStoredCityId() {
    try {
        return localStorage.getItem("selectedCityId");
    } catch {
        return null;
    }
}

function saveCityId(cityId) {
    try {
        localStorage.setItem("selectedCityId", String(cityId));
    } catch (error) {
        console.warn("Şehir kaydedilemedi:", error);
    }
}

function clearCityId() {
    try {
        localStorage.removeItem("selectedCityId");
    } catch { /* ignorieren */ }
}

function getLastTriggered() {
    try {
        return sessionStorage.getItem("lastTriggeredPrayer") || "";
    } catch {
        return "";
    }
}

function setLastTriggered(id) {
    try {
        sessionStorage.setItem("lastTriggeredPrayer", id);
    } catch { /* ignorieren */ }
}

function readCache(cityId) {
    try {
        const raw = localStorage.getItem("prayer_" + cityId);
        if (!raw) return null;

        const parsed = JSON.parse(raw);

        // altes Format: nur das Array ohne Zeitstempel → gilt als abgelaufen
        if (Array.isArray(parsed)) {
            return { savedAt: 0, data: parsed };
        }

        if (parsed && Array.isArray(parsed.data)) {
            return parsed;
        }
    } catch (error) {
        console.warn("Önbellek okunamadı:", error);
    }

    return null;
}

function writeCache(cityId, data) {
    try {
        localStorage.setItem(
            "prayer_" + cityId,
            JSON.stringify({ savedAt: Date.now(), data })
        );
    } catch (error) {
        console.warn("Önbelleğe yazılamadı:", error);
    }
}

/* ------------------------------------------------------------------ */
/* Daten laden                                                         */
/* ------------------------------------------------------------------ */

/*
 * data/city-corrections.json korrigiert Namen, Bundesland oder Land einzelner
 * Städte (Zuordnung über die Diyanet-ID). Fehlt die Datei, bleibt die Liste
 * unverändert.
 */
async function loadCityCorrections() {
    try {
        const response = await fetch("data/city-corrections.json");
        if (!response.ok) return { corrections: [] };
        return await response.json();
    } catch (error) {
        console.warn("Städtekorrekturen nicht geladen:", error);
        return { corrections: [] };
    }
}

function applyCityCorrections(cities, correctionDoc) {
    const corrections = correctionDoc && Array.isArray(correctionDoc.corrections)
        ? correctionDoc.corrections
        : [];
    const byId = new Map(cities.map(city => [String(city.id), city]));

    corrections.forEach(correction => {
        if (!correction || correction.id === undefined || correction.id === null) return;

        const city = byId.get(String(correction.id));
        if (!city) {
            console.warn("Städtekorrektur für unbekannte ID:", correction.id);
            return;
        }

        ["city", "state", "country"].forEach(field => {
            if (typeof correction[field] === "string" && correction[field].trim()) {
                city[field] = correction[field].trim();
            }
        });
    });

    return cities;
}

async function loadCities() {
    const response = await fetch("data/diyanet_stadtliste.json");

    if (!response.ok) {
        throw new Error("Şehir listesi yüklenemedi: " + response.status);
    }

    cityList = applyCityCorrections(await response.json(), await loadCityCorrections());

    // Suchtext einmal vorberechnen
    cityList.forEach(city => {
        city._search = fold(city.city);
    });
}

function findCity(cityId) {
    return cityList.find(city => String(city.id) === String(cityId));
}

async function fetchPrayerData(cityId) {
    const response = await fetch(API_BASE + cityId);

    if (!response.ok) {
        throw new Error("API hatası: " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
        throw new Error("API namaz vakti döndürmedi");
    }

    return data;
}

/*
 * Lädt die Gebetszeiten. Der Cache wird nur genutzt, wenn er jünger
 * als 24 Stunden ist UND einen Eintrag für heute enthält. Schlägt der
 * Abruf fehl, wird ein vorhandener (auch alter) Cache als Notlösung benutzt.
 */
async function loadPrayerData(cityId) {
    const cached = readCache(cityId);

    const isFresh = cached && (Date.now() - cached.savedAt) < CACHE_MAX_AGE;
    const hasToday = cached && cached.data.some(
        item => item.MiladiTarihKisa === getTodayString()
    );

    if (isFresh && hasToday) {
        prayerData = cached.data;
        return;
    }

    try {
        prayerData = await fetchPrayerData(cityId);

        // Gestern behalten: Aktionen nach Yatsı können nach Mitternacht fällig sein
        const yesterday = cached && cached.data.find(
            item => item.MiladiTarihKisa === getYesterdayString()
        );

        if (yesterday && !prayerData.some(item => item.MiladiTarihKisa === yesterday.MiladiTarihKisa)) {
            prayerData.unshift(yesterday);
        }

        writeCache(cityId, prayerData);
    } catch (error) {
        if (cached && hasToday) {
            console.warn("Veri alınamadı, önbellek kullanılıyor:", error);
            prayerData = cached.data;
            return;
        }

        throw error;
    }
}

function findDays() {
    const today = getTodayString();
    const tomorrow = getTomorrowString();

    todayData = prayerData.find(item => item.MiladiTarihKisa === today) || null;
    tomorrowData = prayerData.find(item => item.MiladiTarihKisa === tomorrow) || null;
}

/* ------------------------------------------------------------------ */
/* Anzeige                                                             */
/* ------------------------------------------------------------------ */

/* Zu lange Übersetzungen verkleinern: alle Elemente gleich stark, bis jedes passt */
function fitText(elements, share) {
    elements.forEach(element => element.style.removeProperty("font-size"));

    const ratio = Math.min(1, ...elements.map(element => {
        const parent = element.parentElement;
        const style = getComputedStyle(parent);
        const space = parent.clientWidth -
            parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);

        return element.offsetWidth ? space * share / element.offsetWidth : 1;
    }));

    if (ratio === 1) return;

    elements.forEach(element => {
        element.style.fontSize = parseFloat(getComputedStyle(element).fontSize) * ratio + "px";
    });
}

function fitTexts() {
    fitText([...prayerTimesElement.querySelectorAll(".prayerName")], 0.92);
    fitText([nextPrayerNameElement], 1);
    fitText([countdownElement.parentElement], 1);
    fitText([...document.querySelectorAll(".dateRow")], 1);
    fitText([alertNameElement], 0.95);
}

function renderPrayerCards() {
    prayerTimesElement.replaceChildren();

    if (!todayData) return;

    PRAYER_NAMES.forEach(prayer => {
        const card = document.createElement("div");
        card.className = "prayerCard";
        card.dataset.key = prayer.key;

        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("aria-hidden", "true");
        icon.setAttribute("class", "prayerIcon " + prayer.icon);
        icon.innerHTML = PRAYER_ICONS[prayer.icon];

        const name = document.createElement("div");
        name.className = "prayerName";
        name.textContent = prayerTitle(prayer);

        const time = document.createElement("div");
        time.className = "prayerTime";
        time.textContent = todayData[prayer.key];

        card.append(icon, name, time);
        prayerTimesElement.appendChild(card);
    });

    fitTexts();
}

function updateDates() {
    if (!todayData) {
        gregorianDateElement.textContent = "--";
        hijriDateElement.textContent = "--";
        return;
    }

    const [day, month, year] = todayData.MiladiTarihKisa.split(".").map(Number);

    gregorianDateElement.textContent = t("{weekday}, {day} {month} {year}", {
        weekday: t(WEEKDAYS[new Date(year, month - 1, day).getDay()]),
        day,
        month: t(MONTHS[month - 1]),
        year
    });

    // "14.7.1448"; auf Türkisch gilt die Schreibweise der Diyanet
    const hijri = (todayData.HicriTarihKisa || "").split(".").map(Number);
    const hijriMonth = HIJRI_MONTHS[hijri[1] - 1];

    hijriDateElement.textContent = (
        hijriMonth && !(language && language.code === "tr")
            ? t("{day} {month} {year}", { day: hijri[0], month: t(hijriMonth), year: hijri[2] })
            : todayData.HicriTarihUzun
    ) + " هـ";

    fitTexts();
}

function resetCountdown() {
    nextLabelElement.textContent = t("Next Prayer");
    nextPrayerNameElement.textContent = "-";
    countdownElement.textContent = "00:00:00";
    progressElement.style.width = "0";
}

function updateClock() {
    const now = new Date();

    clockTimeElement.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes());
    clockSecondsElement.textContent = ":" + pad(now.getSeconds());
    setTimeout(updateClock, 1000);
}

let alertReturnFocus = null;

function alertOpen() {
    return !alertElement.classList.contains("hidden");
}

function showPrayerAlert(prayerName, prayerTime) {
    alertNameElement.textContent = prayerName;
    alertTimeElement.textContent = prayerTime;

    if (!alertOpen()) alertReturnFocus = document.activeElement;

    alertElement.classList.remove("hidden");
    fitTexts();
    alertElement.focus({ preventScroll: true });

    clearTimeout(alertTimeout);
    alertTimeout = setTimeout(hidePrayerAlert, ALERT_DURATION);
}

function hidePrayerAlert() {
    if (!alertOpen()) return;

    clearTimeout(alertTimeout);
    alertElement.classList.add("hidden");

    if (alertReturnFocus && alertReturnFocus.isConnected) {
        alertReturnFocus.focus({ preventScroll: true });
    }
    alertReturnFocus = null;
}

function updateNextPrayer() {
    if (!todayData) {
        resetCountdown();
        return;
    }

    const now = new Date();

    const prayers = PRAYER_NAMES.map(prayer => ({
        key: prayer.key,
        name: prayerName(prayer),
        title: prayerTitle(prayer),
        time: todayData[prayer.key],
        date: prayerDate(todayData[prayer.key])
    }));

    /* Alarm: auslösen, sobald die Zeit erreicht ist (mit Toleranz) */
    const todayString = getTodayString();

    prayers.forEach(prayer => {
        const elapsed = now - prayer.date;
        const triggerId = todayString + "_" + prayer.key;

        if (
            elapsed >= 0 &&
            elapsed < ALERT_WINDOW &&
            getLastTriggered() !== triggerId
        ) {
            setLastTriggered(triggerId);
            showPrayerAlert(prayer.name, prayer.time);
        }
    });

    /* Töne und Smartswitch-Aufrufe vor, zu oder nach den Zeiten */
    runDueActions(now);

    /* Nächstes Gebet; nach Yatsı → İmsak von morgen */
    let next = prayers.find(prayer => prayer.date > now);

    if (!next) {
        const imsakTomorrow = tomorrowData
            ? prayerDate(tomorrowData.Imsak, 1)
            : prayerDate(todayData.Imsak, 1);

        next = {
            key: prayers[0].key,
            title: prayers[0].title,
            date: imsakTomorrow
        };
    }

    const diff = Math.max(0, next.date - now);

    const hours = pad(Math.floor(diff / 3600000));
    const minutes = pad(Math.floor((diff % 3600000) / 60000));
    const seconds = pad(Math.floor((diff % 60000) / 1000));

    nextLabelElement.textContent = t(next.key === "Gunes" ? "Next Time" : "Next Prayer");

    if (nextPrayerNameElement.textContent !== next.title) {
        nextPrayerNameElement.textContent = next.title;
        fitTexts();
    }

    countdownElement.textContent = `${hours}:${minutes}:${seconds}`;

    /* Balken: verstrichener Anteil seit der vorigen Zeit.
       Vor der ersten Zeit des Tages zählt Yatsı vom Vortag. */
    const previous = prayers.filter(prayer => prayer.date <= now).pop();
    const start = previous ? previous.date : prayerDate(todayData.Yatsi, -1);
    const elapsedShare = (now - start) / (next.date - start);

    progressElement.style.width = Math.min(100, Math.max(0, elapsedShare * 100)).toFixed(1) + "%";

    /* Hervorgehobene Kachel: die aktuelle, also zuletzt eingetretene Zeit.
       Vor der ersten Zeit des Tages läuft noch Yatsı vom Vortag. */
    const currentKey = previous ? previous.key : "Yatsi";

    prayerTimesElement.querySelectorAll(".prayerCard").forEach(card => {
        card.classList.toggle("active", card.dataset.key === currentKey);
    });
}

function refreshDay() {
    findDays();
    renderPrayerCards();
    updateDates();
    updateNextPrayer();

    if (!todayData && prayerData.length > 0) {
        showStatus("No prayer times found for today.");
    }
}

/* ------------------------------------------------------------------ */
/* Stadtauswahl                                                        */
/* ------------------------------------------------------------------ */

/* Kurzinfo in der zugeklappten Kopfzeile jedes Bereichs */
function updateSectionSummaries() {
    const count = PRAYER_NAMES.reduce((sum, prayer) => sum + activeActions(prayer.key).length, 0);
    const city = findCity(getStoredCityId());

    $("actionInfo").textContent = count ? t("{count} active", { count }) : t("off");
    $("cityInfo").textContent = city ? city.city : t("not selected");
}

function getSettingsSections() {
    return Array.from(document.querySelectorAll("#settingsModal details.settingsSection"));
}

/* Tastaturfokus im obersten offenen Dialog halten */
function getFocusable(container) {
    const selector = [
        "a[href]",
        "summary",
        "button:not([disabled])",
        'input:not([disabled]):not([type="hidden"])',
        "select:not([disabled])",
        "textarea:not([disabled])",
        '[tabindex]:not([tabindex="-1"])'
    ].join(",");

    return Array.from(container.querySelectorAll(selector))
        .filter(element => element.getClientRects().length > 0);
}

function trapFocus(container, event) {
    const focusable = getFocusable(container);
    if (!focusable.length) {
        event.preventDefault();
        return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (!container.contains(document.activeElement) || document.activeElement === container) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

// Akkordeon: nur ein Bereich darf gleichzeitig aufgeklappt sein
function setupAccordion() {
    getSettingsSections().forEach(section => {
        section.addEventListener("toggle", () => {
            if (!section.open) return;
            getSettingsSections().forEach(other => {
                if (other !== section) other.open = false;
            });
        });
    });
}

let modalReturnFocus = null;

function openModal() {
    if (modalElement.classList.contains("hidden")) {
        modalReturnFocus = document.activeElement;
    }

    modalElement.classList.remove("hidden");
    updateSectionSummaries();
    renderActions();
    updateLanguages();

    // beim Öffnen zunächst alle Bereiche zuklappen
    getSettingsSections().forEach(section => {
        section.open = false;
    });

    // ohne gültige Stadt: Städte-Bereich gleich aufklappen
    if (!findCity(getStoredCityId())) {
        $("citySettings").open = true;
        searchElement.focus();
    } else {
        modalElement.querySelector(".modal").focus({ preventScroll: true });
    }
}

function closeModal() {
    if (modalElement.classList.contains("hidden")) return;

    modalElement.classList.add("hidden");

    if (modalReturnFocus && modalReturnFocus.isConnected) {
        modalReturnFocus.focus({ preventScroll: true });
    }
    modalReturnFocus = null;
}

function renderSearchResults(text) {
    resultsElement.replaceChildren();

    if (text.trim().length < 2) return;

    const query = fold(text.trim());

    const matches = cityList
        .filter(city => city._search.includes(query))
        .slice(0, 50);

    if (matches.length === 0) {
        const empty = document.createElement("div");
        empty.className = "noResults";
        empty.textContent = t("No results");
        resultsElement.appendChild(empty);
        return;
    }

    matches.forEach(city => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "cityItem";
        item.textContent = city.city + " / " + city.state + " / " + (
            language && language.code === "tr" ? city.country : countryName(city.country)
        );

        item.addEventListener("click", async () => {
            saveCityId(city.id);
            closeModal();
            searchElement.value = "";
            resultsElement.replaceChildren();
            await initializeApp();
        });

        resultsElement.appendChild(item);
    });
}

function setupSearch() {
    searchElement.addEventListener("input", event => {
        renderSearchResults(event.target.value);
    });
}

function setupModal() {
    $("settingsButton").addEventListener("click", openModal);

    setupAccordion();
    setupLanguages();

    const closeButton = $("closeModal");
    if (closeButton) {
        closeButton.addEventListener("click", closeModal);
    }

    // Klick auf den dunklen Hintergrund schließt das Fenster
    modalElement.addEventListener("click", event => {
        if (event.target === modalElement) closeModal();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Tab") {
            if (alertOpen()) {
                event.preventDefault();
            } else if (helpOpen()) {
                trapFocus($("helpModal").querySelector(".helpContent"), event);
            } else if (qiblaOpen()) {
                trapFocus($("qiblaModal").querySelector(".qiblaContent"), event);
            } else if (cityConfirmOpen()) {
                trapFocus($("cityConfirm").querySelector(".modal"), event);
            } else if (!modalElement.classList.contains("hidden")) {
                trapFocus(modalElement.querySelector(".modal"), event);
            }
            return;
        }

        if (event.key !== "Escape") return;
        if (alertOpen()) hidePrayerAlert();
        else if (helpOpen()) closeHelp();
        else if (qiblaOpen()) closeQibla();
        else if (cityConfirmOpen()) closeCityConfirm();
        else closeModal();
    });

    setupQibla();
    setupCityConfirm();
    setupHelp();

    // Alarm per Klick schließen
    alertElement.addEventListener("click", hidePrayerAlert);
}

/* ------------------------------------------------------------------ */
/* Sprachauswahl (Laden und Suchen der Sprachen: sprache.js)           */
/* ------------------------------------------------------------------ */

/* nach einem Sprachwechsel alles neu beschriften, was nicht im HTML steht */
function refreshTexts() {
    renderPrayerCards();
    updateDates();
    updateNextPrayer();
    updateSectionSummaries();
    renderActions();
    updateFullscreenButton();
    renderSearchResults(searchElement.value);
    renderQibla();
    renderUpdateNotice();
    renderLanguages(readFoundLanguages());

    if (cityList.length > 0) updateCityName();
    if (currentStatus) showStatus(currentStatus.text, currentStatus.vars, currentStatus.icon);
}

/* Auswahlliste füllen; note: Hinweis darunter (englischer Text) */
function renderLanguages(languages, note = "") {
    const select = $("languageSelect");
    const active = language ? language.code : "en";
    const items = languages.some(item => item.code === active)
        ? languages
        : [{ code: active, native: language ? language.name : "English", english: "" }, ...languages];

    select.replaceChildren(...items.map(item => {
        const option = document.createElement("option");
        option.value = item.code;
        option.disabled = !!item.broken;
        option.textContent = item.native + (
            item.broken
                ? " – " + t("{file} contains an error", { file: item.code + ".json" })
                : item.english && item.english !== item.native ? " (" + item.english + ")" : ""
        );
        return option;
    }));

    select.value = active;

    $("languageNote").textContent = note ? t(note) : "";
    $("languageNote").classList.toggle("hidden", !note);
}

let searchingLanguages = false;

/* beim Öffnen der Einstellungen: bekannte Sprachen sofort zeigen, dann den Ordner prüfen */
async function updateLanguages() {
    const known = readFoundLanguages();
    renderLanguages(known, known.length ? "" : "Searching for languages …");

    if (searchingLanguages) return;
    searchingLanguages = true;

    try {
        const { languages, complete } = await findLanguages();
        const note = complete ? "" : "The server did not respond. Some languages may be missing.";

        // eine gerade aufgeklappte Liste nur anfassen, wenn sich etwas geändert hat
        if (note || !known.length || JSON.stringify(languages) !== JSON.stringify(known)) {
            renderLanguages(languages, note);
        }
    } catch (error) {
        console.warn("Sprachliste nicht geladen:", error);
        renderLanguages(readFoundLanguages(), "The language list could not be loaded.");
    }

    searchingLanguages = false;
}

function setupLanguages() {
    renderLanguages(readFoundLanguages());

    $("languageSelect").addEventListener("change", async event => {
        try {
            await setLanguage(event.target.value);
        } catch (error) {
            console.warn(error);
            renderLanguages(readFoundLanguages());
            showTemporaryStatus("The language file could not be loaded.");
        }
    });
}

