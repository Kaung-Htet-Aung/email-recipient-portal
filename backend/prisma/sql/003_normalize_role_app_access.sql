IF EXISTS (
  SELECT 1
  FROM sys.default_constraints
  WHERE name = 'DF_user_app_access_role'
)
BEGIN
  ALTER TABLE employee.user_app_access
    DROP CONSTRAINT DF_user_app_access_role;
END;

ALTER TABLE employee.user_app_access
  ADD CONSTRAINT DF_user_app_access_role DEFAULT N'HR' FOR role;

DELETE FROM employee.user_app_access;

INSERT INTO employee.user_app_access (userId, appCode, role, isDefault)
SELECT id, 'EMAIL_PORTAL', 'ADMIN', 1
FROM employee.admin_users
WHERE role = 'ADMIN';

INSERT INTO employee.user_app_access (userId, appCode, role, isDefault)
SELECT id, 'EMPLOYEE_MASTER', 'ADMIN', 0
FROM employee.admin_users
WHERE role = 'ADMIN';

INSERT INTO employee.user_app_access (userId, appCode, role, isDefault)
SELECT id, 'EMPLOYEE_MASTER', 'HR', 1
FROM employee.admin_users
WHERE role <> 'ADMIN';
