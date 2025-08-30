# OTP Email Verification Setup Guide

## Overview
This guide explains how to set up and configure the OTP email verification feature that has been implemented in the RoadGuard backend.

## Feature Description
The system now implements a two-step login process:
1. User enters email and password
2. System validates credentials and sends an OTP to the user's email
3. User enters the OTP to complete the login process

## Environment Configuration

### Required Environment Variables
Add the following variables to your `.env` file:

```env
# Email Service Configuration
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM_NAME=RoadGuard Support
EMAIL_FROM_ADDRESS=your-gmail-address@gmail.com

# Optional: Email Service Settings
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

### Gmail Setup Instructions
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
   - Use this password as `EMAIL_PASS` (not your regular Gmail password)

### Alternative Email Providers
You can configure other email providers by updating the email service configuration:

```javascript
// For Outlook
{
  service: 'outlook',
  host: 'smtp-mail.outlook.com',
  port: 587,
  secure: false
}

// For Custom SMTP
{
  host: 'your-smtp-server.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}
```

## API Endpoints

### 1. Login (Step 1)
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Credentials verified. OTP sent to your email for verification.",
  "data": {
    "requiresOTP": true,
    "email": "user@example.com",
    "message": "Please check your email for the OTP to complete login"
  }
}
```

### 2. Verify Login OTP (Step 2)
**POST** `/auth/verify-login-otp`

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "User Name",
      "email": "user@example.com",
      "phone": "+1234567890",
      "role": "customer",
      "isVerified": true,
      "location": {},
      "rating": 0,
      "lastLogin": "2024-01-15T10:30:00Z"
    },
    "tokens": {
      "accessToken": "jwt_access_token",
      "refreshToken": "jwt_refresh_token"
    }
  }
}
```

### 3. Resend Login OTP
**POST** `/auth/resend-login-otp`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "OTP resent successfully",
  "data": {
    "email": "user@example.com",
    "message": "Please check your email for the new OTP"
  }
}
```

## Security Features

### OTP Configuration
- **Length**: 6 digits
- **Expiry**: 10 minutes
- **Max Attempts**: 3 attempts per OTP
- **Rate Limiting**: Prevents spam and brute force attacks
- **Automatic Cleanup**: Expired OTPs are automatically cleaned up

### Email Security
- **HTML Templates**: Professional, branded email templates
- **Secure SMTP**: Uses TLS encryption for email transmission
- **Template Validation**: Prevents email injection attacks

## Testing

### Unit Tests
The implementation includes comprehensive tests for:
- Email service functionality
- OTP generation and verification
- Rate limiting and security features
- Template rendering

### Manual Testing
1. **Test Email Configuration**:
   ```bash
   # Run the email service test
   node -e "
   const emailService = require('./src/services/emailService');
   emailService.testConnection().then(result => {
     console.log('Email service test:', result ? 'SUCCESS' : 'FAILED');
   });
   "
   ```

2. **Test OTP Flow**:
   - Use a REST client (Postman, Insomnia) to test the endpoints
   - Verify emails are received with correct formatting
   - Test OTP expiry and attempt limits

## Troubleshooting

### Common Issues

1. **"Authentication failed" error**:
   - Verify Gmail app password is correct
   - Ensure 2FA is enabled on Gmail account
   - Check EMAIL_USER and EMAIL_PASS environment variables

2. **"Connection timeout" error**:
   - Check firewall settings
   - Verify EMAIL_HOST and EMAIL_PORT settings
   - Test network connectivity to SMTP server

3. **OTP not received**:
   - Check spam/junk folder
   - Verify email address is correct
   - Check email service logs for delivery status

4. **Rate limiting errors**:
   - Wait for the cooldown period (1 minute for resend)
   - Check if too many attempts have been made
   - Verify rate limiting configuration

### Logging
The system provides detailed logging for:
- OTP generation and verification
- Email sending status
- Authentication attempts
- Error conditions

Check the application logs for debugging information.

## Production Considerations

### Email Service
- Use a dedicated email service (SendGrid, Mailgun, AWS SES) for production
- Implement email delivery tracking
- Set up email bounce and complaint handling

### Security
- Monitor for suspicious OTP request patterns
- Implement IP-based rate limiting
- Consider implementing CAPTCHA for repeated failures
- Log all authentication events for security auditing

### Performance
- Consider using a queue system for email sending in high-traffic scenarios
- Implement caching for frequently accessed user data
- Monitor email delivery times and success rates

### Monitoring
- Set up alerts for email delivery failures
- Monitor OTP verification success rates
- Track authentication metrics and patterns
