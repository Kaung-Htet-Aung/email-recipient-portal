IF OBJECT_ID(N'employee.user_app_access', N'U') IS NULL
BEGIN
  CREATE TABLE employee.user_app_access (
    id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_user_app_access PRIMARY KEY,
    userId INT NOT NULL,
    appCode NVARCHAR(50) NOT NULL,
    role NVARCHAR(20) NOT NULL CONSTRAINT DF_user_app_access_role DEFAULT N'HR',
    isDefault BIT NOT NULL CONSTRAINT DF_user_app_access_isDefault DEFAULT 0,
    createdAt DATETIME2 NOT NULL CONSTRAINT DF_user_app_access_createdAt DEFAULT SYSUTCDATETIME(),
    updatedAt DATETIME2 NOT NULL CONSTRAINT DF_user_app_access_updatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_user_app_access_admin_users FOREIGN KEY (userId)
      REFERENCES employee.admin_users(id) ON DELETE CASCADE
  );

  CREATE UNIQUE INDEX UX_user_app_access_user_app
    ON employee.user_app_access(userId, appCode);
  CREATE INDEX IX_user_app_access_userId
    ON employee.user_app_access(userId);
END;
