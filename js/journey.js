const TOTAL_DAYS = 40;
const JOURNEY_STATUS_KEY = "project-emmaus-journey-status-v1";
const SUBMISSION_KEY = "project-emmaus-day-1-submission-v1";
const DRAFT_KEY = "project-emmaus-day-1-v1";
const ORIENTATION_KEY = "project-emmaus-path-orientation-complete-v1";

const journeyStatus = localStorage.getItem(JOURNEY_STATUS_KEY);
const hasSubmission = Boolean(localStorage.getItem(SUBMISSION_KEY));
const hasDraft = Boolean(localStorage.getItem(DRAFT_KEY));
const hasOrientation = Boolean(localStorage.getItem(ORIENTATION_KEY));

const waitingForMentor = journeyStatus === "waiting-for-mentor" || (!journeyStatus && hasSubmission);
const mentorReplied = journeyStatus === "mentor-replied";
const feedbackViewed = journeyStatus === "mentor-feedback-viewed";
const brandNewStudent = !journeyStatus && !hasSubmission && !hasDraft && !hasOrientation;
const returningDayOneStudent = !brandNewStudent && !waitingForMentor && !mentorReplied && !feedbackViewed;
const CURRENT_DAY = feedbackViewed ? 2 : 1;

const heroMessages = [
  "Open your study and walk with Jesus.",
  "Come and see Jesus more clearly.",
  "Continue your journey.",
  "Turn your eyes again to Jesus.",
  "Receive today’s truth with an open heart.",
  "Take the next quiet step with Jesus.",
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

  const defs = svgElement("defs");
  const meadowGlow = svgElement("radialGradient", { id: "meadowGlow", cx: "50%", cy: "45%", r: "70%" });
  meadowGlow.append(
    svgElement("stop", { offset: "0%", "stop-color": "#fbfaf4" }),
    svgElement("stop", { offset: "100%", "stop-color": "#eef1e5" })
  );
  defs.appendChild(meadowGlow);
  svg.appendChild(defs);

  svg.appendChild(svgElement("rect", { x: "0", y: "0", width: "1000", height: "540", rx: "28", class: "meadow-base" }));

  const meadowShapes = [
    [80, 80, 180, 86], [340, 70, 245, 92], [760, 92, 210, 104],
    [175, 270, 220, 92], [520, 270, 250, 100], [865, 275, 160, 90],
    [120, 455, 185, 74], [430, 450, 250, 82], [800, 455, 220, 88]
  ];
  meadowShapes.forEach(([cx, cy, rx, ry], i) => {
    svg.appendChild(svgElement("ellipse", {
      cx, cy, rx, ry,
      class: i % 2 ? "meadow-patch meadow-patch-soft" : "meadow-patch"
    }));
  });

  const pathData = [
    "M 64 92",
    "C 245 42, 690 38, 905 100",
    "C 1018 134, 1010 204, 878 224",
    "C 650 258, 305 186, 108 250",
    "C -5 287, 12 353, 150 374",
    "C 360 405, 685 345, 900 402",
    "C 1015 433, 980 500, 842 505"
  ].join(" ");

  const woodland = svgElement("g", { class: "woodland-details" });
  const treeLocations = [
    [65, 34, .85], [150, 35, .65], [870, 35, .75], [950, 42, .9],
    [70, 185, .72], [510, 160, .65], [930, 292, .75],
    [52, 420, .85], [280, 480, .65], [610, 455, .78], [950, 470, .9]
  ];
  treeLocations.forEach(([x, y, scale], i) => {
    const tree = svgElement("g", { class: `meadow-tree tree-${i % 3}`, transform: `translate(${x} ${y}) scale(${scale})` });
    tree.append(
      svgElement("rect", { x: "-3", y: "10", width: "6", height: "20", rx: "2", class: "tree-trunk" }),
      svgElement("circle", { cx: "-8", cy: "7", r: "14", class: "tree-crown" }),
      svgElement("circle", { cx: "8", cy: "5", r: "16", class: "tree-crown" }),
      svgElement("circle", { cx: "0", cy: "-5", r: "17", class: "tree-crown tree-crown-light" })
    );
    woodland.appendChild(tree);
  });

  const flowers = [[225,128],[410,125],[720,135],[820,185],[245,315],[470,320],[735,310],[180,445],[520,472],[780,458]];
  flowers.forEach(([x,y], i) => {
    const flower = svgElement("g", { class: `wildflower flower-${i%3}`, transform: `translate(${x} ${y})` });
    flower.append(
      svgElement("line", { x1:"0", y1:"2", x2:"0", y2:"13", class:"flower-stem" }),
      svgElement("circle", { cx:"0", cy:"0", r:"2.8", class:"flower-head" })
    );
    woodland.appendChild(flower);
  });
  svg.appendChild(woodland);

  const shadow = svgElement("path", { d: pathData, class: "path-shadow" });
  const edge = svgElement("path", { d: pathData, class: "path-edge" });
  const trail = svgElement("path", { d: pathData, class: "path-road" });
  svg.append(shadow, edge, trail);

  const length = trail.getTotalLength();

  for (let i = 0; i < 74; i += 1) {
    const distance = ((i + 0.35) / 74) * length;
    const point = trail.getPointAtLength(distance);
    const before = trail.getPointAtLength(Math.max(0, distance - 2));
    const after = trail.getPointAtLength(Math.min(length, distance + 2));
    const angle = Math.atan2(after.y - before.y, after.x - before.x);
    const normalX = -Math.sin(angle);
    const normalY = Math.cos(angle);
    const offset = ((i % 5) - 2) * 3.2;
    const stone = svgElement("ellipse", {
      cx: point.x + normalX * offset,
      cy: point.y + normalY * offset,
      rx: 2.2 + (i % 3) * .8,
      ry: 1.5 + ((i + 1) % 3) * .55,
      transform: `rotate(${angle * 180 / Math.PI} ${point.x + normalX * offset} ${point.y + normalY * offset})`,
      class: "trail-pebble"
    });
    svg.appendChild(stone);
  }

  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const distance = ((day - 1) / (TOTAL_DAYS - 1)) * length;
    const point = trail.getPointAtLength(distance);
    const before = trail.getPointAtLength(Math.max(0, distance - 2));
    const after = trail.getPointAtLength(Math.min(length, distance + 2));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    const state = day < CURRENT_DAY ? "complete" : day === CURRENT_DAY ? "current" : "upcoming";

    if (day > 1 && day < TOTAL_DAYS && day % 2 === 0) {
      const footprint = svgElement("g", {
        class: `footprints ${state}`,
        transform: `translate(${point.x - 11} ${point.y - 24}) rotate(${angle})`
      });
      footprint.append(
        svgElement("ellipse", { cx: "0", cy: "0", rx: "3", ry: "6.3" }),
        svgElement("ellipse", { cx: "11", cy: "8", rx: "3", ry: "6.3" })
      );
      svg.appendChild(footprint);
    }

    const group = svgElement("g", {
      class: `path-day ${state}`,
      transform: `translate(${point.x} ${point.y}) rotate(${(day % 5 - 2) * 2})`
    });

    const halo = svgElement("ellipse", { class: "day-halo", rx: state === "current" ? "26" : "18", ry: state === "current" ? "23" : "16" });
    const stone = svgElement("ellipse", { class: "day-stone", rx: state === "current" ? "16" : "11", ry: state === "current" ? "14" : "9.5" });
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
  heading.textContent = brandNewStudent
    ? "Open your study and walk with Jesus."
    : heroMessages[(CURRENT_DAY - 1) % heroMessages.length];
}


