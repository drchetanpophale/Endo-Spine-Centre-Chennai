const tabs = [...document.querySelectorAll(".tabs [role=tab]")];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

function selectTab(i, { focus = false, updateHash = true } = {}) {
  tabs.forEach((tab, n) => {
    tab.setAttribute("aria-selected", String(n === i));
    tab.tabIndex = n === i ? 0 : -1;
    panels[n].hidden = n !== i;
  });
  if (focus) tabs[i].focus();
  if (updateHash) history.replaceState(null, "", `#${tabs[i].dataset.tab}`);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(i));
  tab.addEventListener("keydown", (event) => {
    const last = tabs.length - 1;
    const target = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectTab(target, { focus: true });
  });
});

const fromHash = () => tabs.findIndex((tab) => tab.dataset.tab === location.hash.slice(1));
selectTab(Math.max(fromHash(), 0), { updateHash: false });
addEventListener("hashchange", () => { const i = fromHash(); if (i >= 0) selectTab(i, { updateHash: false }); });