/**
 * Firebase 설정 파일
 *
 * === Firebase 프로젝트 생성 방법 ===
 *
 * 1. https://console.firebase.google.com/ 에 접속
 * 2. "프로젝트 추가" 클릭 → 프로젝트 이름 입력 (예: kota-kinabalu-travel)
 * 3. Google Analytics는 꺼도 됨 → "프로젝트 만들기" 클릭
 * 4. 프로젝트 생성 후, 좌측 메뉴 "빌드" → "Realtime Database" 클릭
 * 5. "데이터베이스 만들기" → 위치 선택 (Singapore 추천) → "테스트 모드에서 시작" 선택
 * 6. 프로젝트 설정(⚙️) → "일반" 탭 → 하단 "내 앱" → 웹 앱 추가 (</>)
 * 7. 앱 닉네임 입력 → "앱 등록" → 표시되는 firebaseConfig 값을 아래에 복사
 *
 * === Realtime Database 보안 규칙 (테스트용, 누구나 읽기/쓰기 허용) ===
 *
 * {
 *   "rules": {
 *     ".read": true,
 *     ".write": true
 *   }
 * }
 *
 * ⚠️ 프로덕션 환경에서는 보안 규칙을 반드시 강화하세요!
 */

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// TODO: 아래 값들을 Firebase 콘솔에서 복사한 값으로 교체하세요
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  databaseURL: 'https://YOUR_PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

let app = null;
let db = null;

try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
} catch (e) {
  console.warn('[Firebase] 초기화 실패 — LocalStorage 폴백 모드로 동작합니다.', e);
}

export { db };
