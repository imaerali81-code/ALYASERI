
# ALYASERI - DATABASE DESIGN
## Digital Services Platform
**Database Engine:** PostgreSQL 17  
**Database Name:** alyaseri_platform  
**Design Version:** 1.1  
**Project:** ALYASERI DIGITAL SERVICES

---

## 1. Database Architecture

ALYASERI uses PostgreSQL as its central relational database.

The database is responsible for:
- User accounts and profiles.
- Digital services.
- Wallet records.
- Orders and payments.
- Financial transaction records.
- Administrative operations.
- Security and audit records.

## 2. Implemented Database Tables

The following six tables have been created in PostgreSQL.

### 2.1 Users

Stores customer account information.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| full_name | VARCHAR(150) | Customer name |
| email | VARCHAR(255) | Unique email, optional |
| phone | VARCHAR(30) | Unique phone number |
| password_hash | TEXT | Hashed password |
| role | VARCHAR(20) | Account role |
| is_active | BOOLEAN | Account status |
| created_at | TIMESTAMPTZ | Creation date |

### 2.2 Services

Stores available digital services.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| name | VARCHAR(150) | Service name |
| description | TEXT | Service description |
| price | NUMERIC(18,2) | Service price |
| is_active | BOOLEAN | Service availability |
| created_at | TIMESTAMPTZ | Creation date |

### 2.3 Wallets

Stores customer wallet records.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| user_id | BIGINT | Reference to users |
| balance | NUMERIC(18,2) | Wallet balance |
| currency | VARCHAR(10) | Currency, default IQD |
| created_at | TIMESTAMPTZ | Creation date |

**Important:** Wallet balances are for simulation only.

### 2.4 Transactions

Stores wallet transaction records.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| wallet_id | BIGINT | Reference to wallets |
| amount | NUMERIC(18,2) | Transaction amount |
| transaction_type | VARCHAR(20) | Transaction type |
| description | TEXT | Description |
| created_at | TIMESTAMPTZ | Creation date |

### 2.5 Orders

Stores customer service orders.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| user_id | BIGINT | Reference to users |
| service_id | BIGINT | Reference to services |
| amount | NUMERIC(18,2) | Order amount |
| status | VARCHAR(30) | Order status |
| created_at | TIMESTAMPTZ | Creation date |

### 2.6 Payments

Stores payment records.

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key |
| user_id | BIGINT | Reference to users |
| order_id | BIGINT | Related order, optional |
| amount | NUMERIC(18,2) | Payment amount |
| payment_method | VARCHAR(50) | Payment method |
| status | VARCHAR(30) | Payment status |
| created_at | TIMESTAMPTZ | Creation date |

---

## 3. Planned Future Tables

These tables are part of the future architecture and have not yet been implemented.

- Profiles
- Ledger Entries
- Deposits
- Withdrawals
- Transfers
- Products
- Coupons
- Notifications
- Support Tickets
- Admins
- Roles
- Permissions
- Audit Logs

## 4. Security Requirements

- Passwords must never be stored as plain text.
- Password hashing is required.
- Database queries must use parameterized statements.
- User permissions must be checked on the server.
- Administrative access must be protected.
- Sensitive information must not appear in application logs.
- Database credentials must remain in environment variables.
- Backups must be maintained securely.

## 5. Financial Safety

- Wallet balances are simulated during development.
- No real-money deposits or withdrawals are enabled.
- No live transfers are enabled.
- Financial records must be traceable.
- A verified ledger architecture is required before real financial operations.
- Financial updates must use atomic database transactions.
- Authorized payment providers and required legal approvals are mandatory before live operation.

## 6. Database Relationships

- Users → Wallets (One-to-One)
- Users → Orders (One-to-Many)
- Users → Payments (One-to-Many)
- Services → Orders (One-to-Many)
- Wallets → Transactions (One-to-Many)
- Orders → Payments (One-to-Many)

## 7. Current Implementation Status

| Component | Status |
|---|---|
| PostgreSQL 17 | Installed |
| alyaseri_platform | Created |
| Six database tables | Created |
| Next.js database connection | Working |
| Health API | Working |
| User registration API | Implemented |
| Password hashing | Implemented |
| Test account | Created |
| User login | Pending |
| User dashboard integration | Pending |
| Ledger architecture | Planned |
| Real payment integration | Not enabled |

## 8. Development Roadmap

**Phase 1:** Database foundation and connectivity.  
**Phase 2:** User registration and authentication.  
**Phase 3:** User profiles and dashboard integration.  
**Phase 4:** Services and order management.  
**Phase 5:** Administrative dashboard.  
**Phase 6:** Security, testing and optimization.  
**Phase 7:** Authorized payment integrations when legally approved.

---

**ALYASERI DIGITAL SERVICES**  
**Your Digital World**  
Prepared and developed by: Engineer Hussein Adnan
