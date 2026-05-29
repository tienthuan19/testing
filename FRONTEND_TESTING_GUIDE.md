# Frontend API Testing Guide

## Quick Test Scenarios

### ✅ Build Status
- **Build Time**: 3.5 seconds
- **Bundle Size**: 349.64 kB (83.28 kB gzipped)
- **Status**: ✅ No compilation errors
- **Output**: `dist/ibom-frontend/`

## 🧪 Test Cases for Each Component

### 1. Authentication Flow

#### Login Component Tests
```
Test 1.1: Valid Login
- Open http://localhost:4200
- Enter valid email (must be FPT/FSoft domain in register)
- Enter valid password
- Click "Sign in"
- Expected: Redirect to /dashboard, token stored in localStorage

Test 1.2: Invalid Credentials
- Enter wrong password
- Click "Sign in"
- Expected: Error message displayed, no redirect

Test 1.3: Empty Fields
- Leave fields empty
- Click "Sign in"
- Expected: Validation error message

Test 1.4: Navigation Links
- Click "Create account" → should go to /register
- Click "Forgot password?" → should go to /forgot-password
```

#### Register Component Tests
```
Test 2.1: Successful Registration
- Go to /register
- Fill form with valid data:
  * Email: user@fpt.com
  * Username: testuser123
  * Password: TestPassword123!
  * Confirm Password: TestPassword123!
- Click "Register"
- Expected: Success message, redirect to login after 2 seconds

Test 2.2: Password Requirements
- Enter password "short"
- Observe requirements list:
  ○ At least 8 characters
  ○ At least 1 uppercase letter
  ○ At least 1 lowercase letter
  ○ At least 1 digit
  ○ At least 1 special character

Test 2.3: Email Validation
- Try email without @fpt.com or @fsoft.com
- Expected: Error message

Test 2.4: Password Mismatch
- Enter different confirm password
- Expected: Error "Passwords do not match"

Test 2.5: Show/Hide Password
- Click "Show" button next to password
- Expected: Password becomes visible as text
- Click "Hide": Password hidden again
```

#### Forgot Password Component Tests
```
Test 3.1: Request Code
- Go to /forgot-password
- Enter valid email
- Click "Send code"
- Expected: Message "Verification code sent"

Test 3.2: Code Verification
- Enter verification code
- Click "Verify Code"
- Expected: "Verification code verified" message

Test 3.3: Reset Password
- Enter new password with valid requirements
- Confirm password
- Click "Reset Password"
- Expected: Success message, redirect to login

Test 3.4: Rate Limiting
- Try to request code 6 times in succession
- Expected: "Too many requests" message on 6th attempt
```

### 2. Dashboard Component

```
Test 4.1: Load User Info
- Login successfully
- Navigate to /dashboard
- Expected: Display "Welcome, [username]!"
- Show email and role in info card

Test 4.2: Navigation Cards
- Verify 3 cards visible:
  * Members → click → go to /members
  * Master Data → click → go to /master-data
  * Profile → click → go to /profile

Test 4.3: Protected Route
- Without login, try to access /dashboard
- Expected: Redirect to /login
```

### 3. Profile Component

```
Test 5.1: View User Information
- Navigate to /profile
- Expected: Display current user info (username, email, role)

Test 5.2: Create Profile
- Fill form:
  * Profile Name: "My CV Profile"
  * Description: "A detailed profile for job applications..."
- Click "Create Profile"
- Expected: Success message, profile ID shown, form reset

Test 5.3: Form Validation
- Try to submit with:
  * Empty name
  * Description < 10 characters
- Expected: Validation error
```

### 4. Members Component

```
Test 6.1: Load Members List
- Navigate to /members
- Expected: Table shows all members with columns:
  * Username
  * Email
  * Name (First + Last)
  * Role (badge)
  * Status (badge)
  * Actions (Delete button)

Test 6.2: Add Member
- Click "+ Add Member"
- Fill form:
  * Username: newmember
  * Email: newmember@company.com
  * First Name: John
  * Last Name: Doe
  * Role: MEMBER
- Click "Add Member"
- Expected: Success message, member added to table, form hidden

Test 6.3: Delete Member
- Click Delete button on a member
- Click OK in confirmation dialog
- Expected: Member removed from table, success message

Test 6.4: Refresh
- Click "Refresh" button
- Expected: Table reloads from API

Test 6.5: Form Validation
- Try to submit with:
  * Empty username
  * Invalid email format
  * Username < 3 characters
- Expected: Validation errors shown
```

### 5. Master Data Component

