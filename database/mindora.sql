
-- 1. USERS TABLE
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. GAME LEVELS TABLE
CREATE TABLE game_levels (
    level_id SERIAL PRIMARY KEY,
    level_number INTEGER UNIQUE NOT NULL,
    level_name VARCHAR(100) NOT NULL,
    total_puzzles INTEGER DEFAULT 10,
    is_active BOOLEAN DEFAULT TRUE
);

-- 3. GAME ATTEMPTS TABLE
CREATE TABLE game_attempts (
    attempt_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    level_id INTEGER NOT NULL,
    score INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    time_taken INTEGER DEFAULT 0,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (level_id)
        REFERENCES game_levels(level_id)
);

-- 4. USER LEVEL PROGRESS TABLE
CREATE TABLE user_level_progress (
    progress_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    level_id INTEGER NOT NULL,
    is_unlocked BOOLEAN DEFAULT FALSE,
    is_completed BOOLEAN DEFAULT FALSE,
    highest_score INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (level_id)
        REFERENCES game_levels(level_id),

    UNIQUE(user_id, level_id)
);

-- Insert game levels
INSERT INTO game_levels
(level_number, level_name, total_puzzles)
VALUES
(1, 'Level 1', 10),
(2, 'Level 2', 10),
(3, 'Level 3', 10);
