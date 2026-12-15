import { Calendar, MapPin, Phone, User } from './icons';
import { IconField, IconSelect } from './icon-field';
import { GENDERS, latestBirthDate, STATES } from '@/lib/rules';

/** Phone, date of birth, gender and state: asked at sign-up, or once after signing up with Google. */
export function DetailsFields() {
  return (
    <>
      <IconField id="phone" label="Phone number" icon={Phone} type="tel" autoComplete="tel" maxLength={20} required placeholder="0800 000 0000" />
      <div className="grid gap-5 sm:grid-cols-2">
        <IconField id="dob" label="Date of birth" icon={Calendar} type="date" autoComplete="bday" required min="1920-01-01" max={latestBirthDate()} />
        <IconSelect id="gender" label="Gender" icon={User} placeholder="Choose" options={Object.entries(GENDERS)} required />
      </div>
      <IconSelect id="location" label="State you live in" icon={MapPin} placeholder="Choose your state" options={STATES} required autoComplete="address-level1" />
    </>
  );
}
