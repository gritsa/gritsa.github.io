-- Add an 'Approved_Settled' expense status plus a settlement note.
--
-- Why: some approved expenses are already reimbursed outside the payroll cycle
-- (e.g. paid directly by finance, or via a corporate card). These must still
-- appear on the salary slip for the record, but HR-Finance must NOT pay the
-- amount again as part of the salary. A separate status ('Approved_Settled')
-- keeps them visible in expense lists and payslip views while excluding them
-- from the auto-filled expense reimbursement total, and `settlement_note`
-- records how/where the money was actually settled.

-- Widen the status CHECK. The inline constraint from 012_expenses_schema.sql
-- was auto-named `expenses_status_check` by Postgres.
ALTER TABLE public.expenses DROP CONSTRAINT expenses_status_check;

ALTER TABLE public.expenses ADD CONSTRAINT expenses_status_check
  CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Approved_Settled'));

-- How/where the expense was settled externally (required by the UI when a
-- manager uses "Approve & Settle"; free-text, not enforced at the DB level).
ALTER TABLE public.expenses ADD COLUMN settlement_note TEXT;
