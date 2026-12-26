const NodeHelper = require("node_helper");
const fs = require("node:fs");
const path = require("node:path");
const {execFile} = require("node:child_process");
const {schedule, due} = require("./lib/schedule");
const data = path.join(require("node:os").homedir(), ".config/mmm-nest-bodk");

module.exports = NodeHelper.create({
  start() {
    this.plan = schedule(global.config?.modules);
    if (this.plan.mode === "active") {
      this.timer = setInterval(() => this.tick(), 10000);
      this.tick();
    }
  },
  tick(now = new Date()) {
    if (!due(this.plan, now) || this.task || this.attempt === now.toDateString()) return;
    this.attempt = now.toDateString();
    if (!fs.existsSync(path.join(data, "account.json"))) return;
    this.task = execFile(path.join(__dirname, ".venv/bin/python"),
      [path.join(__dirname, "manage.py"), "mirror-run"], {timeout:180000}, err => {
        this.task = null;
        this.error = !!err;
        if (err) console.error("[MMM-NestRebooter-BODK] Restart unconfirmed. Check setup and Python environment.");
        if (this.timer) this.publish();
      });
  },
  socketNotificationReceived(name) {
    if (name === "STATUS") this.publish();
  },
  publish() {
    const state = {...this.plan};
    if (state.mode === "active" && !fs.existsSync(path.join(data, "account.json"))) state.mode = "setup";
    else if (this.error) state.mode = "error";
    try {
      const {at, result} = JSON.parse(fs.readFileSync(path.join(data, "status.json"), "utf8"));
      if (Number.isFinite(Date.parse(at))) {
        state.at = Date.parse(at);
        state.result = result === "pending" && Date.now() - state.at > 180000 ? "unknown" : result;
      }
    } catch { /* No previous attempt */ }
    this.sendSocketNotification("STATE", state);
  },
  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.task?.kill();
  }
});
