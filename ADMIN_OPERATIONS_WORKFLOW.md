# Admin Operations Workflow (Runbook)

This runbook defines the day-to-day admin flow for Green Miles operations across driver onboarding, route setup, ride assignment, and operational failure handling.

## 1) Access and prerequisites

- Login as admin at `/login` with configured admin credentials.
- Open Admin pages:
  - Dashboard: `/admin`
  - Operations: `/admin/operations`
- Confirm backend health before operations:
  - `GET /actuator/health` should return `UP`.
- Confirm required seed/master data exists:
  - Cities available for route creation.
  - At least one active driver and mapped car for assignment.

## 2) Driver onboarding workflow

### 2.1 Intake (Add Driver)

From **Admin Operations -> Add Driver**:

- Required business fields:
  - `full name`
  - `mobile number`
  - `email`
  - `address`
  - `photo` (UI preview / virtual ID)
  - `licence number`
  - `VID proof number`
- Submit creates:
  - driver record
  - driver profile
  - mapped car record

### 2.2 Validation checks

- Ensure unique phone/license.
- Verify status appears under **Registered Drivers**.
- Open **View Details** to validate profile data and car mapping.

### 2.3 Exceptions and operator actions

- **Duplicate phone/license** -> backend returns validation error; correct and retry.
- **Temporary backend/network issue** -> retry once; if repeated, check backend logs and DB connectivity.
- **Wrong KYC data** -> update via admin maintenance flow (or recreate with corrected details in non-prod).

## 3) Route setup workflow

### 3.1 Create route

From **Admin Operations -> Add Route**:

- Choose:
  - `start city`
  - `end city`
  - `base fare`
  - `default seats`
- System generates route code automatically.

### 3.2 Validation checks

- Route appears in routes list and assignment dropdown.
- Start/end cannot be same city.
- Base fare and seats are positive valid numbers.

### 3.3 Exceptions

- **Start city = End city** -> correct cities and resubmit.
- **City not found / stale data** -> refresh admin page and verify city master table.

## 4) Assignment lifecycle (Assign driver to route)

### 4.1 Create assignment

From **Admin Operations -> Assign Driver to Route**:

- Select:
  - `route`
  - `driver`
  - `car` (restricted to selected driver)
  - `start time`
  - `available seats`
- Submit creates ride assignment and active ride entry.

### 4.2 Verification

- New item appears in **Admin Live Ops**.
- Ticket/token preview shows route, car, and assigned driver correctly.
- `GET /api/v1/admin/ride-assignments` includes the new ride.

### 4.3 Exceptions

- **Car not mapped to driver** -> select correct car or fix driver-car mapping.
- **Invalid start time format** -> use UI datetime picker.
- **Seat count invalid** -> keep within backend constraints.

## 5) Pending application widgets workflow

Widgets on admin screen:

- **Driver Registrations**: pending driver applications
- **Route Attestation**: pending ride/route applications

Actions:

- Approve -> status moves to approved and disappears from pending list.
- Reject -> status moves to rejected and disappears from pending list.

Operational note:

- Zero pending entries is valid and indicates queue is clear.

## 6) Payment logs workflow

From **Payment Logs** section:

- Filter by status (`SUCCESS`, `FAILED`, `PENDING`, `ALL`)
- Search by payment/booking/ref/method
- Verify transaction details:
  - payment log ID
  - booking ID
  - user ID
  - ride ID
  - amount, status, reference

Escalation:

- Repeated failed payments with same method/reference pattern should be escalated to payment provider/infra check.

## 7) Failure handling and incident checklist

When admin operations fail:

1. Confirm backend and DB are healthy.
2. Check auth token/session validity (re-login if needed).
3. Validate payload-level field errors surfaced in UI.
4. Check endpoint behavior quickly:
   - `/api/v1/admin/dashboard`
   - `/api/v1/admin/drivers`
   - `/api/v1/admin/routes`
   - `/api/v1/admin/ride-assignments`
   - `/api/v1/admin/payments`
5. Review backend logs for stack traces and SQL/auth errors.
6. Run smoke verifier:
   - `./run-admin-smoke.ps1 -BaseUrl "http://localhost:8080"`

## 8) Deployment readiness checks for admin ops

- Admin login successful.
- Add driver / add route / assign ride flows pass.
- Payment logs render without 4xx/5xx.
- Pending widgets load (empty or with valid data).
- Audit logs endpoint responds.
- Ops metrics endpoint responds.

If all pass, admin operations are deployment-ready for the current release.

