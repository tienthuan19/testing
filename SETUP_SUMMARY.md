# IBOM Full Stack - Setup Summary ✅

## 🚀 Services Status

### Backend (Spring Boot)
- **Status**: ✅ Running
- **Port**: 8080
- **API Base URL**: `http://localhost:8080/api`
- **Database**: MySQL connected (ibom_db)
- **Command**: `cd ibom && ./mvnw spring-boot:run`

### Frontend (Angular)
- **Status**: ✅ Running
- **Port**: 51740 (was 4200, switched due to port in use)
- **Access URL**: `http://localhost:51740`
- **Proxy Config**: Configured to route `/api/*` → `http://localhost:8080`
- **Command**: `cd ibom-frontend && npm start`

## 🔗 API Integration Setup Complete

### Frontend Configuration
✅ **Environment Variables** - API URL configured
```
src/environments/environment.ts
apiUrl: 'http://localhost:8080/api'
```

✅ **HTTP Proxy** - Development requests forwarded
```
proxy.conf.json
/api → http://localhost:8080
```

✅ **HTTP Interceptor** - AuthInterceptor automatically:
- Injects Bearer token to all requests
- Handles 401 responses with token refresh
- Manages XSRF tokens

✅ **Route Guards** - AuthGuard protects authenticated routes:
- `/dashboard`
- `/master-data` 
- `/members`
- `/profile`

✅ **Services Implemented**:
- **AuthService** - Login, register, token refresh, logout
- **ProfileService** - Profile CRUD operations
- **HTTP Interceptor** - Token injection & error handling
- **Route Guards** - Authentication protection

## 📡 Available API Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Current user info
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Profile Endpoints
- `GET /api/profiles/me` - Get user's profiles
- `POST /api/profiles` - Create profile
- `POST /api/profiles/copy/{sourceProfileId}` - Copy profile
- `GET /api/profiles/{id}` - Get profile details
- `PUT /api/profiles/{id}` - Update profile
- `DELETE /api/profiles/{id}` - Delete profile

## 🔐 Token Management

### Storage
- **Access Token**: `localStorage['auth_token']`
- **Refresh Token**: `localStorage['refresh_token']`

### Token Refresh Flow
1. Request sent with access token via Bearer header
2. If 401 response: Interceptor automatically refreshes token
3. Original request retried with new token
4. If refresh fails: User automatically logged out

## 📁 Project Structure

```
ibom/                      # Backend (Spring Boot)
├── src/main/java/         # Java source code
├── src/main/resources/    # Properties, SQL migrations, templates
├── pom.xml               # Maven configuration
└── mvnw                  # Maven wrapper (Unix)

ibom-frontend/            # Frontend (Angular)
├── src/
│   ├── app/
│   │   ├── core/        # Services, guards, interceptors
│   │   ├── features/    # Components (auth, dashboard, etc.)
│   │   ├── models/      # TypeScript interfaces
│   │   └── shared/      # Shared components
│   └── environments/    # Environment configs
├── angular.json         # Angular CLI config
├── proxy.conf.json      # Development proxy config
└── package.json         # npm dependencies
```

## 🎯 Next Steps

### To Use the Application
1. ✅ Backend is running at `http://localhost:8080`
2. ✅ Frontend is running at `http://localhost:51740`
3. Navigate to the frontend URL and log in
4. The frontend automatically communicates with backend via proxy

### To Add New Features
- **New API Endpoint**: Add controller in `ibom/src/main/java/com/fpt/ibom/controller/`
- **New Service**: Create service in `ibom-frontend/src/app/core/services/`
- **New Component**: Generate with `ng generate component features/your-feature`
- **New Model**: Add interface in `ibom-frontend/src/app/models/`

### Backend API Documentation
- Swagger UI: `http://localhost:8080/swagger-ui.html` (if enabled)
- API Endpoints: See [FRONTEND_SETUP.md](./ibom-frontend/FRONTEND_SETUP.md)

## ⚙️ Configuration Files

### Backend Configuration
**File**: `ibom/src/main/resources/application.properties`
- Database URL and credentials
- JWT secret and expiration
- Port: 8080
- CORS: Allows `localhost:4200`

### Frontend Configuration
**File**: `ibom-frontend/src/environments/environment.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

**File**: `ibom-frontend/proxy.conf.json`
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "changeOrigin": true
  }
}
```

## 🧪 Testing the Connection

### Test Login Endpoint
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'
```

### Test Frontend Request
Open browser console and run:
```javascript
// This will use the proxy and auth interceptor automatically
fetch('http://localhost:51740/api/auth/me', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN'
  }
})
```

## 📝 Troubleshooting

### Port Already in Use
- Frontend started on port 51740 instead of 4200
- To use 4200, kill the process: `npx kill-port 4200`
- Or specify port: `ng serve --port 4200 --proxy-config proxy.conf.json`

### API Connection Issues
1. Verify backend is running: `http://localhost:8080`
2. Check proxy config: `ibom-frontend/proxy.conf.json`
3. Check environment URL: `ibom-frontend/src/environments/environment.ts`
4. Check browser network tab for failed requests

### Token Issues
- Tokens stored in `localStorage['auth_token']` and `localStorage['refresh_token']`
- Clear with: `localStorage.clear()` in browser console
- Token expiration: 15 minutes (900000ms)

## 📚 Documentation Files
- [Backend Setup](./ANGULAR_SPRINGBOOT_SETUP.md)
- [Quick Start](./QUICK_START.md)
- [Frontend Setup](./ibom-frontend/FRONTEND_SETUP.md)
- [Frontend Architecture](./ibom-frontend/ARCHITECTURE.md)
- [Integration Checklist](./ibom-frontend/INTEGRATION_CHECKLIST.md)

---

**Setup completed on**: 2026-05-29
**Status**: ✅ All systems ready for development
