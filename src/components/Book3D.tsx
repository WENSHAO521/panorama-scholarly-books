import type { CSSProperties } from "react";
import type { Book } from "@/data/books";
import BookCover from "@/components/BookCover";

/** A cover as a bound book: the real front cover, and a page block whose
    thickness follows the recorded page count. */
export default function Book3D({ book, alt = "", eager = false, className = "" }: { book: Book; alt?: string; eager?: boolean; className?: string }) {
  const depth = Math.round(Math.min(44, Math.max(18, (book.pages ?? 300) / 11)));
  return (
    <div className={`book3d ${className}`} style={{ "--depth": `${depth}px` } as CSSProperties}>
      <div className="book3d-front">
        <BookCover book={book} alt={alt} eager={eager} />
      </div>
      <span className="book3d-pages" aria-hidden="true" />
      <span className="book3d-back" aria-hidden="true" />
    </div>
  );
}
