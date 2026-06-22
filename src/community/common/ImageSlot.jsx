export default function ImageSlot({ src, alt, compact = false }) {
  return (
    <div className={`community-image-slot right-image-slot ${compact ? "compact" : ""} ${src ? "has-image" : "empty"}`}>
      {src && <img src={src} alt={alt} />}
    </div>
  );
}
