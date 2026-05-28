# Frontend Setup Guide

## Overview
The Angular frontend is configured to work with the Spring Boot backend API. This document outlines the setup and configuration.

## Architecture

### Backend API Base URL
- **Development**: `http://localhost:8080/api`
- **Production**: `http://localhost:8080/api` (Update as needed)

### API Endpoints

#### Authentication Endpoints
- `POST /auth/login` - User login
- `POST /auth/register` - User registration  
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token
- `GET /auth/me` - Get current user info
- `POST /auth/logout` - Logout (optional)

#### Profile Endpoints
- `POST /profile` - Create a new profile
- `POST /profile/copy/{sourceProfileId}` - Copy an existing profile
- `GET /profile/{id}` - Get profile details (to be implemented)
- `PUT /profile/{id}` - Update profile (to be implemented)
- `DELETE /profile/{id}` - Delete profile (to be implemented)

## Services

### AuthService
Location: `src/app/core/auth.service.ts`

Provides authentication functionality:
- `login(email: string, password: string): Observable<LoginResponse>`
- `register(email: string, username: string, password: string, verificationCode?: string): Observable<RegisterResponse>`
- `logout(): void`
- `getCurrentUser(): Observable<UserInfoResponse>`
- `refreshToken(): Observable<RefreshTokenResponse>`
- `forgotPassword(email: string): Observable<ForgotPasswordResponse>`
- `resetPassword(token: string, newPassword: string): Observable<ResetPasswordResponse>`
- `getAuthToken(): string | null` - Get stored access token
- `getRefreshToken(): string | null` - Get stored refresh token

**Observables:**
- `isAuthenticated$: Observable<boolean>` - Current authentication state
- `currentUser$: Observable<UserInfoResponse | null>` - Current user info

### ProfileService
Location: `src/app/core/services/profile.service.ts`

Provides profile management functionality:
- `createProfile(request: CreateProfileRequest): Observable<CreateProfileResponse>`
- `copyProfile(sourceProfileId: string, request: CopyProfileRequest): Observable<CopyProfileResponse>`
- `getProfile(id: string): Observable<Profile>`
- `updateProfile(id: string, request: CreateProfileRequest): Observable<CreateProfileResponse>`
- `deleteProfile(id: string): Observable<any>`

## Interceptors

### AuthInterceptor
Location: `src/app/core/interceptor/auth.interceptor.ts`

Automatically:
- Attaches Bearer token to all requests (except login/register)
- Handles 401 responses by attempting token refresh
- Logs out user if token refresh fails
- Manages XSRF tokens

## Guards

### AuthGuard
Location: `src/app/core/guards/auth.guard.ts`

Protects routes that require authentication. Applied to:
- `/dashboard`
- `/master-data`
- `/members`
- `/profile`

## Token Management

### Storage
- **Access Token**: Stored in `localStorage` with key `auth_token`
- **Refresh Token**: Stored in `localStorage` with key `refresh_token`

### Token Refresh Flow
1. Request sent with access token
2. If 401 response received:
   - Interceptor attempts to refresh token using refresh token
   - If successful: retry original request with new token
   - If failed: logout user and redirect to login

## Models/Interfaces

### Authentication Models
Location: `src/app/models/auth.model.ts`

- `LoginRequest`
- `LoginResponse`
- `RegisterRequest`
- `RegisterResponse`
- `RefreshTokenRequest`
- `RefreshTokenResponse`
- `ForgotPasswordRequest`
- `ForgotPasswordResponse`
- `ResetPasswordRequest`
- `ResetPasswordResponse`
- `UserInfoResponse`
- `UserInfo`

### Profile Models
Location: `src/app/models/profile.model.ts`

- `CreateProfileRequest`
- `CreateProfileResponse`
- `CopyProfileRequest`
- `CopyProfileResponse`
- `Profile`

## Environment Configuration

### Development
File: `src/environments/environment.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

### Production
File: `src/environments/environment.prod.ts`
```typescript
export const environment = {
  production: true,
  apiUrl: 'http://localhost:8080/api'
};
```

## Running the Frontend

### Installation
```bash
cd ibom-frontend
npm install
```

### Development Server
```bash
npm start
```
Navigate to `http://localhost:4200/`

### Build for Production
```bash
npm run build
```

### Testing
```bash
npm test
```

## CORS Configuration
Backend CORS is configured to accept requests from:
- `http://localhost:4200` (Frontend dev server)
- `http://localhost:8080` (Backend server)

Credentials are allowed in cross-origin requests.

## Error Handling

### HTTP Error Handling
- **401 Unauthorized**: Automatically triggers token refresh
- **403 Forbidden**: User lacks required permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

### Authentication Errors
All authentication methods return proper error responses that can be caught with `.subscribe({ error: ... })`

## Security Considerations

1. **Token Storage**: Tokens are stored in localStorage. For higher security, consider storing in a cookie with httpOnly flag.
2. **XSRF Protection**: Configured with standard XSRF header/cookie names
3. **Credentials**: Requests sent with credentials enabled for CORS
4. **Password Requirements**: 
   - Minimum 8 characters
   - At least one uppercase letter
   - At least one lowercase letter
   - At least one number
   - At least one special character (@$!%*?&)

## Component Usage Examples

### Using AuthService
```typescript
// In a component
import { AuthService } from '../../core/auth.service';

constructor(private authService: AuthService) {}

// Check authentication status
this.authService.isAuthenticated$.subscribe(isAuth => {
  console.log('Authenticated:', isAuth);
});

// Get current user
this.authService.currentUser$.subscribe(user => {
  console.log('Current user:', user);
});

// Login
this.authService.login(email, password).subscribe({
  next: (response) => { /* handle success */ },
  error: (error) => { /* handle error */ }
});

// Logout
this.authService.logout();
```

### Using ProfileService
```typescript
// In a component
import { ProfileService } from '../../core/services/profile.service';

constructor(private profileService: ProfileService) {}

// Create profile
this.profileService.createProfile(requestData).subscribe({
  next: (response) => { /* handle success */ },
  error: (error) => { /* handle error */ }
});

// Copy profile
this.profileService.copyProfile(sourceId, requestData).subscribe({
  next: (response) => { /* handle success */ },
  error: (error) => { /* handle error */ }
});
```

## Routing

Current routes:
- `/` - Redirects to `/login`
- `/login` - Login page
- `/dashboard` - Dashboard (protected)
- `/master-data` - Master data (protected)
- `/members` - Members page (protected)
- `/profile` - User profile (protected)
- `**` - 404 Not Found

## Next Steps

1. Implement remaining features in components
2. Add form validation
3. Add error toast/notification system
4. Add loading states/spinners
5. Implement dashboard functionality
6. Add profile management features
7. Add unit tests
8. Configure build for production deployment
