(() => {
  const resetButton = document.getElementById('resetLesson');
  if (!resetButton) return;

  // Keep the prototype reset available even when the lesson is in mentor-review mode.
  resetButton.hidden = false;
  resetButton.style.setProperty('display', 'inline-flex', 'important');

  resetButton.addEventListener('click', () => {
    const confirmed = window.confirm(
      'Reset the Project Emmaus prototype?\n\n' +
      'This will clear the student answers, mentor responses, journey progress, and Day 2 unlock so the next person begins with a blank slate.'
    );

    if (!confirmed) return;

    try {
      // Clear every saved Project Emmaus state so the next visitor begins as a brand-new student.
      const projectKeys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && (key.startsWith('project-emmaus-') || key.startsWith('emmaus-'))) {
          projectKeys.push(key);
        }
      }
      projectKeys.forEach(key => localStorage.removeItem(key));
      sessionStorage.clear();
    } catch (error) {
      console.error('Unable to clear saved prototype data:', error);
    }

    window.location.replace(`index.html?reset=${Date.now()}`);
  });
})();
