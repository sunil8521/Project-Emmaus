const COURSE_DAY_COUNT = 40;
const COMPLETION_LIBRARY = [
  {
    heading: "Rest in His Faithfulness",
    verse: "“May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.”",
    reference: "Romans 15:13 (NIV)"
  },
  {
    heading: "May He Establish Your Heart",
    verse: "“May the Lord direct your hearts into God’s love and Christ’s perseverance.”",
    reference: "2 Thessalonians 3:5 (NIV)"
  },
  {
    heading: "He Is Able to Keep You",
    verse: "“To him who is able to keep you from stumbling and to present you before his glorious presence without fault and with great joy.”",
    reference: "Jude 24 (NIV)"
  },
  {
    heading: "Grace and Peace Be Yours",
    verse: "“Grace and peace be yours in abundance through the knowledge of God and of Jesus our Lord.”",
    reference: "2 Peter 1:2 (NIV)"
  },
  {
    heading: "May He Strengthen You",
    verse: "“I pray that out of his glorious riches he may strengthen you with power through his Spirit in your inner being.”",
    reference: "Ephesians 3:16 (NIV)"
  }
];

function setExpectedCompletion() {
  const target = document.getElementById("completionDate");
  if (!target) return;
  const completion = new Date();
  completion.setHours(12, 0, 0, 0);
  completion.setDate(completion.getDate() + COURSE_DAY_COUNT);
  target.textContent = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(completion);
}

function setBenediction() {
  const entry = COMPLETION_LIBRARY[0];
  document.getElementById("benedictionHeading").textContent = entry.heading;
  document.getElementById("benedictionVerse").textContent = entry.verse;
  document.getElementById("benedictionReference").textContent = entry.reference;
}

setExpectedCompletion();
setBenediction();
