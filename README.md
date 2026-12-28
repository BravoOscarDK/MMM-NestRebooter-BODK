# MMM-NestRebooter-BODK

## Description

MagicMirror² status display and built-in daily or weekly scheduler for one Nest Wifi router and two points. The unofficial Google Foyer API requests a whole-network restart. Expect temporary loss of connectivity. An accepted request does not verify physical restarts.

[Find the Google OAuth token](#find-the-oauth-token-in-chrome) · [Configuration options](#configuration-options) · [Troubleshooting](#troubleshooting)

### Preview

![Danish Nest Wifi display showing a daily restart at 04:00 and the last request](docs/images/nest-wifi.svg)

Illustration with fictional data using `language: "da"`. Fonts and date formatting can vary on your mirror.

## Requirements

- Raspberry Pi OS with Python 3.10+ and `python3-venv`.
- Node.js 22+ compatible with your MagicMirror² version.
- A Google account that manages the router and both points in Google Home.
- A terminal on the Pi or an SSH connection from your PC. Use the same Linux user that runs MagicMirror².
- Chrome on your PC for the one-time Google login.

## Installation

### Install the module on the Pi

1. Run `timedatectl` and check the local time and time zone used for scheduling.
2. Clone the repository with the commands below. If you downloaded the ZIP, extract it directly into `~/MagicMirror/modules` and skip to step 3.

   ```sh
   cd ~/MagicMirror/modules
   git clone https://github.com/BravoOscarDK/MMM-NestRebooter-BODK.git
   ```

3. Install the dependencies and keep the terminal open in this directory.

   ```sh
   cd ~/MagicMirror/modules/MMM-NestRebooter-BODK
   npm install
   ```

### Start Google login in the Pi terminal

1. Run `.venv/bin/python manage.py setup`.
2. At `Google account email:`, enter the email address you use to manage Nest Wifi.
3. Leave the terminal waiting at `Paste oauth_token here:`. Enter your Google password only on Google's sign-in page.

### Find the OAuth token in Chrome

**Where to look** — **F12 → Application → Storage → Cookies → https://accounts.google.com → oauth_token → Value**

1. Open [Google Embedded Setup](https://accounts.google.com/EmbeddedSetup) in Chrome on your PC.
2. Check the address, sign in with the same account and complete two-step verification if prompted.
3. Before accepting Google's prompt, press **F12** in that tab.
4. Select **Application**. If the tab is hidden, open the **»** menu.
5. Under **Storage**, expand **Cookies** and select `https://accounts.google.com`.
6. Review Google's prompt. If you agree, click **I agree**.
7. In the cookie table, find `oauth_token` in the **Name** column. Use the filter box to narrow the list.
8. Copy only the contents of the **Value** cell in that row. Return to the terminal immediately.

### Finish login in the Pi terminal

1. Paste the value at `Paste oauth_token here:` and press **Enter**. The terminal hides the input.
2. Clear your clipboard. Keep the token out of screenshots, messages and `config.js`.
3. Find your router and both points in the numbered network list.
4. At `Select network number (router and two points):`, enter the matching number. Press **Ctrl+C** if no network matches.

The token is short-lived and works once. The module saves a reusable Google credential in `~/.config/mmm-nest-bodk/account.json`. Keep this file and its backups private.

### Verify the network

1. Run `.venv/bin/python manage.py check` in the module directory.
2. Confirm that the three devices are your router and both points before enabling a schedule.

Neither `setup` nor `check` restarts the network.

## Configuration

### Configuration options

These options belong inside `config`. MagicMirror² handles `position` and `header` separately.

| Option | Default | Description |
| --- | --- | --- |
| `language` | `"en"` | Display labels and dates in English (`"en"`) or Danish (`"da"`). |
| `showLast` | `true` | Show the last restart attempt and its result when available. Set to `false` to hide both. |
| `day` | Omitted | Use `"all"`, `"alle"` or `"alle dage"` for daily restarts, or a full English or Danish weekday name for weekly restarts. |
| `time` | Omitted | Local time on the Pi in 24-hour `HH:MM` format, from `"00:00"` to `"23:59"`. |

**Scheduling is off by default.** Set both `day` and `time` to enable it. Providing only one is invalid.

### Add the module

1. Open `~/MagicMirror/config/config.js`.
2. Add one entry to the `modules` array. The example below requests a **daily network restart at 04:00**. Expect a brief outage.

   ```js
   {
     module: "MMM-NestRebooter-BODK",
     position: "top_right",
     header: "Nest Wifi",
     config: {
       language: "en",
       showLast: true,
       day: "all",
       time: "04:00"
     }
   }
   ```

3. Choose a schedule before saving.

   | Schedule | Settings inside `config` |
   | --- | --- |
   | Daily at 04:00 | `day: "all", time: "04:00"` |
   | Mondays at 03:30 | `day: "mandag", time: "03:30"` or `day: "monday", time: "03:30"` |
   | Off | Remove both `day` and `time`. |

4. Save the file and restart the MagicMirror² server after each change.

### Schedule behavior

- The server continues scheduling while the display is hidden.
- The visible module refreshes its status every 30 seconds.
- The scheduler skips missed minutes and prevents a second attempt on the same local date when the clocks go back.

### Custom CSS

1. Copy the rules below from [custom.example.css](custom.example.css) into `~/MagicMirror/css/custom.css`. Keep existing rules for other modules.
2. Adjust the colors and sizes as needed. The header uses `header`, and the last result requires `showLast: true` and a recorded attempt.
3. Reload MagicMirror² to see the optional colors.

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

1. If you previously enabled the standalone timer, run `systemctl --user disable --now mmm-nest-bodk.timer` once. The built-in scheduler replaces it.
2. Run `cd ~/MagicMirror/modules/MMM-NestRebooter-BODK`.
3. For Git installations, run `git pull --ff-only`. For ZIP installations, replace the module source files.
4. Run `npm install`.
5. Restart MagicMirror². The account and schedule are stored outside the module directory.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| **Application** is missing | Open **»** in Chrome DevTools on the Google sign-in tab. |
| No `oauth_token` or token expired | Cancel setup with **Ctrl+C**, [start setup again](#start-google-login-in-the-pi-terminal) and sign in again. Copy the fresh value immediately after accepting the prompt. |
| Google login expired | Stop MagicMirror², repeat setup and [verify the network](#verify-the-network) before restarting MagicMirror². |
| Restart blocked | Run `.venv/bin/python manage.py check` in the module directory. Google must report exactly three devices. |
| Invalid schedule | Keep one active module entry. Check both [schedule options](#configuration-options), including the leading zero in `"04:00"`. |
| Other errors | Inspect the MagicMirror² server logs locally. The unofficial Google login flow and API may change. |

## Validation

Run `npm run check` with Python available. Tests use mocks. Raspberry Pi operation and live Google authentication and restarts have not yet been verified for this module. Verify the first scheduled restart locally when a short outage is acceptable.

## License

MIT. See [LICENSE](LICENSE).

## Credits

The Google integration was adapted from [Nest Rebooter](https://github.com/joep1000/nest-rebooter) by Joep Prijsman.
