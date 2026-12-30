CREATE TABLE IF NOT EXISTS system_bootstrap_lock (
    lock_name VARCHAR(100) PRIMARY KEY
);

INSERT INTO system_bootstrap_lock (lock_name)
VALUES ('founder_bootstrap')
ON CONFLICT DO NOTHING;
