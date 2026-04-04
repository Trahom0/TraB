# Security Fixes Report — Trahom Backend

**Date:** 2026-02-21
**Scope:** `/backend system/trahom/dev` (Laravel API) + `/backend system/trahom/dashboard` (Vue/TS frontend)
**Total issues fixed:** 16

---

## Summary Table

| # | Severity | Category | File | Status |
|---|----------|----------|------|--------|
| 1 | Critical | Insecure Configuration | `dev/config/cors.php` | Fixed |
| 2 | High | Sensitive Data Exposure | `dashboard/src/services/ws.ts` | Fixed |
| 3 | High | Missing Rate Limiting | `dev/routes/api.php` | Fixed |
| 4 | High | Broken Authorization | `dev/app/Http/Controllers/Api/Dashboard/UserController.php` | Fixed |
| 5 | High | Hardcoded Credentials | `dev/app/Http/Middleware/LogViewerMiddleware.php` | Fixed |
| 6 | High | Insecure Configuration | `dev/.env` | Fixed |
| 7 | High | Weak Password Policy | `dev/app/Http/Requests/Api/Dashboard/Users/*.php` | Fixed |
| 8 | Medium | Missing Input Validation | `dev/app/Http/Requests/Api/Dashboard/Documents/UploadDocumentRequest.php` | Fixed |
| 9 | High | Timing Attack | `dev/app/Http/Middleware/BasicAuthStaticMiddleware.php` | Fixed |
| 10 | High | Timing Attack | `dev/app/Http/Middleware/VerifyApiSecretMiddleware.php` | Fixed |
| 11 | High | User Enumeration | `dev/app/Http/Requests/Api/V1/Auth/LoginnRequest.php` | Fixed |
| 12 | Medium | Information Leakage | `dev/app/Http/Controllers/Api/V1/LoginController.php` | Fixed |
| 13 | Low | Missing Env Variables | `dev/.env` | Fixed |
| 14 | High | Broken Authorization | `dev/app/Http/Controllers/Api/Dashboard/*Controller.php` (11 files) | Fixed |
| 15 | Medium | Sensitive Data in Audit Logs | `dev/app/Services/AuditLogger.php` | Fixed |
| 16 | Medium | Missing Rate Limiting | `dev/routes/api.php` (upload route) | Fixed |

---

## Detailed Findings & Fixes

---

### 1. CORS Wildcard — CRITICAL

**File:** `dev/config/cors.php`
**Severity:** Critical

**Problem:**
CORS was configured with a wildcard `*` fallback, allowing any domain to make requests to the API on behalf of authenticated users.

```php
// Before — dangerous wildcard fallback
$allowedOrigins = array_filter(array_map('trim', explode(',', env('CORS_ALLOWED_ORIGINS', '*'))));
'allowed_origins' => $allowedOrigins ?: ['*'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

**Fix:**
Removed all wildcard fallbacks. Origins, methods, and headers are now explicitly defined. An empty `CORS_ALLOWED_ORIGINS` results in no allowed origins (deny-by-default).

```php
// After — explicit, no wildcard fallback
$allowedOrigins = array_filter(array_map('trim', explode(',', env('CORS_ALLOWED_ORIGINS', ''))));
'allowed_origins' => $allowedOrigins,  // empty = deny all
'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
'allowed_headers' => ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
```

**Action required:** Set `CORS_ALLOWED_ORIGINS=https://yourdomain.com` in production `.env`.

---

### 2. Auth Token Exposed in WebSocket URL — HIGH

**File:** `dashboard/src/services/ws.ts`
**Severity:** High

**Problem:**
The authentication token was appended to the WebSocket URL as a query parameter. This exposes it in browser history, server access logs, reverse proxy logs, and network monitoring tools.

```typescript
// Before — token in URL
this.ws = new WebSocket(`${wsUrl}?token=${token || ""}`);
```

**Fix:**
Token is no longer in the URL. The connection is established without credentials, then the token is sent immediately as the first message after the connection opens.

```typescript
// After — token sent via message payload
this.ws = new WebSocket(wsUrl);
this.ws.onopen = () => {
    if (token && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "auth", token }));
    }
};
```

