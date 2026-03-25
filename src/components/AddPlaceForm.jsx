import { useState } from 'react';

const CATEGORIES = ['관광명소', '액티비티', '맛집', '카페·바', '쇼핑', '숙소'];

export default function AddPlaceForm({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '',
    category: '관광명소',
    description: '',
    detail: '',
    tips: '',
    price: '',
    duration: '',
    priority: 'want',
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    onAdd(form);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">📍 새 장소 추가</h2>
          <button className="modal__close" onClick={onClose}>✕</button>
        </div>

        <form className="modal__body" onSubmit={handleSubmit}>
          <div className="add-form__group">
            <label className="add-form__label">
              장소 이름<span className="add-form__required">*</span>
            </label>
            <input
              className="add-form__input"
              type="text"
              placeholder="예: 마누칸 섬"
              value={form.name}
              onChange={handleChange('name')}
              required
            />
          </div>

          <div className="add-form__row">
            <div className="add-form__group">
              <label className="add-form__label">카테고리</label>
              <select
                className="add-form__select"
                value={form.category}
                onChange={handleChange('category')}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="add-form__group">
              <label className="add-form__label">우선순위</label>
              <select
                className="add-form__select"
                value={form.priority}
                onChange={handleChange('priority')}
              >
                <option value="must">필수 (MUST)</option>
                <option value="want">가고 싶은 곳</option>
              </select>
            </div>
          </div>

          <div className="add-form__group">
            <label className="add-form__label">
              한줄 설명<span className="add-form__required">*</span>
            </label>
            <input
              className="add-form__input"
              type="text"
              placeholder="짧은 소개를 적어주세요"
              value={form.description}
              onChange={handleChange('description')}
              required
            />
          </div>

          <div className="add-form__group">
            <label className="add-form__label">상세 설명</label>
            <textarea
              className="add-form__textarea"
              placeholder="자세한 정보나 후기를 적어주세요"
              value={form.detail}
              onChange={handleChange('detail')}
            />
          </div>

          <div className="add-form__group">
            <label className="add-form__label">팁</label>
            <textarea
              className="add-form__textarea"
              placeholder="알아두면 좋은 팁"
              value={form.tips}
              onChange={handleChange('tips')}
            />
          </div>

          <div className="add-form__row">
            <div className="add-form__group">
              <label className="add-form__label">가격대</label>
              <input
                className="add-form__input"
                type="text"
                placeholder="예: ₩30,000"
                value={form.price}
                onChange={handleChange('price')}
              />
            </div>

            <div className="add-form__group">
              <label className="add-form__label">소요시간</label>
              <input
                className="add-form__input"
                type="text"
                placeholder="예: 2시간"
                value={form.duration}
                onChange={handleChange('duration')}
              />
            </div>
          </div>

          <button type="submit" className="add-form__submit">
            장소 추가하기
          </button>
        </form>
      </div>
    </div>
  );
}
