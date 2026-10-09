/** A single team member shown in the shared "Meet the Team" section. */
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl?: string;
  linkedin?: string;
  email?: string;
}
