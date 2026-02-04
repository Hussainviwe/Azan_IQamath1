import { useState, useEffect } from 'react';
import { fetchPrayerTimes } from '../utils/api';
import { DEFAULT_PRAYER_DATA } from '../utils/colors';

export const usePrayerTimes = () => {
    const [prayerData, setPrayerData] = useState(() => {
        // Try to load from localStorage first
        const saved = localStorage.getItem('prayerData');
        if (saved) {
            return JSON.parse(saved);
        }
        return DEFAULT_PRAYER_DATA;
    });

    const [currentDay, setCurrentDay] = useState(new Date().getDate());

    // Fetch prayer times on mount and at midnight
    useEffect(() => {
        const updatePrayerTimes = async () => {
            const newTimes = await fetchPrayerTimes();
            if (newTimes) {
                // Merge with existing iqamath settings
                const merged = {};
                for (const [key, value] of Object.entries(newTimes)) {
                    merged[key] = {
                        ...prayerData[key],
                        time: value.time
                    };
                }
                setPrayerData(merged);
                localStorage.setItem('prayerData', JSON.stringify(merged));
            }
        };

        // Initial fetch
        updatePrayerTimes();

        // Check for midnight every minute
        const interval = setInterval(() => {
            const now = new Date();
            if (now.getDate() !== currentDay) {
                setCurrentDay(now.getDate());
                updatePrayerTimes();
            }
        }, 60000); // Check every minute

        return () => clearInterval(interval);
    }, [currentDay]);

    const updatePrayerData = (newData) => {
        setPrayerData(newData);
        localStorage.setItem('prayerData', JSON.stringify(newData));
    };

    return [prayerData, updatePrayerData];
};
