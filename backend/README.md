# Health & Wellness Backend API

A comprehensive Node.js/Express.js backend API for the Health & Wellness application, providing cardiovascular health tracking, medication management, and local wellness business discovery.

## 🚀 Features

- **User Authentication & Authorization** - JWT-based auth with refresh tokens
- **Health Metrics Tracking** - Track steps, sleep, weight, hydration, BP, heart rate
- **ASCVD Risk Assessment** - Cardiovascular disease risk calculation
- **Medication Management** - Full CRUD with adherence tracking and reminders
- **Wellness Business Directory** - Local business discovery and favorites
- **User Profile Management** - Settings, preferences, and account management
- **Data Export** - GDPR-compliant data export functionality
- **Comprehensive Logging** - Winston-based logging with multiple levels
- **Rate Limiting** - Protection against abuse
- **Input Validation** - Express-validator for all endpoints
- **Database Migrations** - Automated schema setup and seeding

## 🏗️ Architecture

```
backend/
├── src/
│   ├── config/          # Database, logging configuration
│   ├── controllers/     # Route handlers (future)
│   ├── middleware/      # Authentication, validation middleware
│   ├── models/          # Database models (future)
│   ├── routes/          # API route definitions
│   ├── scripts/         # Migration and seeding scripts
│   ├── utils/           # Utility functions (future)
│   └── server.js        # Main application entry point
├── logs/                # Application logs (auto-created)
├── package.json         # Dependencies and scripts
├── .env.example         # Environment variables template
└── README.md           # This file
```

## 🛠️ Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

## 📦 Installation

1. **Clone and setup:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=health_wellness_db
   DB_USER=health_user
   DB_PASSWORD=your_secure_password
   JWT_SECRET=your_super_secure_jwt_secret_key_here_minimum_32_characters
   JWT_EXPIRES_IN=7d
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

3. **Database Setup:**
   ```bash
   # Create PostgreSQL database and user
   createdb health_wellness_db
   createuser health_user
   
   # Grant permissions
   psql -c "ALTER USER health_user WITH PASSWORD 'your_secure_password';"
   psql -c "GRANT ALL PRIVILEGES ON DATABASE health_wellness_db TO health_user;"
   
   # Run migrations
   npm run migrate
   
   # Seed sample data
   npm run seed
   ```

4. **Start Development Server:**
   ```bash
   npm run dev
   ```

## 🚦 API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /refresh` - Refresh JWT tokens
- `POST /logout` - Logout user
- `GET /me` - Get current user info

### Users (`/api/v1/users`)
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile
- `PUT /settings` - Update user settings
- `POST /change-password` - Change password
- `POST /export-data` - Request data export
- `GET /export-history` - Get export history
- `DELETE /account` - Delete user account

### Health Metrics (`/api/v1/health`)
- `GET /metrics` - Get health metrics (with filters)
- `POST /metrics` - Add new health metric
- `PUT /metrics/:id` - Update health metric
- `DELETE /metrics/:id` - Delete health metric
- `GET /goals` - Get health goals
- `POST /goals` - Set/update health goal
- `GET /summary` - Get health metrics summary

### Medications (`/api/v1/medications`)
- `GET /` - Get user's medications
- `POST /` - Add new medication
- `PUT /:id` - Update medication
- `DELETE /:id` - Delete medication
- `GET /schedule` - Get medication schedule
- `POST /adherence` - Record medication adherence
- `GET /adherence-stats` - Get adherence statistics

### ASCVD Risk Assessment (`/api/v1/ascvd`)
- `POST /calculate` - Calculate ASCVD risk
- `GET /assessments` - Get user's assessments
- `GET /assessments/:id` - Get single assessment
- `DELETE /assessments/:id` - Delete assessment
- `GET /risk-trends` - Get risk trends over time
- `GET /risk-factors` - Get risk factor analysis

### Wellness Businesses (`/api/v1/businesses`)
- `GET /` - Get businesses (with filters)
- `GET /categories` - Get business categories
- `GET /:id` - Get single business
- `POST /:id/favorite` - Add to favorites
- `DELETE /:id/favorite` - Remove from favorites
- `GET /user/favorites` - Get user's favorites

### Health Check
- `GET /health` - API health status

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Register/Login** to receive access and refresh tokens
2. **Include access token** in Authorization header: `Bearer <token>`
3. **Refresh tokens** when access token expires
4. **Logout** to invalidate tokens

