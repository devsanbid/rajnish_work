# Admin Creation Script

This directory contains utility scripts for the Hospital Management System.

## Create Admin User

To create an admin user with the default credentials:

```bash
# Using bun (recommended)
bun run create-admin

# Using npm
npm run create-admin

# Direct execution
node scripts/createAdmin.js
```

### Default Admin Credentials
- **Email**: admin@gmail.com
- **Password**: admin123
- **Role**: admin

### Features
- Checks if admin user already exists
- Automatically hashes the password
- Sets email as verified
- Provides detailed console output
- Handles database connection and cleanup

### Prerequisites
- Database must be running and configured
- Environment variables must be set in `.env` file
- Database tables must be created (run migrations if needed)

### Error Handling
- Validates user data before creation
- Prevents duplicate admin users
- Provides detailed error messages
- Gracefully closes database connection