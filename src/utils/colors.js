// Color palette matching Python version
export const COLORS = [
    "gold",
    "cyan",
    "#00FF00",
    "white",
    "#00CCFF",
    "red",
    "#FFBF00",
    "magenta",
    "#FF5733",
    "#33FFBD",
    "#A033FF",
    "#FF3385",
    "#33FFF5",
    "#F3FF33",
    "#99FF99",
    "#FF8C00",
    "#00CED1",
    "#FF1493",
    "#ADFF2F",
    "#00BFFF"
];

export const BG_COLORS = [
    "black",
    "#110000",
    "#001100",
    "#000011",
    "#111100",
    "#1a1a1a",
    "#002222",
    "#220022",
    "#1e1e2e",
    "#0a0e14"
];

export const DEFAULT_PRAYER_DATA = {
    Fajr: { time: [5, 13], iqamath: 15 },
    Sunrise: { time: [6, 25], iqamath: 0 },
    Dhuhr: { time: [12, 22], iqamath: 15, jumuah_iqamath: 45 },
    Asr: { time: [15, 43], iqamath: 15 },
    Maghrib: { time: [18, 18], iqamath: 10 },
    Isha: { time: [19, 30], iqamath: 15 }
};

export const PRAYER_ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

export const MASJID_NAME = "Porwai Muhiyaddeen \n Jumma Masjid";