## 📊 Database Schema

### Core Tables
- **users** - User accounts and basic info
- **user_settings** - User preferences and privacy settings
- **health_metrics** - Daily health tracking data
- **health_metric_goals** - User's health goals
- **medications** - Medication information
- **medication_adherence** - Adherence tracking records
- **ascvd_assessments** - Cardiovascular risk assessments
- **businesses** - Wellness business directory
- **business_categories** - Business category definitions
- **user_business_favorites** - User's favorite businesses

### Support Tables
- **audit_logs** - System audit trail
- **data_export_requests** - GDPR data export tracking
- **refresh_tokens** - JWT refresh token management

## 🛡️ Security Features

- **Password Hashing** - bcryptjs with configurable salt rounds
- **JWT Authentication** - Secure token-based auth
- **Rate Limiting** - Protection against brute force attacks
- **Input Validation** - Comprehensive request validation
- **CORS Protection** - Configurable cross-origin requests
- **Helmet Security** - Security headers and protection
- **SQL Injection Prevention** - Parameterized queries
- **Audit Logging** - Track important user actions

## 📝 Logging

The application uses Winston for comprehensive logging:

- **Console Output** - Colored, formatted logs for development
- **File Logging** - Persistent logs in `logs/` directory
- **Log Levels** - error, warn, info, http, debug
- **Error Tracking** - Detailed error logging with stack traces
- **HTTP Request Logging** - Morgan integration

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run with coverage
npm run test:coverage
```

## 📈 Performance

- **Connection Pooling** - PostgreSQL connection pool management
- **Query Optimization** - Indexed queries and efficient joins
- **Compression** - Gzip compression for responses
- **Caching Headers** - Appropriate cache control
- **Graceful Shutdown** - Clean resource cleanup

## 🔧 Configuration

Key environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3001` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_NAME` | Database name | `health_wellness_db` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | Token expiration | `7d` |
| `BCRYPT_SALT_ROUNDS` | Password hashing rounds | `12` |
| `RATE_LIMIT_MAX_REQUESTS` | Rate limit max requests | `100` |
| `LOG_LEVEL` | Logging level | `info` |

## 🚀 Deployment

### Production Checklist

1. **Environment Variables**
   - Set `NODE_ENV=production`
   - Use strong JWT secrets
   - Configure production database

2. **Database**
   - Run migrations: `npm run migrate`
   - Backup strategy in place
   - Connection pooling configured

3. **Security**
   - HTTPS enabled
   - CORS properly configured
   - Rate limiting adjusted for production
   - Security headers configured

4. **Monitoring**
   - Log aggregation setup
   - Health check monitoring
   - Error tracking (Sentry recommended)

### Docker Support (Future)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 3001
CMD ["npm", "start"]
```

## 🤝 API Integration

### Frontend Integration

```javascript
// Example API client setup
const API_BASE_URL = 'http://localhost:3001/api/v1';

const apiClient = {
  // Authentication
  login: (credentials) => 
    fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    }),

  // Authenticated requests
  getHealthMetrics: (token, params) =>
    fetch(`${API_BASE_URL}/health/metrics?${new URLSearchParams(params)}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }),

  // Add health metric
  addHealthMetric: (token, data) =>
    fetch(`${API_BASE_URL}/health/metrics`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
};
```

## 📋 Development Scripts

```bash
npm run dev          # Start development server with nodemon
npm run start        # Start production server
npm run migrate      # Run database migrations
npm run seed         # Seed sample data
npm run test         # Run tests
npm run lint         # Run ESLint
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check PostgreSQL is running
   - Verify connection parameters in `.env`
   - Ensure database and user exist

2. **JWT Token Errors**
   - Check JWT_SECRET is set and sufficiently long
   - Verify token expiration settings
   - Clear old tokens and re-authenticate

3. **Migration Errors**
   - Ensure database user has necessary permissions
   - Check for existing schema conflicts
   - Review migration logs for specific errors

4. **Rate Limiting Issues**
   - Adjust rate limit settings in production
   - Consider IP whitelisting for trusted sources
   - Monitor rate limit logs

## 📚 API Documentation

For detailed API documentation with request/response examples, consider setting up:
- **Swagger/OpenAPI** documentation
- **Postman** collection
- **API Blueprint** documentation

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- Authentication, health tracking, medications, businesses
- ASCVD risk calculation
- User management and data export

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📞 Support

For questions or support:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the API documentation