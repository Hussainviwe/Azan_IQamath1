import { useState, useEffect } from 'react';
import { getHijriDate } from '../utils/hijri';

const Clock = ({ colorIndex, gregCalColorIndex, hijriCalColorIndex, colors }) => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: '2-digit'
        });
    };

    return (
        <div className="clock-container">
            <div className="date" style={{ color: colors[gregCalColorIndex] }}>
                {formatDate(time)}
            </div>
            <div className="clock" style={{ color: colors[colorIndex] }}>
                {formatTime(time)}
            </div>
            <div className="hijri-date" style={{ color: colors[hijriCalColorIndex] }}>
                {getHijriDate(time)}
            </div>
        </div>
    );
};

export default Clock;
