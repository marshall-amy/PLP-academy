INSERT INTO subjects(names)VALUES('Maths'),('English'),('Science');
--Maths topics
INSERT INTO topics(subject_id,title,description)VALUES
((SELECT id FROM subjects WHERE name='Maths'),'Numbers & counting','Basics of numbers and counting'),
((SELECT id FROM subjects WHERE name='Maths'),'Addition & Subtraction','Intro to + and -'),
((SELECT id FROM subjects WHERE name='Maths'),'Shapes & Patterns','Identify shapes and simple patterns');

--English topics
INSERT INTO topics(subject_id,title,description)VALUES
((SELECT id FROM subjects WHERE name='English'),'Alphabet & phonic','Letter and sounds'),
((SELECT id FROM subjects WHERE name='English'),'Simple sentences','Reading and making simple sentences'),
((SELECT id FROM subjects WHERE name='English'),'Rhymes & Vocabulary','Rhyming words and new vocabulary');

--Science topics
INSERT INTO topics(subject_id,title,description)VALUES
((SELECT id FROM subjects WHERE name='Science'),'Our Body','Basics body parts and functions'),
((SELECT id FROM subjects WHERE name='Science'),'Plants & Animals','Basic living things'),
((SELECT id FROM subjects WHERE name='Science'),'Weather & seasons','Sun,rain,seasons');
