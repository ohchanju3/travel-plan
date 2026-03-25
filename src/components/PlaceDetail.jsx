import { useState } from 'react';

const CATEGORY_EMOJI = {
  '관광명소': '🏖️',
  '액티비티': '🤿',
  '맛집': '🍜',
  '카페·바': '☕',
  '카페/바': '☕',
  '쇼핑': '🛍️',
  '숙소': '🏨',
};

export default function PlaceDetail({ place, onClose, onUpdateMemo, onDelete, onAssignDay, onUnassignDay, totalDays }) {
  const [memo, setMemo] = useState(place.memo || '');
  const emoji = CATEGORY_EMOJI[place.category] || '📌';

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSaveMemo = () => {
    onUpdateMemo(place.id, memo);
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">{emoji} {place.name}</h2>
          <button className="modal__close" onClick={onClose}>✕</button>
        </div>

        <div className="modal__body">
          <div>
            <span className="detail__category">{emoji} {place.category}</span>
            {place.priority === 'must' && (
              <span className="detail__must">⭐ 필수 방문</span>
            )}
          </div>

          <p className="detail__desc">
            {place.details || place.detail || place.description}
          </p>

          {(place.price || place.priceRange || place.duration) && (
            <div className="detail__info-grid">
              {(place.price || place.priceRange) && (
                <div className="detail__info-item">
                  <div className="detail__info-label">💰 가격대</div>
                  <div className="detail__info-value">{place.price || place.priceRange}</div>
                </div>
              )}
              {place.duration && (
                <div className="detail__info-item">
                  <div className="detail__info-label">⏱️ 소요시간</div>
                  <div className="detail__info-value">{place.duration}</div>
                </div>
              )}
            </div>
          )}

          {place.tips && (
            <div className="detail__section">
              <div className="detail__section-title">💡 팁</div>
              <div className="detail__section-content">{place.tips}</div>
            </div>
          )}

          {/* 여기 갈래! — 날짜 배정 */}
          <div className="detail__day-assign">
            <div className="detail__section-title">📅 일정에 추가</div>
            {place.day ? (
              <div className="day-assign__current">
                <span className={`day-badge day-badge--${place.day}`}>
                  DAY {place.day}
                </span>
                <span className="day-assign__status">에 확정됨!</span>
                <div className="day-assign__actions">
                  <select
                    className="day-assign__select"
                    value={place.day}
                    onChange={(e) => onAssignDay(place.id, Number(e.target.value))}
                  >
                    {Array.from({ length: totalDays }, (_, i) => i + 1).map(d => (
                      <option key={d} value={d}>DAY {d}</option>
                    ))}
                  </select>
                  <button
                    className="day-assign__cancel"
                    onClick={() => onUnassignDay(place.id)}
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div className="day-assign__buttons">
                {Array.from({ length: totalDays }, (_, i) => i + 1).map(d => (
                  <button
                    key={d}
                    className={`day-assign__btn day-assign__btn--${d}`}
                    onClick={() => onAssignDay(place.id, d)}
                  >
                    DAY {d}에 갈래!
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail__memo">
            <div className="detail__section-title">📝 내 메모</div>
            <textarea
              className="detail__memo-textarea"
              placeholder="이 장소에 대한 메모를 남겨보세요..."
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
            <button className="detail__memo-save" onClick={handleSaveMemo}>
              메모 저장
            </button>
          </div>

          {place.isCustom && (
            <button
              className="detail__delete"
              onClick={() => onDelete(place.id)}
            >
              🗑️ 이 장소 삭제
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
