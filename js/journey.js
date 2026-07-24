/*
  Project Emmaus — Dashboard (journey.js)
  ========================================
  Fully data-driven off course-data.js (EMMAUS_LESSONS). This file
  never needs to change to support a new day — add the day to
  EMMAUS_LESSONS in course-data.js and this logic picks it up
  automatically.

  How the "current card" is chosen:
    Walk the lessons in order. For the first lesson that is not yet
    'completed', show a card matching its exact status:
      no status yet + previous lesson completed -> "begin this lesson"
      in-progress                                -> "continue this lesson"
      submitted                                  -> "awaiting your mentor"
      mentor-replied                             -> "read your mentor's reply"
    If every existing lesson is 'completed', show a "coming soon" card
    for the next lesson if it's a content stub, or a course-complete
    message if there is no next lesson at all.
*/

const ORIENTATION_KEY = 'project-emmaus-path-orientation-complete-v1';
const hasOrientation = Boolean(localStorage.getItem(ORIENTATION_KEY));

const welcomeKicker = document.getElementById('welcomeKicker');
const welcomeTitle = document.getElementById('welcomeTitle');
const welcomeCopy = document.getElementById('welcomeCopy');
const todayEyebrow = document.getElementById('todayEyebrow');
const todayDay = document.getElementById('todayDay');
const todayHeading = document.getElementById('todayHeading');
const todayDescription = document.getElementById('todayDescription');
const todayAction = document.getElementById('todayAction');

function setCard({ kicker = 'Welcome Back', title, copy, eyebrow, day, heading, description, action, href }) {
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

function lessonHasSavedDraft(lesson) {
  const keys = emmausKeys(lesson.id);
  return Boolean(localStorage.getItem(keys.draft));
}

function renderCardForLesson(lesson, status, prevLesson) {
  const label = lesson.label;

  if (status === EMMAUS_STATUS.MENTOR_REPLIED) {
    setCard({
      title: 'Your mentor has replied.',
      copy: `Return to ${label} and read your mentor\u2019s response. The next study will unlock after you have viewed it.`,
      eyebrow: 'A Word From Your Mentor',
      day: label,
      heading: 'Your mentor\u2019s response is ready',
      description: `Open ${label} to read the response inside your lesson.`,
      action: 'Read Mentor Response',
      href: lesson.href
    });
    return;
  }

  if (status === EMMAUS_STATUS.SUBMITTED) {
    setCard({
      title: `Your ${label} study has been submitted.`,
      copy: 'Your responses are with your mentor. We will notify you when a response is ready inside your course.',
      eyebrow: 'Awaiting Your Mentor',
      day: label,
      heading: lesson.title,
      description: `Your ${label} responses are saved and read-only while your mentor prayerfully reviews them.`,
      action: `Review ${label}`,
      href: lesson.href
    });
    return;
  }

  if (status === EMMAUS_STATUS.IN_PROGRESS || lessonHasSavedDraft(lesson)) {
    setCard({
      title: 'Open your study and walk with Jesus.',
      copy: `Your ${label} work is saved. Continue where you left off when you are ready.`,
      eyebrow: 'Continue Your Study',
      day: label,
      heading: lesson.title,
      description: `Return to ${label} and continue from your saved place.`,
      action: `Continue ${label}`,
      href: lesson.href
    });
    return;
  }

  // No status yet for this lesson: either it's the very first lesson
  // (gated by orientation) or the previous lesson was just completed.
  const previousIsReady = !prevLesson || emmausGetLessonStatus(prevLesson.id) === EMMAUS_STATUS.COMPLETED;
  if (!previousIsReady) return; // caller will keep walking; nothing to show yet

  if (lesson.order === 0) {
    setCard({
      kicker: 'Welcome',
      title: 'Open your study and walk with Jesus.',
      copy: 'Your first study is ready. Begin by opening God\u2019s Word and receiving what Jesus Christ has done for you.',
      eyebrow: 'Begin the Journey',
      day: label,
      heading: lesson.title,
      description: `Begin ${label} of your forty-day journey.`,
      action: `Begin ${label}`,
      href: lesson.href
    });
    return;
  }

  // Unlocked but not yet started: show the "unlocked" interstitial if
  // this lesson has one, otherwise link straight to the lesson.
  const href = lesson.unlockHref || lesson.href;
  setCard({
    title: `${label} is ready.`,
    copy: `You have read your mentor\u2019s response to ${prevLesson ? prevLesson.label : 'the previous study'}. Continue into the next study when you are ready.`,
    eyebrow: 'Your Next Study',
    day: label,
    heading: lesson.unlockHref ? 'Your next study is unlocked' : lesson.title,
    description: lesson.unlockHref ? `${label} is ready for the next stage of your journey.` : `Begin ${label} when you are ready.`,
    action: lesson.unlockHref ? `View ${label} Unlock` : `Begin ${label}`,
    href
  });
}

function renderDashboard() {
  const lessons = emmausOrderedLessons();

  for (let i = 0; i < lessons.length; i += 1) {
    const lesson = lessons[i];
    const prevLesson = i > 0 ? lessons[i - 1] : null;
    const status = emmausGetLessonStatus(lesson.id);

    if (status === EMMAUS_STATUS.COMPLETED) continue; // move to next lesson

    if (lesson.isStub) {
      // Reached a lesson whose content isn't written yet. Only show
      // this if the lesson before it is actually done.
      const previousIsReady = !prevLesson || emmausGetLessonStatus(prevLesson.id) === EMMAUS_STATUS.COMPLETED;
      if (previousIsReady) {
        setCard({
          title: `${lesson.label} is coming soon.`,
          copy: 'You have completed every study currently available. The next lesson is being prepared.',
          eyebrow: 'More To Come',
          day: lesson.label,
          heading: 'Thank you for your faithfulness so far',
          description: 'We will let you know as soon as the next study is ready.',
          action: 'Return Home',
          href: 'index.html'
        });
      }
      return;
    }

    // Special-case the very first lesson: it's gated by orientation,
    // not by a previous lesson's completion.
    if (lesson.order === 0) {
      if (status) {
        renderCardForLesson(lesson, status, prevLesson);
        return;
      }
      if (lessonHasSavedDraft(lesson)) {
        renderCardForLesson(lesson, EMMAUS_STATUS.IN_PROGRESS, prevLesson);
        return;
      }
      if (hasOrientation) {
        renderCardForLesson(lesson, null, prevLesson);
        return;
      }
      // No orientation completed yet (e.g. fresh start, or all test
      // data was just cleared) — send the student to the orientation
      // walkthrough rather than leaving the page unchanged.
      setCard({
        kicker: 'Welcome',
        title: 'Let\u2019s begin.',
        copy: 'Take a moment to see what\u2019s ahead before you begin.',
        eyebrow: 'Start Here',
        day: 'Orientation',
        heading: 'A brief walkthrough before you begin',
        description: 'This short orientation prepares you for the forty-day journey ahead.',
        action: 'Begin Orientation',
        href: 'path.html'
      });
      return;
    }

    renderCardForLesson(lesson, status, prevLesson);
    return;
  }

  // Every lesson (including stubs) is completed.
  setCard({
    title: 'You have completed the journey.',
    copy: 'Thank you for walking through this study from beginning to end.',
    eyebrow: 'Journey Complete',
    day: 'Complete',
    heading: 'Well done',
    description: 'Every lesson in this course has been completed.',
    action: 'Return Home',
    href: 'index.html'
  });
}

renderDashboard();
