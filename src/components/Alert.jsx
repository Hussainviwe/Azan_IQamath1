import { useEffect } from 'react';

const Alert = ({ prayerName, bgColor, textColor, onComplete }) => {
    useEffect(() => {
        // Show alert for 10 seconds
        const timer = setTimeout(() => {
            onComplete();
        }, 10000);

        return () => clearTimeout(timer);
    }, [onComplete]);

    const isFriday = new Date().getDay() === 5;
    const displayName = (isFriday && prayerName === 'Dhuhr') ? "JUMU'AH" : prayerName.toUpperCase();

    return (
        <div className="alert-overlay" style={{ backgroundColor: bgColor }}>
            <div className="alert-text" style={{ color: textColor }}>
                TIME FOR<br />{displayName}
            </div>
        </div>
    );
};

export default Alert;
