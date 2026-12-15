import { db } from './db.ts';
import { liveState, type LiveState } from './rules.ts';

export type LiveClass = {
  id: string; title: string; description: string; courseCode: string | null; tutorId: string | null; tutor: string;
  startsAt: Date; minutes: number; capacity: number | null; seats: number; mine: boolean; joinUrl: string | null; state: LiveState;
};

/** Classes that have not ended yet, soonest first. The join link is only read by pages that check who may see it. */
export async function loadLive({ userId = null, course = null, mineOnly = false, limit = 100 }: { userId?: string | null; course?: string | null; mineOnly?: boolean; limit?: number } = {}): Promise<LiveClass[]> {
  const rows = await (await db()).query(
    `select l.id, l.title, l.description, l.course_code, l.tutor_id, l.tutor_name, l.starts_at, l.minutes, l.capacity, l.join_url,
            (select count(*)::int from live_seats s where s.class_id = l.id) as seats,
            exists (select 1 from live_seats s where s.class_id = l.id and s.user_id = $1::uuid) as mine
       from live_classes l
      where l.starts_at + l.minutes * interval '1 minute' > now()
        and ($2::text is null or l.course_code = $2)
        and (not $3::boolean or exists (select 1 from live_seats s where s.class_id = l.id and s.user_id = $1::uuid))
      order by l.starts_at
      limit $4`,
    [userId, course, mineOnly, limit],
  );
  return rows.map((r) => {
    const startsAt = new Date(r.starts_at);
    return {
      id: r.id, title: r.title, description: r.description, courseCode: r.course_code, tutorId: r.tutor_id, tutor: r.tutor_name,
      startsAt, minutes: r.minutes, capacity: r.capacity, seats: r.seats, mine: r.mine, joinUrl: r.join_url, state: liveState(startsAt, r.minutes),
    };
  });
}
