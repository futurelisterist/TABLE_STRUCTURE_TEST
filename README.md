# 채용 관리 시스템 - 공통 Excel 다운로드 함수

## 개요
채용 관련 모든 화면에서 Excel 다운로드 시 사유 입력 팝업을 띄우고 로그를 저장하는 공통 함수입니다.

## 파일 구조
- `common-excel-download.js`: 공통 Excel 다운로드 함수
- `recruitment-usage-examples.js`: 채용 화면에서의 사용 예제
- `테이블구조.sql`: 데이터베이스 테이블 구조

## 사용법

### 1. HTML에 스크립트 포함
```html
<script src="common-excel-download.js"></script>
<script src="recruitment-usage-examples.js"></script>
```

### 2. 기본 사용법
```javascript
// down2excel 버튼 클릭 시
document.getElementById('down2excel').addEventListener('click', () => {
    handleExcelDownload({
        screenName: '지원자목록',
        userId: getCurrentUserId(),
        downloadFunction: async () => {
            // 실제 Excel 다운로드 로직
            const data = await fetchData();
            downloadExcel(data);
        }
    });
});
```

### 3. 고급 사용법 (추가 옵션 포함)
```javascript
handleExcelDownload({
    screenName: '면접일정관리',
    userId: getCurrentUserId(),
    downloadFunction: async () => {
        const schedules = await fetchInterviewSchedules();
        downloadInterviewScheduleExcel(schedules);
    },
    additionalLogData: {
        dateRange: getSelectedDateRange(),
        interviewType: getSelectedInterviewType()
    },
    onSuccess: ({ reason, logResult }) => {
        console.log('다운로드 성공:', reason);
    },
    onError: (error) => {
        alert('오류 발생: ' + error);
    },
    onCancel: () => {
        console.log('다운로드 취소됨');
    }
});
```

## 주요 기능

### 1. 사유 입력 팝업
- 모달 형태의 팝업
- 필수 사유 입력
- ESC 키 또는 외부 클릭으로 취소 가능

### 2. 로그 저장
- 다운로드 사유, 화면명, 사용자 ID, 시간 등 자동 저장
- `/api/logs/excel-download` 엔드포인트로 전송
- 로그 저장 실패 시에도 다운로드는 계속 진행

### 3. 다양한 사용 방법
- 개별 버튼별 설정
- 모든 down2excel 버튼 일괄 적용
- 동적 생성 버튼 지원 (이벤트 위임)

## API 엔드포인트

### POST /api/logs/excel-download
Excel 다운로드 로그를 저장합니다.

**요청 Body:**
```json
{
    "timestamp": "2024-01-01T00:00:00.000Z",
    "action": "EXCEL_DOWNLOAD",
    "screen": "지원자목록",
    "userId": "user123",
    "reason": "월말 보고서 작성을 위해",
    "totalCount": 150,
    "filters": {
        "department": "개발팀",
        "status": "진행중"
    }
}
```

## 커스터마이징

### 팝업 스타일 변경
`createReasonPopup` 함수 내의 CSS 스타일을 수정하여 팝업 디자인을 변경할 수 있습니다.

### 로그 데이터 추가
`additionalLogData` 옵션을 사용하여 추가 정보를 로그에 포함시킬 수 있습니다.

### 에러 처리
`onError`, `onSuccess`, `onCancel` 콜백 함수를 사용하여 각 상황에 맞는 처리를 구현할 수 있습니다.

## 주의사항
1. `userId`는 필수 파라미터입니다.
2. `downloadFunction`은 실제 Excel 다운로드를 수행하는 함수여야 합니다.
3. 로그 저장 API(`/api/logs/excel-download`)가 서버에 구현되어 있어야 합니다.
4. 동일한 버튼에 중복 이벤트 리스너가 등록되지 않도록 주의하세요.