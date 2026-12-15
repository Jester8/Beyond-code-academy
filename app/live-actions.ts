'use server';

import { revalidatePath } from 'next/cache';
import type { FormState } from '@/components/action-form';
import { db } from '@/lib/db';
import { findCourse } from '@/lib/learning';
import { isMeetingLink, lagosTime } from '@/lib/rules';
import { currentUser, requireUser } from '@/lib/session';

const refresh = () => { revalidatePath('/live'); revalidatePath('/dashboard'); };
const field = (data: FormData, name: string, max = 200) => String(data.get(name) ?? '').trim().slice(0, max);

/** Any signed-in student can save a seat, while seats are left and the class has not ended. */
export async function saveSeat(classId: string) {
  const user = await requireUser('/live');
  await (await db()).query(
    `insert into live_seats (class_id, user_id)
     select l.id, $2::uuid from live_classes l
      where l.id = $1::uuid and l.starts_at + l.minutes * interval '1 minute' > now()
        and (l.capacity is null or (select count(*) from live_seats s where s.class_id = l.id) < l.capacity)
     on conflict do nothing`,
    [classId, user.id],
  );
  refresh();
}

export async function leaveSeat(classId: string) {
  const user = await requireUser('/live');
  await (await db()).query('delete from live_seats where class_id = $1::uuid and user_id = $2::uuid', [classId, user.id]);
  refresh();
}

/** Tutors and admins schedule classes. The role is checked here, not only by hiding the form. */
export async function scheduleClass(_: FormState, data: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user || user.role === 'student') return { error: 'Only tutors can schedule live classes.' };
  const title = field(data, 'title', 120);
  const course = field(data, 'course', 10).toUpperCase();
  const startsAt = lagosTime(field(data, 'day', 10), field(data, 'time', 5));
  const minutes = Number(field(data, 'minutes', 4));
  const link = field(data, 'link', 300);
  const capacityText = field(data, 'capacity', 5);
  const capacity = capacityText ? Number(capacityText) : null;
  if (title.length < 4) return { error: 'Give the class a title people will understand, for example "Build your first web page".' };
  if (course && !(await findCourse(course))) return { error: 'Choose a course from the list, or "Open to everyone".' };
  if (!startsAt) return { error: 'Choose a date and a start time.' };
  if (startsAt.getTime() < Date.now()) return { error: 'Choose a start time in the future.' };
  if (!Number.isInteger(minutes) || minutes < 15 || minutes > 240) return { error: 'A class can last between 15 minutes and 4 hours.' };
  if (link && !isMeetingLink(link)) return { error: 'Paste the full meeting link, starting with https://' };
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000)) return { error: 'Seats must be a number from 1 to 1000, or left empty for no limit.' };
  await (await db()).query(
    `insert into live_classes (course_code, title, description, tutor_id, tutor_name, starts_at, minutes, join_url, capacity)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [course || null, title, field(data, 'description', 500), user.id, user.name, startsAt.toISOString(), minutes, link || null, capacity],
  );
  refresh();
  return { note: 'Class scheduled. Students can save a seat now.' };
}

/** The tutor who scheduled a class, or an admin, can cancel it. */
export async function cancelClass(classId: string) {
  const user = await currentUser();
  if (!user || user.role === 'student') return;
  await (await db()).query(
    'delete from live_classes where id = $1::uuid and ($2 = \'admin\' or tutor_id = $3::uuid)',
    [classId, user.role, user.id],
  );
  refresh();
}
