import { ReactNode, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

const REVEAL_PX = 88;
const OPEN_THRESHOLD = 44;
const TAP_SLOP_PX = 6;

type SwipeableExpenseRowProps = {
  children: ReactNode;
  onDelete: () => void | Promise<void>;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onTap?: () => void;
  disabled?: boolean;
};

export function SwipeableExpenseRow({
  children,
  onDelete,
  isOpen,
  onOpenChange,
  onTap,
  disabled = false,
}: SwipeableExpenseRowProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);

  const restingOffset = isOpen ? -REVEAL_PX : 0;
  const offset = isDragging ? dragOffset : restingOffset;

  const onPointerDown = (event: React.PointerEvent) => {
    if (disabled || isDeleting) return;
    setIsDragging(true);
    startXRef.current = event.clientX;
    startOffsetRef.current = restingOffset;
    setDragOffset(restingOffset);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!isDragging || disabled) return;
    const delta = event.clientX - startXRef.current;
    const next = Math.min(0, Math.max(-REVEAL_PX, startOffsetRef.current + delta));
    setDragOffset(next);
  };

  const finishDrag = (event: React.PointerEvent) => {
    if (!isDragging) return;
    const isTap = Math.abs(event.clientX - startXRef.current) < TAP_SLOP_PX;
    setIsDragging(false);
    setDragOffset(0);

    if (isTap) {
      if (isOpen) onOpenChange(false);
      else onTap?.();
      return;
    }
    onOpenChange(dragOffset <= -OPEN_THRESHOLD);
  };

  const cancelDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setDragOffset(0);
    onOpenChange(dragOffset <= -OPEN_THRESHOLD);
  };

  const handleDelete = async () => {
    if (disabled || isDeleting) return;
    if (!window.confirm("Delete this expense?")) return;
    setIsDeleting(true);
    try {
      await onDelete();
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const revealDelete = offset < 0;

  return (
    <div className="relative isolate overflow-hidden rounded-[22px]">
      <div
        className={`absolute inset-y-0 right-0 z-0 flex w-[88px] items-center justify-center bg-danger transition-opacity duration-150 ${
          revealDelete ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting || !revealDelete}
          className="grid h-full w-full place-items-center border-0 bg-danger text-white disabled:opacity-60"
          aria-label="Delete expense"
        >
          <Trash2 size={22} />
        </button>
      </div>

      <div
        className={`relative z-10 w-full min-w-full select-none touch-pan-y ${onTap ? "cursor-pointer" : ""} ${isDragging ? "" : "transition-transform duration-200 ease-out"}`}
        style={{ transform: `translateX(${offset}px)`, touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={cancelDrag}
      >
        <div className="w-full rounded-[22px] bg-white shadow-[0_3px_10px_rgba(43,52,54,0.07)]">
          {children}
        </div>
      </div>
    </div>
  );
}