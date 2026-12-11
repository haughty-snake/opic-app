import { getState, update, exportJSON, importJSON, resetAll } from '../lib/store.js';
import { listVoices, speak, sttSupported } from '../lib/speech.js';
import { LEVELS } from '../lib/content.js';
import { $, esc, header, download, toast } from '../lib/ui.js';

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
        <h2>💾 학습 데이터 Export / Import</h2>
        <p class="muted small">PC와 스마트폰 간에 학습 진행상황을 옮기거나, 주기적으로 JSON 백업 파일을 보관하세요.</p>
        <div class="row">
          <button id="exp" class="btn primary">⬇️ JSON 내보내기 (Export)</button>
          <label class="btn" style="cursor:pointer">⬆️ JSON 불러오기 (Import)<input type="file" id="imp" accept=".json" style="display:none" /></label>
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

    $('#exp', root).onclick = () => {
      download(`opic-al-coach-backup-${new Date().toISOString().slice(0, 10)}.json`, exportJSON());
      toast('백업 파일을 다운로드했습니다.');
    };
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
