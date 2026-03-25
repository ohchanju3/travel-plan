const CATEGORIES = [
  { key: '전체', emoji: '📋' },
  { key: '관광명소', emoji: '🏖️' },
  { key: '액티비티', emoji: '🤿' },
  { key: '맛집', emoji: '🍜' },
  { key: '카페/바', emoji: '☕' },
  { key: '쇼핑', emoji: '🛍️' },
  { key: '숙소', emoji: '🏨' },
];

export default function CategoryFilter({ active, onChange }) {
  return (
    <div className="category-filter">
      {CATEGORIES.map(({ key, emoji }) => (
        <button
          key={key}
          className={`category-filter__btn${active === key ? ' category-filter__btn--active' : ''}`}
          onClick={() => onChange(key)}
        >
          {emoji} {key}
        </button>
      ))}
    </div>
  );
}
