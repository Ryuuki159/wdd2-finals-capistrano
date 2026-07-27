# Quickstart: User Authentication and Authorization

**Purpose**: Validation scenarios to verify the auth feature works end-to-end.

**Prerequisites**:
- MongoDB running on `localhost:27017` (or configured via `MONGODB_URI`)
- Backend server running on `http://localhost:3001`
- Frontend dev server running on `http://localhost:5173`

**Test accounts**: None required — these scenarios create and use their own data.

---

## Scenario 1: Registration → Login → Protected Route

1. Navigate to `http://localhost:5173/register`
2. Enter:
   - Email: `testuser@example.com`
   - Password: `TestPass1`
   - Confirm Password: `TestPass1`
3. Click "Register"
4. **Expected**: Redirected to landing page (`/`), user is logged in, navbar shows
   Dashboard/Logout instead of Login/Register

5. Click "Logout"
6. **Expected**: Redirected to landing page, navbar shows Login/Register

7. Navigate to `http://localhost:5173/dashboard`
8. **Expected**: Redirected to `http://localhost:5173/login` (protected route)

9. Enter credentials from step 2 on the login page
10. Click "Login"
11. **Expected**: Redirected to landing page, logged in, Dashboard link visible

---

## Scenario 2: Validation Errors

1. Navigate to `http://localhost:5173/register`
2. Enter invalid email: `notanemail`, weak password: `short`, confirm: `short`
3. **Expected**: Inline validation errors shown on email and password fields.
   Submit button disabled or submission rejected.

4. Enter valid email: `testuser@example.com`, password: `TestPass1`
5. **Expected**: Inline errors disappear, form becomes valid (if step 3 cleared them)
   — but submit returns 409 "Email already registered" since account from
   Scenario 1 exists.

---

## Scenario 3: Password Change

1. Log in with `testuser@example.com` / `TestPass1`
2. Navigate to password change page (or section in Dashboard)
3. Enter:
   - Current password: `TestPass1`
   - New password: `NewPass123`
   - Confirm new password: `NewPass123`
4. Click "Change Password"
5. **Expected**: Success message "Password changed. Please log in again."
   User is logged out (redirected to login).

6. Attempt login with old password: `TestPass1`
7. **Expected**: 401 "Invalid email or password"

8. Log in with new password: `NewPass123`
9. **Expected**: Login succeeds, redirect to landing page.

---

## Scenario 4: Rate Limiting

1. Send 6 rapid login requests to `POST /api/auth/login` with wrong credentials
   (via curl, Postman, or browser dev console)

   ```powershell
   1..6 | ForEach-Object {
     Invoke-RestMethod -Uri http://localhost:3001/api/auth/login `
       -Method POST `
       -Body (@{ email = "x@x.com"; password = "wrong" } | ConvertTo-Json) `
       -ContentType "application/json"
   }
   ```

2. **Expected**: Request 6 returns 429 Too Many Requests with `Retry-After`
   header.

---

## Scenario 5: Token Expiry (Manual Test)

1. Set `ACCESS_TOKEN_EXPIRY` to `5s` in `.env` for testing
2. Log in and immediately call `GET /api/auth/me`
3. **Expected**: Returns user profile (200)
4. Wait 6 seconds, call `GET /api/auth/me` again
5. **Expected**: Returns 401 — access token expired
6. Call `POST /api/auth/refresh`
7. **Expected**: New access token issued
8. Call `GET /api/auth/me` again
9. **Expected**: Returns user profile (200)
