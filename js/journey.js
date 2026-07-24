
const TOTAL_DAYS = 40;
const JOURNEY_STATUS_KEY = 'project-emmaus-journey-status-v1';
const DAY1_SUBMISSION_KEY = 'project-emmaus-day-1-submission-v1';
const DAY1_DRAFT_KEY = 'project-emmaus-day-1-v1';
const DAY2_SUBMISSION_KEY = 'project-emmaus-day-2-submission-v1';
const DAY2_DRAFT_KEY = 'project-emmaus-day-2-v2';
const DAY3_SUBMISSION_KEY = 'project-emmaus-day-3-submission-v1';
const DAY3_DRAFT_KEY = 'project-emmaus-day-3-v1';
const DAY3_MENTOR_RESPONSE_KEY = 'project-emmaus-day-3-mentor-response-v1';
const DAY3_MENTOR_STATUS_KEY = 'project-emmaus-day-3-mentor-status-v1';
const ORIENTATION_KEY = 'project-emmaus-path-orientation-complete-v1';

const journeyStatus = localStorage.getItem(JOURNEY_STATUS_KEY);
const hasDay1Submission = Boolean(localStorage.getItem(DAY1_SUBMISSION_KEY));
const hasDay1Draft = Boolean(localStorage.getItem(DAY1_DRAFT_KEY));
const hasDay2Submission = Boolean(localStorage.getItem(DAY2_SUBMISSION_KEY));
const hasDay2Draft = Boolean(localStorage.getItem(DAY2_DRAFT_KEY));
const hasDay3Submission = Boolean(localStorage.getItem(DAY3_SUBMISSION_KEY));
const hasDay3Draft = Boolean(localStorage.getItem(DAY3_DRAFT_KEY));
const hasDay3MentorResponse = Boolean(localStorage.getItem(DAY3_MENTOR_RESPONSE_KEY));
const day3MentorStatus = localStorage.getItem(DAY3_MENTOR_STATUS_KEY);
const hasOrientation = Boolean(localStorage.getItem(ORIENTATION_KEY));

const welcomeKicker = document.getElementById('welcomeKicker');
const welcomeTitle = document.getElementById('welcomeTitle');
const welcomeCopy = document.getElementById('welcomeCopy');
const todayEyebrow = document.getElementById('todayEyebrow');
const todayDay = document.getElementById('todayDay');
const todayHeading = document.getElementById('todayHeading');
const todayDescription = document.getElementById('todayDescription');
const todayAction = document.getElementById('todayAction');

function setCard({ kicker='Welcome Back', title, copy, eyebrow, day, heading, description, action, href }) {
  welcomeKicker.textContent = kicker;
  welcomeTitle.textContent = title;
  welcomeCopy.textContent = copy;
  todayEyebrow.textContent = eyebrow;
  todayDay.textContent = day;
  todayHeading.textContent = heading;
  todayDescription.textContent = description;
  todayAction.textContent = action;
  todayAction.href = href;
}

