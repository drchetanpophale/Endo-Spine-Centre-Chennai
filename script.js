const form = document.getElementById("booking-form");
const success = document.querySelector(".success");
const errorMessage = form.querySelector(".form-error");
const submitButton = form.querySelector("button[type=submit]");
const submitLabel = submitButton.textContent;
const slotsBox = document.getElementById("slots");
const dateInput = form.elements.date;
const phoneInput = form.elements.phone;
const emailInput = form.elements.email;
const emailError = form.querySelector(".field-error");
const steps = [...form.querySelectorAll(".form-step")];
const whatsappLinks = [...document.querySelectorAll("[data-whatsapp]")];
const DEFAULT_ERROR = errorMessage.textContent;

const stepDone = [
	() => form.elements.name.value.trim() && /^\d{10}$/.test(phoneInput.value) && emailInput.validity.valid,
	() => dateInput.value && form.querySelector("input[name=time]:checked"),
	() => form.elements.concern.value || form.elements.description.value.trim(),
];

// Keeps the WhatsApp links in sync with the date and time picked in the form.
function updateWhatsapp() {
	const picked = form.querySelector("input[name=time]:checked");
	const href = whatsappUrl({
		date: dateInput.value ? formatDate(dateInput.value) : "",
		time: picked ? picked.value : "",
	});
	whatsappLinks.forEach((link) => { link.href = href; });
}

function updateSteps() {
	steps.forEach((step, i) => step.classList.toggle("is-done", Boolean(stepDone[i]())));
	updateWhatsapp();
}

phoneInput.addEventListener("input", () => {
	phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
});

// Show our own message instead of the browser's pop-up.
emailInput.addEventListener("invalid", (event) => {
	event.preventDefault();
	emailError.hidden = false;
	emailInput.focus();
});
emailInput.addEventListener("input", () => { if (emailInput.validity.valid) emailError.hidden = true; });

form.addEventListener("input", updateSteps);
form.addEventListener("change", updateSteps);

const pad = (n) => String(n).padStart(2, "0");
const toDateValue = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = (value) => new Date(`${value}T00:00`);
const formatDate = (value) =>
	parseDate(value).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatTime = (minutes) => {
	const hour = Math.floor(minutes / 60);
	return `${hour % 12 || 12}:${pad(minutes % 60)} ${hour < 12 ? "AM" : "PM"}`;
};

function slotsFor({ open, close }, earliest = -1) {
	const slots = [];
	for (let m = open * 60; m + SLOT_MINUTES <= close * 60; m += SLOT_MINUTES) {
		if (m > earliest) slots.push(formatTime(m));
	}
	return slots;
}

const hoursFor = (value) => CLINIC_HOURS.find(({ days }) => days.includes(parseDate(value).getDay()));

function availableSlots(value) {
	const now = new Date();
	const earliest = value === toDateValue(now) ? now.getHours() * 60 + now.getMinutes() : -1;
	return slotsFor(hoursFor(value), earliest);
}

function showSuccess({ name, phone, date, time }) {
	document.getElementById("success-date").textContent = formatDate(date);
	document.getElementById("success-time").textContent = time;
	document.getElementById("success-summary").textContent =
		`Thank you, ${name.trim()}. The clinic will reach out to you on ${phone} to confirm your slot.`;
	form.hidden = true;
	success.hidden = false;
	success.scrollIntoView();
}

document.getElementById("clinic-hours").innerHTML = CLINIC_HOURS.map(
	({ label, open, close }) => `<li><span>${label}</span><span>${formatTime(open * 60)} – ${formatTime(close * 60)}</span></li>`
).join("");

dateInput.min = toDateValue(new Date());

const dateChips = [...document.querySelectorAll(".date-chip")];
const chipDate = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d; };

function updateChips() {
	dateChips.forEach((chip) => {
		const d = chipDate(Number(chip.dataset.offset));
		chip.setAttribute("aria-pressed", String(dateInput.value === toDateValue(d)));
	});
}

dateChips.forEach((chip) => chip.addEventListener("click", () => {
	dateInput.value = toDateValue(chipDate(Number(chip.dataset.offset)));
	dateInput.dispatchEvent(new Event("change", { bubbles: true }));
}));

const timePicker = document.getElementById("time-picker");

const statusBox = (text, { loading = false, error = false } = {}) =>
	`<p class="tp-status${error ? " is-error" : ""}" role="${error ? "alert" : "status"}">` +
	`${loading ? '<span class="tp-spinner" aria-hidden="true"></span>' : ""}${text}</p>`;

