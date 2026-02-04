import { useState, useEffect, useCallback, useRef } from 'react';
import { COLORS, BG_COLORS, MASJID_NAME } from '../utils/colors';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Clock from './Clock';
import PrayerTimes from './PrayerTimes';
import Alert from './Alert';
import IqamathCountdown from './IqamathCountdown';
import Ticker from './Ticker';

const MosqueDisplay = () => {
    const [prayerData, updatePrayerData] = usePrayerTimes();

    // Color indices
    const [colorIndices, setColorIndices] = useLocalStorage('colorIndices', {
        masjid: 0,
        clock: 1,
        prayer: 2,
        prayerHigh: 0,
        gregCal: 3,
        hijriCal: 0,
        iqamathText: 3,
        iqamathBg: 0
    });

    // Announcements
    const [announcements, setAnnouncements] = useLocalStorage(
        'announcements',
        ';; Welcome to Mosque,, Please silent your phones'
    );

    // UI State
    const [selectedPrayer, setSelectedPrayer] = useState(null);
    const [alertState, setAlertState] = useState(null);
    const [countdownState, setCountdownState] = useState(null);
    const [previewState, setPreviewState] = useState(null);
    const [editingAnnouncements, setEditingAnnouncements] = useState(false);
    const [lastInteraction, setLastInteraction] = useState(Date.now());
    const [triggeredPrayer, setTriggeredPrayer] = useState('');

    const announcementInputRef = useRef(null);

    // Check for prayer times
    useEffect(() => {
        const checkPrayerTime = () => {
            const now = new Date();
            const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

            for (const [prayer, data] of Object.entries(prayerData)) {
                if (prayer === 'Sunrise') continue;

                const [h, m] = data.time;
                const prayerTimeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

                if (currentTimeStr === prayerTimeStr && triggeredPrayer !== currentTimeStr) {
                    setTriggeredPrayer(currentTimeStr);
                    setAlertState({ prayer, data });
                }
            }
        };

        const interval = setInterval(checkPrayerTime, 1000);
        return () => clearInterval(interval);
    }, [prayerData, triggeredPrayer]);

    // Clear selected prayer after 10 seconds of no interaction
    useEffect(() => {
        if (selectedPrayer) {
            const timeout = setTimeout(() => {
                if (Date.now() - lastInteraction > 10000) {
                    setSelectedPrayer(null);
                }
            }, 10000);
            return () => clearTimeout(timeout);
        }
    }, [selectedPrayer, lastInteraction]);

    const cycleColor = useCallback((key) => {
        setColorIndices(prev => ({
            ...prev,
            [key]: (prev[key] + 1) % COLORS.length
        }));
    }, [setColorIndices]);

    const cycleBgColor = useCallback((key) => {
        setColorIndices(prev => ({
            ...prev,
            [key]: (prev[key] + 1) % BG_COLORS.length
        }));
    }, [setColorIndices]);

    const showPreview = useCallback((title, detail, isHighlight = false) => {
        if (alertState || countdownState) return;

        setPreviewState({ title, detail, isHighlight });
        setTimeout(() => setPreviewState(null), 2000);
    }, [alertState, countdownState]);

    const handleKeyPress = useCallback((e) => {
        if (editingAnnouncements) return;

        setLastInteraction(Date.now());
        const key = e.key.toLowerCase();
        const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

        // Prayer selection (1-6)
        if (['1', '2', '3', '4', '5', '6'].includes(key)) {
            setSelectedPrayer(prayerOrder[parseInt(key) - 1]);
            return;
        }

        // Function keys for color cycling
        if (e.key === 'F1') { cycleColor('masjid'); return; }
        if (e.key === 'F2') { cycleColor('clock'); return; }
        if (e.key === 'F3') { cycleColor('prayer'); return; }
        if (e.key === 'F7') { cycleColor('gregCal'); return; }
        if (e.key === 'F8') { cycleColor('hijriCal'); return; }
        if (e.key === 'F9') {
            cycleColor('prayerHigh');
            showPreview('HIGHLIGHT PREVIEW', 'ACTIVE PRAYER COLOR', true);
            return;
        }
        if (e.key === 'F5') {
            cycleColor('iqamathText');
            showPreview('COUNTDOWN TEXT', `COLOR: ${COLORS[colorIndices.iqamathText]}`);
            return;
        }
        if (e.key === 'F6') {
            cycleBgColor('iqamathBg');
            showPreview('COUNTDOWN BG', 'BG COLOR CHANGED');
            return;
        }

        // Edit selected prayer
        if (selectedPrayer) {
            const isFriday = new Date().getDay() === 5;
            const field = (isFriday && selectedPrayer === 'Dhuhr') ? 'jumuah_iqamath' : 'iqamath';
            let changed = false;

            const newPrayerData = { ...prayerData };

            if (key === '+') {
                newPrayerData[selectedPrayer][field] = (newPrayerData[selectedPrayer][field] || 15) + 1;
                changed = true;
            } else if (key === '-' && newPrayerData[selectedPrayer][field] > 1) {
                newPrayerData[selectedPrayer][field] -= 1;
                changed = true;
            } else if (key === 'h') {
                newPrayerData[selectedPrayer].time[0] = (newPrayerData[selectedPrayer].time[0] + 1) % 24;
                changed = true;
            } else if (key === 'm') {
                newPrayerData[selectedPrayer].time[1] = (newPrayerData[selectedPrayer].time[1] + 1) % 60;
                changed = true;
            }

            if (changed) {
                updatePrayerData(newPrayerData);
                const [h, m] = newPrayerData[selectedPrayer].time;
                const label = (isFriday && selectedPrayer === 'Dhuhr') ? 'JUMMA IQ' : 'IQ';
                showPreview(
                    `EDITING: ${selectedPrayer}`,
                    `TIME ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} | ${label} ${newPrayerData[selectedPrayer][field]}m`
                );
            }
        }

        // Ticker editing
        if (key === 't') {
            setEditingAnnouncements(true);
        }

        // Exit fullscreen
        if (e.key === 'Escape') {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            }
        }
    }, [selectedPrayer, prayerData, updatePrayerData, cycleColor, cycleBgColor, showPreview, editingAnnouncements, colorIndices]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [handleKeyPress]);

    useEffect(() => {
        if (editingAnnouncements && announcementInputRef.current) {
            announcementInputRef.current.focus();
        }
    }, [editingAnnouncements]);

    const handleAlertComplete = () => {
        const isFriday = new Date().getDay() === 5;
        const delay = (isFriday && alertState.prayer === 'Dhuhr')
            ? (alertState.data.jumuah_iqamath || 45)
            : (alertState.data.iqamath || 15);

        const endTime = new Date(Date.now() + delay * 60 * 1000);
        setCountdownState({ endTime });
        setAlertState(null);
    };

    const handleCountdownComplete = () => {
        setCountdownState(null);
    };

    const handleAnnouncementSave = (e) => {
        if (e.key === 'Enter') {
            setAnnouncements(e.target.value);
            setEditingAnnouncements(false);
        } else if (e.key === 'Escape') {
            setEditingAnnouncements(false);
        }
    };

    const showMainUI = !alertState && !countdownState;

    return (
        <div className="mosque-display">
            {showMainUI && (
                <>
                    <div className="title" style={{ color: COLORS[colorIndices.masjid] }}>
                        {MASJID_NAME}
                    </div>

                    <Clock
                        colorIndex={colorIndices.clock}
                        gregCalColorIndex={colorIndices.gregCal}
                        hijriCalColorIndex={colorIndices.hijriCal}
                        colors={COLORS}
                    />

                    <PrayerTimes
                        prayerData={prayerData}
                        colors={COLORS}
                        prayerColorIndex={colorIndices.prayer}
                        prayerHighColorIndex={colorIndices.prayerHigh}
                        selectedPrayer={selectedPrayer}
                    />

                    <Ticker
                        announcements={announcements}
                        accentColor={COLORS[colorIndices.masjid]}
                    />
                </>
            )}

            {alertState && (
                <Alert
                    prayerName={alertState.prayer}
                    bgColor={BG_COLORS[colorIndices.iqamathBg]}
                    textColor={COLORS[colorIndices.iqamathText]}
                    onComplete={handleAlertComplete}
                />
            )}

            {countdownState && (
                <IqamathCountdown
                    endTime={countdownState.endTime}
                    bgColor={BG_COLORS[colorIndices.iqamathBg]}
                    textColor={COLORS[colorIndices.iqamathText]}
                    onComplete={handleCountdownComplete}
                />
            )}

            {previewState && (
                <div
                    className="preview-banner"
                    style={{
                        backgroundColor: previewState.isHighlight
                            ? COLORS[colorIndices.prayerHigh]
                            : BG_COLORS[colorIndices.iqamathBg],
                        color: previewState.isHighlight &&
                            ['white', 'gold', 'cyan', '#00FF00'].includes(COLORS[colorIndices.prayerHigh])
                            ? 'black'
                            : COLORS[colorIndices.iqamathText]
                    }}
                >
                    <div className="preview-title">{previewState.title}</div>
                    <div className="preview-detail">{previewState.detail}</div>
                </div>
            )}

            {editingAnnouncements && (
                <div className="announcement-editor">
                    <input
                        ref={announcementInputRef}
                        type="text"
                        defaultValue={announcements}
                        onKeyDown={handleAnnouncementSave}
                        className="announcement-input"
                    />
                </div>
            )}
        </div>
    );
};

export default MosqueDisplay;
