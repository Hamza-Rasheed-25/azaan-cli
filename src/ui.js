import { intro, text, select, spinner, isCancel, cancel, outro } from '@clack/prompts';
import chalk from 'chalk';
import Table from 'cli-table3';
import { formatTime12h, getNextPrayer, formatCountdownVerbose } from './utils.js';

export async function runInteractiveSetup(currentConfig = {}) {
    intro(chalk.bgGreen.white(' Azaan CLI Setup '));

    const city = await text({
        message: 'Which city are you in?',
        placeholder: 'e.g. Lahore, London, New York',
        initialValue: currentConfig.city || '',
        validate(value) {
            if (value.length === 0) return `City is required!`;
        },
    });

    if (isCancel(city)) {
        cancel('Setup cancelled.');
        process.exit(0);
    }

    const country = await text({
        message: 'Which country?',
        placeholder: 'e.g. Pakistan, UK, US',
        initialValue: currentConfig.country || '',
        validate(value) {
            if (value.length === 0) return `Country is required!`;
        },
    });

    if (isCancel(country)) {
        cancel('Setup cancelled.');
        process.exit(0);
    }

    const method = await select({
        message: 'Calculation Method',
        options: [
            { value: 1, label: 'University of Islamic Sciences, Karachi' },
            { value: 2, label: 'Islamic Society of North America (ISNA)' },
            { value: 3, label: 'Muslim World League' },
            { value: 4, label: 'Umm Al-Qura University, Makkah' },
            { value: 5, label: 'Egyptian General Authority of Survey' },
            { value: 8, label: 'Gulf Region' },
            { value: 9, label: 'Kuwait' },
            { value: 10, label: 'Qatar' },
            { value: 11, label: 'Majlis Ugama Islam Singapura, Singapore' },
            { value: 12, label: 'Union Organization islamic de France' },
            { value: 13, label: 'Diyanet İşleri Başkanlığı, Turkey' },
            { value: 14, label: 'Spiritual Administration of Muslims of Russia' }
        ],
        initialValue: currentConfig.method || 2,
    });

    if (isCancel(method)) {
        cancel('Setup cancelled.');
        process.exit(0);
    }

    outro('Setup complete! Configuration saved.');

    return { city, country, method };
}

export function printTimingsTable(timingsObj, city) {
    console.log(chalk.cyan(`
  █████╗ ███████╗ █████╗  █████╗ ███╗   ██╗
 ██╔══██╗╚══███╔╝██╔══██╗██╔══██╗████╗  ██║
 ███████║  ███╔╝ ███████║███████║██╔██╗ ██║
 ██╔══██║ ███╔╝  ██╔══██║██╔══██║██║╚██╗██║
 ██║  ██║███████╗██║  ██║██║  ██║██║ ╚████║
 ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝
`));
    console.log(`  🕌 ${chalk.bold('Daily Prayer Timings')}`);
    console.log(`  📍 ${chalk.green.bold(city)} (${chalk.gray('Today')})\n`);

    const table = new Table({
        head: [chalk.bold.blue('Prayer'), chalk.bold.blue('Time')],
        colWidths: [20, 20],
        chars: {
            'top': '', 'top-mid': '', 'top-left': '', 'top-right': '',
            'bottom': '', 'bottom-mid': '', 'bottom-left': '', 'bottom-right': '',
            'left': '  ', 'left-mid': '', 'mid': '', 'mid-mid': '',
            'right': '', 'right-mid': '', 'middle': '   '
        },
        style: { 'padding-left': 0, 'padding-right': 0, head: [], border: [] }
    });

    const nextPrayer = getNextPrayer(timingsObj);
    const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    prayers.forEach((prayer) => {
        if (timingsObj[prayer]) {
            // Remove timezone string like "(EST)"
            const rawTime = timingsObj[prayer].split(' ')[0];
            const time12h = formatTime12h(rawTime);

            let pName = prayer;
            let pTime = time12h;

            if (nextPrayer && nextPrayer.name === prayer) {
                pName = chalk.bgYellow.black(` ${prayer} (Next) `);
                pTime = chalk.yellow.bold(time12h);
            }

            table.push([pName, pTime]);
        }
    });

    console.log(table.toString());

    if (nextPrayer) {
        console.log(`\n  Next prayer is ${chalk.bold.yellow(nextPrayer.name)} in ${chalk.bold.cyan(formatCountdownVerbose(nextPrayer.diffSeconds))} at ${chalk.bold.magenta(formatTime12h(nextPrayer.time))}\n`);
    }
}

export function createSpinner(msg) {
    const s = spinner();
    s.start(msg);
    return s;
}
