PRAGMA foreign_keys=ON;
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN('student','teacher')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE subjects(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);
CREATE TABLE lessons(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id INTEGER NOT NULL REFERENCES topics(id)ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE student_progress(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id INTEGER NOT NULL REFERENCES lessons(id)ON DELETE CASCADE,
    completed BOOLEAN DEFAULT 0,
    completed_at DATETIME
);
CREATE TABLE ai_chat_history(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    lesson_id INTEGER REFERENCES lessons(id),
    prompt TEXT,
    response TEXT, 
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
