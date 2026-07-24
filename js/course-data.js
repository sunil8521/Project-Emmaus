/*
  Project Emmaus — Course Data Registry
  =====================================
  This file is the single source of truth for lesson order, titles,
  links, and reflection questions. journey.js (the dashboard),
  mentor-dashboard.html, and mentor-view.html all read from this file
  instead of hardcoding per-day logic.

  TO ADD A NEW DAY (e.g. Day 4 once its content is written):
    1. Add one object to the EMMAUS_LESSONS array below, following the
       same shape as the existing entries.
    2. Build the lesson's day-N.html page from the lesson template
       (see /docs handoff notes), using the SAME question ids you list
       here in `questions`.
    3. Nothing in journey.js, mentor-dashboard.html, or mentor.js needs
       to change. They will pick up the new day automatically.

  TO ADD A WHOLE NEW COURSE (30-50 courses total):
    Duplicate this file per course (e.g. course-data-course2.js) with
    its own EMMAUS_COURSE_ID and EMMAUS_LESSONS array, and point that
    course's pages at the matching file. Storage keys are namespaced by
    EMMAUS_COURSE_ID so multiple courses never collide in localStorage.
*/

const EMMAUS_COURSE_ID = 'freedom-through-the-gospel';
const EMMAUS_COURSE_TITLE = '40-Day Journey Into Gospel Growth and Freedom';
const EMMAUS_TOTAL_DAYS = 40;

