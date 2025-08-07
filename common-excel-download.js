/**
 * 채용 관련 화면에서 사용할 공통 Excel 다운로드 함수
 */

// 사유 입력 팝업을 생성하는 함수
function createReasonPopup(onConfirm, onCancel) {
    // 팝업 배경
    const popupOverlay = document.createElement('div');
    popupOverlay.id = 'reason-popup-overlay';
    popupOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    `;

    // 팝업 컨테이너
    const popupContainer = document.createElement('div');
    popupContainer.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        width: 400px;
        max-width: 90%;
    `;

    // 팝업 내용
    popupContainer.innerHTML = `
        <h3 style="margin: 0 0 20px 0; color: #333; font-size: 18px;">Excel 다운로드 사유</h3>
        <textarea 
            id="download-reason" 
            placeholder="Excel 파일을 다운로드하는 사유를 입력해주세요."
            style="
                width: 100%;
                height: 100px;
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 4px;
                resize: vertical;
                font-size: 14px;
                box-sizing: border-box;
            "
        ></textarea>
        <div style="margin-top: 20px; text-align: right;">
            <button 
                id="cancel-btn" 
                style="
                    margin-right: 10px;
                    padding: 8px 16px;
                    border: 1px solid #ddd;
                    background: white;
                    border-radius: 4px;
                    cursor: pointer;
                "
            >취소</button>
            <button 
                id="confirm-btn"
                style="
                    padding: 8px 16px;
                    border: none;
                    background: #007bff;
                    color: white;
                    border-radius: 4px;
                    cursor: pointer;
                "
            >확인</button>
        </div>
    `;

    popupOverlay.appendChild(popupContainer);
    document.body.appendChild(popupOverlay);

    // 이벤트 리스너 등록
    const reasonTextarea = popupContainer.querySelector('#download-reason');
    const cancelBtn = popupContainer.querySelector('#cancel-btn');
    const confirmBtn = popupContainer.querySelector('#confirm-btn');

    // 취소 버튼 클릭
    cancelBtn.addEventListener('click', () => {
        document.body.removeChild(popupOverlay);
        if (onCancel) onCancel();
    });

    // 확인 버튼 클릭
    confirmBtn.addEventListener('click', () => {
        const reason = reasonTextarea.value.trim();
        if (!reason) {
            alert('사유를 입력해주세요.');
            reasonTextarea.focus();
            return;
        }
        document.body.removeChild(popupOverlay);
        if (onConfirm) onConfirm(reason);
    });

    // ESC 키로 팝업 닫기
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            document.body.removeChild(popupOverlay);
            if (onCancel) onCancel();
            document.removeEventListener('keydown', handleKeyDown);
        }
    };
    document.addEventListener('keydown', handleKeyDown);

    // 팝업 외부 클릭으로 닫기
    popupOverlay.addEventListener('click', (e) => {
        if (e.target === popupOverlay) {
            document.body.removeChild(popupOverlay);
            if (onCancel) onCancel();
        }
    });

    // 텍스트 영역에 포커스
    setTimeout(() => reasonTextarea.focus(), 100);
}

// 로그 저장 함수
async function saveDownloadLog(reason, screenName, userId, additionalData = {}) {
    const logData = {
        timestamp: new Date().toISOString(),
        action: 'EXCEL_DOWNLOAD',
        screen: screenName,
        userId: userId,
        reason: reason,
        ...additionalData
    };

    try {
        // 서버에 로그 저장 API 호출
        const response = await fetch('/api/logs/excel-download', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(logData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        console.log('Excel 다운로드 로그가 저장되었습니다:', logData);
        return { success: true, data: logData };
    } catch (error) {
        console.error('로그 저장 실패:', error);
        // 로그 저장 실패 시에도 다운로드는 진행
        return { success: false, error: error.message };
    }
}

// 메인 공통 Excel 다운로드 함수
function handleExcelDownload(options = {}) {
    const {
        screenName = '채용관리', // 화면명
        userId = null, // 사용자 ID
        downloadFunction = null, // 실제 Excel 다운로드를 수행할 함수
        additionalLogData = {}, // 추가 로그 데이터
        onSuccess = null, // 성공 콜백
        onError = null, // 에러 콜백
        onCancel = null // 취소 콜백
    } = options;

    // 필수 파라미터 검증
    if (!downloadFunction || typeof downloadFunction !== 'function') {
        console.error('downloadFunction이 필요합니다.');
        if (onError) onError('downloadFunction이 필요합니다.');
        return;
    }

    if (!userId) {
        console.error('userId가 필요합니다.');
        if (onError) onError('userId가 필요합니다.');
        return;
    }

    // 사유 입력 팝업 표시
    createReasonPopup(
        async (reason) => {
            try {
                // 로그 저장
                const logResult = await saveDownloadLog(reason, screenName, userId, additionalLogData);
                
                // Excel 다운로드 실행
                await downloadFunction();
                
                console.log(`${screenName} Excel 다운로드 완료`);
                if (onSuccess) onSuccess({ reason, logResult });
                
            } catch (error) {
                console.error('Excel 다운로드 중 오류 발생:', error);
                if (onError) onError(error);
            }
        },
        () => {
            console.log('Excel 다운로드가 취소되었습니다.');
            if (onCancel) onCancel();
        }
    );
}

// 전역으로 사용할 수 있도록 window 객체에 등록
if (typeof window !== 'undefined') {
    window.handleExcelDownload = handleExcelDownload;
    window.createReasonPopup = createReasonPopup;
    window.saveDownloadLog = saveDownloadLog;
}

// Node.js 환경에서도 사용할 수 있도록 export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        handleExcelDownload,
        createReasonPopup,
        saveDownloadLog
    };
}