---

### 3. No Rate Limiting on Authentication Endpoints — HIGH

**File:** `dev/routes/api.php`
**Severity:** High

**Problem:**
The `login` and `refresh` endpoints had no rate limiting, making them vulnerable to brute force and credential stuffing attacks.

```php
// Before — no throttle
Route::prefix('auth')->group(function () {
    Route::post('login', DashboardLoginController::class);
    Route::post('refresh', DashboardRefreshController::class);
});
```

**Fix:**
Applied Laravel's `throttle:10,1` middleware (10 requests per minute per IP) to the entire `auth` prefix group, and to the v1 login route.

```php
// After — rate limited
Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('login', DashboardLoginController::class);
    Route::post('refresh', DashboardRefreshController::class);
});
Route::post('login', LoginController::class)->middleware('throttle:10,1');
```

---

### 4. Missing Authorization Checks in UserController — HIGH

**File:** `dev/app/Http/Controllers/Api/Dashboard/UserController.php`
**Severity:** High

**Problem:**
All user management endpoints (list, create, update, delete, reset password) only required authentication (`auth:sanctum`) but had no permission checks. Any authenticated user — regardless of their role — could perform admin-level operations.

```php
// Before — no permission check
public function store(StoreUserRequest $request)
{
    $user = User::create([...]);
}
```

**Fix:**
Added `hasPermission()` checks using the existing `UserPermissions` enum. Read operations require `user:view`; write operations require `user:manage`.

```php
// After — permission enforced
public function store(StoreUserRequest $request)
{
    if (! $request->user()?->hasPermission(UserPermissions::MANAGE)) {
        return $this->error('Unauthorized', 403, 'forbidden');
    }
    $user = User::create([...]);
}
```

Methods protected: `index`, `show`, `store`, `update`, `destroy`, `resetPassword`, `sendResetLink`.

---

### 5. Hardcoded Email in Access Control Middleware — HIGH

**File:** `dev/app/Http/Middleware/LogViewerMiddleware.php`
**Severity:** High

**Problem:**
A real employee email address was hardcoded in source code to gate access to the log viewer. This is a security antipattern — it exposes internal emails, cannot be changed without a code deploy, and ties business logic to credentials.

```php
// Before — hardcoded email
if (!$user || !in_array($user->email, ['nour@trahom.org'])) {
    abort(403, 'Unauthorized');
}
```

**Fix:**
Access is now controlled via the `LOG_VIEWER_ALLOWED_EMAILS` environment variable (comma-separated). No credentials in code.

```php
// After — env-configured allowlist
$allowedEmails = array_filter(array_map('trim', explode(',', env('LOG_VIEWER_ALLOWED_EMAILS', ''))));
if (!$user || empty($allowedEmails) || !in_array($user->email, $allowedEmails, true)) {
    abort(403, 'Unauthorized');
}
```

The email `nour@trahom.org` has been moved to `.env` as `LOG_VIEWER_ALLOWED_EMAILS=nour@trahom.org`.

---

### 6. Session Encryption Disabled & Missing Secure Cookie Flag — HIGH

**File:** `dev/.env`
**Severity:** High

**Problem:**
Session data was stored in plaintext in the database (`SESSION_ENCRYPT=false`). The secure cookie flag was also not set, meaning session cookies could be transmitted over unencrypted HTTP.

```ini
# Before
SESSION_ENCRYPT=false
# SESSION_SECURE_COOKIE not set
```

**Fix:**

```ini
# After
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=false   # Set to true in production (HTTPS required)
```

**Action required:** Set `SESSION_SECURE_COOKIE=true` in production.

---

### 7. Weak Password Policy — HIGH

**Files:**
- `dev/app/Http/Requests/Api/Dashboard/Users/StoreUserRequest.php`
- `dev/app/Http/Requests/Api/Dashboard/Users/UpdateUserRequest.php`
- `dev/app/Http/Requests/Api/Dashboard/Users/ResetUserPasswordRequest.php`

**Severity:** High

