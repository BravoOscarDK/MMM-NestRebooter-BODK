import argparse
import json
import os
from datetime import datetime
from pathlib import Path
from urllib.parse import quote
from lib import nest

DATA = Path.home() / ".config/mmm-nest-bodk"


def save(name, value):
    tmp = DATA / (name + ".tmp")
    tmp.write_text(json.dumps(value))
    tmp.replace(DATA / name)


def connect(account):
    token = nest.get_access_token(account["key"], account["email"])
    groups = nest.discover_groups_rest(token) if token else None
    if not groups:
        raise SystemExit("No networks available. Check login and network access.")
    return token, groups


def setup():
    email = input("Google account email: ").strip()
    key = nest.get_master_token_interactive(email)
    if not key:
        raise SystemExit("Login failed")
    account = dict(email=email, key=key)
    _, groups = connect(account)
    for i, group in enumerate(groups, 1):
        print(i, group["name"], group["access_points"])
    choice = input("Select network number (router and two points): ")
    if choice not in map(str, range(1, len(groups) + 1)):
        raise SystemExit("Cancelled")
    group = groups[int(choice) - 1]
    if not group["system_id"] or group["num_aps"] != 3:
        raise SystemExit("Expected three access points with a valid network ID.")
    save("account.json", dict(account, network=group["system_id"]))


def check():
    account = json.loads((DATA / "account.json").read_text())
    token, groups = connect(account)
    for group in groups:
        if group["system_id"] == account["network"] and group["num_aps"] == 3:
            return token, group
    raise SystemExit("Selected network unavailable or device count changed.")


def reboot():
    now = datetime.now().astimezone().isoformat()
    status = DATA / "status.json"
    if status.exists() and json.loads(status.read_text())["at"][:10] == now[:10]:
        return
    save("status.json", dict(at=now, result="pending"))
    result = "failed"
    try:
        token, group = check()
        network = quote(group["system_id"], safe="")
        code, data = nest.foyer_rest_post(token, f"/groups/{network}/reboot?prettyPrint=false")
        if code != 200 or data.get("operation", {}).get("operationState") != "CREATED":
            raise SystemExit("Restart request unconfirmed")
        result = "accepted"
    finally:
        save("status.json", dict(at=now, result=result))


def main():
    import fcntl
    os.umask(0o077)
    DATA.mkdir(parents=True, exist_ok=True, mode=0o700)
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["setup", "check", "mirror-run"])
    args = parser.parse_args()
    with (DATA / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.command == "setup":
            setup()
        elif args.command == "check":
            print(check()[1]["access_points"])
        else:
            reboot()


if __name__ == "__main__":
    main()
