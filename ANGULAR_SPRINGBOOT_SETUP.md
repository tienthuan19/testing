# Backend
cd ibom && mvn spring-boot:run

# Frontend (in new terminal)
cd ibom-frontend && ng serve# Angular to Spring Boot Connection Setup

## Overview
Successfully configured Angular frontend to connect with Spring Boot backend with authentication.

## Setup Summary

### Backend (Spring Boot) - Port 8080

#### Key Changes:
1. **SecurityConfig** - Added CORS configuration to allow requests from Angular frontend (localhost:4200)
2. **AuthController** - Created REST endpoints for authentication
   - `POST /api/auth/login` - User login
   - `GET /api/auth/me` - Get current user info
   - `POST /api/auth/refresh` - Refresh JWT token
   - `POST /api/auth/logout` - User logout

3. **DTOs Created**:
   - `LoginRequest` - Username and password
   - `LoginResponse` - JWT token and user info
   - `UserInfoResponse` - User details
   - `RefreshTokenRequest` - Token refresh

4. **AuthService** - Handles authentication business logic
5. **JwtUtil** - JWT token generation and validation
6. **application.properties** - Added JWT configuration:
   ```properties
   jwt.secret=mySecretKeyForJWTTokenGenerationAndValidation12345
   jwt.expiration=86400000  # 24 hours in milliseconds
   ```

### Frontend (Angular) - Port 4200

#### Key Changes:
1. **Environment Files** - Created configuration for API URLs
   - `src/environments/environment.ts` - Development (uses http://localhost:8080/api)
   - `src/environments/environment.prod.ts` - Production (uses /api)

2. **Auth Interceptor** - Automatically adds Bearer token to HTTP requests
3. **Auth Service** - Updated to make HTTP calls to backend
   - `login()` - Authenticate user
   - `logout()` - Clear token
   - `getCurrentUser()` - Fetch current user
   - `refreshToken()` - Refresh expired token

4. **Auth Models** - TypeScript interfaces for type safety
5. **Login Component** - Updated to use auth service with form validation
6. **App Config** - Added HttpClient provider and auth interceptor

## Next Steps

### 1. Add Test User to Database
Run SQL to insert a test user (password: plaintext for now, use hashing in production):
```sql
INSERT INTO users (username, email, password) 
VALUES ('admin', 'admin@example.com', 'admin123');
```

### 2. Verify Ports
- Backend: http://localhost:8080
- Frontend: http://localhost:4200
- API: http://localhost:8080/api

### 3. Run Applications

**Backend:**
```bash
cd ibom
mvn clean package
mvn spring-boot:run
```

**Frontend:**
```bash
cd ibom-frontend
npm install
ng serve
```

### 4. Test Login
1. Navigate to http://localhost:4200/login
2. Enter credentials (username: admin, password: admin123)
3. Token should be stored in localStorage
4. Auth header will be sent automatically to all HTTP requests

## Security Notes

⚠️ **For Development Only** - The current setup is for development. For production:

1. **Password Hashing**: Use BCryptPasswordEncoder in AuthServiceImpl
   - Update comparison from `user.getPassword().equals()` to `passwordEncoder.matches()`

2. **JWT Secret**: Use a strong secret key, preferably from environment variables
   - Never hardcode in production

3. **CORS**: Restrict origins to your production domain

4. **HTTPS**: Always use HTTPS in production

5. **Token Blacklisting**: Implement token blacklist for logout

## Troubleshooting

### CORS Errors
- Verify backend is running on 8080
- Check SecurityConfig CORS origins match frontend URL
- Ensure preflight OPTIONS requests are allowed

### 401 Unauthorized
- Check if token is being stored in localStorage
- Verify token format in Authorization header (should be "Bearer <token>")

### 404 API Not Found
- Verify backend API endpoints are correct
- Check environment.ts has correct apiUrl
- Ensure controllers are properly mapped

## File Locations

### Backend Files
- Controllers: `ibom/src/main/java/com/fpt/ibom/controller/`
- Services: `ibom/src/main/java/com/fpt/ibom/service/`
- DTOs: `ibom/src/main/java/com/fpt/ibom/dto/`
- Configuration: `ibom/src/main/java/com/fpt/ibom/config/`

### Frontend Files
- Services: `ibom-frontend/src/app/core/`
- Components: `ibom-frontend/src/app/features/auth/`
- Interceptors: `ibom-frontend/src/app/core/interceptor/`
- Models: `ibom-frontend/src/app/models/`
- Environments: `ibom-frontend/src/environments/`