**Problem:**
Password validation only enforced a minimum length of 8 characters with no complexity requirements. Users could set passwords like `12345678` or `password1`.

```php
// Before — only length
'password' => ['required', 'string', 'min:8'],
```

**Fix:**
Upgraded to Laravel's `Password` rule object, requiring uppercase, lowercase, numeric, and symbol characters.

```php
// After — full complexity
use Illuminate\Validation\Rules\Password;

'password' => ['required', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
```

Applied to all three request classes: `StoreUserRequest`, `UpdateUserRequest`, `ResetUserPasswordRequest`.

---

### 8. Unvalidated Input Parameters in Document Upload — MEDIUM

**File:** `dev/app/Http/Requests/Api/Dashboard/Documents/UploadDocumentRequest.php`
**Severity:** Medium

**Problem:**
The `disk`, `type`, `status`, and `entityType` fields accepted any arbitrary string value. A user could pass `disk=s3` or any other storage disk name, potentially redirecting uploads to unintended storage backends.

```php
// Before — no restrictions
'entityType' => ['required', 'string'],
'type'       => ['sometimes', 'string'],
'status'     => ['sometimes', 'string'],
'disk'       => ['sometimes', 'string'],
```

**Fix:**
Added explicit `in:` whitelists for all four fields.

```php
// After — whitelisted values only
'entityType' => ['required', 'string', 'in:guardian,guardians,orphan,orphans,sponsor,sponsors,sponsorship,sponsorships,transaction,transactions'],
'type'       => ['sometimes', 'string', 'in:general,birth_certificate,death_certificate,national_id,medical,proof,other'],
'status'     => ['sometimes', 'string', 'in:pending,approved,rejected'],
'disk'       => ['sometimes', 'string', 'in:public,r2'],
```

---

### 9. Timing Attack in BasicAuthStaticMiddleware — HIGH

**File:** `dev/app/Http/Middleware/BasicAuthStaticMiddleware.php`
**Severity:** High

**Problem:**
Username and password were compared using PHP's `!==` operator. Standard string comparison short-circuits on the first mismatched character, allowing an attacker to guess credentials byte-by-byte by measuring response time differences.

```php
// Before — timing-unsafe
if ($request->getUser() !== $username || $request->getPassword() !== $password) {
    abort(401, ...);
}
```

**Fix:**
Replaced with `hash_equals()`, which always takes constant time regardless of where strings differ.

```php
// After — timing-safe
$userMatch = hash_equals($username, (string) $request->getUser());
$passMatch = hash_equals($password, (string) $request->getPassword());
if (!$userMatch || !$passMatch) {
    abort(401, ...);
}
```

---

### 10. Timing Attack in VerifyApiSecretMiddleware — HIGH

**File:** `dev/app/Http/Middleware/VerifyApiSecretMiddleware.php`
**Severity:** High

**Problem:**
The API secret was compared using `!==`, vulnerable to timing attacks. An attacker making many requests could statistically determine the correct API secret.

```php
// Before — timing-unsafe
if (!$apiSecret || $apiSecret !== config('trahom.api_secret')) {
    return responder()->error(401);
}
```

**Fix:**
Replaced with `hash_equals()`. Also added a null guard on the expected value so the middleware fails safely if the config is unset.

```php
// After — timing-safe
$expected = config('trahom.api_secret');
if (!$apiSecret || !$expected || !hash_equals((string) $expected, (string) $apiSecret)) {
    return responder()->error(401);
}
```

---

### 11. User Enumeration via Login Validation — HIGH

**File:** `dev/app/Http/Requests/Api/V1/Auth/LoginnRequest.php`
**Severity:** High

**Problem:**
The form request included `exists:users,email` as a validation rule. Laravel returns a distinct HTTP 422 error when this rule fails, revealing to an attacker which email addresses are registered in the system.

```php
// Before — leaks registered emails
'email' => ['required', 'string', 'email', 'exists:users,email'],
```

**Fix:**
Removed the `exists` rule. The controller now handles the "user not found" case with the same generic error as "wrong password", making it impossible to distinguish the two.

```php
// After — no enumeration possible
'email' => ['required', 'string', 'email'],
```