function setJourneyAction(action, text, href) {
  if (!action) return;
  action.textContent = text;
  if (href) {
    action.setAttribute("href", href);
    action.removeAttribute("aria-disabled");
    action.style.pointerEvents = "";
    action.style.opacity = "";
  } else {
    action.removeAttribute("href");
    action.setAttribute("aria-disabled", "true");
    action.style.pointerEvents = "none";
    action.style.opacity = "0.62";
  }
}

function applyJourneyState() {
  document.body.classList.remove("mentor-replied-state");

  const prayerPreparation = document.getElementById("prayerPreparation");
  const actions = [document.getElementById("todayAction"), document.getElementById("bottomAction")];

  if (brandNewStudent) {
    if (welcomeKicker) {
      welcomeKicker.hidden = false;
      welcomeKicker.textContent = "Welcome";
    }
    document.getElementById("welcomeTitle").textContent = "Open your study and walk with Jesus.";
    document.getElementById("welcomeCopy").textContent = "Your first study is ready. Begin by opening God’s Word and receiving what Jesus Christ has done for you.";
    document.getElementById("todayEyebrow").textContent = "Begin the Journey";
    document.getElementById("todayDay").textContent = "Day 1";
    document.getElementById("todayHeading").textContent = "The Gospel Is Good News, Not Good Advice";
    document.getElementById("todayDescription").textContent = "Begin Day 1 by learning why the Christian life starts with the good news of what Jesus Christ has done, not with advice about what you must do.";
    actions.forEach(action => setJourneyAction(action, "Begin Day 1", "day1.html"));
    document.getElementById("lastCompleted").textContent = "Not yet begun";
    document.getElementById("daysRemaining").textContent = "40";
    document.getElementById("studyPace").textContent = "One study each day";
    if (prayerPreparation) prayerPreparation.hidden = false;
    return;
  }

  if (returningDayOneStudent) {
    if (welcomeKicker) {
      welcomeKicker.hidden = false;
      welcomeKicker.textContent = "Welcome Back";
    }
    document.getElementById("welcomeTitle").textContent = "Open your study and walk with Jesus.";
    document.getElementById("welcomeCopy").textContent = "Your Day 1 work is saved. Continue where you left off when you are ready.";
    document.getElementById("todayEyebrow").textContent = "Continue Your Study";
    document.getElementById("todayDay").textContent = "Day 1";
    document.getElementById("todayHeading").textContent = "The Gospel Is Good News, Not Good Advice";
    document.getElementById("todayDescription").textContent = "Return to Day 1 and continue from your saved place.";
    actions.forEach(action => setJourneyAction(action, "Continue Day 1", "day1.html"));
    document.getElementById("lastCompleted").textContent = "Not yet completed";
    document.getElementById("daysRemaining").textContent = "40";
    document.getElementById("studyPace").textContent = "One study each day";
    if (prayerPreparation) prayerPreparation.hidden = false;
    return;
  }

  if (welcomeKicker) welcomeKicker.hidden = true;
  if (prayerPreparation && !feedbackViewed) prayerPreparation.hidden = true;

  if (waitingForMentor) {
    document.getElementById("welcomeTitle").textContent = "Your study has been received.";
    document.getElementById("welcomeCopy").textContent = "You have completed Day 1. Your responses are now with your mentor, and your next study will remain closed until your mentor responds.";
    document.getElementById("todayEyebrow").textContent = "Day 1 Submitted";
    document.getElementById("todayDay").textContent = "Day 1";
    document.getElementById("todayHeading").textContent = "Waiting for your mentor’s response";
    document.getElementById("todayDescription").textContent = "Your mentor will prayerfully read what you shared and respond inside your course. We'll send you an email when their response is ready to read.";
    actions.forEach(action => setJourneyAction(action, "Waiting for Your Mentor", null));
    document.getElementById("lastCompleted").textContent = "Day 1";
    document.getElementById("daysRemaining").textContent = "39";
  } else if (mentorReplied) {
    document.body.classList.add("mentor-replied-state");
    document.getElementById("welcomeTitle").textContent = "Your Mentor Has Replied";
    document.getElementById("welcomeCopy").textContent = "Mike has responded to what you shared in Day 1.";
    document.getElementById("todayEyebrow").textContent = "Your Mentor Has Replied";
    document.getElementById("todayDay").textContent = "Day 1";
    document.getElementById("todayHeading").textContent = "Read your mentor’s response";
    document.getElementById("todayDescription").textContent = "Click the button below to read your mentor’s response alongside what you shared in Day 1. Day 2 will unlock after you have finished reading your mentor’s response.";
    actions.forEach(action => setJourneyAction(action, "Read Your Mentor’s Response", "day1.html"));
    document.getElementById("lastCompleted").textContent = "Day 1";
    document.getElementById("daysRemaining").textContent = "39";
  } else if (feedbackViewed) {
    document.getElementById("welcomeTitle").textContent = "Day 2 is ready.";
    document.getElementById("welcomeCopy").textContent = "You have read your mentor’s response to Day 1. The next step of your journey is now open.";
    document.getElementById("todayEyebrow").textContent = "Continue the Journey";
    document.getElementById("todayDay").textContent = "Day 2";
    document.getElementById("todayHeading").textContent = "Day 2 Unlocked";
    document.getElementById("todayDescription").textContent = "You have finished reading your mentor’s response. Day 2 is now open.";
    actions.forEach(action => setJourneyAction(action, "Begin Day 2", "day2.html"));
    document.getElementById("lastCompleted").textContent = "Day 1";
    document.getElementById("daysRemaining").textContent = "39";
  }
  document.getElementById("studyPace").textContent = "One study each day";
}
applyJourneyState();
buildPilgrimagePath();
setEstimatedCompletion();
setPrayerPrompt();
if (!brandNewStudent && !returningDayOneStudent && !waitingForMentor && !mentorReplied && !feedbackViewed) setDailyHero();
