import { getConfig } from './config.js';
import { fetchTimings } from './api.js';
import { getNextPrayer, formatTime12h } from './utils.js';
import notifier from 'node-notifier';
import { format } from 'date-fns';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ICON_PATH = join(__dirname, '../assets/icon.png');

// 60 seconds interval
const INTERVAL_MS = 60 * 1000;

// Poll loop
async function runDaemon() {
    const config = getConfig();
    if (!config.city) return;

    try {
        const dateStr = format(new Date(), 'dd-MM-yyyy');
        const data = await fetchTimings(config.city, config.country || '', config.method || 2, dateStr);
        const timings = data?.data?.timings;

        if (!timings) return;

        const next = getNextPrayer(timings);
        if (next) {
            // Send notification exactly 10 minutes beforehand.
            // Since interval is 60s, diffSeconds will be between 540 and 600 seconds.
            // To ensure we report exactly once, keep track of the reported prayer.
            // Since it's a daemon that could be restarted, checking the time diff is safer.
            const diffMins = next.diffSeconds / 60;

            // If diff is between 9 and 10 minutes
            if (diffMins > 9 && diffMins <= 10) {
                const minutes = Math.ceil(diffMins);

                notifier.notify({
                    appID: 'Azaan CLI',
                    icon: ICON_PATH,
                    title: `Azaan Reminder: ${next.name}`,
                    message: `${next.name} is starting in ${minutes} minutes at ${formatTime12h(next.time)}!`,
                    sound: true,
                    wait: false
                });
            }

            // If diff is exactly 0 (between 0 and 1 min)
            if (diffMins > 0 && diffMins <= 1) {
                notifier.notify({
                    appID: 'Azaan CLI',
                    icon: ICON_PATH,
                    title: `Azaan Time: ${next.name}`,
                    message: `It is now time for ${next.name} (${formatTime12h(next.time)}).`,
                    sound: true,
                    wait: false
                });
            }
        }
    } catch (err) {
        // Fail silently in background
    }
}

// Initial run
runDaemon();

// Start polling
setInterval(runDaemon, INTERVAL_MS);
