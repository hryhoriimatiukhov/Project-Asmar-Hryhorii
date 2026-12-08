PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS Users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin'))
);

CREATE TABLE IF NOT EXISTS Games (
    game_id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_name TEXT NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS Characters (
    character_id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    element TEXT NOT NULL,
    rarity INTEGER NOT NULL CHECK (rarity IN (4, 5)),
    weapon_type TEXT NOT NULL,
    image_path TEXT,

    FOREIGN KEY (game_id) REFERENCES Games(game_id)
        ON DELETE RESTRICT,
    UNIQUE (game_id, name)
);

CREATE TABLE IF NOT EXISTS Collections (
    collection_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    character_id INTEGER NOT NULL,
    level INTEGER NOT NULL DEFAULT 1
        CHECK (level BETWEEN 1 AND 90),
    status TEXT NOT NULL DEFAULT 'Not Started',

    FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE,
    FOREIGN KEY (character_id) REFERENCES Characters(character_id)
        ON DELETE CASCADE,
    UNIQUE (user_id, character_id)
);

COMMIT;