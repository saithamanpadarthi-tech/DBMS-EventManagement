-- MySQL equivalent of the RBAC update if you switch the backend datasource to MySQL.
-- Roles: 1 = Admin, 2 = Event Organizer, 3 = Participant/User
-- Status: 0 = Pending approval, 1 = Active, 2 = Blocked

CREATE TABLE IF NOT EXISTS roles (
    role BIGINT PRIMARY KEY,
    rolename VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO roles (role, rolename) VALUES
    (1, 'Admin'),
    (2, 'Event Organizer'),
    (3, 'Participant/User')
ON DUPLICATE KEY UPDATE rolename = VALUES(rolename);

ALTER TABLE users ADD COLUMN IF NOT EXISTS role INT NOT NULL DEFAULT 3;
ALTER TABLE users ADD COLUMN IF NOT EXISTS status INT NOT NULL DEFAULT 1;

UPDATE users SET role = 3 WHERE role NOT IN (1, 2, 3);
UPDATE users SET status = 1 WHERE status NOT IN (0, 1, 2);

CREATE TABLE IF NOT EXISTS menus (
    mid BIGINT PRIMARY KEY,
    icon VARCHAR(255),
    menu VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS rolemapping (
    role BIGINT NOT NULL,
    mid BIGINT NOT NULL,
    PRIMARY KEY (role, mid)
);

INSERT INTO menus (mid, icon, menu) VALUES
    (1, 'dashboard.png', 'Dashboard'),
    (2, 'usermanager.png', 'User Management'),
    (3, 'taskmanager.png', 'Event Management'),
    (4, 'dashboard.png', 'Analytics'),
    (5, 'mytask.png', 'Calendar'),
    (6, 'myprofile.png', 'Profile'),
    (7, 'email.png', 'Notifications')
ON DUPLICATE KEY UPDATE icon = VALUES(icon), menu = VALUES(menu);

INSERT IGNORE INTO rolemapping (role, mid) VALUES
    (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7),
    (2, 1), (2, 3), (2, 5), (2, 6), (2, 7),
    (3, 1), (3, 5), (3, 6), (3, 7);
