# Adapted from joep1000/nest-rebooter (MIT, see LICENSE)
import logging, getpass
ANDROID_ID = "0123456789abcdef"
FOYER_HOST = "googlehomefoyer-pa.googleapis.com"
FOYER_REST = f"https://{FOYER_HOST}/v2"
def get_master_token_interactive(email):
    import gpsoauth
    print()
    print("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("  Get a Master Token (one-time)")
    print("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print()
    print("  1. Open: \033[1mhttps://accounts.google.com/EmbeddedSetup\033[0m")
    print(f'  2. Log in with: \033[1m{email}\033[0m')
    print('  3. Click "I agree" (page may hang — fine)')
    print('  4. DevTools (F12) → Application → Cookies → \033[1moauth_token\033[0m')
    print()
    oauth_token = getpass.getpass("  Paste oauth_token here: ").strip().strip('"\'')
    if oauth_token.startswith("oauth_token="): oauth_token = oauth_token[len("oauth_token="):]
    if not oauth_token: return None
    try:
        resp = gpsoauth.exchange_token(email, oauth_token, ANDROID_ID)
        if "Token" in resp:
            logging.info("Master token obtained!")
            return resp["Token"]
        logging.error("Google authentication failed")
    except Exception as e:
        logging.error("Google authentication failed")
    return None


def get_access_token(master_token, email):
    """Get access token — uses the exact same parameters as glocaltokens
    which we know work (it successfully queries googlehomefoyer-pa every time)."""
    import gpsoauth
    logging.debug("Getting access token from master token...")

    res = gpsoauth.perform_oauth(
        email, master_token, ANDROID_ID,
        service="oauth2:https://www.google.com/accounts/OAuthLogin",
        app="com.google.android.apps.chromecast.app",
        client_sig="24bb24c05e47e0aefa68a58a766179d9b613a600",
    )
    token = res.get("Auth")
    if token:
        logging.debug("Access token obtained.")
        return token
    logging.error("Google authentication failed")
    return None

# ─── Cloud API: REST + gRPC ────────────────────────────────────────────────────

def foyer_rest_get(access_token, path):
    """REST GET to the Foyer API using the access token."""
    import requests
    r = requests.get(f"{FOYER_REST}{path}", headers={
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json; charset=utf-8",
    }, timeout=30)
    logging.debug(f"REST GET {path}: HTTP {r.status_code}")
    return r.status_code, r.json() if r.text and r.status_code == 200 else r.text

def foyer_rest_post(access_token, path):
    """REST POST to the Foyer API."""
    import requests
    r = requests.post(f"{FOYER_REST}{path}", headers={
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json; charset=utf-8",
    }, json={}, timeout=30)
    logging.debug(f"REST POST {path}: HTTP {r.status_code}")
    return r.status_code, r.json() if r.text and r.status_code < 400 else r.text

def discover_groups_rest(access_token):
    """Discover WiFi networks via REST API."""
    status, data = foyer_rest_get(access_token, "/groups?prettyPrint=false")
    if status == 200 and isinstance(data, dict):
        groups = data.get("groups", [])
        result = []
        for g in groups:
            aps = g.get("accessPoints", [])
            ap_names = []
            for ap in aps:
                name = ap.get("accessPointSettings", {}).get("accessPointOtherSettings", {}).get("apName", "")
                model = ap.get("accessPointProperties", {}).get("hardwareInfo", {}).get("hardwareType", "")
                ap_names.append(f"{name or 'unnamed'} ({model})" if model else (name or "unnamed"))
            gs = g.get("groupSettings", {})
            network_name = gs.get("lanSettings", {}).get("networkName", "") or gs.get("name", "") or "Unknown"
            result.append({
                "system_id": g.get("id", ""),
                "name": network_name,
                "num_aps": len(aps),
                "access_points": ap_names,
            })
        return result
    logging.debug(f"REST groups response: {status} {str(data)[:200]}")
    return None
