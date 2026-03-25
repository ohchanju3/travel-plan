import { useState } from 'react';
import usePlaces from './hooks/usePlaces';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import PlaceList from './components/PlaceList';
import PlaceDetail from './components/PlaceDetail';
import AddPlaceForm from './components/AddPlaceForm';
import MapView from './components/MapView';
import DayPlanner from './components/DayPlanner';

export default function App() {
  const {
    places,
    allPlaces,
    confirmedPlaces,
    placesByDay,
    allCount,
    loading,
    category,
    setCategory,
    search,
    setSearch,
    addPlace,
    removePlace,
    updateMemo,
    assignDay,
    unassignDay,
    totalDays,
    setTotalDays,
  } = usePlaces();

  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'schedule' | 'map'
  const [mapDayFilter, setMapDayFilter] = useState(null); // null = 전체, 1~N = 해당 DAY만

  return (
    <div className="app">
      <Header />

      {/* 목록 모드에서만 검색/카테고리 필터 표시 */}
      {viewMode === 'list' && (
        <>
          <SearchBar value={search} onChange={setSearch} />
          <CategoryFilter active={category} onChange={setCategory} />
        </>
      )}

      <div className="toolbar">
        <span className="toolbar__count">
          {loading
            ? '불러오는 중...'
            : viewMode === 'list'
              ? `${places.length}개 장소`
              : `${confirmedPlaces.length}곳 확정`
          }
        </span>
        <div className="view-toggle">
          <button
            className={`view-toggle__btn${viewMode === 'list' ? ' view-toggle__btn--active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            📋 목록
          </button>
          <button
            className={`view-toggle__btn${viewMode === 'schedule' ? ' view-toggle__btn--active' : ''}`}
            onClick={() => setViewMode('schedule')}
          >
            🗓️ 일정
          </button>
          <button
            className={`view-toggle__btn${viewMode === 'map' ? ' view-toggle__btn--active' : ''}`}
            onClick={() => setViewMode('map')}
          >
            🗺️ 지도
          </button>
        </div>
      </div>

      {/* 지도 모드 DAY 필터 */}
      {viewMode === 'map' && (
        <div className="day-filter">
          <button
            className={`day-filter__btn${mapDayFilter === null ? ' day-filter__btn--active' : ''}`}
            onClick={() => setMapDayFilter(null)}
          >
            전체
          </button>
          {Array.from({ length: totalDays }, (_, i) => i + 1).map(d => (
            <button
              key={d}
              className={`day-filter__btn day-filter__btn--day${d}${mapDayFilter === d ? ' day-filter__btn--active' : ''}`}
              onClick={() => setMapDayFilter(d)}
            >
              DAY {d}
            </button>
          ))}
        </div>
      )}

      {viewMode === 'list' && (
        <PlaceList
          places={places}
          loading={loading}
          onSelect={setSelectedPlace}
        />
      )}

      {viewMode === 'schedule' && (
        <DayPlanner
          placesByDay={placesByDay}
          totalDays={totalDays}
          setTotalDays={setTotalDays}
          onSelectPlace={setSelectedPlace}
          onUnassignDay={unassignDay}
        />
      )}

      {viewMode === 'map' && (
        <MapView
          placesByDay={placesByDay}
          totalDays={totalDays}
          filterDay={mapDayFilter}
          onSelectPlace={setSelectedPlace}
        />
      )}

      {selectedPlace && (
        <PlaceDetail
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
          onUpdateMemo={updateMemo}
          onAssignDay={assignDay}
          onUnassignDay={unassignDay}
          totalDays={totalDays}
          onDelete={(id) => {
            removePlace(id);
            setSelectedPlace(null);
          }}
        />
      )}

      {showAddForm && (
        <AddPlaceForm
          onClose={() => setShowAddForm(false)}
          onAdd={(place) => {
            addPlace(place);
            setShowAddForm(false);
          }}
        />
      )}

      <button
        className="fab"
        onClick={() => setShowAddForm(true)}
        aria-label="장소 추가"
      >
        +
      </button>
    </div>
  );
}
