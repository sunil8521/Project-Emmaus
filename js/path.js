const ORIENTATION_KEY = "project-emmaus-path-orientation-complete-v1";
const beginDayOneButton = document.getElementById("beginDayOne");

if (beginDayOneButton) {
  beginDayOneButton.addEventListener("click", () => {
    localStorage.setItem(ORIENTATION_KEY, "true");
    window.location.href = "day1.html";
  });
}
