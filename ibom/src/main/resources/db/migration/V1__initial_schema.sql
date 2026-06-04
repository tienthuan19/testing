CREATE DATABASE IF NOT EXISTS ibom;
USE ibom;

-- MASTER TABLES FIRST
CREATE TABLE master_languages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE master_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- USERS
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('MEMBER','MANAGER','ADMIN') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- PROFILE (1-N)
CREATE TABLE profile (
    id CHAR(36) NOT NULL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    profilename VARCHAR(255) NOT NULL,
    firstname VARCHAR(255) NOT NULL,
    lastname VARCHAR(255) NOT NULL,
    years_of_experience INT NOT NULL,
    characteristic_description TEXT,
    technical_description TEXT,
    has_previewed BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_user 
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- EDUCATION
CREATE TABLE educations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id CHAR(36) NOT NULL,
    school_name VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    field_of_study VARCHAR(255) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    start_date DATE,
    end_date DATE,
    CONSTRAINT fk_education_profile 
        FOREIGN KEY (profile_id) REFERENCES profile(id) ON DELETE CASCADE
);

-- LANGUAGE
CREATE TABLE profile_languages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id CHAR(36) NOT NULL,
    language_id BIGINT NOT NULL,
    level ENUM('BEGINNER','INTERMEDIATE','UPPERINTERMEDIATE','ADVANCED','NATIVE') NOT NULL,
    CONSTRAINT fk_language_profile 
        FOREIGN KEY (profile_id) REFERENCES profile(id) ON DELETE CASCADE,
    CONSTRAINT fk_language_master 
        FOREIGN KEY (language_id) REFERENCES master_languages(id)
);

-- SKILL
CREATE TABLE profile_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id CHAR(36) NOT NULL,
    skill_id BIGINT NOT NULL,
    experience_years INT NOT NULL,
    last_used VARCHAR(100) NOT NULL,
    CONSTRAINT fk_skill_profile 
        FOREIGN KEY (profile_id) REFERENCES profile(id) ON DELETE CASCADE,
    CONSTRAINT fk_skill_master 
        FOREIGN KEY (skill_id) REFERENCES master_skills(id)
);

-- PROJECT
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id CHAR(36) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    start_date DATE,
    end_date DATE,
    position VARCHAR(255) NOT NULL,
    team_size INT,
    responsibilities TEXT,
    technologies_used TEXT,
    CONSTRAINT fk_project_profile 
        FOREIGN KEY (profile_id) REFERENCES profile(id) ON DELETE CASCADE
);

-- CERTIFICATES
CREATE TABLE certificates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id CHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NOT NULL,
    date_obtained DATE,
    expiration_date DATE,
    CONSTRAINT fk_certificate_profile 
        FOREIGN KEY (profile_id) REFERENCES profile(id) ON DELETE CASCADE
);

CREATE TABLE refresh_token (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expiry_date DATETIME NOT NULL,

    CONSTRAINT fk_rt_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- PASSWORD RESET TOKENS
CREATE TABLE password_reset_token (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255),
    code VARCHAR(255),
    verified BOOLEAN,
    expiry_date DATETIME,
    created_at DATETIME
);



