# Student Lesson Copy Email

## Files

- `student-lesson-copy.html` is the production-ready email template.
- `../email-preview.html` is a browser preview using sample Jody data.

## Template fields

- `{{student_first_name}}`
- `{{course_title}}`
- `{{lesson_day}}`
- `{{lesson_title}}`
- `{{submission_date}}`
- `{{academy_url}}`

The `responses` collection contains:

- `number`
- `question`
- `answer`
- optional `feedback_heading`
- optional `feedback`

The template uses table-based layout and inline styles for broad email-client compatibility.