if (journeyStatus === 'day3-feedback-viewed') {
  setCard({
    title: 'Day 4 is ready.',
    copy: 'You have read your mentor’s response to Day 3. Continue into the next study when you are ready.',
    eyebrow: 'Your Next Study',
    day: 'Day 4',
    heading: 'Your next study is unlocked',
    description: 'Day 4 is ready for the next stage of your journey.',
    action: 'View Day 4 Unlock',
    href: 'day4-unlocked.html'
  });
} else if (hasDay3MentorResponse || day3MentorStatus === 'response-shared' || journeyStatus === 'day3-mentor-replied') {
  setCard({
    title: 'Your mentor has replied.',
    copy: 'Return to Day 3 and read your mentor’s response. Day 4 will unlock after you have viewed it.',
    eyebrow: 'A Word From Your Mentor',
    day: 'Day 3',
    heading: 'Your mentor’s response is ready',
    description: 'Open Day 3 to read the response and Living Margin notes inside your lesson.',
    action: 'Read Mentor Response',
    href: 'day3.html'
  });
} else if (hasDay3Submission || journeyStatus === 'day3-waiting-for-mentor') {
  setCard({
    title: 'Your Day 3 study has been submitted.',
    copy: 'Your responses are with your mentor. We will notify you when a response is ready inside your course.',
    eyebrow: 'Awaiting Your Mentor',
    day: 'Day 3',
    heading: "Justified: God's Final Verdict, Not His Opening Offer",
    description: 'Your Day 3 responses are saved and read-only while your mentor prayerfully reviews them.',
    action: 'Review Day 3',
    href: 'day3.html'
  });
} else if (hasDay3Draft || journeyStatus === 'day3-in-progress') {
  setCard({
    title: 'Open your study and walk with Jesus.',
    copy: 'Your Day 3 work is saved. Continue where you left off when you are ready.',
    eyebrow: 'Continue Your Study',
    day: 'Day 3',
    heading: "Justified: God's Final Verdict, Not His Opening Offer",
    description: 'Return to Day 3 and continue from your saved place.',
    action: 'Continue Day 3',
    href: 'day3.html'
  });
} else if (hasDay2Submission || journeyStatus === 'day2-waiting-for-mentor') {
  setCard({
    title: 'Your Day 2 study has been submitted.',
    copy: 'Your responses are with your mentor. We will notify you when a response is ready inside your course.',
    eyebrow: 'Awaiting Your Mentor',
    day: 'Day 2',
    heading: 'The Gospel Gives Life',
    description: 'Your Day 2 responses are saved and read-only while your mentor prayerfully reviews them.',
    action: 'Review Day 2',
    href: 'day2.html'
  });
} else if (hasDay2Draft || journeyStatus === 'day2-in-progress') {
  setCard({
    title: 'Open your study and walk with Jesus.',
    copy: 'Your Day 2 work is saved. Continue where you left off when you are ready.',
    eyebrow: 'Continue Your Study',
    day: 'Day 2',
    heading: 'The Gospel Gives Life',
    description: 'Return to Day 2 and continue from your saved place.',
    action: 'Continue Day 2',
    href: 'day2.html'
  });
} else if (journeyStatus === 'mentor-feedback-viewed') {
  setCard({
    title: 'Day 2 is ready.',
    copy: 'You have read your mentor’s response to Day 1. Continue into the next study when you are ready.',
    eyebrow: 'Your Next Study',
    day: 'Day 2',
    heading: 'The Gospel Gives Life',
    description: 'Begin Day 2 and consider how the gospel gives life to those who were spiritually dead.',
    action: 'View Day 2 Unlock',
    href: 'day2-unlocked.html'
  });
} else if (journeyStatus === 'mentor-replied') {
  setCard({
    title: 'Your mentor has replied.',
    copy: 'Return to Day 1 and read your mentor’s response. Day 2 will unlock after you have viewed it.',
    eyebrow: 'A Word From Your Mentor',
    day: 'Day 1',
    heading: 'Your mentor’s response is ready',
    description: 'Open Day 1 to read the response inside your lesson.',
    action: 'Read Mentor Response',
    href: 'day1.html'
  });
} else if (hasDay1Submission || journeyStatus === 'waiting-for-mentor') {
  setCard({
    title: 'Your Day 1 study has been submitted.',
    copy: 'Your responses are with your mentor. We will notify you when a response is ready inside your course.',
    eyebrow: 'Awaiting Your Mentor',
    day: 'Day 1',
    heading: 'The Gospel Is Good News, Not Good Advice',
    description: 'Your Day 1 responses are saved and read-only while your mentor prayerfully reviews them.',
    action: 'Review Day 1',
    href: 'day1.html'
  });
} else if (hasDay1Draft || journeyStatus === 'day1-in-progress') {
  setCard({
    title: 'Open your study and walk with Jesus.',
    copy: 'Your Day 1 work is saved. Continue where you left off when you are ready.',
    eyebrow: 'Continue Your Study',
    day: 'Day 1',
    heading: 'The Gospel Is Good News, Not Good Advice',
    description: 'Return to Day 1 and continue from your saved place.',
    action: 'Continue Day 1',
    href: 'day1.html'
  });
} else if (hasOrientation) {
  setCard({
    kicker: 'Welcome',
    title: 'Open your study and walk with Jesus.',
    copy: 'Your first study is ready. Begin by opening God’s Word and receiving what Jesus Christ has done for you.',
    eyebrow: 'Begin the Journey',
    day: 'Day 1',
    heading: 'The Gospel Is Good News, Not Good Advice',
    description: 'Begin Day 1 of your forty-day journey.',
    action: 'Begin Day 1',
    href: 'day1.html'
  });
}
