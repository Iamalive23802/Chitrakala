# Plan Columns for Profiles Table

## Overview

The `profiles` table now includes subscription plan columns to differentiate between **paid** and **free** users. This is essential for the admin panel to manage user subscriptions and access levels.

## Added Columns

### 1. `plan` (VARCHAR(50))
- **Purpose**: User's subscription plan type
- **Default**: `'free'`
- **Values**:
  - `'free'` - Free tier users (default)
  - `'basic'` - Basic paid plan
  - `'premium'` - Premium paid plan
  - `'enterprise'` - Enterprise plan

### 2. `plan_status` (VARCHAR(50))
- **Purpose**: Current status of the subscription
- **Default**: `'active'`
- **Values**:
  - `'active'` - Active subscription
  - `'cancelled'` - Subscription cancelled
  - `'expired'` - Subscription expired
  - `'trial'` - Trial period active

### 3. `subscription_start_date` (TIMESTAMPTZ)
- **Purpose**: Date when subscription started
- **Nullable**: Yes
- **Use**: Track when user upgraded to paid plan

### 4. `subscription_end_date` (TIMESTAMPTZ)
- **Purpose**: Date when subscription ends
- **Nullable**: Yes
- **Use**: For paid plans, track expiration date

### 5. `trial_end_date` (TIMESTAMPTZ)
- **Purpose**: Date when trial period ends
- **Nullable**: Yes
- **Use**: Track trial period expiration

## Setup Instructions

Run the migration script:
```bash
node database/add_plan_column.js
```

This will:
1. Add all plan-related columns to the `profiles` table
2. Set default `plan = 'free'` for all existing users
3. Set default `plan_status = 'active'` for all users

## Usage in Admin Panel

### Query Examples

**Get all free users:**
```sql
SELECT * FROM profiles WHERE plan = 'free';
```

**Get all paid users:**
```sql
SELECT * FROM profiles WHERE plan != 'free' AND plan_status = 'active';
```

**Get users with expired subscriptions:**
```sql
SELECT * FROM profiles 
WHERE plan_status = 'expired' 
OR (subscription_end_date IS NOT NULL AND subscription_end_date < NOW());
```

**Get users in trial:**
```sql
SELECT * FROM profiles 
WHERE plan_status = 'trial' 
AND trial_end_date > NOW();
```

## Admin Panel Features

With these columns, you can now:

1. **User Management Page**:
   - Filter users by plan type (Free, Basic, Premium, Enterprise)
   - Filter by plan status (Active, Cancelled, Expired, Trial)
   - Show subscription dates
   - Upgrade/downgrade user plans

2. **Dashboard Statistics**:
   - Total free users vs paid users
   - Revenue from subscriptions
   - Active subscriptions count
   - Expiring subscriptions (upcoming renewals)

3. **Payments & Subscriptions Page**:
   - View all subscription details
   - Manage subscription status
   - Track trial periods
   - Handle subscription renewals

## API Integration

When creating API endpoints, you can:

```javascript
// Update user plan
UPDATE profiles 
SET plan = 'premium', 
    plan_status = 'active',
    subscription_start_date = NOW(),
    subscription_end_date = NOW() + INTERVAL '1 month'
WHERE id = $1;

// Check if user has active paid plan
SELECT * FROM profiles 
WHERE id = $1 
AND plan != 'free' 
AND plan_status = 'active'
AND (subscription_end_date IS NULL OR subscription_end_date > NOW());
```

## Migration Notes

- All existing users will be set to `plan = 'free'` by default
- All existing users will have `plan_status = 'active'`
- You can manually update users to paid plans via admin panel or API
- Consider adding indexes on `plan` and `plan_status` for faster queries if you have many users

## Next Steps

1. ✅ Add plan columns (this migration)
2. ⏳ Create API endpoints for plan management
3. ⏳ Add plan filters in admin panel User Management page
4. ⏳ Add subscription statistics to Dashboard
5. ⏳ Create Payments & Subscriptions page in admin panel

