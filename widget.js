// Viral Load — home-screen widget for the Scriptable app (iOS).
// Small widget: top story. Medium: top 3. Large: all 5. Tap to open the full page.
const BASE = "https://pjc812a.github.io/viral-load/";
const HOT = new Color("#ff5a36");

async function load() {
  const req = new Request(BASE + "stories.json?t=" + Date.now());
  return await req.loadJSON();
}

function build(data) {
  const fam = config.widgetFamily || "large";
  const count = fam === "small" ? 1 : fam === "medium" ? 3 : 5;
  const w = new ListWidget();
  w.backgroundColor = new Color("#14110f");
  w.url = BASE;
  w.setPadding(14, 16, 14, 16);

  const top = w.addStack();
  const t1 = top.addText("VIRAL ");
  t1.font = Font.heavySystemFont(12); t1.textColor = Color.white();
  const t2 = top.addText("LOAD");
  t2.font = Font.heavySystemFont(12); t2.textColor = HOT;
  top.addSpacer();
  const d = new Date(data.date + "T12:00:00");
  const df = new DateFormatter(); df.dateFormat = "EEE d MMM";
  const dt = top.addText(df.string(d));
  dt.font = Font.mediumSystemFont(11); dt.textColor = new Color("#a39689");
  w.addSpacer(fam === "large" ? 10 : 6);

  data.stories.slice(0, count).forEach((s, i) => {
    const row = w.addStack();
    row.url = s.url;
    row.topAlignContent();
    const n = row.addText(String(i + 1));
    n.font = Font.boldRoundedSystemFont(fam === "small" ? 22 : 16);
    n.textColor = HOT;
    row.addSpacer(8);
    const col = row.addStack();
    col.layoutVertically();
    const r = col.addText(s.region.toUpperCase());
    r.font = Font.semiboldSystemFont(9); r.textColor = HOT;
    const h = col.addText(s.headline);
    h.font = Font.semiboldSystemFont(fam === "small" ? 13 : 13);
    h.textColor = Color.white();
    h.lineLimit = fam === "small" ? 4 : 2;
    if (i < count - 1) w.addSpacer(fam === "large" ? 9 : 6);
  });
  w.addSpacer();
  // Ask iOS to refresh within the hour; the data itself changes once a day.
  w.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);
  return w;
}

let widget;
try {
  widget = build(await load());
} catch (e) {
  widget = new ListWidget();
  widget.backgroundColor = new Color("#14110f");
  const t = widget.addText("Viral Load couldn't refresh. It will try again soon.");
  t.textColor = Color.white(); t.font = Font.systemFont(12);
}
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentLarge();
Script.complete();
