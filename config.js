// Everything you may want to change lives here. The pages fill themselves in from these values (see content.js).

// Clinic details
const CLINIC_PHONE = "919342919485"; // country code + number, no "+"
const CLINIC_ADDRESS = "New Door No. 22, Old Door No. AA-61, 2nd Street, 3rd Main Road, Anna Nagar, Chennai 600040";
const CLINIC_AREA = "Anna Nagar"; // shown next to "Open now" on the home page
// Opens Google Maps on the clinic. Swap in the clinic's own place link (maps.app.goo.gl/...) to pin the exact spot.
const CLINIC_MAPS_URL = "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Endo Spine Centre, 22, 2nd Street, 3rd Main Road, Anna Nagar, Chennai 600040");
const REGISTRATION_FEE = "₹750/-";

// Opening hours. days: 0 = Sunday ... 6 = Saturday. open/close are 24-hour clock hours.
// "label" is used on the booking page, "short" in the footer.
const CLINIC_HOURS = [
  { label: "Monday – Saturday", short: "Mon–Sat", days: [1, 2, 3, 4, 5, 6], open: 16, close: 21 },
  { label: "Sunday", short: "Sun", days: [0], open: 10, close: 13 },
];
const SLOT_MINUTES = 15;
const CLINIC_TIME_ZONE = "Asia/Kolkata";

// Conditions. Each one becomes a card on the home page AND an option in the booking form's concern list.
// name = card title and form option, tag = small label on the card, text = card description.
const CONDITIONS = [
  { name: "Slip disc", tag: "Lumbar and cervical", text: "A bulging disc pressing on a nerve, causing pain, numbness or weakness." },
  { name: "Sciatica", tag: "Lower back and leg", text: "Pain that travels from the lower back through the buttock and down the leg." },
  { name: "Spinal stenosis", tag: "Lumbar", text: "A narrowed spinal canal that causes leg pain and weakness when walking." },
  { name: "Neck pain", tag: "Cervical", text: "Disc problems in the neck that cause stiffness and arm pain or tingling." },
  { name: "Lower back pain", tag: "Lumbar", text: "Persistent back pain that has not improved with rest or medication." },
  { name: "Spondylolisthesis", tag: "Lumbar", text: "A vertebra slipping out of position, leading to back and leg pain." },
  { name: "Spinal deformities", tag: "Spine deformity", text: "Abnormal curvature of the spine, such as scoliosis, treated with advanced correction techniques." },
  { name: "Spinal fusion", tag: "Procedure", text: "Joins unstable vertebrae to stabilise the spine and relieve persistent pain." },
];
const OTHER_CONCERN = "Not sure"; // the last option in the booking form's concern list

// Booking backend (Google Apps Script web app)
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwW9tWgdTthX1uYV4X5f3hGgf8cm0pI7ZQb8tI_iQF6jQqXtV09XJImJmTEUnQeOiBS9g/exec";