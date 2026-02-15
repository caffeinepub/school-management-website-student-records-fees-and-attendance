# Specification

## Summary
**Goal:** Allow any signed-in (non-anonymous) user to reset/clear the current admin bootstrap state, fully removing prior admin privileges, while keeping the existing UI flow and showing accurate English error messaging.

**Planned changes:**
- Backend: Update `resetAdminState()` authorization to allow any signed-in (non-anonymous) caller to perform an admin reset; keep anonymous callers unauthorized with a clear error.
- Backend: Ensure `resetAdminState()` fully clears admin bootstrap/authorization state so previously-admin principals no longer have admin privileges, and bootstrap status reflects that no admin exists.
- Backend: After a successful reset, allow `bootstrapFirstAdmin()` to be run again to claim a new first admin.
- Frontend: Keep the current admin reset UI flow, but ensure toasts are in English and display the most specific backend error message when a reset fails.
- Frontend: On successful reset, refresh bootstrap status and automatically transition from “Access Restricted” to the “Initial Setup” claim-admin screen without a manual reload.

**User-visible outcome:** A signed-in user can tap “Reset Admin Setup” to clear the admin state even if they aren’t an admin; anonymous users are blocked with an English unauthorized error, and after a successful reset the app returns to the initial admin setup screen so a new admin can be bootstrapped.
