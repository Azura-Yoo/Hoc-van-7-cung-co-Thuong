-- Keep one grade-feedback inbox item per submission.
-- Applying this migration is a separate deployment step; do not run against production
-- until the application release is explicitly approved.

create unique index if not exists student_inbox_messages_submission_type_uidx
  on public.student_inbox_messages (submission_id, message_type);

drop policy if exists "student_inbox_teacher_update_grade_feedback"
  on public.student_inbox_messages;

create policy "student_inbox_teacher_update_grade_feedback"
on public.student_inbox_messages
for update
to authenticated
using (
  teacher_id = (select auth.uid())
  and sender_id = (select auth.uid())
  and message_type = 'grade_feedback'
)
with check (
  teacher_id = (select auth.uid())
  and sender_id = (select auth.uid())
  and message_type = 'grade_feedback'
  and recipient_id = student_id
);

-- Enforce the two-attempt limit at the database layer as well as in the UI.
-- Preflight against current production data found no attempt values outside 1-2
-- and no duplicate (assignment, student, attempt) groups.
create unique index if not exists submissions_assignment_student_attempt_uidx
  on public.submissions (assignment_id, student_id, attempt);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'submissions_attempt_range_check'
      and conrelid = 'public.submissions'::regclass
  ) then
    alter table public.submissions
      add constraint submissions_attempt_range_check check (attempt between 1 and 2);
  end if;
end
$$;
