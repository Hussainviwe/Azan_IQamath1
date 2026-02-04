import moment from 'moment-hijri';

export const getHijriDate = (date = new Date()) => {
    const hijriMoment = moment(date);
    const hijriDate = hijriMoment.format('iD iMMMM iYYYY');
    return `${hijriDate} AH`;
};
