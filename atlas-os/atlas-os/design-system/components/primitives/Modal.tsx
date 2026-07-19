/**
 * Atlas OS — Modal Primitive
 *
 * Accessible modal dialog with overlay, close-on-escape and close-on-click-outside.
 * All visual properties reference design tokens.
 *
 * Usage:
 *   <Modal open={isOpen} onClose={() => setOpen(false)}>
 *     <Modal.Header>Title</Modal.Header>
 *     <Modal.Body>Content</Modal.Body>
 *     <Modal.Footer>Actions</Modal.Footer>
 *   </Modal>
 */

"use client";

import {
  useEffect,
  useCallback,
  type ReactNode,
  type HTMLAttributes,
} from "react";
import { createPortal } from "react-dom";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { semanticRadius } from "../../tokens/radius";
import { semanticShadows } from "../../tokens/shadows";
import { textStyles } from "../../tokens/typography";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ModalProps {
  children: ReactNode;
  open: boolean;
  onClose: () => void;
  size?: "sm" | "md" | "lg";
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
}

export interface ModalHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface ModalBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const SIZE_MAP = {
  sm: "400px",
  md: "520px",
  lg: "640px",
} as const;

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: semanticColors.overlay,
  animation: "modalOverlayIn 200ms ease-out",
};

const dialogStyle = (size: "sm" | "md" | "lg"): React.CSSProperties => ({
  width: "100%",
  maxWidth: SIZE_MAP[size],
  maxHeight: "85vh",
  backgroundColor: semanticColors.surface.elevated,
  borderRadius: semanticRadius.dialog,
  boxShadow: semanticShadows.dialog,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  animation: "modalDialogIn 200ms ease-out",
});

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: `${semanticSpacing.inset.md} ${semanticSpacing.inset.sm}`,
  borderBottom: `1px solid ${semanticColors.border.subtle}`,
};

const bodyStyle: React.CSSProperties = {
  flex: 1,
  overflowY: "auto",
  padding: semanticSpacing.inset.sm,
};

const footerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "8px",
  padding: `${semanticSpacing.inset.md} ${semanticSpacing.inset.sm}`,
  borderTop: `1px solid ${semanticColors.border.subtle}`,
};

/* -------------------------------------------------------------------------- */
/*  Sub-Components                                                            */
/* -------------------------------------------------------------------------- */

function ModalHeader({ children, style, ...props }: ModalHeaderProps) {
  return (
    <div style={{ ...headerStyle, ...style } as React.CSSProperties} {...props}>
      <div style={{ ...textStyles.title3 as React.CSSProperties, color: semanticColors.text.primary, margin: 0 }}>
        {children}
      </div>
    </div>
  );
}

function ModalBody({ children, style, ...props }: ModalBodyProps) {
  return (
    <div style={{ ...bodyStyle, ...style } as React.CSSProperties} {...props}>
      {children}
    </div>
  );
}

function ModalFooter({ children, style, ...props }: ModalFooterProps) {
  return (
    <div style={{ ...footerStyle, ...style } as React.CSSProperties} {...props}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Modal Component                                                      */
/* -------------------------------------------------------------------------- */

function ModalComponent({
  children,
  open,
  onClose,
  size = "md",
  closeOnOverlay = true,
  closeOnEsc = true,
}: ModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === "Escape") onClose();
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  const dialog = (
    <div
      style={overlayStyle}
      onClick={(e) => {
        if (closeOnOverlay && e.target === e.currentTarget) onClose();
      }}
    >
      <style>{`
        @keyframes modalOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalDialogIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <div
        role="dialog"
        aria-modal="true"
        style={dialogStyle(size)}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}

/* -------------------------------------------------------------------------- */
/*  Compound Export                                                           */
/* -------------------------------------------------------------------------- */

export const Modal = Object.assign(ModalComponent, {
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
});
