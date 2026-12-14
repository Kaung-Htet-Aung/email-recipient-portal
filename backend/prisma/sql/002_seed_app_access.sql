INSERT INTO employee.user_app_access (userId, appCode, role, isDefault)
SELECT u.id, v.appCode, v.role, v.isDefault
FROM employee.admin_users u
CROSS APPLY (VALUES
  ('EMAIL_PORTAL', 'ADMIN', 1),
  ('EMPLOYEE_MASTER', 'ADMIN', 0)
) AS v(appCode, role, isDefault)
WHERE u.email IN ('admin@company.com', 'admin@gmail.com')
  AND u.role = 'ADMIN'
  AND NOT EXISTS (
    SELECT 1 FROM employee.user_app_access a
    WHERE a.userId = u.id AND a.appCode = v.appCode
  );

INSERT INTO employee.user_app_access (userId, appCode, role, isDefault)
SELECT u.id, 'EMPLOYEE_MASTER', 'HR', 1
FROM employee.admin_users u
WHERE u.email IN ('admin@company.com', 'admin@gmail.com')
  AND u.role <> 'ADMIN'
  AND NOT EXISTS (
    SELECT 1 FROM employee.user_app_access a
    WHERE a.userId = u.id AND a.appCode = 'EMPLOYEE_MASTER'
  );
