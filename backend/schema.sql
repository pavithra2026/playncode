-- PlayNCode database schema (MySQL / MariaDB, as shipped with XAMPP)
CREATE DATABASE IF NOT EXISTS playncode CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE playncode;

CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB;

-- Forgot password: one row per user. Codes and tokens are stored hashed.
CREATE TABLE IF NOT EXISTS password_resets (
    user_id           INT UNSIGNED PRIMARY KEY,
    code_hash         VARCHAR(255) NULL,
    code_expires_at   DATETIME     NOT NULL,
    attempts          INT UNSIGNED NOT NULL DEFAULT 0,
    token_hash        CHAR(64)     NULL,
    token_expires_at  DATETIME     NULL,
    sends             INT UNSIGNED NOT NULL DEFAULT 1,
    window_started_at DATETIME     NOT NULL,
    last_sent_at      DATETIME     NULL,
    CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Counters for login, register and reset-password limits (bucket = SHA-256 of action + who)
CREATE TABLE IF NOT EXISTS rate_limits (
    bucket            CHAR(64)     NOT NULL PRIMARY KEY,
    hits              INT UNSIGNED NOT NULL,
    window_started_at DATETIME     NOT NULL
) ENGINE=InnoDB;

-- lesson_no is the 1-based number the app's lesson lists send as "lesson_id"
CREATE TABLE IF NOT EXISTS lessons (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    language    VARCHAR(20)  NOT NULL,
    lesson_no   INT UNSIGNED NOT NULL,
    title       VARCHAR(150) NOT NULL,
    description VARCHAR(255) NOT NULL DEFAULT '',
    content     TEXT         NOT NULL,
    code_block  TEXT         NOT NULL,
    UNIQUE KEY uq_language_lesson (language, lesson_no)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quiz_questions (
    id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    lesson_id      INT UNSIGNED NOT NULL,
    sort_order     INT UNSIGNED NOT NULL DEFAULT 0,
    question       VARCHAR(500) NOT NULL,
    option_a       VARCHAR(255) NOT NULL,
    option_b       VARCHAR(255) NOT NULL,
    option_c       VARCHAR(255) NOT NULL,
    option_d       VARCHAR(255) NOT NULL,
    correct_option CHAR(1)      NOT NULL,
    CONSTRAINT fk_quiz_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS coding_questions (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    lesson_id       INT UNSIGNED NOT NULL,
    question        TEXT NOT NULL,
    starter_code    TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    CONSTRAINT fk_coding_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB;
