// Home page: "Open now" line under the hero button, worked out in the clinic's time zone.
const openStatus = document.querySelector("[data-open-status]");

if (openStatus) {
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const hoursOn = (day) => CLINIC_HOURS.find(({ days }) => days.includes(day));

  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: CLINIC_TIME_ZONE, weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const today = DAYS.indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const hours = hoursOn(today);

  let isOpen = false;
  let text;
  if (hours && now >= hours.open * 60 && now < hours.close * 60) {
    isOpen = true;
    text = `Open now · until ${formatHour(hours.close)}`;
  } else if (hours && now < hours.open * 60) {
    text = `Opens today at ${formatHour(hours.open)}`;
  } else {
    const ahead = [1, 2, 3, 4, 5, 6, 7].find((n) => hoursOn((today + n) % 7));
    const next = hoursOn((today + ahead) % 7);
    text = `Opens ${ahead === 1 ? "tomorrow" : DAYS[(today + ahead) % 7]} at ${formatHour(next.open)}`;
  }

  openStatus.textContent = `${text} · ${CLINIC_AREA}`;
  openStatus.classList.toggle("is-open", isOpen);
  openStatus.hidden = false;
}