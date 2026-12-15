# 零番隔壁 — FINAL

5日間の監視勤務・24種の怪異・5種の結末を収録したブラウザホラーゲーム。

## 遊ぶ
https://hirohiro-idiot.github.io/henko/

## 最終版（2026-12-15）
V2.3のゲームルール、監視UI、収集・チェックポイント、音響を維持。
- 逆関節：V0.8の透過歩行ループと死亡演出V0.1
- 天井這い：横向きV0.1／正面V0.2の透過モーション（接近段階で切替）、死亡演出V0.1
- 窓際の女：巨大な顔V0.2と死亡演出V0.2
- 残りの21体：既存の個別演出を維持
- 静止ポスターを使用する軽減モーション設定、通信失敗時の既存描画へのフォールバック
- 死亡動画は一回分で停止し暗転。本編の死亡判定・既存音響は変更しない

公開入口はルートの index.html に一本化。旧試作は現行ツリーから除外し、Git履歴に保持。

## モーション資産
motion/ 内の7本は承認済みWebPの原本。posters.js は軽減モーションおよびカメラサムネイル用の静止素材。

### FINAL UI hotfix (2026-12-15)
- CCTV monitor and event notice remain in a fixed viewport rail; only the lower controls scroll.
- Restores the original `glass` apparition without cropping, including its event image and death presentation.
- All other approved creature motion files, game logic and save keys are unchanged.

### Compact console (2026-12-15)
- Prioritizes the three action buttons and all six camera thumbnails on compact portrait screens; monitor stays fixed above the independently scrolling controls.
- Settings accordion below camera list contains volume and pause; start-screen audio choice and automatic audio recovery retained. OS reduced-motion preference retained.

### Large monitor layout (2026-12-15)
- Full-width 4:3 primary CCTV on portrait phones when height allows, keeping the action row visible; compact side-by-side thumbnail labels.
- Event notification is a red lamp at the right edge of the status strip. No event name or countdown on CCTV; click the lamp to inspect in the control room. Existing sound clues remain.
- Existing action sizes, fixed-monitor behavior, game rules and motion assets retained.

### SOUND OVERHAUL
22 locally bundled recordings and sound effects (see [audio credits](audio/CREDITS.md)); 24 individual cue and attack recipes. Dynamic background ambience, stage-based mix, camera-relative stereo, filtered reverb, mechanical action sounds and film-synchronized cues. Silent start preserved; legacy synthesized sound fallback on unavailable samples. No external audio requests.
