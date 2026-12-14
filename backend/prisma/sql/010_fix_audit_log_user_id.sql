-- Fix the audit_logs.userId type mismatch (P2023 on read, P2003 on insert).
-- Legacy rows contain workflow.admin_users UUIDs, which cannot be converted to
-- employee.admin_users.id. Reset unresolvable actors to NULL, then switch the
-- column to INT and point the FK at employee.admin_users.
SET XACT_ABORT ON;

BEGIN TRY
  BEGIN TRANSACTION;

  DECLARE @dropFkSql NVARCHAR(MAX) = N'';

  SELECT @dropFkSql = @dropFkSql
    + N'ALTER TABLE [workflow].[audit_logs] DROP CONSTRAINT '
    + QUOTENAME(fk.name) + N';' + CHAR(10)
  FROM sys.foreign_keys fk
  JOIN sys.foreign_key_columns fkc
    ON fk.object_id = fkc.constraint_object_id
  WHERE fk.parent_object_id = OBJECT_ID(N'workflow.audit_logs')
    AND fkc.parent_column_id =
      COLUMNPROPERTY(OBJECT_ID(N'workflow.audit_logs'), N'userId', 'ColumnId');

  IF @dropFkSql <> N''
    EXEC sp_executesql @dropFkSql;

  UPDATE [workflow].[audit_logs]
  SET [userId] = NULL
  WHERE [userId] IS NOT NULL
    AND (
      TRY_CONVERT(INT, [userId]) IS NULL
      OR NOT EXISTS (
        SELECT 1
        FROM [employee].[admin_users] u
        WHERE u.[id] = TRY_CONVERT(INT, [workflow].[audit_logs].[userId])
      )
    );

  ALTER TABLE [workflow].[audit_logs]
    ALTER COLUMN [userId] INT NULL;

  ALTER TABLE [workflow].[audit_logs]
    ADD CONSTRAINT [audit_logs_userId_fkey]
    FOREIGN KEY ([userId]) REFERENCES [employee].[admin_users]([id])
    ON DELETE SET NULL ON UPDATE CASCADE;

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF XACT_STATE() <> 0
    ROLLBACK TRANSACTION;
  THROW;
END CATCH;
