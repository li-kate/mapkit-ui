import { type ReactNode, useEffect, useState } from 'react';
import './Panel.css';

export interface PanelProps {
  isOpen: boolean;
  togglePanel: () => void;
  title: string;
  children: ReactNode;
  snapPositions?: number[];
}

/**
 * Shared slide-out panel shell used across apps.
 *
 * Provides the drawer chrome (header with title + close "×" button), the
 * desktop/mobile slide transitions, and mobile drag-to-resize behavior. Panel
 * *content* is supplied by each app via `children`, so apps customize what is
 * inside the panel while sharing the same chrome and close behavior.
 */
const Panel = ({ isOpen, togglePanel, title, children }: PanelProps) => {
  const [dragging, setDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [top, setTop] = useState(45);
  const isMobile = window.innerWidth <= 768;

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setDragging(true);
    setStartY('touches' in e ? e.touches[0].clientY : e.clientY);
  };

  const handleDragMove = (e: MouseEvent | TouchEvent) => {
    if (!dragging) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    if ('touches' in e) e.preventDefault();

    const delta = clientY - startY;
    const newTop = Math.min(Math.max(top + (delta / window.innerHeight) * 100, 10), 85);
    setTop(newTop);
    setStartY(clientY);
  };

  const handleDragEnd = () => {
    setDragging(false);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);

      window.addEventListener('touchmove', handleDragMove, { passive: false });
      window.addEventListener('touchend', handleDragEnd);
    } else {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);

      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);

      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    };
  }, [dragging]);

  const bottomBarHeight = 100;
  const contentHeight = isMobile
    ? window.innerHeight - (top / 100) * window.innerHeight - 60 - bottomBarHeight
    : undefined;

  return (
    <div
      className={`sidebar ${isOpen ? 'open' : 'closed'}`}
      style={isMobile ? { top: `${top}vh` } : undefined}
    >
      <div
        className="sidebar-header sidebar-drag-handle"
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
      >
        <h6 className="sidebar-title">{title}</h6>
        <button className="sidebar-toggle" onClick={togglePanel} aria-label={`Close ${title}`}>
          ×
        </button>
      </div>
      <div
        className="sidebar-content"
        style={isMobile ? { height: `${contentHeight}px`, paddingBottom: `${bottomBarHeight}px` } : undefined}
      >
        {children}
      </div>
    </div>
  );
};

export default Panel;
