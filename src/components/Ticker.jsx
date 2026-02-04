import { useState, useEffect, useRef } from 'react';

const Ticker = ({ announcements, accentColor }) => {
    const [position, setPosition] = useState(0);
    const tickerRef = useRef(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setPosition(prev => {
                if (prev < -3000) return window.innerWidth;
                return prev - 2;
            });
        }, 30);

        return () => clearInterval(interval);
    }, []);

    const parseAnnouncements = (text) => {
        const segments = text.split(/(;;|,,)/);
        return segments.map((seg, idx) => {
            if (seg === ';;') {
                return <span key={idx} style={{ color: accentColor }}> ★ </span>;
            } else if (seg === ',,') {
                return <span key={idx} style={{ color: accentColor }}> • </span>;
            } else if (seg.trim()) {
                return <span key={idx} style={{ color: 'white' }}>{seg}</span>;
            }
            return null;
        });
    };

    return (
        <div className="ticker-container">
            <div
                className="ticker-content"
                ref={tickerRef}
                style={{ transform: `translateX(${position}px)` }}
            >
                {parseAnnouncements(announcements)}
            </div>
        </div>
    );
};

export default Ticker;