function renderSlots(slots, open) {
	if (!open.size) {
		slotsBox.innerHTML = statusBox("No slots left on this date. Please pick another.");
		return;
	}
	const perHour = Math.ceil(60 / SLOT_MINUTES);
	const groups = new Map();
	slots.forEach((slot) => {
		const [, hour, minutes, period] = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(slot);
		const key = `${hour} ${period}`;
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key).push({ slot, time: `${hour}:${minutes}`, minutes });
	});
	slotsBox.innerHTML = `<div class="tp-groups">` + [...groups].map(([hour, items]) =>
		`<div class="tp-group"><span class="tp-hour">${hour}</span><div class="tp-row" style="--cols:${perHour}">` +
		items.map(({ slot, time, minutes }) => {
			const free = open.has(slot);
			return `<label class="tp-chip" style="grid-column:${Number(minutes) / SLOT_MINUTES + 1}"${free ? "" : ' title="Not available"'}>` +
				`<input type="radio" name="time" value="${slot}" aria-label="${slot}${free ? "" : " (not available)"}"${free ? " required" : " disabled"}>` +
				`<span>${time}</span></label>`;
		}).join("") +
		`</div></div>`
	).join("") + `</div>`;
}

async function fetchBooked(date) {
	const response = await fetch(`${APPS_SCRIPT_URL}?date=${encodeURIComponent(date)}`);
	const result = await response.json();
	return result.booked || [];
}

let loadToken = 0;
let loadedDate = "";
let lastLoad = 0;
async function loadSlots(date) {
	const token = ++loadToken;
	const keep = date === loadedDate && form.elements.time ? form.elements.time.value : "";
	loadedDate = date;
	lastLoad = Date.now();
	dateInput.setCustomValidity("");
	timePicker.hidden = false;
	slotsBox.innerHTML = statusBox("Checking availability…", { loading: true });
	updateSteps();
	try {
		const booked = await fetchBooked(date);
		if (token !== loadToken) return;
		const everySlot = slotsFor(hoursFor(date));
		const open = new Set(availableSlots(date).filter((slot) => !booked.includes(slot)));
		renderSlots(everySlot, open);
		dateInput.setCustomValidity(open.size ? "" : "No slots left on this date. Please pick another.");
		const previous = keep && [...slotsBox.querySelectorAll("input[name=time]")].find((i) => i.value === keep && !i.disabled);
		if (previous) previous.checked = true;
		updateSteps();
	} catch {
		if (token !== loadToken) return;
		slotsBox.innerHTML = statusBox("Could not check availability. Please pick the date again.", { error: true });
		dateInput.setCustomValidity("Could not check availability. Please try again.");
		updateSteps();
	}
}

// This also runs on page load and when the browser restores the form (back button, reopened tab),
// because those restore the date WITHOUT firing a change event.
function syncDate({ force = false } = {}) {
	if (dateInput.value && dateInput.value < dateInput.min) dateInput.value = "";
	updateChips();
	updateSteps();
	if (!dateInput.value) {
		loadToken++;
		loadedDate = "";
		dateInput.setCustomValidity("");
		timePicker.hidden = true;
		slotsBox.innerHTML = "";
		return;
	}
	const justLoaded = !timePicker.hidden && loadedDate === dateInput.value && Date.now() - lastLoad < 1500;
	if (justLoaded && !force) return; // change and input often fire together
	loadSlots(dateInput.value);
}

dateInput.addEventListener("change", () => syncDate());
dateInput.addEventListener("input", () => syncDate());
addEventListener("pageshow", (event) => { if (event.persisted) syncDate({ force: true }); });
addEventListener("load", () => syncDate());
document.addEventListener("visibilitychange", () => {
	if (!document.hidden && Date.now() - lastLoad > 60000) syncDate({ force: true });
});
syncDate({ force: true });

form.addEventListener("submit", async (event) => {
	event.preventDefault();
	const data = Object.fromEntries(new FormData(form));
	errorMessage.hidden = true;
	errorMessage.textContent = DEFAULT_ERROR;
	submitButton.disabled = true;
	submitButton.textContent = "Sending…";

	try {
		// text/plain avoids a CORS preflight, which Apps Script does not answer.
		const response = await fetch(APPS_SCRIPT_URL, {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=utf-8" },
			body: JSON.stringify({
				name: data.name,
				phone: data.phone,
				email: data.email || "",
				date: data.date,
				time: data.time,
				concern: data.concern || "",
				description: data.description || "",
				// Ready-made WhatsApp link the clinic can tap to confirm the slot with the patient.
				whatsapp: confirmationUrl({ ...data, date: formatDate(data.date) }),
			}),
		});
		const result = await response.json();

		if (result.ok) {
			showSuccess(data);
			return;
		}
		if (result.error === "taken") {
			errorMessage.textContent = "Sorry, that time was just booked. Please choose another slot.";
			loadSlots(data.date);
		} else if (result.error === "limit") {
			errorMessage.textContent = "You already have a request for this day. Please call the clinic to change it.";
		} else if (result.error === "email") {
			errorMessage.textContent = "Please enter a full email address, like name@example.com, or leave it empty.";
		} else if (result.error === "invalid") {
			errorMessage.textContent = "Some details look incorrect. Please check them and try again.";
		}
		throw new Error(result.error);
	} catch {
		errorMessage.hidden = false;
		submitButton.disabled = false;
		submitButton.textContent = submitLabel;
	}
});