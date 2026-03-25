export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <span className="search-bar__icon">🔍</span>
      <input
        className="search-bar__input"
        type="text"
        placeholder="장소명 또는 설명으로 검색..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
