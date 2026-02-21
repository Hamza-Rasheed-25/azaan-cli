import { Command } from 'commander';
import { getConfig, setConfig, clearConfig, getDaemonPid, setDaemonPid } from './config.js';
import { runInteractiveSetup, printTimingsTable, createSpinner } from './ui.js';
import { fetchTimings } from './api.js';
import { getNextPrayer, formatCountdown, formatCountdownVerbose, formatTime12h } from './utils.js';
import chalk from 'chalk';
import notifier from 'node-notifier';
import { format } from 'date-fns';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function isDaemonRunning(pid) {
    if (!pid) return false;
    try {
        process.kill(pid, 0);
        return true;
    } catch (e) {
        return false;
    }
}

function startDaemonIfNeeded() {
    const pid = getDaemonPid();
    if (isDaemonRunning(pid)) return;

    const daemonPath = join(__dirname, 'daemon.js');
    const child = spawn(process.execPath, [daemonPath], {
        detached: true,
        stdio: 'ignore'
    });

    child.unref();
    if (child.pid) setDaemonPid(child.pid);
}

export async function runCli() {
    const program = new Command();

    program
        .name('azaan')
        .description('CLI to check Azaan times anywhere in the world.')
        .version('1.0.0');

    program
        .argument('[city]', 'City to check timings for (one-off)')
        .option('-s, --status', 'Print single-line next prayer status')
        .action(async (cmdCity, options) => {
            let config = getConfig();

            // If no config and no arguments, ask for setup unless it's a status check
            if (!config.city && !cmdCity && !options.status) {
                config = await runInteractiveSetup({});
                setConfig(config);
            }

            const city = cmdCity || config.city;
            const country = config.country || '';
            const method = config.method || 2;

            if (!city) {
                console.error(chalk.red('City not configured. Run "azaan config" or provide a city parameter.'));
                process.exit(1);
            }

            // Auto start daemon
            startDaemonIfNeeded();

            let s;
            if (!options.status) s = createSpinner(`Fetching azaan times for ${city}...`);

            try {
                const dateStr = format(new Date(), 'dd-MM-yyyy');
                // Actually fetch Timings by City from Aladhan wrapper
                const data = await fetchTimings(city, country, method, dateStr);
                let todayTimings = null;

                // Find today's data (if array, pick first, usually it's single object for "timingsByCity/date")
                if (data && data.data && data.data.timings) {
                    todayTimings = data.data.timings;
                }

                if (s) s.stop('Times fetched successfully.');

                if (!todayTimings) {
                    throw new Error('Timings not found in response');
                }

                if (options.status) {
                    const next = getNextPrayer(todayTimings);
                    if (next) {
                        console.log(`Next prayer is ${next.name} in ${formatCountdownVerbose(next.diffSeconds)} at ${formatTime12h(next.time)}`);
                        process.exit(0);
                    } else {
                        console.log('No more prayers today.');
                        process.exit(0);
                    }
                }

                printTimingsTable(todayTimings, city);

            } catch (err) {
                if (s) s.stop('Failed to fetch data.', 1);
                console.error(chalk.red('\nError: ' + err.message));
                process.exit(1);
            }
        });

    program
        .command('config')
        .description('Configure default settings')
        .action(async () => {
            const config = getConfig();
            const newConfig = await runInteractiveSetup(config);
            setConfig(newConfig);
        });

    program
        .command('reset')
        .description('Clear saved settings')
        .action(() => {
            clearConfig();
            console.log(chalk.green('Configuration cleared successfully.'));
        });

    program
        .command('daemon [action]')
        .description('Manage the background notification daemon (start/stop/status)')
        .action((action) => {
            const pid = getDaemonPid();
            if (action === 'stop') {
                if (isDaemonRunning(pid)) {
                    try {
                        process.kill(pid);
                    } catch (e) { }
                    console.log(chalk.green('Daemon stopped.'));
                } else {
                    console.log(chalk.yellow('Daemon is not running.'));
                }
                setDaemonPid(null);
            } else if (action === 'start') {
                if (isDaemonRunning(pid)) {
                    console.log(chalk.yellow('Daemon is already running.'));
                } else {
                    startDaemonIfNeeded();
                    console.log(chalk.green('Daemon started successfully! You will receive notifications in the background.'));
                }
            } else {
                if (isDaemonRunning(pid)) {
                    console.log(chalk.green(`Daemon is running in the background (PID: ${pid}).`));
                } else {
                    console.log(chalk.yellow('Daemon is not running.'));
                }
            }
        });

    await program.parseAsync(process.argv);
}
