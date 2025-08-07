/**
 * 채용 관련 화면에서 공통 Excel 다운로드 함수 사용 예제
 */

// 공통 Excel 다운로드 함수를 import 또는 script 태그로 포함했다고 가정

// 예제 1: 지원자 목록 화면에서 사용
function setupApplicantListExcelDownload() {
    const down2excelBtn = document.getElementById('down2excel'); // 또는 적절한 선택자 사용
    
    if (down2excelBtn) {
        down2excelBtn.addEventListener('click', () => {
            handleExcelDownload({
                screenName: '지원자목록',
                userId: getCurrentUserId(), // 현재 사용자 ID를 가져오는 함수
                downloadFunction: async () => {
                    // 실제 지원자 목록 Excel 다운로드 로직
                    const applicants = await fetchApplicantList();
                    downloadApplicantExcel(applicants);
                },
                additionalLogData: {
                    totalCount: document.querySelectorAll('.applicant-row').length,
                    filters: getAppliedFilters() // 적용된 필터 정보
                },
                onSuccess: ({ reason, logResult }) => {
                    console.log('지원자 목록 Excel 다운로드 성공:', reason);
                    // 성공 시 추가 처리가 필요하다면 여기에 작성
                },
                onError: (error) => {
                    alert('Excel 다운로드 중 오류가 발생했습니다: ' + error);
                },
                onCancel: () => {
                    console.log('지원자 목록 Excel 다운로드가 취소되었습니다.');
                }
            });
        });
    }
}

// 예제 2: 면접 일정 화면에서 사용
function setupInterviewScheduleExcelDownload() {
    const down2excelBtn = document.querySelector('[data-action="down2excel"]'); // 또는 적절한 선택자
    
    if (down2excelBtn) {
        down2excelBtn.addEventListener('click', () => {
            handleExcelDownload({
                screenName: '면접일정관리',
                userId: getCurrentUserId(),
                downloadFunction: async () => {
                    // 면접 일정 Excel 다운로드 로직
                    const schedules = await fetchInterviewSchedules();
                    downloadInterviewScheduleExcel(schedules);
                },
                additionalLogData: {
                    dateRange: getSelectedDateRange(),
                    interviewType: getSelectedInterviewType()
                }
            });
        });
    }
}

// 예제 3: 채용 통계 화면에서 사용
function setupRecruitmentStatsExcelDownload() {
    const down2excelBtn = document.querySelector('.excel-download-btn');
    
    if (down2excelBtn) {
        down2excelBtn.addEventListener('click', () => {
            handleExcelDownload({
                screenName: '채용통계',
                userId: getCurrentUserId(),
                downloadFunction: async () => {
                    // 채용 통계 Excel 다운로드 로직
                    const statsData = await fetchRecruitmentStats();
                    downloadStatsExcel(statsData);
                },
                additionalLogData: {
                    period: getSelectedPeriod(),
                    department: getSelectedDepartment()
                }
            });
        });
    }
}

// 예제 4: 복수의 down2excel 버튼이 있는 경우 (한 번에 모든 버튼에 적용)
function setupAllExcelDownloadButtons() {
    // 모든 down2excel 버튼을 찾아서 이벤트 리스너 등록
    const excelButtons = document.querySelectorAll('[id*="down2excel"], [class*="down2excel"], .excel-download');
    
    excelButtons.forEach(button => {
        // 버튼의 데이터 속성이나 클래스로 화면 구분
        const screenName = button.dataset.screen || getScreenNameFromButton(button);
        const downloadType = button.dataset.type || 'default';
        
        button.addEventListener('click', () => {
            handleExcelDownload({
                screenName: screenName,
                userId: getCurrentUserId(),
                downloadFunction: async () => {
                    // 버튼 타입에 따른 다운로드 함수 실행
                    await executeDownloadByType(downloadType, button);
                },
                additionalLogData: {
                    buttonId: button.id,
                    buttonClass: button.className,
                    downloadType: downloadType
                }
            });
        });
    });
}

// 유틸리티 함수들 (실제 프로젝트에 맞게 구현 필요)

function getCurrentUserId() {
    // 현재 로그인한 사용자 ID 반환
    // 예: 세션, 토큰, 전역 변수 등에서 가져오기
    return window.currentUser?.id || sessionStorage.getItem('userId') || 'anonymous';
}

