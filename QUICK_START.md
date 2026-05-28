# Quick Start Guide - IBOM Full Stack

## Prerequisites

- Node.js v18+ and npm v10+
- Java 17+
- MySQL 8.0+
- VS Code or any IDE

## Backend Setup (Spring Boot)

### 1. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE ibom_db;
CREATE USER 'ibom_user'@'localhost' IDENTIFIED BY 'ibom_password';
GRANT ALL PRIVILEGES ON ibom_db.* TO 'ibom_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Configure Backend
Edit `ibom/src/main/resources/application.properties`:
```properties
spring.application.name=IBOM
spring.jpa.hibernate.ddl-auto=validate
spring.datasource.url=jdbc:mysql://localhost:3306/ibom_db
spring.datasource.username=ibom_user
spring.datasource.password=ibom_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JWT Configuration
app.jwt.secret=your-secret-key-here-min-32-characters
app.jwt.expiration=3600000
app.jwt.refresh-expiration=604800000

# CORS Configuration (already set to allow localhost:4200)
cors.allowed-origins=http://localhost:4200,http://localhost:8080
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allow-credentials=true
```

### 3. Run Database Migration
```bash
cd ibom
# Migration will run automatically on startup via Flyway
./mvnw spring-boot:run
```

Backend will be available at: `http://localhost:8080`
API docs: `http://localhost:8080/swagger-ui.html`

## Frontend Setup (Angular)

### 1. Install Dependencies
```bash
cd ibom-frontend
npm install
```

### 2. Environment Configuration
The environment is already configured for development:
- File: `src/environments/environment.ts`
- API URL: `http://localhost:8080/api`

For production, update `src/environments/environment.prod.ts`

### 3. Run Development Server
```bash
npm start
```

Frontend will be available at: `http://localhost:4200`

## Complete Startup Process

### Terminal 1: Start Backend
```bash
cd ibom
./mvnw spring-boot:run
# Wait for: "Started IbomApplication"
```

### Terminal 2: Start Frontend
```bash
cd ibom-frontend
npm start
# Wait for: "The IBOM server is running. Open http://localhost:4200"
```

### Terminal 3: (Optional) Monitor Logs
```bash
# Watch for any errors in either service
tail -f /path/to/backend/logs/app.log
```

## First Run Checklist

1. ✅ Both services are running
2. ✅ Navigate to http://localhost:4200
3. ✅ See login page
4. ✅ Check browser console (F12) for errors
5. ✅ Check browser Network tab to verify API calls

## Test User Creation

Register a new account:
- **Email**: test@fpt.com (must be @fpt.com or @fsoft.com)
- **Username**: testuser
- **Password**: TestPass123! (must meet complexity requirements)

## Troubleshooting

### Frontend won't load
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Backend won't start
```bash
# Check port 8080 is not in use
# Windows
netstat -ano | findstr :8080
# Mac/Linux
lsof -i :8080

# Kill existing process and restart
```

### API calls failing
1. Check browser DevTools Network tab
2. Verify backend is running: curl http://localhost:8080/api/auth/me
3. Check CORS headers in response
4. Look for JWT token in localStorage

### Database connection error
```bash
# Verify MySQL is running
# Windows
net start MySQL80
# Mac
brew services start mysql
# Linux
sudo systemctl start mysql
```

## Development Tools

### Backend Testing
```bash
# Using Swagger UI
Open: http://localhost:8080/swagger-ui.html

# Using curl
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@fpt.com","password":"TestPass123!"}'
```

### Frontend Debugging
1. Open Chrome DevTools (F12)
2. **Network tab**: Monitor API calls and responses
3. **Application tab**: Check localStorage tokens
4. **Console tab**: Watch for JavaScript errors
5. **Angular DevTools Extension**: (optional) Enhanced debugging

### Building for Production

Frontend:
```bash
cd ibom-frontend
npm run build
# Output in: dist/ibom-frontend/
```

Backend:
```bash
cd ibom
./mvnw clean package
# Output: target/ibom-0.0.1-SNAPSHOT.jar
```

## Common Commands

### Frontend
```bash
npm start         # Dev server
npm run build     # Production build
npm test          # Run tests
npm run watch     # Watch mode
```

### Backend
```bash
./mvnw clean package   # Build
./mvnw spring-boot:run # Run
./mvnw test            # Run tests
./mvnw clean           # Clean build
```

## Project Structure

```
ibom/                          # Backend (Spring Boot)
├── src/main/java/com/fpt/ibom/
│   ├── config/                 # Spring configs (Security, CORS, etc.)
│   ├── controller/             # REST endpoints
│   ├── dto/                    # Request/Response DTOs
│   ├── entity/                 # JPA entities
│   ├── repository/             # Data access layer
│   ├── service/                # Business logic
│   └── security/               # JWT, authentication
├── src/main/resources/
│   ├── application.properties  # Configuration
│   └── db/migration/           # Flyway migrations
└── pom.xml                     # Maven config

ibom-frontend/                 # Frontend (Angular)
├── src/
│   ├── app/
│   │   ├── core/               # Services, guards, interceptors
│   │   ├── features/           # Feature components
│   │   ├── models/             # TypeScript interfaces
│   │   ├── shared/             # Shared components
│   │   └── app.routes.ts       # Route configuration
│   ├── environments/           # Environment configs
│   └── index.html
├── package.json                # npm config
└── angular.json                # Angular config
```

## Security Notes

⚠️ **For Development Only**: These configurations are suitable for local development:
- Stored tokens in localStorage (consider HTTPOnly cookies for production)
- CORS allows localhost:4200
- Password requirements: 8+ chars, uppercase, lowercase, number, special char

For production deployment:
1. Move tokens to HTTPOnly cookies
2. Update CORS to specific domain
3. Enable HTTPS
4. Implement rate limiting
5. Add Web Application Firewall

## Support & Documentation

- **Backend Docs**: See `ANGULAR_SPRINGBOOT_SETUP.md`
- **Frontend Docs**: See `FRONTEND_SETUP.md`
- **Integration Guide**: See `INTEGRATION_CHECKLIST.md`

---

**Ready to develop!** 🚀

If you encounter any issues, check the troubleshooting section or enable debug logging.
