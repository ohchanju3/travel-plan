const CATEGORY_EMOJI = {
  '관광명소': '🏖️',
  '액티비티': '🤿',
  '맛집': '🍜',
  '카페·바': '☕',
  '카페/바': '☕',
  '쇼핑': '🛍️',
  '숙소': '🏨',
};

export default function PlaceCard({ place, onClick }) {
  const emoji = CATEGORY_EMOJI[place.category] || '📌';
  const isMust = place.priority === 'must';

  return (
    <article
      className={`place-card${isMust ? ' place-card--must' : ''}`}
      onClick={() => onClick(place)}
    >
      <div className="place-card__badges">
        {place.day && (
          <span className={`place-card__day-badge day-badge day-badge--${place.day}`}>
            DAY {place.day}
          </span>
        )}
        {isMust && !place.day && <span className="place-card__must-badge">MUST GO</span>}
      </div>

      <div className="place-card__header">
        <span className="place-card__emoji">{emoji}</span>
        <div className="place-card__title-group">
          <h3 className="place-card__name">{place.name}</h3>
          <span className="place-card__category">{place.category}</span>
        </div>
      </div>

      <p className="place-card__desc">{place.description}</p>

      {(place.price || place.priceRange || place.duration) && (
        <div className="place-card__meta">
          {(place.price || place.priceRange) && (
            <span className="place-card__meta-item">💰 {place.price || place.priceRange}</span>
          )}
          {place.duration && (
            <span className="place-card__meta-item">⏱️ {place.duration}</span>
          )}
        </div>
      )}
    </article>
  );
}