---

### 12. Account Status Leakage via Login Check Order — MEDIUM

**File:** `dev/app/Http/Controllers/Api/V1/LoginController.php`
**Severity:** Medium

**Problem:**
The `validate()` method checked whether the account was active **before** verifying the password. This meant an attacker who knew a registered email could determine whether that account was active or inactive without providing correct credentials, by comparing the error response codes (403 vs 422).

```php
// Before — active check before password check
private function validate(User $user, string $password): JsonResponse
{
    if (!$user->active()) {           // 403 returned first
        return responder()->error(403, 'user.inactive');
    }
    if (!Hash::check($password, $user->password)) {  // 422 only if active
        return responder()->error(422, 'validation.password.incorrect');
    }
}
```

**Fix:**
Password (and existence) are now verified first. The active check only runs after credentials are confirmed valid. Both "user not found" and "wrong password" return the same error.

```php
// After — credentials verified before status check
private function validate(?User $user, string $password): JsonResponse
{
    if (!$user || !Hash::check($password, $user->password)) {
        return responder()->error(422, 'validation.credentials.incorrect');
    }
    if (!$user->active()) {
        return responder()->error(403, 'user.inactive');
    }
}
```

---

### 13. Missing Environment Variables — LOW

**File:** `dev/.env`
**Severity:** Low

**Problem:**
`BasicAuthStaticMiddleware` read `LOG_VIEWER_BASIC_USER` and `LOG_VIEWER_BASIC_PASS` from the environment, but these variables were not defined in `.env`. The middleware denied all access when they were unset, but the missing declarations made them invisible to developers.

**Fix:**
Added placeholder entries to `.env`:

```ini
LOG_VIEWER_BASIC_USER=
LOG_VIEWER_BASIC_PASS=
```

**Action required:** Set these to strong credentials before deploying.

---

### 14. Missing Authorization Checks Across All Dashboard Controllers — HIGH

**Files:**
- `dev/app/Http/Controllers/Api/Dashboard/TransactionController.php`
- `dev/app/Http/Controllers/Api/Dashboard/AuditLogController.php`
- `dev/app/Http/Controllers/Api/Dashboard/ExportController.php`
- `dev/app/Http/Controllers/Api/Dashboard/ReportController.php`
- `dev/app/Http/Controllers/Api/Dashboard/DocumentController.php`
- `dev/app/Http/Controllers/Api/Dashboard/PermissionController.php`
- `dev/app/Http/Controllers/Api/Dashboard/DashboardStatsController.php`
- `dev/app/Http/Controllers/Api/Dashboard/RoleController.php`
- `dev/app/Http/Controllers/Api/Dashboard/GuardianController.php`
- `dev/app/Http/Controllers/Api/Dashboard/OrphanController.php`
- `dev/app/Http/Controllers/Api/Dashboard/SponsorController.php`
- `dev/app/Http/Controllers/Api/Dashboard/SponsorshipController.php` *(already had checks)*

**Severity:** High

**Problem:**
11 dashboard controllers had no permission checks beyond `auth:sanctum`. Any authenticated user — regardless of role — could read and modify transactions, audit logs, documents, exports, reports, roles, guardians, orphans, sponsors, and dashboard stats.

```php
// Before — any authenticated user could access
public function index(Request $request)
{
    $query = Transaction::query()->with([...]);
    // ...
}
```

**Fix:**
Added `hasPermission()` checks to every method across all affected controllers, using the existing typed permission enums. Read operations use `::VIEW`; write/delete operations use `::MANAGE`. Permission mapping per controller:

| Controller | Enum Used |
|------------|-----------|
| TransactionController | `TransactionPermissions::VIEW / MANAGE` |
| AuditLogController | `LogsPermissions::VIEW` |
| ExportController | Per-entity: Guardian/Orphan/Sponsor/TransactionPermissions::VIEW |
| ReportController | Per-report: GuardianPermissions / TransactionPermissions::VIEW |
| DocumentController | `GuardianPermissions::VIEW / MANAGE` |
| PermissionController | `PermissionPermissions::VIEW` |
| DashboardStatsController | `OrphanPermissions::VIEW` |
| RoleController | `RolePermissions::VIEW / MANAGE` |
| GuardianController | `GuardianPermissions::VIEW / MANAGE` |
| OrphanController | `OrphanPermissions::VIEW / MANAGE` |
| SponsorController | `SponsorPermissions::VIEW / MANAGE` |

