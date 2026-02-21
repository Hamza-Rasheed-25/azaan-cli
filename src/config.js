import Conf from 'conf';

// Initialize a new config instance specific to azaan-cli
const config = new Conf({
    projectName: 'azaan-cli',
    defaults: {
        city: null,
        country: null,
        method: 2, // ISNA is method 2 in Aladhan API
        school: 0, // Shafi by default
        daemonPid: null, // Store PID of the detached daemon
    }
});

export function getConfig() {
    return {
        city: config.get('city'),
        country: config.get('country'),
        method: config.get('method'),
        school: config.get('school'),
    };
}

export function setConfig(newConfig) {
    if (newConfig.city) config.set('city', newConfig.city);
    if (newConfig.country) config.set('country', newConfig.country);
    if (newConfig.method !== undefined) config.set('method', newConfig.method);
    if (newConfig.school !== undefined) config.set('school', newConfig.school);
}

export function getDaemonPid() {
    return config.get('daemonPid');
}

export function setDaemonPid(pid) {
    config.set('daemonPid', pid);
}

export function clearConfig() {
    config.clear();
}
