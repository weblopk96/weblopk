# Firestore Security Rules Specification

## 1. Data Invariants
1. `admin_credentials/{credId}` is strictly private (`credId == "default"`): only a verified studio administrator (`request.auth.token.email == "weblopk96@gmail.com"` AND `request.auth.token.email_verified == true`) can read (`get`), create, or update it. `list` and `delete` are denied. Passwords are stored strictly as hex-encoded PBKDF2-SHA256 hashes paired with cryptographic random salts (`>= 32` hex chars) and server-enforced timestamps (`request.time`).
2. `disciplines/{disciplineId}` stores custom engineering disciplines managed by the studio admin: publicly readable (`get`, `list`) so visitors on `/` and `/work` can view labels and filter tags, while `create` and `delete` require `isAdmin()`, strict slug ID regex (`^[a-z0-9][a-z0-9-]{1,47}$`), validated label (`2..48` chars), valid `colorKey` enum, `ownerUid == request.auth.uid`, and server-enforced `createdAt == request.time`.
3. `projects/{projectId}` documents are publicly readable (`get`, `list`) for the `/`, `/work`, and `/work/{projectId}` showcases, while `create`, `update`, and `delete` require `isAdmin()`, strict document ID regex (`^[a-zA-Z0-9_-]+$`, `<= 128` chars), strict key allowlisting (`hasAll` + `hasOnly`), bounded field sizes, `https?://` URL validation, bounded `extraLinks` list (`<= 20` `{label, url}` objects), valid discipline slug (`^[a-z0-9][a-z0-9-]{1,47}$`), immutable `createdAt`/`ownerUid`, and server-enforced `request.time`.
4. Every unspecified collection path falls into the explicit catch-all `allow read, write: if false;`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated credential read**: `get /admin_credentials/default` with `auth == null`.
2. **Non-admin user credential read**: `get /admin_credentials/default` with `auth.token.email = "attacker@example.com"`, `email_verified = true`.
3. **Unverified admin email spoof**: `get /admin_credentials/default` with `auth.token.email = "weblopk96@gmail.com"`, `email_verified = false`.
4. **Credential list scraping**: `list /admin_credentials` even by authenticated user.
5. **Shadow field on credential create**: `create /admin_credentials/default` with extra `"isSuperAdmin": true`.
6. **Weak/plaintext passwordHash on credential create**: `create /admin_credentials/default` with `"passwordHash": "admin123"`.
7. **Forged ownerUid on custom discipline create**: `create /disciplines/ai-ml` with `"ownerUid": "someone-else"`.
8. **Unbounded or XSS extraLinks array on project create**: `create /projects/proj1` with `extraLinks` having `> 20` items or `url: "javascript:alert(1)"`.
9. **XSS javascript: URI in projectUrl/imageUrl**: `create /projects/proj1` with `projectUrl: "javascript:alert(1)"`.
10. **Oversized or invalid discipline slug on project**: `create /projects/proj1` with `discipline: "<script>alert(1)</script>"`.
11. **Shadow field on project update**: `update /projects/proj1` adding `"featuredRank": 1` or changing `createdAt`.
12. **Unauthenticated project or discipline write/delete**: `create`/`update`/`delete /projects/proj1` or `/disciplines/ai-ml` when `auth == null` or non-admin user.
