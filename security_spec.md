# Security Specification - ChessPro Manager

## 1. Data Invariants
- A `lessonPass` must always belong to a valid `student`.
- `remainingHours` cannot exceed `totalHours`.
- `expiryDate` must be after `startDate`.
- Only the coach (admin) can create students, create passes, spend hours, and extend deadlines.
- Parents can only read their own child's data and logs.
- `status` must be 'active' for hours to be spent.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)
1. **Self-Promotion**: Authenticated user trying to write to `settings/global` to make themselves coach.
2. **Identity Spoofing**: Parent A trying to read `students/{id}` for Parent B's child.
3. **Price Manipulation**: Parent trying to create a `lessonPass` for 100 hours for 1 ruble.
4. **Time Travel**: Coach trying to set a `startDate` in the past (actually, coach is trusted, but we should prevent negative durations).
5. **Double Spend**: Trying to `spend` more hours than are currently `remaining`.
6. **Ghost Student**: Creating a `lessonPass` for a `studentId` that doesn't exist.
7. **Negative Hours**: Update `remainingHours` to -5.
8. **Shadow Field**: Adding `isVerified: true` to a student record.
9. **Admin Lockout**: Trying to delete the `settings/global` document.
10. **Query Scraper**: Parent trying to `list` all students.
11. **Expired Usage**: Trying to spend hours from an `expired` pass.
12. **Wait for It**: Parent trying to extend their own `expiryDate`.

## 3. Test Runner (Draft Plan)
- Verify `allow create: if isAdmin()` for `students`.
- Verify `allow list: if resource.data.parentEmail == request.auth.token.email` for parents.
- Verify `isValidPass()` helper on writes.
