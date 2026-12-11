import { getState, update, exportJSON, importJSON, resetAll } from '../lib/store.js';
import { backupToDevice, restoreFromDeviceAutoBackup, hasDeviceAutoBackup } from '../lib/backup.js';
import { listVoices, speak, sttSupported } from '../lib/speech.js';
import { LEVELS } from '../lib/content.js';
import { $, esc, header, toast } from '../lib/ui.js';

export default function settings(root) {
  function render() {
    const s = getState();
    const voices = listVoices();

    root.innerHTML = `
      ${header('설정 및 데이터 백업', '별도 서버 없이 이 기기의 localStorage에 모든 학습 기록이 저장됩니다.')}
      <div class="grid two">
        <div class="card stack">
          <h2>👤 학습 프로필</h2>
          <label class="small muted">현재 레벨
            <select id="lv">${LEVELS.map((l) => `<option value="${l}" ${s.profile.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
          <label class="small muted">목표 레벨
            <select id="tgt">${LEVELS.map((l) => `<option value="${l}" ${s.profile.target === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </label>
        </div>

        <div class="card stack">
          <h2>🔊 음성 (TTS / STT)</h2>
          <label class="small muted">읽기 속도: <b id="rate-val">${s.settings.rate}x</b>
            <input type="range" id="rate" min="0.6" max="1.3" step="0.05" value="${s.settings.rate}" style="width:100%" />
          </label>
          ${voices.length ? `
            <label class="small muted">영어 음성 선택 (웹)
              <select id="voice">
                <option value="">자동 (en-US)</option>
                ${voices.map((v) => `<option value="${esc(v.name)}" ${s.settings.voice === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}
              </select>
            </label>
          ` : ''}
          <label class="check"><input type="checkbox" id="auto" ${s.settings.autoplay ? 'checked' : ''}/><span>카드·듣기 화면에서 자동 발음 재생</span></label>
          <div class="row">
            <button id="test-tts" class="btn">🔊 음성 테스트</button>
            <span class="small muted">STT 상태: ${sttSupported() ? '사용 가능 ✓' : '미지원 (녹음 대체)'}</span>
          </div>
        </div>
      </div>

      <div class="card stack" style="margin-top:16px">
        <h2>💾 학습 데이터 백업 / 복구 (앱 삭제 대비)</h2>
        <p class="muted small">
          별도 서버가 없으므로, 앱을 삭제하거나 기기를 바꿀 때를 대비해 백업 파일을 보관해 주세요.
          ${s.profile.lastBackupAt ? `<br/>최근 백업: <b>${new Date(s.profile.lastBackupAt).toLocaleString('ko-KR')}</b>` : '<br/><span style="color:var(--warn)">아직 백업 기록이 없습니다.</span>'}
        </p>
        <div class="row">
          <button id="exp" class="btn primary">⬇️ 백업 내보내기 / 공유</button>
          <label class="btn" style="cursor:pointer">⬆️ 백업 파일 불러오기<input type="file" id="imp" accept=".json" style="display:none" /></label>
          <button id="copy-json" class="btn">📋 클립보드 복사</button>
          <button id="auto-rec" class="btn ghost" style="display:none">🔄 기기 자동백업 복구</button>
        </div>
        <details>
          <summary>텍스트(JSON) 붙여넣기로 복원하기</summary>
          <div class="stack" style="margin-top:8px">
            <textarea id="paste-json" placeholder="복사해 둔 백업 JSON 텍스트를 여기에 붙여넣으세요..."></textarea>
            <button id="paste-imp" class="btn primary">붙여넣은 데이터로 복원</button>
          </div>
        </details>
        <div class="row">
          <span class="spacer"></span>
          <button id="reset" class="btn ghost" style="color:var(--bad)">🗑️ 전체 초기화</button>
        </div>
      </div>
    `;

    $('#lv', root).onchange = (e) => { update((st) => { st.profile.level = e.target.value; }); toast('현재 레벨 저장됨'); };
    $('#tgt', root).onchange = (e) => { update((st) => { st.profile.target = e.target.value; }); toast('목표 레벨 저장됨'); };
    $('#rate', root).oninput = (e) => {
      const v = Number(e.target.value);
      $('#rate-val', root).textContent = `${v}x`;
      update((st) => { st.settings.rate = v; });
    };
    if ($('#voice', root)) $('#voice', root).onchange = (e) => update((st) => { st.settings.voice = e.target.value; });
    $('#auto', root).onchange = (e) => update((st) => { st.settings.autoplay = e.target.checked; });
    $('#test-tts', root).onclick = () => speak('Hi! Welcome to OPIc AL Coach. Let us practice speaking English together.');

    $('#exp', root).onclick = async () => {
      try {
        const res = await backupToDevice({ share: true });
        toast(res.mode === 'android' ? `저장 및 공유 완료 (${res.path})` : '백업 파일을 다운로드했습니다.');
        render();
      } catch (err) { toast(err.message || '백업 중 오류가 발생했습니다.'); }
    };
    $('#copy-json', root).onclick = async () => {
      try {
        await navigator.clipboard.writeText(exportJSON());
        update((st) => { st.profile.lastBackupAt = Date.now(); });
        toast('백업 JSON을 클립보드에 복사했습니다. 메모장 등에 붙여넣어 보관하세요.');
      } catch { toast('클립보드 복사가 차단되었습니다. 파일 내보내기를 이용해 주세요.'); }
    };
    $('#paste-imp', root).onclick = () => {
      try {
        importJSON($('#paste-json', root).value);
        toast('학습 데이터를 복원했습니다!');
        render();
      } catch (err) { toast(err.message); }
    };
    hasDeviceAutoBackup().then((ok) => {
      const btn = $('#auto-rec', root);
      if (ok && btn) {
        btn.style.display = 'inline-flex';
        btn.onclick = async () => {
          try { await restoreFromDeviceAutoBackup(); toast('기기 Documents 자동 백업에서 복구했습니다!'); render(); }
          catch (e) { toast(e.message); }
        };
      }
    });
    $('#imp', root).onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        importJSON(await f.text());
        toast('학습 데이터를 복원했습니다!');
        render();
      } catch (err) { toast(err.message); }
    };
    $('#reset', root).onclick = () => {
      if (confirm('모든 학습 기록을 초기화할까요? 먼저 Export로 백업하는 것을 권장합니다.')) {
        resetAll();
        toast('초기화되었습니다.');
        render();
      }
    };
  }

  render();
}
