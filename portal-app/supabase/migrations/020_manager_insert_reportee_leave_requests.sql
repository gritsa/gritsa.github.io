-- Lets a Manager insert a leave_requests row on behalf of one of their reportees (and an
-- Administrator for anyone). This is the "Apply Leave" action in Manager Dashboard > My Team.
--
-- 019_manager_leave_actions.sql covered leave_balances and leave_grants but missed this table:
-- the only INSERT policy on leave_requests (001_initial_schema.sql) is auth.uid() = employee_id,
-- so a manager submitting for a reportee fails with "new row violates row-level security policy".
--
-- Scoped to the caller's own reportees (users.manager_id = auth.uid()) so a manager can't file
-- leave for people outside their team. The policy deliberately doesn't constrain status: the UI
-- inserts these as already-approved, and a stricter check would just need updating if that changes.

CREATE POLICY "Managers and Admins can insert reportee leave requests"
  ON public.leave_requests FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'Administrator'
          OR (u.role = 'Manager' AND EXISTS (
            SELECT 1 FROM public.users e
            WHERE e.id = leave_requests.employee_id AND e.manager_id = auth.uid()
          ))
        )
    )
  );
