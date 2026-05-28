# Frontend Architecture & Best Practices

## Directory Structure

```
ibom-frontend/src/
├── app/
│   ├── core/                          # Core functionality (singletons)
│   │   ├── auth.service.ts            # Authentication service
│   │   ├── interceptor/
│   │   │   └── auth.interceptor.ts    # HTTP interceptor for token management
│   │   ├── guards/
│   │   │   └── auth.guard.ts          # Route protection guard
│   │   ├── services/
│   │   │   └── profile.service.ts     # Profile service
│   │   └── utils/
│   │       ├── error-handler.util.ts  # Error handling utilities
│   │       ├── storage.util.ts        # Storage management
│   │       ├── string.util.ts         # String utilities
│   │       └── date.util.ts           # Date utilities
│   │
│   ├── features/                      # Feature modules
│   │   ├── auth/
│   │   │   └── login.component.ts     # Login page
│   │   ├── dashboard/
│   │   │   └── dashboard.component.ts # Dashboard page
│   │   ├── profile/
│   │   │   └── profile.component.ts   # Profile management
│   │   ├── members/
│   │   │   └── members.component.ts   # Members list
│   │   └── master-data/
│   │       └── master-data.component.ts
│   │
│   ├── models/                        # TypeScript interfaces
│   │   ├── auth.model.ts              # Auth-related interfaces
│   │   └── profile.model.ts           # Profile-related interfaces
│   │
│   ├── shared/                        # Shared components
│   │   ├── navigation.component.ts    # Navigation/header
│   │   └── not-found.component.ts     # 404 page
│   │
│   ├── app.routes.ts                  # Route definitions
│   ├── app.config.ts                  # App configuration
│   ├── app.ts                         # App component
│   └── app.scss                       # Global styles
│
├── environments/                      # Environment configs
│   ├── environment.ts                 # Development
│   └── environment.prod.ts            # Production
│
├── index.html                         # Entry point
├── main.ts                            # Bootstrap
└── styles.scss                        # Global styles

Documentation/
├── FRONTEND_SETUP.md                  # Setup guide
├── INTEGRATION_CHECKLIST.md           # Integration checklist
├── ARCHITECTURE.md                    # This file
└── QUICK_START.md                     # Quick start guide
```

## Service Architecture

### AuthService
**Responsibility**: Manage user authentication and authorization

**Key Methods**:
- `login(email, password)` - Authenticate user
- `register(...)` - Create new account
- `logout()` - Clear authentication
- `getCurrentUser()` - Fetch current user info
- `refreshToken()` - Refresh access token
- `forgotPassword(email)` - Initiate password reset
- `resetPassword(token, password)` - Reset password

**State Management**:
- `isAuthenticated$` - Observable for auth state
- `currentUser$` - Observable for user info
- Tokens stored in localStorage

### ProfileService
**Responsibility**: Manage user profiles

**Key Methods**:
- `createProfile(request)` - Create new profile
- `copyProfile(sourceId, request)` - Duplicate profile
- `getProfile(id)` - Fetch profile details
- `updateProfile(id, request)` - Update profile
- `deleteProfile(id)` - Delete profile

## HTTP Interceptor

### AuthInterceptor
**Responsibilities**:
1. **Token Injection**: Attaches JWT token to every request
2. **Error Handling**: Catches 401 responses and attempts token refresh
3. **Token Refresh**: Automatically refreshes expired tokens
4. **XSRF Protection**: Manages CSRF tokens

**Flow**:
```
Request
  ↓
[AuthInterceptor]
  → Add Authorization header with token
  → Send request
  ↓
Response
  ↓
  ├─ 200: Pass through
  ├─ 401: Attempt token refresh
  │  → Refresh successful: Retry request with new token
  │  → Refresh failed: Logout user
  └─ Other: Pass through (error handler catches)
```

## Route Guards

### AuthGuard
**Purpose**: Protect routes that require authentication

**Protected Routes**:
- `/dashboard`
- `/profile`
- `/members`
- `/master-data`

**Unprotected Routes**:
- `/login`
- `/` (redirects to login)

## Utility Classes

### ErrorHandlerUtil
```typescript
// Extract user-friendly error messages
ErrorHandlerUtil.getErrorMessage(error)

// Check error type
ErrorHandlerUtil.isAuthError(error)
ErrorHandlerUtil.isValidationError(error)
ErrorHandlerUtil.isServerError(error)
ErrorHandlerUtil.isNetworkError(error)

// Parse validation errors
ErrorHandlerUtil.getValidationErrors(error)
```

### StorageUtil
```typescript
// Type-safe storage operations
StorageUtil.setItem('key', value)
StorageUtil.getItem<T>('key')
StorageUtil.removeItem('key')
StorageUtil.hasItem('key')
StorageUtil.clear()
```

### StringUtil
```typescript
// Validation
StringUtil.isValidEmail(email)
StringUtil.isValidPassword(password)

// Formatting
StringUtil.capitalize(str)
StringUtil.truncate(str, length)
StringUtil.camelCaseToTitleCase(str)

// Password feedback
StringUtil.getPasswordStrengthFeedback(password)
```

