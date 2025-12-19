# Admin Users Table

## Overview

The `admin_users` table is a **separate table** from `profiles` and is specifically designed for admin panel users (Super Admin, Admin, Moderator, etc.).

## Why a Separate Table?

### 1. **Different User Types**
- **`profiles` table**: Regular application users (citizens, politicians, etc.)
  - Phone-based authentication
  - Political profile data (party, designation, district, etc.)
  - User-facing features
  
- **`admin_users` table**: Admin panel users (Super Admin, Admin, etc.)
  - Email-based authentication
  - Admin roles and permissions
  - Backend management features

### 2. **Security Benefits**
- **Separation of concerns**: Admin credentials are isolated from user data
- **Different authentication methods**: Email vs Phone
- **Role-based access control**: Easy to implement permissions
- **Audit trail**: Track admin actions separately

### 3. **Data Integrity**
- No mixing of admin and user data
- Clear distinction between user types
- Easier to manage and query

## Table Structure

```sql
admin_users
├── id (UUID, Primary Key)
├── email (VARCHAR, Unique, Required)
├── password (TEXT, Required)
├── first_name (VARCHAR, Optional)
├── last_name (VARCHAR, Optional)
├── role (VARCHAR, Required, Default: 'admin')
│   └── Values: 'super_admin', 'admin', 'moderator'
├── is_active (BOOLEAN, Default: true)
├── last_login (TIMESTAMPTZ, Optional)
├── profile_photo_url (TEXT, Optional)
├── created_at (TIMESTAMPTZ, Auto)
└── updated_at (TIMESTAMPTZ, Auto)
```

## Roles

- **super_admin**: Full access to all features
- **admin**: Standard admin access (can manage users, templates, etc.)
- **moderator**: Limited access (can view and moderate content)

## Setup Instructions

1. **Create the table**:
   ```bash
   node database/create_admin_users.js
   ```

2. **Create your first admin user** (manually or via API):
   ```sql
   INSERT INTO admin_users (email, password, first_name, last_name, role)
   VALUES ('admin@chitrakal.com', 'hashed_password', 'Admin', 'User', 'super_admin');
   ```

## Next Steps

1. ✅ Create `admin_users` table (this script)
2. ⏳ Add admin authentication endpoints to backend
3. ⏳ Implement role-based access control (RBAC)
4. ⏳ Create admin user management UI in admin panel
5. ⏳ Add admin login page

## API Endpoints to Create

- `POST /api/admin/auth/login` - Admin login
- `POST /api/admin/auth/logout` - Admin logout
- `GET /api/admin/users` - Get all admin users
- `POST /api/admin/users` - Create new admin user
- `PUT /api/admin/users/:id` - Update admin user
- `DELETE /api/admin/users/:id` - Delete admin user
- `GET /api/admin/users/me` - Get current admin user

## Security Considerations

1. **Password Hashing**: Always hash passwords using bcrypt
2. **JWT Tokens**: Use JWT for admin session management
3. **Role Validation**: Check roles on protected routes
4. **Rate Limiting**: Implement rate limiting on login endpoints
5. **Audit Logging**: Log all admin actions for security

