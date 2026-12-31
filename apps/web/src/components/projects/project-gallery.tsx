'use client';

import { useEffect, useRef, useState } from 'react';

import type { SiteContent } from '../../content/types';
import { GalleryTrack } from './gallery-track';
import styles from './project-gallery.module.css';

interface GalleryProps {
  readonly title: string;
  readonly imageUrls: readonly string[];
  readonly content: SiteContent['projects'];
}

/**
 * A project's screenshots on its own page: one large image, a filmstrip of
 * thumbnails under it, and the whole screen when the image is pressed.
 *
 * It takes the height of one image however many there are, so the project's
 * title stays on a phone's first screen.
 */
export function ProjectGallery({ title, imageUrls, content }: GalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <section className={styles.section} aria-label={content.gallery.label}>
        <GalleryTrack
          count={imageUrls.length}
          content={content.gallery}
          renderSlide={(index) => (
            <button
              type="button"
              className={styles.open}
              aria-haspopup="dialog"
              onClick={() => setOpenIndex(index)}
            >
              <img
                src={imageUrls[index]}
                alt={nameOf(title, index, content)}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </button>
          )}
          renderFooter={(current, show) =>
            imageUrls.length === 1 ? null : (
              <Thumbnails imageUrls={imageUrls} current={current} content={content} show={show} />
            )
          }
        />
      </section>

      {openIndex === null ? null : (
        <GalleryDialog
          title={title}
          imageUrls={imageUrls}
          content={content}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}

/** The filmstrip. It scrolls along when the current image's thumbnail is out of sight. */
function Thumbnails({
  imageUrls,
  current,
  content,
  show,
}: Omit<GalleryProps, 'title'> & {
  readonly current: number;
  readonly show: (index: number) => void;
}) {
  const stripRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const thumbnail = strip?.children[current];

    if (strip === null || thumbnail === undefined) {
      return;
    }

    // Not `scrollIntoView`, which would also scroll the page down to the strip.
    const bounds = strip.getBoundingClientRect();
    const { left, right } = thumbnail.getBoundingClientRect();

    if (left < bounds.left || right > bounds.right) {
      strip.scrollLeft += (left + right - bounds.left - bounds.right) / 2;
    }
  }, [current]);

  return (
    <ul ref={stripRef} className={styles.thumbnails}>
      {imageUrls.map((url, index) => (
        <li key={url}>
          <button
            type="button"
            className={styles.thumbnail}
            aria-label={`${content.gallery.show} ${index + 1}`}
            aria-current={index === current}
            onClick={() => show(index)}
          >
            <img src={url} alt="" loading="lazy" decoding="async" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** A native `<dialog>`, for the reasons `TimelineModal` records. */
function GalleryDialog({
  title,
  imageUrls,
  content,
  initialIndex,
  onClose,
}: GalleryProps & { readonly initialIndex: number; readonly onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  // A closed dialog has no width, so the track waits until it can be placed.
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
    setIsShown(true);
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-label={title} onClose={onClose}>
      {isShown ? (
        <GalleryTrack
          count={imageUrls.length}
          initialIndex={initialIndex}
          content={content.gallery}
          renderSlide={(index) => (
            <img src={imageUrls[index]} alt={nameOf(title, index, content)} decoding="async" />
          )}
          renderFooter={() => (
            <button
              type="button"
              autoFocus
              className={`${styles.glass} ${styles.close}`}
              aria-label={content.gallery.close}
              onClick={() => dialogRef.current?.close()}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        />
      ) : null}
    </dialog>
  );
}

function nameOf(title: string, index: number, content: SiteContent['projects']): string {
  return `${content.screenshotLabel} ${index + 1}: ${title}`;
}