### DateUtil
```typescript
// Formatting
DateUtil.format(date, 'yyyy-MM-dd HH:mm:ss')

// Time ago
DateUtil.getTimeAgo(date)

// Date checks
DateUtil.isToday(date)
DateUtil.isYesterday(date)

// Day boundaries
DateUtil.getStartOfDay(date)
DateUtil.getEndOfDay(date)
```

## Models & Interfaces

### Authentication Models
```typescript
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  userInfo: UserInfoResponse;
  message: string;
}

interface UserInfoResponse {
  id: number;
  username: string;
  email: string;
  role: 'MEMBER' | 'MANAGER' | 'ADMIN';
}
```

### Profile Models
```typescript
interface CreateProfileRequest {
  name: string;
  description: string;
  // Additional fields as needed
}

interface CreateProfileResponse {
  id: string;
  message: string;
  data: any;
}

interface Profile {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}
```

## State Management Pattern

### Current Implementation
- Uses RxJS BehaviorSubjects for reactive state
- Services maintain application state
- Components subscribe to observables
- OnDestroy unsubscribes to prevent memory leaks

### Example Pattern
```typescript
// Service
export class MyService {
  private state$ = new BehaviorSubject<State>(initialState);
  public state = this.state$.asObservable();
}

// Component
export class MyComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  ngOnInit() {
    this.service.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        // Use state
      });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

## Error Handling Strategy

### Global Error Handling
1. **HTTP Interceptor**: Catches all HTTP errors
2. **Service Methods**: Return typed Observable errors
3. **Component Subscription**: Final error handling

### Error Flow
```
Backend Error
  ↓
[HTTP Interceptor]
  → Check error type
  → If 401: Attempt token refresh
  → If 4xx/5xx: Pass to component
  ↓
Component .subscribe({
  error: (err) => {
    const message = ErrorHandlerUtil.getErrorMessage(err);
    // Display to user
  }
})
```

## Token Management

### Storage
- **Key**: `auth_token` (in localStorage with prefix `ibom_`)
- **Key**: `refresh_token` (in localStorage with prefix `ibom_`)
- **Format**: JWT (JavaScript Web Token)

### Lifecycle
1. **Login**: Receive accessToken + refreshToken
2. **Usage**: Add token to Authorization header
3. **Expiration**: Token expires after configured time
4. **Refresh**: Use refreshToken to get new accessToken
5. **Logout**: Clear both tokens

### Refresh Logic
```
1. Request fails with 401
2. Check if already refreshing (prevent multiple calls)
3. Get refreshToken from storage
4. POST to /auth/refresh-token
5. Store new tokens
6. Retry original request
7. If refresh fails: Logout user
```

## Component Patterns

### Smart Component Pattern
```typescript
export class SmartComponent {
  // 1. Inject services
  constructor(
    private service: MyService,
    private auth: AuthService
  ) {}

  // 2. Subscribe to observables
  ngOnInit() {
    this.service.data$.subscribe(...)
  }

  // 3. Handle errors
  onAction() {
    this.service.action().subscribe({
      next: () => {},
      error: (err) => {}
    })
  }

  // 4. Clean up
  ngOnDestroy() {
    this.destroy$.next();
  }
}
```

### Dumb Component Pattern
```typescript
@Component({
  selector: 'app-dumb',
  // Receive data via @Input
  // Emit events via @Output
})
export class DumbComponent {
  @Input() data: any;
  @Output() action = new EventEmitter();

  onAction() {
    this.action.emit(data);
  }
}
```

## Performance Considerations

### Memory Management
- Always unsubscribe in ngOnDestroy
- Use takeUntil pattern for automatic unsubscription
- Avoid memory leaks from infinite observables

### Change Detection
- Use OnPush strategy for performance
- Minimize change detection triggers
- Use TrackBy in *ngFor loops

### Bundle Size
- Lazy load feature modules
- Tree-shake unused code
- Minimize third-party dependencies

## Security Best Practices

### Implemented
- ✅ JWT token-based authentication
- ✅ HTTP-only flag for cookies (todo)
- ✅ XSRF token management
- ✅ Authorization header for API calls
- ✅ Route guards for protected pages

### Recommended for Production
- 🔄 Move tokens to HTTPOnly cookies
- 🔄 Implement refresh token rotation
- 🔄 Add rate limiting
- 🔄 Implement HTTPS everywhere
- 🔄 Add security headers (CSP, X-Frame-Options)
- 🔄 Input sanitization
- 🔄 Regular security audits

## Testing Strategy

### Unit Tests
- Test services in isolation
- Test components with mocked services
- Test utility functions

### Integration Tests
- Test service + component interaction
- Test data flow

### E2E Tests
- Test complete user workflows
- Test authentication flow
- Test error scenarios

## Deployment Checklist

### Frontend Build
```bash
npm run build
# Creates optimized production build in dist/
```

### Configuration
- [ ] Update environment.prod.ts with production API URL
- [ ] Update CORS settings on backend
- [ ] Configure reverse proxy if needed

### Testing
- [ ] Test all routes
- [ ] Verify token refresh
- [ ] Test error scenarios
- [ ] Performance testing

### Monitoring
- [ ] Set up error logging
- [ ] Monitor API response times
- [ ] Track user authentication errors

---

This architecture provides a solid foundation for a scalable, maintainable Angular application integrated with a Spring Boot backend.