const EMMAUS_LESSONS = [
  {
    id: 'introduction',
    order: 0,
    label: 'Introduction',
    title: 'Freedom Comes Through Dying, Not Through Trying Harder',
    href: 'introduction.html',
    questions: [
      { id: 'q1', kind: 'boolean', prompt: 'According to Romans 6:6–7' },
      { id: 'q2', kind: 'text', prompt: 'What do you most want to gain from this study?' },
      { id: 'q3', kind: 'fill-blank', prompt: 'Paul\u2019s answer to our struggle is not a new set of techniques for trying harder, but rather a ____ ____ that does not shift.' },
      { id: 'q4', kind: 'text', prompt: 'In your own words, what do you think Paul means when he says "our old self was crucified with Christ"?' },
      { id: 'q5', kind: 'boolean', prompt: 'This 40-day study promises that if you follow it carefully enough, you will reach a place where you no longer struggle with sin.' },
      {
        id: 'q6', kind: 'choice',
        prompt: 'According to what you have read so far, which of the following best describes what this 40-day journey offers?',
        choices: {
          a: 'A proven method for eliminating sinful habits through disciplined effort.',
          b: 'A motivational program for people who are ready to commit to serious change.',
          c: 'A deeper understanding of who you already are in Christ, and how to live from that truth.',
          d: 'A theological education designed primarily for people with seminary training.'
        }
      }
    ],
    respondTo: ['q2', 'q4', 'q6'],
    respondLabels: [
      'what you want to gain from this study',
      'your understanding of dying with Christ',
      'what you understood about this journey'
    ]
  },
  {
    id: 'day1',
    order: 1,
    label: 'Day 1',
    title: 'The Gospel Is Good News, Not Good Advice',
    href: 'day1.html',
    questions: [
      {
        id: 'q1', kind: 'choice',
        prompt: 'Paul says in 1 Corinthians 15:3 that he passed on the gospel "as of first importance." Based on what you know so far, which of the following comes closest to what he means?',
        choices: {
          a: 'The gospel is the most important message for unbelievers, but mature believers need to move on to deeper teaching.',
          b: 'The gospel is one of several equally important truths that Christians should hold in balance with one another.',
          c: 'The gospel is first in priority, first in rank, and first in power, the message that everything else in the Christian life depends on.',
          d: 'The gospel is primarily important as a summary of what Christians believe, rather than as a source of ongoing power for living.'
        }
      },
      {
        id: 'q2', kind: 'choice',
        prompt: 'When Paul says he passed on this message "as of first importance," what does he mean?',
        choices: {
          a: 'That this message is one of several equally important truths believers should know.',
          b: 'That this message is first in priority, first in rank, and first in power above everything else Paul taught.',
          c: 'That this message is mainly for new believers who have not yet moved on to deeper teaching.',
          d: 'That this message is important primarily for evangelism but less relevant for personal growth.'
        }
      },
      { id: 'q3', kind: 'fill-blank', prompt: 'According to 1 Corinthians 15:3–4, the gospel Paul received and passed on has two parts. Fill in both.' },
      {
        id: 'q4', kind: 'choice',
        prompt: 'Which of the following best describes how Paul treats the gospel in Romans 1:16 and Romans 16:25?',
        choices: {
          a: 'As a starting point for new believers that mature Christians eventually move beyond.',
          b: 'As one important truth among many that believers should hold in balance.',
          c: 'As the ongoing power of God that stabilizes, strengthens, and establishes believers.',
          d: 'As a message primarily useful for evangelism rather than personal transformation.'
        }
      },
      { id: 'q5', kind: 'text', prompt: 'In your own words, write out the gospel in two sentences based on what you have read in 1 Corinthians 15:3–4. Then add one sentence about why getting this clear matters for your own life or for someone you are hoping to help.' }
    ],
    respondTo: ['q1', 'q4', 'q5'],
    respondLabels: [
      'your understanding of the gospel\u2019s priority',
      'how the gospel sustains believers',
      'your own words on the gospel'
    ]
  },
  {
    id: 'day2',
    order: 2,
    label: 'Day 2',
    title: 'The Gospel Gives Life',
    href: 'day2.html',
    unlockHref: 'day2-unlocked.html',
    questions: [
      {
        id: 'q1', kind: 'choice',
        prompt: 'According to Ephesians 2:1–3, what was the fundamental problem with humanity before Christ?',
        choices: {
          a: 'We were spiritually dead, under enemy influence, and under God\u2019s righteous judgment.',
          b: 'We lacked moral guidance and needed clearer instruction from God.',
          c: 'We were spiritually weak but still capable of turning toward God on our own.',
          d: 'We were created good but gradually corrupted by poor choices over time.'
        }
      },
      { id: 'q2', kind: 'fill-blank', prompt: 'Jesus told Nicodemus that "flesh gives birth to flesh, but the ____ gives birth to spirit."' },
      {
        id: 'q3', kind: 'choice',
        prompt: 'According to this lesson, how does ongoing spiritual growth actually happen?',
        choices: {
          a: 'By moving past the gospel into deeper doctrinal study.',
          b: 'By developing stronger habits of prayer and self-discipline.',
          c: 'By finding accountability partners who will keep us on track.',
          d: 'By learning to apply the gospel more widely to every area of life.'
        }
      },
      { id: 'q4', kind: 'text', prompt: 'You have seen that the gospel is the power of God. In what area of your life are you longing to see His power at work, and what changes are you asking Him to bring?' }
    ],
    respondTo: ['q1', 'q3', 'q4'],
    respondLabels: [
      'your understanding of the fall',
      'how spiritual growth happens',
      'your personal reflection'
    ]
  },
  {
    id: 'day3',
    order: 3,
    label: 'Day 3',
    title: "Justified: God's Final Verdict, Not His Opening Offer",
    href: 'day3.html',
    questions: [
      { id: 'q1', kind: 'boolean', prompt: 'Justification means God looked at your life and determined you were good enough to be declared righteous.' },
      {
        id: 'q2', kind: 'choice',
        prompt: 'When Paul says righteousness comes "apart from the law," he means:',
        choices: {
          a: 'God lowered His standards so that ordinary obedience would be enough.',
          b: 'The righteousness we need comes through faith in Christ, not through our own rule-keeping.',
          c: 'The Old Testament law is no longer relevant to the Christian life.',
          d: 'God grades on a curve, accounting for our sincere effort.'
        }
      },
      { id: 'q3', kind: 'fill-blank', prompt: 'According to Romans 3:24, we are justified ____ by His grace.' },
      {
        id: 'q4', kind: 'choice',
        prompt: 'How does the cross satisfy both God\'s justice and His grace at the same time?',
        choices: {
          a: 'God decided mercy was more important than justice and set the penalty aside.',
          b: 'Christ\u2019s perfect life earned enough credit to balance out humanity\u2019s sin.',
          c: 'God\u2019s standards were adjusted to account for human weakness.',
          d: 'Christ absorbed the full punishment for sin so that God\u2019s justice was satisfied and sinners could go free.'
        }
      },
      { id: 'q5', kind: 'text', prompt: 'Where in your life do you most need to stop living as though you are on probation with God, and what would it look like to rest in His final verdict instead?' }
    ],
    respondTo: ['q1', 'q4', 'q5'],
    respondLabels: [
      'your understanding of justification',
      'the gospel truth you identified',
      'your personal reflection'
    ],
    suggestedScripture: {
      q1: 'Romans 3:21–26; 2 Corinthians 5:21',
      q4: 'Romans 5:1–2; Ephesians 2:8–9',
      q5: 'Romans 8:1; Hebrews 10:19–23'
    }
  },
  {
    id: 'day4',
    order: 4,
    label: 'Day 4',
    title: 'Peace with God: The War Is Over',
    href: 'day4.html',
    questions: [
      {
        id: 'q1', kind: 'choice',
        prompt: 'According to Romans 5:1, when does a believer have peace with God?',
        choices: {
          a: 'Immediately upon being justified through faith in Christ',
          b: 'After demonstrating consistent obedience over time',
          c: 'Once they have confessed every known sin',
          d: 'When they feel spiritually close enough to God to be certain of it'
        }
      },
      { id: 'q2', kind: 'boolean', prompt: 'Peace with God is something believers gradually earn as they mature in obedience and consistency.' },
      { id: 'q3', kind: 'fill-blank', prompt: 'Romans 5:2 says that through Christ we have gained ____ by faith into this grace in which we now stand.' },
      {
        id: 'q4', kind: 'choice',
        prompt: 'According to Romans 5:3\u20135, why can believers glory in their sufferings?',
        choices: {
          a: 'Because suffering proves they are spiritually strong enough to handle difficulty',
          b: 'Because God promises to remove all suffering once faith is mature enough',
          c: 'Because enduring suffering earns greater standing before God',
          d: 'Because suffering, when met with peace with God, produces perseverance, character, and hope'
        }
      },
      { id: 'q5', kind: 'text', prompt: 'When anxiety, guilt, or fear whisper that you\u2019re far from God, how does remembering your peace with Him, secured by Christ and active right now, change how you respond?' }
    ],
    respondTo: ['q1', 'q4', 'q5'],
    respondLabels: [
      'when your peace with God begins',
      'how you understand suffering and peace',
      'your personal reflection'
    ]
  },
  {
    id: 'day5',
    order: 5,
    label: 'Day 5',
    title: 'Day 5 lesson content is not yet written',
    href: 'day5-unlocked.html',
    isStub: true,
    questions: [],
    respondTo: []
  }
  // Days 5-40: add entries here as content is written, following the
  // same shape as day1-day3 above.
];

