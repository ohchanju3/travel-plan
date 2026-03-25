const CATEGORY_EMOJI = {
  '관광명소': '🏖️',
  '액티비티': '🤿',
  '맛집': '🍜',
  '카페·바': '☕',
  '카페/바': '☕',
  '쇼핑': '🛍️',
  '숙소': '🏨',
};

export default function DayPlanner({ placesByDay, totalDays, setTotalDays, onSelectPlace, onUnassignDay }) {
  const totalConfirmed = Object.values(placesByDay).flat().length;

  return (
    <div className="day-planner">
      <div className="day-planner__header">
        <h2 className="day-planner__title">🗓️ 여행 일정</h2>
        <div className="day-planner__day-control">
          <button
            className="day-control__btn"
            onClick={() => setTotalDays(Math.max(1, totalDays - 1))}
            disabled={totalDays <= 1}
          >
            −
          </button>
          <span className="day-control__label">{totalDays}일</span>
          <button
            className="day-control__btn"
            onClick={() => setTotalDays(totalDays + 1)}
          >
            +
          </button>
        </div>
      </div>

      {totalConfirmed === 0 && (
        <div className="day-planner__empty">
          <p>아직 확정된 장소가 없어요!</p>
          <p>목록에서 장소를 클릭하고 <strong>"DAY N에 갈래!"</strong> 버튼을 눌러보세요 😊</p>
        </div>
      )}

      {Array.from({ length: totalDays }, (_, i) => i + 1).map(day => (
        <div key={day} className={`day-planner__day day-planner__day--${day}`}>
          <div className="day-planner__day-header">
            <span className={`day-badge day-badge--${day}`}>DAY {day}</span>
            <span className="day-planner__day-count">
              {placesByDay[day]?.length || 0}곳
            </span>
          </div>

          {(!placesByDay[day] || placesByDay[day].length === 0) ? (
            <div className="day-planner__day-empty">
              장소를 추가해보세요
            </div>
          ) : (
            <div className="day-planner__places">
              {placesByDay[day].map((place, idx) => {
                const emoji = CATEGORY_EMOJI[place.category] || '📌';
                return (
                  <div
                    key={place.id}
                    className="day-place"
                    onClick={() => onSelectPlace(place)}
                  >
                    <div className="day-place__order">{idx + 1}</div>
                    <div className="day-place__info">
                      <div className="day-place__name">
                        {emoji} {place.name}
                      </div>
                      <div className="day-place__meta">
                        {place.category}
                        {place.duration && ` · ${place.duration}`}
                      </div>
                    </div>
                    <button
                      className="day-place__remove"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUnassignDay(place.id);
                      }}
                      title="일정에서 제거"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
