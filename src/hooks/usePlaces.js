import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { db } from '../firebase';
import { ref, onValue, set, remove, update } from 'firebase/database';

// ─── LocalStorage 헬퍼 (폴백용) ───
const LS_KEY_CUSTOM = 'kk-custom-places';
const LS_KEY_MEMOS = 'kk-memos';
const LS_KEY_DAYS = 'kk-day-assignments';
const LS_KEY_TOTAL_DAYS = 'kk-total-days';

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* localStorage 불가 시 무시 */
  }
}

// ─── Firebase 경로 상수 ───
const DB_ROOT = 'travel-plan';
const dbPath = (sub) => `${DB_ROOT}/${sub}`;

export default function usePlaces() {
  // Firebase 사용 가능 여부
  const useFirebase = !!db;

  const [basePlaces, setBasePlaces] = useState([]);
  const [customPlaces, setCustomPlaces] = useState(() => readLS(LS_KEY_CUSTOM, []));
  const [memos, setMemos] = useState(() => readLS(LS_KEY_MEMOS, {}));
  const [dayAssignments, setDayAssignments] = useState(() => readLS(LS_KEY_DAYS, {}));
  const [totalDays, setTotalDaysState] = useState(() => readLS(LS_KEY_TOTAL_DAYS, 4));
  const [category, setCategory] = useState('전체');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Firebase에서 온 변경인지 로컬 변경인지 구분 (무한 루프 방지)
  const fromFirebase = useRef(false);

  // ─── places.json 로드 (항상 로컬) ───
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/src/data/places.json');
        if (!res.ok) throw new Error('fetch failed');
        const data = await res.json();
        const places = Array.isArray(data) ? data : (data.places || []);
        if (!cancelled) setBasePlaces(places);
      } catch {
        try {
          const mod = await import('../data/places.json');
          const raw = mod.default || [];
          const places = Array.isArray(raw) ? raw : (raw.places || []);
          if (!cancelled) setBasePlaces(places);
        } catch {
          if (!cancelled) setBasePlaces([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ─── Firebase 실시간 리스닝 ───
  useEffect(() => {
    if (!useFirebase) return;

    const unsubscribers = [];

    // customPlaces 리스닝
    const placesRef = ref(db, dbPath('places'));
    unsubscribers.push(
      onValue(placesRef, (snapshot) => {
        const val = snapshot.val();
        const arr = val ? Object.values(val) : [];
        fromFirebase.current = true;
        setCustomPlaces(arr);
        writeLS(LS_KEY_CUSTOM, arr); // LocalStorage에도 백업
      }, (error) => {
        console.warn('[Firebase] places 리스닝 오류:', error);
      })
    );

    // memos 리스닝
    const memosRef = ref(db, dbPath('memos'));
    unsubscribers.push(
      onValue(memosRef, (snapshot) => {
        const val = snapshot.val() || {};
        fromFirebase.current = true;
        setMemos(val);
        writeLS(LS_KEY_MEMOS, val);
      }, (error) => {
        console.warn('[Firebase] memos 리스닝 오류:', error);
      })
    );

    // dayAssignments 리스닝
    const daysRef = ref(db, dbPath('dayAssignments'));
    unsubscribers.push(
      onValue(daysRef, (snapshot) => {
        const val = snapshot.val() || {};
        fromFirebase.current = true;
        setDayAssignments(val);
        writeLS(LS_KEY_DAYS, val);
      }, (error) => {
        console.warn('[Firebase] dayAssignments 리스닝 오류:', error);
      })
    );

    // totalDays 리스닝
    const totalDaysRef = ref(db, dbPath('settings/totalDays'));
    unsubscribers.push(
      onValue(totalDaysRef, (snapshot) => {
        const val = snapshot.val();
        if (val !== null && val !== undefined) {
          fromFirebase.current = true;
          setTotalDaysState(val);
          writeLS(LS_KEY_TOTAL_DAYS, val);
        }
      }, (error) => {
        console.warn('[Firebase] totalDays 리스닝 오류:', error);
      })
    );

    // cleanup: onValue는 unsubscribe 함수를 반환
    return () => {
      unsubscribers.forEach(unsub => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, [useFirebase]);

  // ─── LocalStorage 동기화 (Firebase 미사용 시 폴백) ───
  useEffect(() => {
    if (fromFirebase.current) { fromFirebase.current = false; return; }
    writeLS(LS_KEY_CUSTOM, customPlaces);
  }, [customPlaces]);

  useEffect(() => {
    if (fromFirebase.current) { fromFirebase.current = false; return; }
    writeLS(LS_KEY_MEMOS, memos);
  }, [memos]);

  useEffect(() => {
    if (fromFirebase.current) { fromFirebase.current = false; return; }
    writeLS(LS_KEY_DAYS, dayAssignments);
  }, [dayAssignments]);

  useEffect(() => {
    if (fromFirebase.current) { fromFirebase.current = false; return; }
    writeLS(LS_KEY_TOTAL_DAYS, totalDays);
  }, [totalDays]);

  // ─── Firebase 쓰기 헬퍼 ───
  const firebaseSet = useCallback((path, value) => {
    if (!useFirebase) return;
    set(ref(db, dbPath(path)), value).catch((e) => {
      console.warn(`[Firebase] 쓰기 실패 (${path}):`, e);
    });
  }, [useFirebase]);

  const firebaseRemove = useCallback((path) => {
    if (!useFirebase) return;
    remove(ref(db, dbPath(path))).catch((e) => {
      console.warn(`[Firebase] 삭제 실패 (${path}):`, e);
    });
  }, [useFirebase]);

  // ─── 전체 장소 (base + custom), 메모 + 날짜 병합 ───
  const allPlaces = useMemo(() => {
    return [...basePlaces, ...customPlaces].map(p => ({
      ...p,
      memo: memos[p.id] || '',
      day: dayAssignments[p.id] || null,
      isCustom: customPlaces.some(cp => cp.id === p.id),
    }));
  }, [basePlaces, customPlaces, memos, dayAssignments]);

  // ─── 필터링 ───
  const filteredPlaces = useMemo(() => {
    let result = allPlaces;
    if (category !== '전체') {
      result = result.filter(p => p.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return result;
  }, [allPlaces, category, search]);

  // ─── 액션 함수들 ───
  const addPlace = useCallback((place) => {
    const newPlace = {
      ...place,
      id: `custom-${Date.now()}`,
    };
    setCustomPlaces(prev => {
      const next = [...prev, newPlace];
      // Firebase에 개별 장소 저장 (id를 키로 사용)
      firebaseSet(`places/${newPlace.id}`, newPlace);
      return next;
    });
  }, [firebaseSet]);

  const removePlace = useCallback((id) => {
    setCustomPlaces(prev => {
      const next = prev.filter(p => p.id !== id);
      // Firebase에서 장소 삭제
      firebaseRemove(`places/${id}`);
      return next;
    });
    setMemos(prev => {
      const next = { ...prev };
      delete next[id];
      // Firebase에서 메모 삭제
      firebaseRemove(`memos/${id}`);
      return next;
    });
    setDayAssignments(prev => {
      const next = { ...prev };
      delete next[id];
      // Firebase에서 DAY 배정 삭제
      firebaseRemove(`dayAssignments/${id}`);
      return next;
    });
  }, [firebaseRemove]);

  const updateMemo = useCallback((id, memo) => {
    setMemos(prev => {
      const next = { ...prev, [id]: memo };
      firebaseSet(`memos/${id}`, memo);
      return next;
    });
  }, [firebaseSet]);

  const assignDay = useCallback((id, day) => {
    setDayAssignments(prev => {
      const next = { ...prev, [id]: day };
      firebaseSet(`dayAssignments/${id}`, day);
      return next;
    });
  }, [firebaseSet]);

  const unassignDay = useCallback((id) => {
    setDayAssignments(prev => {
      const next = { ...prev };
      delete next[id];
      firebaseRemove(`dayAssignments/${id}`);
      return next;
    });
  }, [firebaseRemove]);

  // totalDays 변경 시 Firebase에도 반영
  const setTotalDays = useCallback((value) => {
    setTotalDaysState(value);
    firebaseSet('settings/totalDays', value);
  }, [firebaseSet]);

  // ─── 확정된 장소 (날짜 배정된 것) ───
  const confirmedPlaces = useMemo(() => {
    return allPlaces.filter(p => p.day !== null);
  }, [allPlaces]);

  // ─── DAY별 그룹 ───
  const placesByDay = useMemo(() => {
    const groups = {};
    for (let d = 1; d <= totalDays; d++) {
      groups[d] = confirmedPlaces.filter(p => p.day === d);
    }
    return groups;
  }, [confirmedPlaces, totalDays]);

  return {
    places: filteredPlaces,
    allPlaces,
    confirmedPlaces,
    placesByDay,
    allCount: allPlaces.length,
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
  };
}
