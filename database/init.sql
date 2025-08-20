-- =============================================
-- 数据库名称: memo
-- =============================================

CREATE DATABASE IF NOT EXISTS memo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE memo;

SET time_zone = '+00:00';

-- =============================================
-- 用户表
-- =============================================
CREATE TABLE users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '内部用户ID',
    uuid CHAR(36) NOT NULL COMMENT '对外用户UUID',
    username VARCHAR(20) NOT NULL COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '加密存储密码',
    created_at DATETIME DEFAULT NULL COMMENT '创建时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_uuid (uuid),
    UNIQUE KEY uk_username (username),
    INDEX idx_uuid (uuid),
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- =============================================
-- 笔记本表
-- =============================================
CREATE TABLE notebooks (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '内部笔记本ID',
    uuid CHAR(36) NOT NULL COMMENT '对外笔记本UUID',
    user_id INT UNSIGNED NOT NULL COMMENT '内部用户ID',
    name VARCHAR(20) NOT NULL COMMENT '笔记本名称',
    created_at DATETIME DEFAULT NULL COMMENT '创建时间',
    updated_at DATETIME DEFAULT NULL COMMENT '更新时间',
    deleted_at DATETIME DEFAULT NULL COMMENT '删除时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_uuid (uuid),
    INDEX idx_uuid (uuid),
    INDEX idx_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记本表';

-- =============================================
-- 笔记表
-- =============================================
CREATE TABLE notes (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '内部笔记ID',
    uuid CHAR(36) NOT NULL COMMENT '对外笔记UUID',
    user_id INT UNSIGNED NOT NULL COMMENT '内部用户ID',
    notebook_id INT UNSIGNED DEFAULT NULL COMMENT '内部笔记本ID，为空表示未分类',
    title VARCHAR(50) NOT NULL COMMENT '笔记标题',
    content LONGTEXT DEFAULT NULL COMMENT '笔记内容（Markdown格式）',
    created_at DATETIME DEFAULT NULL COMMENT '创建时间',
    updated_at DATETIME DEFAULT NULL COMMENT '更新时间',
    deleted_at DATETIME DEFAULT NULL COMMENT '删除时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_uuid (uuid),
    INDEX idx_uuid (uuid),
    INDEX idx_user_id (user_id),
    INDEX idx_notebook_id (notebook_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='笔记表';

-- =============================================
-- 笔记本软删除触发器
-- =============================================
DELIMITER $$
CREATE TRIGGER tr_notebook_soft_delete 
AFTER UPDATE ON notebooks
FOR EACH ROW
BEGIN
    -- 当笔记本被软删除时，自动取消相关笔记的关联
    IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
        UPDATE notes 
        SET notebook_id = NULL
        WHERE notebook_id = NEW.id AND deleted_at IS NULL;
    END IF;
END$$
DELIMITER ;

-- =============================================
-- 笔记插入触发器
-- =============================================
DELIMITER $$
CREATE TRIGGER tr_notes_insert_notebook_id 
BEFORE INSERT ON notes
FOR EACH ROW
BEGIN
    -- 当笔记插入时，如果notebook_id被设为0，则改为null
    IF NEW.notebook_id = 0 THEN
        SET NEW.notebook_id = NULL;
    END IF;
END$$
DELIMITER ;

-- =============================================
-- 笔记更新触发器
-- =============================================
DELIMITER $$
CREATE TRIGGER tr_notes_update_notebook_id 
BEFORE UPDATE ON notes
FOR EACH ROW
BEGIN
    -- 当笔记更新时，如果notebook_id被设为0，则改为null
    IF NEW.notebook_id = 0 THEN
        SET NEW.notebook_id = NULL;
    END IF;
END$$
DELIMITER ;