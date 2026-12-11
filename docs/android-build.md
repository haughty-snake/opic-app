# Android 앱 빌드 가이드 (Capacitor 6)

이 프로젝트는 웹앱(`dist/`)을 Capacitor로 감싸서 안드로이드 APK를 생성합니다.
음성(TTS/STT)은 안드로이드에서는 **기기 내장 엔진**(`@capacitor-community/text-to-speech`, `@capacitor-community/speech-recognition`)을 1순위로 사용하고, 웹 브라우저에서는 Web Speech API를 사용합니다.

## 1. 사전 준비 (최초 1회)
- **Node.js 20+**
- **JDK 21** (OpenJDK / Zulu 21)
- **Android SDK** (`ANDROID_HOME` 환경변수 설정, `platform-tools`, `platforms;android-35`, `build-tools;35.0.0`)
  - Android Studio 없이 명령줄 도구만 설치하려면 `scripts/install-android-sdk.ps1` 실행:
    ```powershell
    powershell -ExecutionPolicy Bypass -File scripts\install-android-sdk.ps1
    ```

## 2. 안드로이드 프로젝트 동기화 및 APK 빌드
```powershell
npm run android:sync
npm run android:build
```
빌드가 끝나면 아래 경로에 설치 가능한 Debug APK가 생성됩니다.
- `android/app/build/outputs/apk/debug/app-debug.apk`

## 3. 실기기 설치 (USB 디버깅 또는 파일 전송)
- **파일 전송**: `app-debug.apk`를 스마트폰으로 복사한 뒤 파일 관리자에서 탭하여 설치("알 수 없는 출처 앱 설치" 허용).
- **ADB 설치**:
  ```powershell
  "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r android\app\build\outputs\apk\debug\app-debug.apk
  ```

## 4. 권한 안내
- `android.permission.RECORD_AUDIO`: 쉐도잉, 대화 롤플레이, 모의고사 STT 및 녹음 기능에 필요합니다.
- 오프라인 사용: 기기에 Google Speech Services 영어(US) 오프라인 음성 팩을 설치하면 비행기 모드에서도 TTS/STT가 동작합니다.
