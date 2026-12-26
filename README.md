# MMM-NestRebooter-BODK

## Description

MagicMirror² status display and built-in daily or weekly scheduler for one Nest Wifi router and two points. The unofficial Google Foyer API requests a whole-network restart. Expect temporary loss of connectivity. An accepted request does not verify physical restarts.

### Preview

![Danish Nest Wifi display showing a daily restart at 04:00 and the last request](docs/images/nest-wifi.svg)

Illustration with fictional data using `language: "da"`. Fonts and date formatting can vary on your mirror.

## Requirements

Raspberry Pi OS, Python 3.10+, python3-venv, Node.js 22+ compatible with your MagicMirror² version, and a Google account managing the network. Use the same Linux user for setup and MagicMirror². Check the Pi clock and timezone with timedatectl.

## Installation

Extract the ZIP into ~/MagicMirror/modules so the module folder is directly inside modules. Alternatively, clone the repository:

```sh
cd ~/MagicMirror/modules
git clone https://github.com/BravoOscarDK/MMM-NestRebooter-BODK.git
```

From either installation:

```sh
cd ~/MagicMirror/modules/MMM-NestRebooter-BODK
npm install
```

### One-time Google login

Use a terminal on the Pi or connect from your Windows PC over SSH. Run the following in the module directory as the user running MagicMirror². Keep the terminal open while using Chrome on your PC.

```sh
.venv/bin/python manage.py setup
```

