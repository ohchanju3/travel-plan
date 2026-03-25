import PlaceCard from './PlaceCard';

export default function PlaceList({ places, loading, onSelect }) {
  if (loading) {
    return (
      <div className="place-list">
        <div className="place-list__empty">
          <span className="place-list__empty-icon">⏳</span>
          장소를 불러오는 중...
        </div>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="place-list">
        <div className="place-list__empty">
          <span className="place-list__empty-icon">🔍</span>
          조건에 맞는 장소가 없습니다.
          <br />
          다른 카테고리나 검색어를 시도해 보세요!
        </div>
      </div>
    );
  }

  return (
    <div className="place-list">
      {places.map((place) => (
        <PlaceCard key={place.id} place={place} onClick={onSelect} />
      ))}
    </div>
  );
}
