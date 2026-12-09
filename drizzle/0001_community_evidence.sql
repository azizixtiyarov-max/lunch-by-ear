-- Expand the recommendation inbox while preserving every existing submission.
ALTER TABLE recommendations RENAME TO recommendations_legacy;
CREATE TABLE recommendations (
    id TEXT PRIMARY KEY NOT NULL,
    dish TEXT NOT NULL,
    chinese_name TEXT NOT NULL DEFAULT '',
    shop TEXT NOT NULL,
    directions TEXT NOT NULL,
    price_fen INTEGER NOT NULL CHECK (price_fen BETWEEN 1 AND 100000),
    paid_on TEXT NOT NULL,
    student_tip TEXT NOT NULL,
    sound_note TEXT NOT NULL DEFAULT '',
    diners INTEGER NOT NULL DEFAULT 1 CHECK (diners BETWEEN 1 AND 20),
    meal_id TEXT NOT NULL DEFAULT '',
    place_id TEXT NOT NULL DEFAULT '',
    credit TEXT NOT NULL DEFAULT '',
    photo TEXT NOT NULL DEFAULT '',
    photo_kind TEXT NOT NULL DEFAULT 'food' CHECK (photo_kind IN ('food','storefront','menu')),
    photo_consent INTEGER NOT NULL DEFAULT 0 CHECK (photo_consent IN (0,1)),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'archived')),
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO recommendations (id,dish,chinese_name,shop,directions,price_fen,paid_on,student_tip,sound_note,status,submitted_at)
SELECT id,dish,chinese_name,shop,directions,price_fen,paid_on,student_tip,sound_note,status,submitted_at FROM recommendations_legacy;
DROP TABLE recommendations_legacy;
CREATE INDEX recommendations_public ON recommendations(status,paid_on DESC);
CREATE TABLE listing_reports (
    id TEXT PRIMARY KEY NOT NULL,
    place_id TEXT NOT NULL,
    detail TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved','archived')),
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
