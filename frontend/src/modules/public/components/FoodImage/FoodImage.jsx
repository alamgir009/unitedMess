import { useState, memo } from 'react';

/**
 * FoodImage
 * Lazy-loads an image and shows an animated shimmer skeleton until ready.
 *
 * Props:
 *   src       {string}  — image URL
 *   alt       {string}  — alt text
 *   className {string}  — extra classes forwarded to <img>
 */
const FoodImage = memo(({ src, alt, className }) => {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className="relative w-full h-full overflow-hidden bg-[var(--bg-muted)]">
            {/* Solid surface placeholder shown until image loads */}
            {!loaded && (
                <div className="absolute inset-0 bg-[var(--bg-muted)]" />
            )}

            <img
                src={src}
                alt={alt}
                loading="lazy"
                decoding="async"
                onLoad={() => setLoaded(true)}
                className={`${className} object-cover motion-safe:transition-opacity motion-safe:duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
            />
        </div>
    );
});

FoodImage.displayName = 'FoodImage';

export default FoodImage;