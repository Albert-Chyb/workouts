-- Apply to the postgres database with a role that can manage database grants and roles.
-- After migrating, set the login's password and use its credentials in DATABASE_URL.
CREATE ROLE server_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOINHERIT NOREPLICATION NOBYPASSRLS;
--> statement-breakpoint
REVOKE TEMPORARY ON DATABASE postgres FROM PUBLIC;
--> statement-breakpoint
GRANT CONNECT ON DATABASE postgres TO server_app;
--> statement-breakpoint
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO server_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO server_app;
--> statement-breakpoint
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO server_app;
--> statement-breakpoint
-- These defaults apply to objects created by the role running Drizzle migrations.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO server_app;
--> statement-breakpoint
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE ON SEQUENCES TO server_app;