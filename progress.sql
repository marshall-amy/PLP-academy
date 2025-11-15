SELECT s.name AS subject,
COUNT(l.id)AS total_lessons,
SUM(CASE WHEN sp.completed=1 THEN 1 ELSE 0 END)AS completed_lessons
FROM subjects s
JOIN topics t ON t.subject_id=s.id
JOIN lessons l ON l.topic_id=t.id
LEFT JOIN student_progress sp ON sp.lesson_id=l.id
AND sp.student_id=?
GROUP BY s.id;
