import { parse, format, differenceInSeconds, isAfter, isBefore } from 'date-fns';

/**
 * Converts HH:mm (24-hour) format into a 12-hour AM/PM string.
 */
export function formatTime12h(time24) {
    const [hours, minutes] = time24.split(':');
    const d = new Date();
    d.setHours(parseInt(hours, 10), parseInt(minutes, 10));
    return format(d, 'hh:mm a');
}

/**
 * Given a list of timings from Aladhan API, find the next prayer.
 * Returns { name, time, diffSeconds } or null.
 */
export function getNextPrayer(timingsObj) {
    const now = new Date();

    // The prayers we care about
    const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    let nextPrayer = null;
    let minDiff = Infinity;

    // Clean the timings (Aladhan sometimes appends (PKT) etc)
    for (const prayer of prayers) {
        if (!timingsObj[prayer]) continue;

        const timeStr = timingsObj[prayer].split(' ')[0]; // removes " (EST)"
        const [hours, minutes] = timeStr.split(':');

        const prayerTime = new Date();
        prayerTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

        if (isAfter(prayerTime, now)) {
            const diffSecs = differenceInSeconds(prayerTime, now);
            if (diffSecs < minDiff) {
                minDiff = diffSecs;
                nextPrayer = {
                    name: prayer,
                    time: timeStr,
                    diffSeconds: diffSecs,
                    dateObj: prayerTime
                };
            }
        }
    }

    // If no next prayer today, the next is Fajr tomorrow
    // (We'll handle tomorrow Fajr logic loosely by just saying "Tomorrow's Fajr" or leaving null)
    return nextPrayer;
}

/**
 * Format seconds into HH:MM:SS
 */
export function formatCountdown(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num) => String(num).padStart(2, '0');

    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Format seconds into verbose text (e.g. 45 min and 12 second)
 */
export function formatCountdownVerbose(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let parts = [];
    if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`);
    if (minutes > 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`);
    if (seconds > 0) parts.push(`${seconds} second${seconds > 1 ? 's' : ''}`);

    if (parts.length === 0) return 'now';
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;

    const last = parts.pop();
    return `${parts.join(', ')} and ${last}`;
}
