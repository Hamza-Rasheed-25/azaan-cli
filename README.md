# Azaan CLI 🕌

<p align="center">
  <img src="./assets/icon.png" width="150" alt="Azaan CLI Logo" />
</p>

A lightweight, beautiful, and interactive CLI to check Azaan times anywhere in the world right from your terminal. Built for humans and status bars.

![Azaan CLI Screenshot](./assets/image.png)

## Install

Install globally via npm:
```bash
npm install -g azaan-cli
```

## Usage

On your first run, the CLI will interactively ask you for your City and Country, and save it in your config. 

```bash
azaan
```

**Override City (One-off):**
If you want to quickly check another city without changing your configuration:
```bash
azaan "London"
azaan "New York"
```

**Status Bar / Scripts (--status):**
Output a single-line string of the next prayer and countdown. Perfect for tmux, Waybar, or Polybar.
```bash
azaan --status
# Example Output: Next prayer is Maghrib in 45 mins and 12 seconds at 05:55 PM
```

**Configure & Reset:**
To change your default saved city or calculation method later:
```bash
azaan config
```
To completely clear your local configuration:
```bash
azaan reset
```

## Desktop Notifications (Zero Setup)

The `azaan-cli` comes with a built-in lightweight background daemon for notifications. **There is zero setup required.**

![Azaan Notification Example](./assets/Notification.png)

The moment you run `azaan` in your terminal, the background process starts automatically. It will quietly check the time in the background and send you a native desktop notification **10 minutes before** every Azaan, and exactly **at the time** of the Azaan.

### Managing the Daemon
You don't need to do anything to start it, but if you want manual control, you can use the daemon commands:
```bash
# Check if the daemon is running
azaan daemon status

# Stop the background notifications
azaan daemon stop

# Start the daemon manually
azaan daemon start
```

## Shoutout 🙌
A massive thank you and shoutout to [Ahmad Awais](https://github.com/AhmadAwais) for building [ramadan-cli](https://github.com/AhmadAwais/ramadan-cli), which served as the primary inspiration and foundation that led to the creation of Azaan CLI. 

## Powered By
- [Aladhan Prayer Times API](https://aladhan.com/prayer-times-api)
- `commander` & `@clack/prompts`
