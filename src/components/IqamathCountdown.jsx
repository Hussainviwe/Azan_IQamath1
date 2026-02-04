import { useState, useEffect } from 'react';

const IqamathCountdown = ({ endTime, bgColor, textColor, onComplete }) => {
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [flash, setFlash] = useState(true);

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            const remaining = (endTime - now) / 1000; // seconds
            setTimeRemaining(remaining);

            if (remaining <= 0 && remaining > -30) {
                // Flash during the final 30 seconds after countdown
                setFlash(prev => !prev);
            } else if (remaining <= -30) {
                // End countdown
                onComplete();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [endTime, onComplete]);

    const formatCountdown = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const isFlashing = timeRemaining <= 0 && timeRemaining > -30;
    const displayColor = (isFlashing && !flash) ? bgColor : textColor;

    return (
        <div className="countdown-overlay" style={{ backgroundColor: bgColor }}>
            <div
                className={`countdown-text ${isFlashing ? 'flashing' : ''}`}
                style={{ color: displayColor }}
            >
                {timeRemaining > 0 ? (
                    <>
                        IQAMATH IN<br />{formatCountdown(timeRemaining)}
                    </>
                ) : (
                    <>
                        PRAYER<br />STARTING
                    </>
                )}
            </div>
        </div>
    );
};

export default IqamathCountdown;
