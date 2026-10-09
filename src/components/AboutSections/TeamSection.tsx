import { type ReactNode, useEffect, useState } from 'react';
import './AboutSections.css';
import type { TeamMember } from './types';

export interface TeamSectionProps {
  /** Members rendered as cards; clicking a card opens a profile modal. */
  members: TeamMember[];
  /** Section heading. Defaults to "Meet the Team". */
  title?: string;
  /** Optional subheading rendered under the title. */
  subtitle?: string;
  /**
   * Optional content shown when `members` is empty. Apps that want a custom
   * empty state (e.g. "coming soon") can pass it here; omit for no empty state.
   */
  emptyState?: ReactNode;
}

const initials = (name: string) => name.split(' ').map((n) => n[0]).join('');

/**
 * Shared "Meet the Team" section used by the Cool Routes and Haqathon about
 * pages. The grid of member cards, the profile modal, and the surrounding
 * behavior (image-error fallback, Escape-to-close, body scroll lock) are
 * identical across apps, so they live here. The member data and headings are
 * passed in, since those differ per app.
 */
const TeamSection = ({
  members,
  title = 'Meet the Team',
  subtitle,
  emptyState,
}: TeamSectionProps) => {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  const handleImageError = (memberId: string) => {
    setImageErrors((prev) => new Set(prev).add(memberId));
  };

  const openMemberModal = (member: TeamMember) => setSelectedMember(member);
  const closeMemberModal = () => setSelectedMember(null);

  // Lock body scroll while the modal is open; restore on close or unmount.
  useEffect(() => {
    document.body.style.overflow = selectedMember ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedMember]);

  // Close the modal on Escape.
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMemberModal();
    };
    document.addEventListener('keydown', handleEscKey);
    return () => document.removeEventListener('keydown', handleEscKey);
  }, []);

  return (
    <>
      <section className="team-section">
        <div className="container">
          <h2>{title}</h2>
          {subtitle && <p className="team-subtitle">{subtitle}</p>}

          <div className="team-grid">
            {members.map((member) => (
              <div
                key={member.id}
                className="team-card"
                onClick={() => openMemberModal(member)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openMemberModal(member);
                }}
              >
                <div className="team-card-avatar">
                  {!imageErrors.has(member.id) && member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      onError={() => handleImageError(member.id)}
                      loading="lazy"
                    />
                  ) : (
                    <div className="avatar-placeholder">{initials(member.name)}</div>
                  )}
                </div>
                <h3 className="team-card-name">{member.name}</h3>
                <p className="team-card-role">{member.role}</p>
                {member.bio && <p className="team-card-bio">{member.bio}</p>}
                <button className="team-card-button">View Profile</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {members.length === 0 && emptyState}

      {selectedMember && (
        <div className="modal-overlay" onClick={closeMemberModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeMemberModal} aria-label="Close modal">
              ×
            </button>
            <div className="modal-header">
              <div className="modal-avatar">
                {!imageErrors.has(selectedMember.id) && selectedMember.avatarUrl ? (
                  <img
                    src={selectedMember.avatarUrl}
                    alt={selectedMember.name}
                    onError={() => handleImageError(selectedMember.id)}
                  />
                ) : (
                  <div className="avatar-placeholder large">{initials(selectedMember.name)}</div>
                )}
              </div>
              <div className="modal-info">
                <h2>{selectedMember.name}</h2>
                <p className="modal-role">{selectedMember.role}</p>
              </div>
            </div>
            <div className="modal-body">
              <div className="modal-bio">
                <p>{selectedMember.bio}</p>
              </div>
              {(selectedMember.linkedin || selectedMember.email) && (
                <div className="modal-links">
                  <h3>Connect</h3>
                  <div className="social-links">
                    {selectedMember.linkedin && (
                      <a
                        href={selectedMember.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link"
                      >
                        LinkedIn
                      </a>
                    )}
                    {selectedMember.email && (
                      <a href={`mailto:${selectedMember.email}`} className="text-link">
                        Email
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TeamSection;