```php
// After — permission enforced on every method
public function index(Request $request)
{
    if (! $request->user()?->hasPermission(TransactionPermissions::VIEW)) {
        return $this->error('Unauthorized', 403, 'forbidden');
    }
    $query = Transaction::query()->with([...]);
}
```

ExportController and ReportController use a permission map keyed by entity/report type so the check is always appropriate for what is being accessed:

```php
$permissionMap = [
    'guardians'    => GuardianPermissions::VIEW,
    'orphans'      => OrphanPermissions::VIEW,
    'sponsors'     => SponsorPermissions::VIEW,
    'transactions' => TransactionPermissions::VIEW,
];
if (! $request->user()?->hasPermission($permissionMap[$entityType])) {
    return $this->error('Unauthorized', 403, 'forbidden');
}
```

---

### 15. Sensitive Fields Leaked in Audit Log Diffs — MEDIUM

**File:** `dev/app/Services/AuditLogger.php`
**Severity:** Medium

**Problem:**
The `AuditLogger::diff()` method compared all model attributes without filtering. Any field that changed — including `password`, `remember_token`, and other sensitive columns — was written to the `audit_logs` table in plaintext as `old`/`new` pairs. A bcrypt hash of a password stored in an audit log can be extracted and cracked offline.

```php
// Before — no field filtering
public static function diff(array $original, array $updated): array
{
    $changes = [];
    foreach ($updated as $key => $value) {
        $old = $original[$key] ?? null;
        if ($old !== $value) {
            $changes[$key] = ['old' => $old, 'new' => $value];
        }
    }
    return $changes;
}
```

**Fix:**
Added a hardcoded blocklist of sensitive field names. Any field in the list is silently skipped and never written to the audit log.

```php
// After — sensitive fields excluded
public static function diff(array $original, array $updated): array
{
    $sensitive = ['password', 'password_hash', 'remember_token', 'token', 'secret', 'api_key', 'api_secret'];
    $changes = [];
    foreach ($updated as $key => $value) {
        if (in_array($key, $sensitive, true)) {
            continue;
        }
        $old = $original[$key] ?? null;
        if ($old !== $value) {
            $changes[$key] = ['old' => $old, 'new' => $value];
        }
    }
    return $changes;
}
```

---

### 16. No Rate Limiting on File Upload Endpoint — MEDIUM

**File:** `dev/routes/api.php`
**Severity:** Medium

**Problem:**
The `POST /upload` route had no rate limiting. An authenticated attacker could flood the endpoint with large file uploads, exhausting disk space or storage quota (Cloudflare R2) rapidly and causing a denial of service.

```php
// Before — no throttle on upload
Route::post('upload', [DashboardDocumentController::class, 'upload']);
```

**Fix:**
Added `throttle:20,1` middleware (20 requests per minute per user).

```php
// After — rate limited
Route::post('upload', [DashboardDocumentController::class, 'upload'])->middleware('throttle:20,1');
```

---

## Outstanding Actions for Production

The following items require manual configuration before deploying to production. They cannot be fixed in code alone:

| Item | Variable / Setting | Required Value |
|------|--------------------|----------------|
| HTTPS-only session cookies | `SESSION_SECURE_COOKIE` | `true` |
| Restrict CORS to real domain | `CORS_ALLOWED_ORIGINS` | `https://yourdomain.com` |
| Set log viewer basic auth | `LOG_VIEWER_BASIC_USER` | Strong username |
| Set log viewer basic auth | `LOG_VIEWER_BASIC_PASS` | Strong password (16+ chars) |
| Disable debug mode | `APP_DEBUG` | `false` |
| Set log level | `LOG_LEVEL` | `error` or `warning` |

---

*Report generated by security audit on 2026-02-21.*
