CREATE UNIQUE INDEX IF NOT EXISTS users_single_founder_idx
ON users (role)
WHERE role = 'founder';