import { type ReactNode } from 'react';
import './AboutSections.css';

export interface AcknowledgementsSectionProps {
  /** Section heading. Defaults to "Acknowledgements". */
  title?: string;
  /**
   * The acknowledgements copy. Passed as children because the text (and the
   * organizations credited) differs per app.
   */
  children: ReactNode;
}

/**
 * Shared "Acknowledgements" section shell. The layout, gold accent bar, and
 * typography are shared; each app supplies its own credit text as children.
 */
const AcknowledgementsSection = ({
  title = 'Acknowledgements',
  children,
}: AcknowledgementsSectionProps) => (
  <section className="acknowledgements-section">
    <div className="container">
      <h2>{title}</h2>
      <p className="acknowledgements-text">{children}</p>
    </div>
  </section>
);

export default AcknowledgementsSection;
