const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
const formatHour = (hour) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

function hoursRange({ open, close }) {
	const [from, fromPeriod] = formatHour(open).split(" ");
	const [to, toPeriod] = formatHour(close).split(" ");
	return fromPeriod === toPeriod ? `${from}–${to} ${toPeriod}` : `${from} ${fromPeriod}–${to} ${toPeriod}`;
}

document.querySelectorAll("[data-call]").forEach((link) => {
	link.href = `tel:+${CLINIC_PHONE}`;
});

// WhatsApp chat with a ready-made message. Date and time stay blank unless the booking page fills them in.
function whatsappUrl({ date = "", time = "" } = {}) {
	const text =
		`Hi Dr. Chetan,\n` +
		`I would like to book an appointment.\n` +
		`Date: ${date}\n` +
		`Time: ${time}\n` +
		`Thank you.`;
	return `https://wa.me/${CLINIC_PHONE}?text=${encodeURIComponent(text)}`;
}

// Link for the clinic to message the patient once the slot is confirmed.
// It is sent to the sheet with each booking request. Expects a 10-digit phone and a display-ready date.
function confirmationUrl({ name, phone, date, time }) {
	const text =
		`Hi ${name.trim()},\n` +
		`Your appointment with Dr. Chetan at Endo Spine Centre, Chennai has been confirmed.\n` +
		`Date: ${date}\n` +
		`Time: ${time}\n` +
		`Location: ${CLINIC_MAPS_URL}\n` +
		`Thank you.`;
	return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
}

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
	link.href = whatsappUrl();
	link.target = "_blank";
	link.rel = "noopener";
});

document.querySelectorAll("a[data-maps]").forEach((link) => {
	link.href = CLINIC_MAPS_URL;
});

document.querySelectorAll("[data-address]").forEach((node) => {
	node.textContent = CLINIC_ADDRESS;
});

document.querySelectorAll("[data-fee]").forEach((node) => {
	node.textContent = REGISTRATION_FEE;
});

document.querySelectorAll("[data-timings]").forEach((node) => {
	node.replaceChildren(...CLINIC_HOURS.flatMap((hours, i) => [
		...(i ? [document.createElement("br")] : []),
		`${hours.short}: ${hoursRange(hours)}`,
	]));
});

document.querySelectorAll("[data-conditions]").forEach((track) => {
	track.replaceChildren(...CONDITIONS.map(({ name, tag, text }) => {
		const card = el("article");
		card.className = "card";
		const link = el("a", "", { href: `booking.html?concern=${encodeURIComponent(name)}` });
		link.setAttribute("aria-label", `Book a consultation for ${name}`);
		card.append(el("span", tag), link, el("h3", name), el("p", text));
		return card;
	}));
});

document.querySelectorAll("[data-concerns]").forEach((select) => {
	select.append(...[...CONDITIONS.map(({ name }) => name), OTHER_CONCERN].map((name) => el("option", name)));

	const wanted = new URLSearchParams(location.search).get("concern");
	if (wanted && [...select.options].some((option) => option.value === wanted)) {
		select.value = wanted;
	}
});