/* ---------- Lookup helpers ---------- */

function emmausGetLessonById(lessonId) {
  return EMMAUS_LESSONS.find(l => l.id === lessonId) || null;
}

function emmausGetLessonByOrder(order) {
  return EMMAUS_LESSONS.find(l => l.order === order) || null;
}

function emmausGetNextLesson(lessonId) {
  const current = emmausGetLessonById(lessonId);
  if (!current) return null;
  return emmausGetLessonByOrder(current.order + 1);
}

function emmausGetPrevLesson(lessonId) {
  const current = emmausGetLessonById(lessonId);
  if (!current) return null;
  return emmausGetLessonByOrder(current.order - 1);
}

function emmausOrderedLessons() {
  return [...EMMAUS_LESSONS].sort((a, b) => a.order - b.order);
}

/* ---------- Storage key generation ----------
   All keys are namespaced by course id + lesson id, so this same
   pattern is safe to reuse across 30-50 different courses without
   collisions in localStorage.

   NOTE ON EXISTING KEYS: introduction/day1/day2/day3 already had
   hand-written keys in production (e.g. 'project-emmaus-day-1-v1').
   To avoid breaking already-saved student data, the generators below
   reproduce those exact existing strings for those four lessons and
   only use the new generic pattern going forward for day4 onward.
*/