function getScreenNameFromButton(button) {
    // 버튼 위치나 부모 요소를 통해 화면명 추정
    const parentSection = button.closest('[data-screen]');
    if (parentSection) {
        return parentSection.dataset.screen;
    }
    
    // URL 경로로 화면 추정
    const path = window.location.pathname;
    if (path.includes('applicant')) return '지원자관리';
    if (path.includes('interview')) return '면접관리';
    if (path.includes('stats')) return '채용통계';
    
    return '채용관리'; // 기본값
}

function getAppliedFilters() {
    // 현재 적용된 필터 정보 반환
    const filters = {};
    // 예시: 검색 조건들을 수집
    const searchInputs = document.querySelectorAll('input[name*="search"], select[name*="filter"]');
    searchInputs.forEach(input => {
        if (input.value) {
            filters[input.name] = input.value;
        }
    });
    return filters;
}

function getSelectedDateRange() {
    // 선택된 날짜 범위 반환
    const startDate = document.querySelector('input[name="startDate"]')?.value;
    const endDate = document.querySelector('input[name="endDate"]')?.value;
    return { startDate, endDate };
}

function getSelectedInterviewType() {
    // 선택된 면접 타입 반환
    return document.querySelector('select[name="interviewType"]')?.value || 'all';
}

function getSelectedPeriod() {
    // 선택된 기간 반환
    return document.querySelector('select[name="period"]')?.value || 'month';
}

function getSelectedDepartment() {
    // 선택된 부서 반환
    return document.querySelector('select[name="department"]')?.value || 'all';
}

async function executeDownloadByType(type, button) {
    // 다운로드 타입에 따른 실제 다운로드 로직 실행
    switch (type) {
        case 'applicant':
            const applicants = await fetchApplicantList();
            downloadApplicantExcel(applicants);
            break;
        case 'interview':
            const interviews = await fetchInterviewSchedules();
            downloadInterviewScheduleExcel(interviews);
            break;
        case 'stats':
            const stats = await fetchRecruitmentStats();
            downloadStatsExcel(stats);
            break;
        default:
            // 기본 다운로드 로직 또는 버튼별 커스텀 로직
            console.log('기본 Excel 다운로드 실행');
    }
}

// 실제 다운로드 함수들 (프로젝트에 맞게 구현)
async function fetchApplicantList() {
    // API 호출로 지원자 목록 가져오기
    const response = await fetch('/api/applicants');
    return await response.json();
}

async function fetchInterviewSchedules() {
    // API 호출로 면접 일정 가져오기
    const response = await fetch('/api/interviews');
    return await response.json();
}

async function fetchRecruitmentStats() {
    // API 호출로 채용 통계 가져오기
    const response = await fetch('/api/recruitment-stats');
    return await response.json();
}

function downloadApplicantExcel(data) {
    // 지원자 목록 Excel 파일 생성 및 다운로드
    console.log('지원자 목록 Excel 다운로드:', data);
    // 실제 Excel 생성 라이브러리 사용 (예: SheetJS, ExcelJS 등)
}

function downloadInterviewScheduleExcel(data) {
    // 면접 일정 Excel 파일 생성 및 다운로드
    console.log('면접 일정 Excel 다운로드:', data);
}

function downloadStatsExcel(data) {
    // 통계 Excel 파일 생성 및 다운로드
    console.log('채용 통계 Excel 다운로드:', data);
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    // 현재 페이지에 맞는 Excel 다운로드 설정 적용
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('applicant')) {
        setupApplicantListExcelDownload();
    } else if (currentPath.includes('interview')) {
        setupInterviewScheduleExcelDownload();
    } else if (currentPath.includes('stats')) {
        setupRecruitmentStatsExcelDownload();
    } else {
        // 모든 Excel 버튼에 공통 설정 적용
        setupAllExcelDownloadButtons();
    }
});

// 동적으로 생성되는 버튼들을 위한 이벤트 위임
document.addEventListener('click', (e) => {
    if (e.target.matches('[id*="down2excel"], [class*="down2excel"], .excel-download')) {
        // 이미 이벤트 리스너가 등록되지 않은 버튼인 경우에만 처리
        if (!e.target.hasAttribute('data-excel-listener')) {
            e.target.setAttribute('data-excel-listener', 'true');
            
            const screenName = e.target.dataset.screen || getScreenNameFromButton(e.target);
            const downloadType = e.target.dataset.type || 'default';
            
            handleExcelDownload({
                screenName: screenName,
                userId: getCurrentUserId(),
                downloadFunction: async () => {
                    await executeDownloadByType(downloadType, e.target);
                },
                additionalLogData: {
                    buttonId: e.target.id,
                    buttonClass: e.target.className,
                    downloadType: downloadType,
                    dynamicallyGenerated: true
                }
            });
        }
    }
});