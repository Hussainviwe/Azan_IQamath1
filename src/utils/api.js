import axios from 'axios';

const CITY = "Matara";
const COUNTRY = "Sri Lanka";
const METHOD = 1;

export const fetchPrayerTimes = async () => {
    try {
        const url = `http://api.aladhan.com/v1/timingsByCity?city=${CITY}&country=${COUNTRY}&method=${METHOD}`;
        const response = await axios.get(url, { timeout: 10000 });

        if (response.status === 200) {
            const data = response.data.data.timings;
            const mapping = {
                Fajr: "Fajr",
                Sunrise: "Sunrise",
                Dhuhr: "Dhuhr",
                Asr: "Asr",
                Maghrib: "Maghrib",
                Isha: "Isha"
            };

            const prayerTimes = {};
            for (const [apiKey, ourKey] of Object.entries(mapping)) {
                const [h, m] = data[apiKey].split(':').map(Number);
                prayerTimes[ourKey] = { time: [h, m] };
            }

            console.log(`Prayer times auto-updated for ${CITY}:`, new Date());
            return prayerTimes;
        }
    } catch (error) {
        console.error("Auto-update failed: Check internet connection.", error);
        return null;
    }
};