const EMMAUS_LEGACY_KEYS = {
  introduction: {
    draft: 'project-emmaus-introduction-v3',
    submission: 'project-emmaus-introduction-submission-v1',
    mentorResponse: 'project-emmaus-introduction-mentor-response-v1',
    status: 'project-emmaus-introduction-status-v1',
    studentReply: 'project-emmaus-introduction-student-reply-v1',
    interactions: 'project-emmaus-introduction-pastoral-interactions-v1',
    mentorDraft: 'project-emmaus-mentor-view-introduction-v1'
  },
  day1: {
    draft: 'project-emmaus-day-1-v1',
    submission: 'project-emmaus-day-1-submission-v1',
    mentorResponse: 'project-emmaus-day-1-mentor-response-v1',
    status: 'project-emmaus-day-1-status-v1',
    studentReply: 'project-emmaus-day-1-student-reply-v1',
    interactions: 'project-emmaus-day-1-pastoral-interactions-v1',
    mentorDraft: 'project-emmaus-mentor-view-day1-v1'
  },
  day2: {
    draft: 'project-emmaus-day-2-v3',
    submission: 'project-emmaus-day-2-submission-v1',
    mentorResponse: 'project-emmaus-day-2-mentor-response-v1',
    status: 'project-emmaus-day-2-status-v1',
    studentReply: 'project-emmaus-day-2-student-reply-v1',
    interactions: 'project-emmaus-day-2-pastoral-interactions-v1',
    mentorDraft: 'project-emmaus-mentor-view-day2-v1'
  },
  day3: {
    draft: 'project-emmaus-day-3-v1',
    submission: 'project-emmaus-day-3-submission-v1',
    mentorResponse: 'project-emmaus-day-3-mentor-response-v1',
    status: 'project-emmaus-day-3-status-v1',
    studentReply: 'project-emmaus-day-3-student-reply-v1',
    interactions: 'project-emmaus-day-3-pastoral-interactions-v1',
    mentorDraft: 'project-emmaus-mentor-view-day3-v1'
  }
};

function emmausKeys(lessonId) {
  if (EMMAUS_LEGACY_KEYS[lessonId]) return EMMAUS_LEGACY_KEYS[lessonId];
  const base = `project-emmaus-${EMMAUS_COURSE_ID}-${lessonId}`;
  return {
    draft: `${base}-draft-v1`,
    submission: `${base}-submission-v1`,
    mentorResponse: `${base}-mentor-response-v1`,
    status: `${base}-status-v1`,
    studentReply: `${base}-student-reply-v1`,
    interactions: `${base}-pastoral-interactions-v1`,
    mentorDraft: `${base}-mentor-draft-v1`
  };
}

/*
  Per-lesson status values (stored under keys().status), replacing the
  old single shared "journey status" magic string:
    'in-progress'      -> draft saved, not yet submitted
    'submitted'        -> submitted, awaiting mentor
    'mentor-replied'   -> mentor has responded, student has not read it yet
    'completed'        -> student has read the mentor's response; next
                           lesson is unlocked
  Each lesson tracks its own status independently, so a bug in one
  lesson's key can never affect another lesson's dashboard state again.
*/
const EMMAUS_STATUS = {
  IN_PROGRESS: 'in-progress',
  SUBMITTED: 'submitted',
  MENTOR_REPLIED: 'mentor-replied',
  COMPLETED: 'completed'
};

function emmausGetLessonStatus(lessonId) {
  const keys = emmausKeys(lessonId);
  return localStorage.getItem(keys.status) || null;
}

function emmausSetLessonStatus(lessonId, status) {
  const keys = emmausKeys(lessonId);
  localStorage.setItem(keys.status, status);
}

/* Returns all lessons currently awaiting a mentor response, in course
   order. Used by mentor-dashboard.html to show pending submissions,
   and by mentor-view.html as a fallback if no ?lesson= is given. */
function emmausPendingLessons() {
  return emmausOrderedLessons().filter(lesson => {
    if (lesson.isStub) return false;
    return emmausGetLessonStatus(lesson.id) === EMMAUS_STATUS.SUBMITTED;
  });
}
