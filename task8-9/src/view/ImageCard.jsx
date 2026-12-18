export function ImageCard({ src, title, text }) {
  return (
    <figure className="image-card">
      <img className="image-card__img" src={src} alt={title} />
      <figcaption className="image-card__body">
        <h2 className="image-card__title">{title}</h2>
        <p className="image-card__text">{text}</p>
      </figcaption>
    </figure>
  );
}