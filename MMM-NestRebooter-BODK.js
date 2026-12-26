const labels = {
  en: {loading:"Loading…", active:"Every day", invalid:"Check day and time", setup:"Google setup required", error:"Restart error", off:"Schedule off", unknown:"Status unavailable",
    last:"Last attempt", accepted:"Request accepted", failed:"Restart unconfirmed", pending:"Request in progress"},
  da: {loading:"Henter…", active:"Alle dage", invalid:"Tjek dag og tidspunkt", setup:"Google-login mangler", error:"Fejl ved genstart", off:"Tidsplan slået fra", unknown:"Status ukendt",
    last:"Seneste forsøg", accepted:"Anmodning accepteret", failed:"Genstart ikke bekræftet", pending:"Sender anmodning"}
};

Module.register("MMM-NestRebooter-BODK", {
  defaults: {language:"en", showLast:true},
  start() { this.resume(); },
  suspend() { clearInterval(this.poll); },
  resume() {
    this.suspend();
    const refresh = () => this.sendSocketNotification("STATUS", {});
    refresh();
    this.poll = setInterval(refresh, 30000);
  },
  socketNotificationReceived(name, state) {
    if (name === "STATE") {
      this.state = state;
      this.updateDom();
    }
  },
  getDom() {
    const da = /^da([-_]|$)/i.test(this.config.language);
    const t = key => (da && labels.da[key]) || labels.en[key] || labels.en.unknown;
    const box = document.createElement("div");
    box.className = "nest-panel";
    const add = (parent, style, text = "") => {
      const element = document.createElement(parent === box ? "div" : "span");
      element.className = style;
      element.textContent = text;
      parent.appendChild(element);
      return element;
    };
    const s = this.state || {mode:"loading"};
    const locale = da ? "da-DK" : "en-GB";
    if (s.mode === "active" && s.time) {
      const day = Number.isInteger(s.day) && s.day >= 0
        ? new Date(2023, 0, 1 + s.day).toLocaleDateString(locale, {weekday:"long"})
        : t("active");
      const schedule = add(box, "nest-schedule small bright");
      add(schedule, "nest-day", day[0].toUpperCase() + day.slice(1));
      add(schedule, "nest-separator", " · ");
      add(schedule, "nest-time", s.time);
    } else {
      add(box, "nest-message small bright nest-mode-" + s.mode, t(s.mode));
    }
    if (this.config.showLast && s.at) {
      const date = new Date(s.at);
      const last = add(box, "nest-last xsmall dimmed");
      add(last, "nest-label", t("last"));
      add(last, "nest-separator", " · ");
      add(last, "nest-date", date.toLocaleDateString(locale, {day:"numeric", month:"short"}));
      add(last, "nest-clock", " " + date.toLocaleTimeString(locale, {hour:"2-digit", minute:"2-digit"}));
      add(box, "nest-result xsmall nest-result-" + s.result, t(s.result));
    }
    return box;
  }
});
