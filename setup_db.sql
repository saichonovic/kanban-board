-- Create database
CREATE DATABASE kanban_db;

-- Create user
CREATE USER kanban_user WITH PASSWORD 'kanban_secure_password_2024';

-- Grant permissions
ALTER ROLE kanban_user SET client_encoding TO 'utf8';
ALTER ROLE kanban_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE kanban_user SET default_transaction_deferrable TO on;
ALTER ROLE kanban_user SET default_transaction_read_only TO off;

-- Grant all privileges on database
GRANT ALL PRIVILEGES ON DATABASE kanban_db TO kanban_user;

-- Connect to database and grant schema privileges
\c kanban_db

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO kanban_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO kanban_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO kanban_user;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO kanban_user;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO kanban_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO kanban_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO kanban_user;

\echo 'Setup complete! Database kanban_db and user kanban_user created.'