1. At `Google account email:`, enter the address of the Google account managing Nest Wifi in Google Home.
2. Open [Google Embedded Setup](https://accounts.google.com/EmbeddedSetup) in Chrome. Check the address and sign in directly with Google. Complete two-step verification if prompted. Never enter your Google password in the terminal.
3. Before accepting the Google prompt, press **F12** and open **Application** (under **»** if hidden). Expand **Storage → Cookies** and select `https://accounts.google.com` when available.
4. Review the Google prompt. If you agree, click **I agree**. Look for the cookie named `oauth_token` and copy only its **Value**. The token is short-lived and single-use.
5. Immediately paste it at `Paste oauth_token here:` in the waiting terminal and press Enter. No characters appear as you paste. Clear your clipboard afterwards. Never share this value, include it in screenshots or save it in `config.js`.
6. Review the numbered list of networks. At `Select network number (router and two points):`, enter the number matching your router and both mesh points. If nothing matches, press **Ctrl+C** to cancel.

### Verify the network

```sh
.venv/bin/python manage.py check
```

Confirm that the three listed devices belong to your network before enabling the schedule. Neither setup nor check restarts the network.

The module stores a long-lived Google credential in `~/.config/mmm-nest-bodk/account.json` on the Pi. Keep this file and its backups private. Normal restarts reuse it. If the cookie is missing or expired, restart setup and sign in again. This unofficial login flow may change.

## Configuration

Add to the modules array in ~/MagicMirror/config/config.js and restart MagicMirror²:

```js
{
  module: "MMM-NestRebooter-BODK",
  position: "top_right",
  header: "Nest Wifi",
  config: { language: "en", showLast: true, day: "all", time: "04:00" }
}
```

The example enables a daily restart at 04:00. Use day: "all" or "alle" for every day, or a full weekday name in Danish or English, e.g. day: "mandag". Use local 24-hour HH:MM for time. Remove both options to disable scheduling. Invalid or incomplete schedules and multiple active instances are rejected. Set showLast to false to hide the last attempt. Status refreshes every 30 seconds.

Restart the MagicMirror² server after changes. Its node helper runs even when the display is hidden. Missed minutes are skipped. A repeated hour during daylight saving changes cannot trigger a second attempt on the same local date.

### Custom CSS

Copy the rules below from [custom.example.css](custom.example.css) into `~/MagicMirror/css/custom.css` and reload MagicMirror². Keep any existing rules for other modules. The example is optional and adds status colors to the monochrome preview. The header requires a configured `header`. The last attempt and result appear only with `showLast: true` and a recorded attempt.

```css
/* Copy into ~/MagicMirror/css/custom.css. All selectors are module-specific. */
.MMM-NestRebooter-BODK { max-width: 380px; }
.MMM-NestRebooter-BODK .module-header {
  color: #bbb;
  font-size: 16px;
  letter-spacing: 1px;
  border-bottom: 1px solid #666;
  padding-bottom: 6px;
}
.MMM-NestRebooter-BODK .module-content { padding-top: 4px; }
.MMM-NestRebooter-BODK .nest-panel { text-align: right; line-height: 1.4; }

/* Schedule and its individual parts */
.MMM-NestRebooter-BODK .nest-schedule { font-size: 24px; line-height: 1.4; }
.MMM-NestRebooter-BODK .nest-day { color: #eee; }
.MMM-NestRebooter-BODK .nest-time { color: #fff; font-weight: 500; font-variant-numeric: tabular-nums; }
.MMM-NestRebooter-BODK .nest-separator { color: #777; }
.MMM-NestRebooter-BODK .nest-schedule .nest-separator { color: #aaa; }

/* Last attempt */
.MMM-NestRebooter-BODK .nest-last { margin-top: 5px; font-size: 17px; line-height: 1.4; }
.MMM-NestRebooter-BODK .nest-label { color: #888; }
.MMM-NestRebooter-BODK .nest-last .nest-separator { color: #666; }
.MMM-NestRebooter-BODK .nest-date { color: #aaa; }
.MMM-NestRebooter-BODK .nest-clock { color: #ccc; font-variant-numeric: tabular-nums; }

/* Request result */
.MMM-NestRebooter-BODK .nest-result { margin-top: 2px; font-size: 17px; line-height: 1.4; }
.MMM-NestRebooter-BODK .nest-result-accepted { color: #98dcaa; }
.MMM-NestRebooter-BODK .nest-result-pending { color: #ffda84; }
.MMM-NestRebooter-BODK .nest-result-failed { color: #ff9696; }
.MMM-NestRebooter-BODK .nest-result-unknown { color: #aaa; }

/* Messages shown in place of the schedule */
.MMM-NestRebooter-BODK .nest-message { font-size: 20px; line-height: 1.4; }
.MMM-NestRebooter-BODK .nest-mode-loading { color: #aaa; }
.MMM-NestRebooter-BODK .nest-mode-off { color: #888; }
.MMM-NestRebooter-BODK .nest-mode-setup { color: #ffda84; }
.MMM-NestRebooter-BODK .nest-mode-invalid { color: #ff9696; }
.MMM-NestRebooter-BODK .nest-mode-error { color: #ff9696; }
.MMM-NestRebooter-BODK .nest-mode-unknown { color: #aaa; }
```

## Language

English by default. Select Danish with `language: "da"`. Regional variants such as da-DK work.

## Updating

If you enabled the previous standalone timer, first run `systemctl --user disable --now mmm-nest-bodk.timer`. The updated module rejects the old timer command. No standalone scheduler is needed.

For Git installations run `git pull --ff-only` in the module directory. For ZIP installations replace the source files. Run `npm install` and restart MagicMirror². Account and schedule are outside the module.

## Troubleshooting

Run the check command again. If login expired, stop MagicMirror² and repeat setup. If Google reports fewer or more than three devices the request is blocked. Inspect MagicMirror² server logs locally. The API can change. Use one active module entry with a valid day and time.

## Validation

Run `npm run check` with Python available. Tests use mocks. Raspberry Pi operation and live Google authentication and restarts have not yet been verified for this module. Verify the first scheduled restart locally when a short outage is acceptable.

## License

MIT. Google integration adapted from [Joep Prijsman's Nest Rebooter](https://github.com/joep1000/nest-rebooter). See LICENSE.