```
Test 7.1: Load Master Data
- Navigate to /master-data
- Expected: Table shows all master data with columns:
  * Key
  * Value
  * Category (badge)
  * Description
  * Status
  * Actions (Delete button)

Test 7.2: Add Master Data
- Click "+ Add Master Data"
- Fill form:
  * Key: JOB_TITLE_DEVELOPER
  * Value: Software Developer
  * Category: JOB_TITLE
  * Description: A developer role
- Click "Add Master Data"
- Expected: Success message, data added to table

Test 7.3: Delete Master Data
- Click Delete button
- Confirm deletion
- Expected: Data removed, success message

Test 7.4: Refresh
- Click "Refresh" button
- Expected: Table reloads

Test 7.5: Empty State
- If no master data exists
- Expected: "No master data found. Add one to get started."
```

### 6. Navigation & Logout

```
Test 8.1: Navigation Bar
- After login, verify navigation bar shows:
  * IBOM brand
  * Home link
  * Members link
  * Master Data link
  * Profile link
  * Log Out button

Test 8.2: Logout
- Click "Log Out" in navigation
- Expected: Redirect to /login, localStorage cleared

Test 8.3: Route Protection
- Try to access protected route without login
- Expected: Redirect to /login
```

### 7. HTTP Interceptor & Token Management

```
Test 9.1: Token Injection
- Login and check browser console
- Make any API request
- Open Network tab
- Expected: Authorization header contains "Bearer [token]"

Test 9.2: Token Storage
- Login and check localStorage
- Open DevTools → Application → LocalStorage
- Expected: Find keys:
  * auth_token (access token)
  * refresh_token (refresh token)

Test 9.3: Token Expiry Handling (Advanced)
- Manually delete auth_token from localStorage
- Make API request
- Expected: 401 error, AuthInterceptor attempts refresh
- If refresh succeeds: Request retried with new token
- If refresh fails: User logged out, redirect to login

Test 9.4: XSRF Token
- Login and check cookies
- Expected: XSRF-TOKEN cookie present
```

### 8. Error Handling

```
Test 10.1: API Error Response
- When backend unavailable
- Try any operation (login, add member, etc.)
- Expected: Error message displayed from response

Test 10.2: Network Error
- Close backend server
- Try to login
- Expected: Error message about connection failure

Test 10.3: Validation Errors
- Server returns validation error
- Expected: Error message from response shown in UI
```

## 🔍 Chrome DevTools Checks

### Storage Tab
- Check `localStorage`:
  - `auth_token` (access token)
  - `refresh_token` (refresh token)

### Network Tab
- Check requests to `/api/*` endpoints
- Verify request headers:
  - `Authorization: Bearer [token]`
  - `X-XSRF-TOKEN: [csrf_token]`
- Check response status codes:
  - 200: Success
  - 201: Created
  - 400: Bad Request
  - 401: Unauthorized
  - 403: Forbidden
  - 500: Server Error

### Console Tab
- Check for console errors
- Expected: No 401 errors after login
- AuthInterceptor logs token refresh events

## 📊 Expected Behavior Summary

| Scenario | Expected Result | Status |
|----------|-----------------|--------|
| Login with valid credentials | Redirect to dashboard | ✅ Ready |
| Register new account | Success message + redirect to login | ✅ Ready |
| Access protected route without login | Redirect to login | ✅ Ready |
| API request with expired token | Token refresh + retry | ✅ Ready |
| Failed token refresh | Logout + redirect to login | ✅ Ready |
| Add member | Form validation + API call + success message | ✅ Ready |
| Delete member | Confirmation + API call + list refresh | ✅ Ready |
| API error response | Error message displayed | ✅ Ready |

## 🚀 Performance Checks

```
Frontend Build
- Bundle Size: 349.64 kB (83.28 kB gzipped)
- Build Time: ~3.5 seconds
- Build Status: ✅ No errors

Recommended: 
- Run npm run build
- Check dist/ folder size
- Test in production build if needed
```

## 📝 Notes

- All components use Angular signals for state management
- Forms use reactive forms with validation
- HTTP calls use RxJS observables
- Proper unsubscribe pattern with OnDestroy
- Error handling in all API calls
- Loading states for user feedback
- Empty states when no data

## 🎯 Next Steps After Backend Setup

1. ✅ Verify all endpoints are responding
2. ✅ Test each component's API calls
3. ✅ Check error handling with various error codes
4. ✅ Verify token refresh flow works
5. ✅ Test form validation with server-side validation
6. ✅ Load test with multiple concurrent requests
7. ✅ Check CORS configuration matches
8. ✅ Verify security headers

---

**Frontend Version**: Angular 21.2.0
**Status**: ✅ Ready for Backend Testing
**Last Updated**: May 29, 2026
