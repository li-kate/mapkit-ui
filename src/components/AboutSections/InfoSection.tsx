import './AboutSections.css';

export interface InfoSectionProps {
  /** Email the "Contact Us" button opens (via mailto:). */
  contactEmail: string;
  /** Contact card heading. Defaults to "Contact Us". */
  contactTitle?: string;
  /** Contact card body copy. */
  contactText: string;
  /** Contact button label. Defaults to "Contact Us". */
  contactButtonLabel?: string;
  /**
   * Optional privacy-policy card. When provided, a second card is shown
   * alongside the contact card. Omit it to render the contact card alone
   * (e.g. Haqathon has no privacy policy page).
   */
  privacy?: {
    title?: string;
    text: string;
    buttonLabel?: string;
    /** Invoked when the privacy button is clicked (e.g. navigate to a route). */
    onViewPrivacy: () => void;
  };
}

/**
 * Shared "Contact / Privacy" footer section. The contact card is always
 * rendered; the privacy card is opt-in. When both are present they sit in a
 * two-column grid, matching the Cool Routes layout.
 */
const InfoSection = ({
  contactEmail,
  contactTitle = 'Contact Us',
  contactText,
  contactButtonLabel = 'Contact Us',
  privacy,
}: InfoSectionProps) => {
  const cards = (
    <>
      <div className="info-card">
        <h2>{contactTitle}</h2>
        <p>{contactText}</p>
        <button
          className="contact-button"
          onClick={() => {
            window.location.href = `mailto:${contactEmail}`;
          }}
        >
          {contactButtonLabel}
        </button>
      </div>

      {privacy && (
        <div className="info-card">
          <h2>{privacy.title ?? 'Privacy Policy'}</h2>
          <p>{privacy.text}</p>
          <button className="contact-button" onClick={privacy.onViewPrivacy}>
            {privacy.buttonLabel ?? 'View Privacy Policy'}
          </button>
        </div>
      )}
    </>
  );

  return (
    <section className="info-section">
      <div className="container">
        {privacy ? <div className="info-grid">{cards}</div> : cards}
      </div>
    </section>
  );
};

export default InfoSection;
