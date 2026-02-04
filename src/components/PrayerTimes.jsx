import { useState, useEffect } from 'react';
import { PRAYER_ORDER } from '../utils/colors';

const PrayerTimes = ({
    prayerData,
    colors,
    prayerColorIndex,
    prayerHighColorIndex,
    selectedPrayer
}) => {
    const [showAzan, setShowAzan] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
            // Toggle between Azan and Iqamath every 10 seconds
            setShowAzan(prev => Math.floor(Date.now() / 1000) % 20 < 10);
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (hours, minutes) => {
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    };

    const getIqamathTime = (prayer, prayerTime) => {
        const isFriday = currentTime.getDay() === 5;
        const iqamathDelay = (isFriday && prayer === 'Dhuhr')
            ? (prayerData[prayer].jumuah_iqamath || 45)
            : (prayerData[prayer].iqamath || 15);

        const [h, m] = prayerTime;
        const totalMinutes = h * 60 + m + iqamathDelay;
        const iqH = Math.floor(totalMinutes / 60) % 24;
        const iqM = totalMinutes % 60;

        return formatTime(iqH, iqM);
    };

    const isPrayerActive = (prayer) => {
        const [h, m] = prayerData[prayer].time;
        const prayerTime = new Date(currentTime);
        prayerTime.setHours(h, m, 0, 0);

        const oneHourLater = new Date(prayerTime.getTime() + 60 * 60 * 1000);
        return currentTime >= prayerTime && currentTime <= oneHourLater;
    };

    const getPrayerColor = (prayer) => {
        if (prayer === selectedPrayer) return 'red';
        if (isPrayerActive(prayer)) return colors[prayerHighColorIndex];
        return colors[prayerColorIndex];
    };

    const getPrayerName = (prayer) => {
        const isFriday = currentTime.getDay() === 5;
        if (isFriday && prayer === 'Dhuhr') return 'JUMMA';
        return prayer.toUpperCase();
    };

    return (
        <div className="prayer-times-container">
            <div className="prayer-header" style={{ color: colors[prayerColorIndex] }}>
                {showAzan ? 'Azan' : 'Iqamath'}
            </div>
            <div className="prayer-times">
                {PRAYER_ORDER.map((prayer) => {
                    const [h, m] = prayerData[prayer].time;
                    const displayTime = (showAzan || prayer === 'Sunrise')
                        ? formatTime(h, m)
                        : getIqamathTime(prayer, [h, m]);

                    return (
                        <div
                            key={prayer}
                            className="prayer-item"
                            style={{ color: getPrayerColor(prayer) }}
                        >
                            <div className="prayer-name">{getPrayerName(prayer)}</div>
                            <div className="prayer-time">{displayTime}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PrayerTimes;
