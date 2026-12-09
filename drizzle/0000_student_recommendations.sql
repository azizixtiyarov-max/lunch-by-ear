CREATE TABLE recommendations (
    id TEXT PRIMARY KEY NOT NULL,
    dish TEXT NOT NULL,
    chinese_name TEXT NOT NULL DEFAULT '',
    shop TEXT NOT NULL,
    directions TEXT NOT NULL,
    price_fen INTEGER NOT NULL CHECK (price_fen BETWEEN 1 AND 2499),
    paid_on TEXT NOT NULL,
    student_tip TEXT NOT NULL,
    sound_note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'archived')),
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
