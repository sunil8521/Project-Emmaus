const CURRENT_DAY = 12;
const TOTAL_DAYS = 40;

const heroMessages = [
  "Begin again at the cross.",
  "Come and see Christ more clearly.",
  "Continue your journey.",
  "Open the Word and walk with Him.",
  "Turn your eyes again to Jesus.",
  "Receive today’s truth with an open heart.",
  "Take the next quiet step with Christ.",
  "Return to what is true."
];

const prayerLibrary = [
  {
    invitation: "Ask the Lord to open your heart as He opened Lydia’s, so that you receive His Word, respond to it, and walk in its truth today.",
    verse: "“The Lord opened her heart to respond to Paul’s message.”",
    reference: "Acts 16:14 (NIV)"
  },
  {
    invitation: "Ask God to enlighten the eyes of your heart so that you see more clearly the hope and riches that are yours in Christ.",
    verse: "“I pray that the eyes of your heart may be enlightened in order that you may know the hope to which he has called you.”",
    reference: "Ephesians 1:18 (NIV)"
  },
  {
    invitation: "Ask Jesus to reveal the Father to you through His Word and to deepen your knowledge of God today.",
    verse: "“No one knows the Father except the Son and those to whom the Son chooses to reveal him.”",
    reference: "Matthew 11:27 (NIV)"
  },
  {
    invitation: "Ask Jesus to open your mind so that you understand the Scriptures and see how they point to Him.",
    verse: "“Then he opened their minds so they could understand the Scriptures.”",
    reference: "Luke 24:45 (NIV)"
  },
  {
    invitation: "Ask the Spirit of truth to guide you into what is true and help you receive today’s lesson with humility.",
    verse: "“When he, the Spirit of truth, comes, he will guide you into all the truth.”",
    reference: "John 16:13 (NIV)"
  }
];

const NS = "http://www.w3.org/2000/svg";

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function buildPilgrimagePath() {
  const svg = document.getElementById("pilgrimageMap");
  if (!svg) return;

  const pathData = [
    "M 70 82",
    "C 260 30, 730 28, 920 92",
    "C 1030 130, 1015 205, 880 220",
    "C 670 244, 315 180, 105 242",
    "C -10 278, 5 355, 145 372",
    "C 355 398, 690 338, 900 395",
    "C 1010 425, 985 500, 850 500"
  ].join(" ");

  const shadow = svgElement("path", { d: pathData, class: "path-shadow" });
  const road = svgElement("path", { d: pathData, class: "path-road" });
  const center = svgElement("path", { d: pathData, class: "path-center" });
  svg.append(shadow, road, center);

  const length = road.getTotalLength();

  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const distance = ((day - 1) / (TOTAL_DAYS - 1)) * length;
    const point = road.getPointAtLength(distance);
    const before = road.getPointAtLength(Math.max(0, distance - 2));
    const after = road.getPointAtLength(Math.min(length, distance + 2));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    const state = day < CURRENT_DAY ? "complete" : day === CURRENT_DAY ? "current" : "upcoming";

    if (day > 1 && day < TOTAL_DAYS && day % 2 === 0) {
      const footprint = svgElement("g", {
        class: `footprints ${state}`,
        transform: `translate(${point.x - 11} ${point.y - 20}) rotate(${angle})`
      });
      footprint.append(
        svgElement("ellipse", { cx: "0", cy: "0", rx: "3.2", ry: "7" }),
        svgElement("ellipse", { cx: "11", cy: "8", rx: "3.2", ry: "7" })
      );
      svg.appendChild(footprint);
    }

    const group = svgElement("g", {
      class: `path-day ${state}`,
      transform: `translate(${point.x} ${point.y})`
    });

    const halo = svgElement("circle", { class: "day-halo", r: state === "current" ? "25" : "17" });
    const stone = svgElement("circle", { class: "day-stone", r: state === "current" ? "15" : "10" });
    const number = svgElement("text", { class: "day-number", x: "0", y: state === "current" ? "4" : "3.5" });
    number.textContent = day;

    group.append(halo, stone, number);

    if (state === "current") {
      const today = svgElement("text", { class: "today-label", x: "0", y: "43" });
      today.textContent = "TODAY";
      group.appendChild(today);
    }

    svg.appendChild(group);
  }
}

function setEstimatedCompletion() {
  const target = document.getElementById("estimatedCompletion");
  if (!target) return;
  const remainingDays = TOTAL_DAYS - CURRENT_DAY;
  const completion = new Date();
  completion.setHours(12, 0, 0, 0);
  completion.setDate(completion.getDate() + remainingDays);
  target.textContent = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(completion);
}

function setPrayerPrompt() {
  const prompt = prayerLibrary[(CURRENT_DAY - 1) % prayerLibrary.length];
  document.getElementById("prayerInvitation").textContent = prompt.invitation;
  document.getElementById("prayerVerse").textContent = prompt.verse;
  document.getElementById("prayerReference").textContent = prompt.reference;
}

function setDailyHero() {
  const heading = document.getElementById("welcomeTitle");
  if (!heading) return;
  heading.textContent = heroMessages[(CURRENT_DAY - 1) % heroMessages.length];
}

buildPilgrimagePath();
setEstimatedCompletion();
setPrayerPrompt();
setDailyHero();
