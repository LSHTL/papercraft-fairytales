#!/usr/bin/env python3
"""
Produce ultra-human Hong Kong Cantonese storytelling audio for 《三隻小豬》
using Google Gemini 3.8 TTS:
  - Voice timbre : Option 5 (voice_rlsz5q2kr8zu, Warm Healing HK Sister Storyteller)
  - Delivery tone: Option 6 lively, brisk, animated picture-book storytelling style
  - Audited Hong Kong Cantonese phonetics:
      * "大 fui 狼" guarantees authentic HK Cantonese daai6 fui1 long4 (never wui1)
      * Replaces homograph/rare-character TTS traps (瞓/慳/求其/砌/橡/啖/冧/攬/孭/匿/瀡/束)
      * Zero forced 呢/喎 filler particles

Usage:
  1. Generate audition fusion WAV (network):
     GEMINI_API_KEY=... python3 scripts/generate_gemini_cantonese.py --mode audition --wav-dir <dir>
  2. Generate all 10 chapters WAVs (network, resumable):
     GEMINI_API_KEY=... python3 scripts/generate_gemini_cantonese.py --mode chapters --wav-dir <dir>
  3. Convert WAVs to AAC .m4a (offline, macOS afconvert):
     python3 scripts/generate_gemini_cantonese.py --mode convert --wav-dir <dir> --target audition|chapters
"""
import argparse
import base64
import json
import os
import subprocess
import time
import urllib.error
import urllib.request

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDITION_OUT = os.path.join(BASE_DIR, "assets", "audio", "audition")
CHAPTER_OUT = os.path.join(BASE_DIR, "assets", "audio", "three-little-pigs", "yue")
os.makedirs(AUDITION_OUT, exist_ok=True)
os.makedirs(CHAPTER_OUT, exist_ok=True)

# Option 5 persistent voice ID (Warm Healing HK Sister Storyteller)
DEFAULT_VOICE_ID = "voice_rlsz5q2kr8zu"
DEFAULT_MODEL = "gemini-3.8-flash-tts"

PRO_VOICE_SPEC = {
    "display_name": "Warm Clear HK Big Sister Pro",
    "prompt": (
        "A warm, gentle, poised young Hong Kong woman in her mid-to-late 20s speaking "
        "crisp, standard, authentic Hong Kong Cantonese with crystal-clear articulation "
        "and zero Mandarin accent, with a smooth, comforting medium-warm timbre like a "
        "beloved Hong Kong children's radio storyteller, delivering stories with tender "
        "clarity and lively fairy-tale warmth."
    ),
}

PRON_NOTE = "standard, crisp, authentic Hong Kong Cantonese"

# Option 6 lively, brisk, animated, fun picture-book storytelling direction
STYLES = {
    "lively_warm": (
        f"bright, lively, warm and gentle big-sister picture-book storytelling in {PRON_NOTE}, "
        "natural brisk upbeat pace with a friendly smile"
    ),
    "tender": (
        f"warm, affectionate, gently smiling big-sister storytelling in {PRON_NOTE}, "
        "tender clarity without dragging"
    ),
    "mom": (
        f"warm, loving, gently smiling Mother Pig voice in {PRON_NOTE}, "
        "caring and reassuring with lively warmth"
    ),
    "pig_up": (
        f"cheerful, excited, playful young piglet voice in {PRON_NOTE}, "
        "brisk, cute, and full of energy"
    ),
    "pig_calm": (
        f"earnest, steady, confident young piglet voice in {PRON_NOTE}, "
        "clear, friendly, and determined"
    ),
    "pig_fear": (
        f"startled, adorable, plucky young piglet voice in {PRON_NOTE}, "
        "speaking briskly with expressive surprise"
    ),
    "suspense": (
        f"playfully suspenseful, animated big-sister storytelling in {PRON_NOTE}, "
        "engaging and vivid with crisp pacing"
    ),
    "wolf": (
        f"playfully deep, theatrical storybook Big Bad Wolf voice in {PRON_NOTE}, "
        "fun, rumbling, and dramatic yet kid-friendly"
    ),
    "climax": (
        f"vivid, upbeat, animated big-sister storytelling climax in {PRON_NOTE}, "
        "expressive energy and lively charm"
    ),
    "lullaby": (
        f"soft, cozy, heartwarming starry-night big-sister storytelling in {PRON_NOTE}, "
        "gentle, soothing, and tender"
    ),
}

# Audited Option 5 voice x Option 6 tone audition script (大 fui 狼 -> crisp daai6 fui1 long4!)
AUDITION_BEATS = [
    (
        "lively_warm",
        "從前，喺一個陽光暖笠笠嘅山谷入面，住咗豬媽媽同佢三個仔仔。 <short pause> 呢日一早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀：",
    ),
    (
        "mom",
        "「乖仔呀，你哋已經大個喇， <short pause> 無論做咩嘢都要用心，仲一定要小心森林入面隻大 fui 狼。」",
    ),
    (
        "suspense",
        "<short pause> 點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大 fui 狼，靜雞雞行到稻草屋門口，拍門大叫：",
    ),
    (
        "wolf",
        "「小豬，小豬，快啲開門俾我入嚟！」",
    ),
    (
        "pig_fear",
        "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」",
    ),
    (
        "climax",
        "<breath> 只聽見「呼——！」一聲狂風捲過， <short pause> 輕飄飄嘅稻草屋，即刻散成漫天草碎！",
    ),
]

# Full 10-chapter Hong Kong Cantonese scripts (every word phonetically audited against CUHK Lexi-Can; subtitles stay formal written Chinese)
CHAPTER_SCRIPTS = {
    "scene_0": [
        ("lively_warm", "從前，喺一個陽光暖笠笠嘅山谷入面，有一間好溫暖嘅小農舍，住咗豬媽媽同佢三個可愛嘅仔仔。"),
        ("lively_warm", "<short pause> 三隻小豬雖然一齊長大，但係性格各有不同："),
        ("pig_up",      "豬大哥最鍾意周圍玩同埋偷懶，樣樣嘢都想越輕鬆越好； <short pause> 豬二哥活潑好動，做嘢成日急急腳；"),
        ("tender",      "<short pause> 只有最細嘅豬三弟，生性踏實又細心，無論做咩嘢，都肯一步一腳印咁慢慢做好。"),
    ],
    "scene_1": [
        ("lively_warm", "日子一日一日咁過去，三隻小豬慢慢大個仔喇，原本間小農舍，再都住唔落四口人。"),
        ("tender",      "<short pause> 呢日一早，豬媽媽溫柔咁摸住三個仔嘅頭，笑住話："),
        ("mom",         "「乖仔呀，你哋已經大個喇，係時候出去見識下外邊嘅世界，自己起一間穩陣嘅屋企啦。 <short pause> 記住呀，無論做咩嘢都要用心，仲一定要小心森林入面隻大 fooi 狼！」"),
        ("lively_warm", "<short pause> 三隻小豬背起小包袱，依依不捨咁同媽媽揮手講再見，踏上通去山谷深處嘅田園小路。"),
    ],
    "scene_2": [
        ("lively_warm", "三隻小豬行過清澈小溪上面嘅拱形小木橋，嚟到一片金黃燦爛嘅麥田。"),
        ("lively_warm", "<short pause> 豬大哥一眼見到成地乾爽又軟綿綿嘅稻草，雙眼即刻發光，開心咁話："),
        ("pig_up",      "「用稻草起屋又輕便又省力，一個上晝就搞掂啦！」"),
        ("climax",      "<short pause> 講完之後，佢動作好快咁紮起一把把稻草，草草搭起咗一間金黃色嘅稻草屋。"),
        ("lively_warm", "<short pause> 望住啱啱搭好嘅屋仔，豬大哥得意洋洋咁攤喺草地度曬太陽、小睡一陣， <short pause> 早就將媽媽嘅叮嚀，拋諸腦後喇。"),
    ],
    "scene_3": [
        ("lively_warm", "豬二哥同豬三弟繼續向前行，行入咗一片散發住松木清香嘅樹林。"),
        ("lively_warm", "<short pause> 豬二哥執起地上面嘅樹枝同圓木，興沖沖咁話："),
        ("pig_up",      "「稻草屋太單薄啦！我用木頭起屋，肯定穩陣好多，而且一樣好快就起好！」"),
        ("climax",      "<short pause> 佢拎起鎚仔，叮叮噹噹咁敲打咗成日，果然搭出一間睇落好精緻嘅小木屋。"),
        ("lively_warm", "<short pause> 間屋一完工，豬二哥就急不及待咁拉埋大哥一齊唱歌跳舞，仲笑三弟做嘢太慢添。"),
    ],
    "scene_4": [
        ("tender",      "豬三弟並冇理會哥哥們嘅取笑，佢獨自嚟到開滿野花嘅山坡，揀選咗最堅硬嘅紅磚同厚實嘅水泥。"),
        ("lively_warm", "<short pause> 太陽曬住，佢一塊又一塊咁搬紅磚，細心抹平泥漿，一日又一日咁將四面牆起得又直又實淨，"),
        ("lively_warm", "仲裝上厚重嘅實木門，喺屋頂建咗一座高高嘅磚煙囪同暖烘烘嘅壁爐。"),
        ("tender",      "<short pause> 望住終於起好嘅紅磚屋，三弟抹抹額頭嘅汗水，笑住話："),
        ("pig_calm",    "「花多啲心機起穩陣啲，以後無論風吹雨打，都唔使驚啦。」"),
    ],
    "scene_5": [
        ("suspense",    "黃昏嘅時候，山谷染上一層淡淡嘅暮色，一隻餓到肚仔咕咕叫嘅大 fooi 狼，靜雞雞由樹林入面溜咗出嚟。 <short pause> 佢聞住味嚟到稻草屋門口，拍門大叫："),
        ("wolf",        "「小豬，小豬，快啲開門俾我入嚟！」"),
        ("pig_fear",    "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！你係壞心腸嘅大 fooi 狼，我點都唔會開門俾你㗎！」"),
        ("wolf",        "<short pause> 大 fooi 狼陰陰嘴笑：「咁我就深深吸一口氣、用力一吹，將你間屋吹散！」"),
        ("climax",      "<breath> 只聽見「呼——！」一聲大風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！ <short pause> 豬大哥嚇到拔足狂奔，一路衝去搵二哥幫手。"),
    ],
    "scene_6": [
        ("suspense",    "豬大哥喘晒大氣咁衝入木頭屋、啱啱閂實道門，大 fooi 狼就追到門口喇。佢大大力拍門嗌："),
        ("wolf",        "「小豬，小豬，快啲開門俾我入嚟！」"),
        ("pig_fear",    "兩隻小豬緊緊抱住一齊答佢：「唔得，唔得！我哋先唔會上當，點都唔會俾你入嚟！」"),
        ("wolf",        "<short pause> 大 fooi 狼脹起塊面，再深深吸一口氣：「咁我就用力吹氣，連呢間木頭屋都吹倒佢！」"),
        ("climax",      "<breath> 呼——呼——！一陣猛烈大風吹埋嚟，木板同樹枝喺風入面係咁搖，跟住啪嗒啪嗒咁散晒落地下！ <short pause> 兩隻小豬嚇到六神無主，唯有拼命沿住山路，跑去三弟間紅磚屋。"),
    ],
    "scene_7": [
        ("lively_warm", "三弟即刻打開厚重嘅實木門俾兩位哥哥入屋，隨即穩陣咁閂實道大門。"),
        ("suspense",    "<short pause> 冇幾耐，大 fooi 狼就氣勢洶洶咁追到紅磚屋門口，以為今次一樣輕鬆搞掂。佢拍門大叫："),
        ("wolf",        "「小豬，小豬，快啲俾我入嚟！」"),
        ("pig_calm",    "豬三弟好冷靜咁答佢：「你咪發夢啦！呢間紅磚屋實淨無比，我哋點都唔會開門俾你！」"),
        ("wolf",        "<short pause> 大 fooi 狼嬲到深深吸一口氣，脹紅晒塊面出盡九牛二虎之力狂吹："),
        ("climax",      "<breath> 「呼——呼——呼——！」"),
        ("lively_warm", "<short pause> 點知紅磚屋實淨到好似大石頭咁，連一片瓦仔都冇郁過；反而吹到大 fooi 狼自己頭暈眼花、喘晒大氣，點吹都冇晒辦法！"),
    ],
    "scene_8": [
        ("suspense",    "吹唔倒紅磚屋嘅大 fooi 狼非常唔甘心，眼珠一轉，望見屋頂上面個高大煙囪， <short pause> 就鬼鬼祟祟爬上屋頂，諗住由煙囪滑入屋企。"),
        ("lively_warm", "<short pause> 聰明嘅豬三弟一聽到屋頂傳嚟沙沙聲，即刻睇穿大 fooi 狼嘅詭計！佢好鎮定咁叫兩位哥哥一齊加柴生火，喺壁爐度煲起一大鍋滾辣辣嘅熱水。"),
        ("climax",      "<short pause> 正當大 fooi 狼得意洋洋咁滑落煙囪嗰陣，一股滾燙熱蒸汽「嘭」一聲衝上嚟！ <short pause> 燙到大 fooi 狼大叫一聲，成隻跳返出煙囪，夾住尾巴逃入森林深處，以後都唔敢再返嚟喇！"),
    ],
    "scene_9": [
        ("lullaby",     "危險終於過去喇，溫柔嘅夜幕慢慢蓋住成個山谷。 <short pause> 滿天星星輕輕眨下眼，彎彎嘅紙月亮掛喺夜空，紅磚屋嘅窗戶透出暖融融嘅橘黃燈光。"),
        ("tender",      "<short pause> 屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱辣辣嘅濃湯、享用溫暖又豐富嘅晚餐。"),
        ("tender",      "<short pause> 豬大哥同豬二哥真心多謝三弟，亦都終於明白腳踏實地嘅重要，約定聽日開始唔再偷懶，要跟三弟一齊用心起返穩陣嘅屋企。"),
        ("lullaby",     "<short pause> 喺呢個靜謐溫暖嘅童話夜晚，願你都有一個安穩甜美嘅好夢。 <short pause> 晚安。"),
    ],
}


def http_json(url, api_key, payload, timeout=160):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code}: {body[:600]}") from e


def extract_audio_b64(interaction_resp):
    chunks = []
    for step in interaction_resp.get("steps", []):
        if step.get("type") == "model_output":
            for item in step.get("content", []):
                if item.get("type") == "audio" and item.get("data"):
                    chunks.append(item["data"])
    if chunks:
        return chunks[-1]
    raise RuntimeError(f"No audio block found in response: {str(interaction_resp)[:400]}")


def synthesize_beats(api_key, model, voice_id, beats, out_wav_path):
    content_items = [
        {
            "type": "text",
            "text": text,
            "annotations": [{"type": "speech_metadata", "style": STYLES[role]}],
        }
        for role, text in beats
    ]
    payload = {
        "model": model,
        "input": [{"type": "user_input", "content": content_items}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voice_id}]},
    }
    resp = None
    for attempt in range(5):
        try:
            resp = http_json(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                api_key,
                payload,
            )
            break
        except Exception as e:
            msg = str(e)
            if "HTTP 429" in msg and "per day" not in msg and attempt < 4:
                wait_s = 25 + attempt * 8
                print(f"[WAIT] 429 RPM limit, retrying in {wait_s}s...", flush=True)
                time.sleep(wait_s)
                continue
            raise
    raw = base64.b64decode(extract_audio_b64(resp))
    os.makedirs(os.path.dirname(out_wav_path), exist_ok=True)
    with open(out_wav_path, "wb") as f:
        f.write(raw)
    print(f"[OK] WAV {len(raw)} bytes -> {out_wav_path}", flush=True)


def convert_wav(in_wav, out_m4a):
    subprocess.run(
        ["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", in_wav, out_m4a],
        check=True,
    )
    print(f"[OK] m4a -> {out_m4a}", flush=True)


def get_or_create_voice(api_key, model, voice_cache_path):
    if voice_cache_path and os.path.exists(voice_cache_path):
        with open(voice_cache_path, "r", encoding="utf-8") as f:
            cached = json.load(f)
        if cached.get("voice_id"):
            print(f"[INFO] Reusing cached voice_id={cached['voice_id']}", flush=True)
            return cached["voice_id"]
    last_err = None
    for lang in ("yue-Hant-HK", "yue-HK", "zh-HK", None):
        vobj = {
            "model": model,
            "type": "prompted",
            "display_name": PRO_VOICE_SPEC["display_name"],
            "gender": "female",
            "prompted": {"input": PRO_VOICE_SPEC["prompt"]},
        }
        if lang:
            vobj["language_code"] = lang
        try:
            res = http_json(
                "https://generativelanguage.googleapis.com/v1beta/voices",
                api_key,
                {"store": True, "voice": vobj},
                timeout=90,
            )
            vid = res["id"]
            print(f"[OK] Created voice_id={vid} (lang={lang}, model={model})", flush=True)
            if voice_cache_path:
                os.makedirs(os.path.dirname(voice_cache_path), exist_ok=True)
                with open(voice_cache_path, "w", encoding="utf-8") as f:
                    json.dump({"voice_id": vid, "model": model, "lang": lang, **PRO_VOICE_SPEC}, f, ensure_ascii=False, indent=2)
            return vid
        except Exception as e:
            last_err = e
            print(f"[INFO] CreateVoice lang={lang} failed: {e}", flush=True)
    raise RuntimeError(f"Failed to create voice: {last_err}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["audition", "chapters", "convert"], required=True)
    ap.add_argument("--target", choices=["audition", "chapters"], default="audition")
    ap.add_argument("--wav-dir", required=True)
    ap.add_argument("--voice-id", default=DEFAULT_VOICE_ID)
    ap.add_argument("--voice-cache", default="")
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--fallback-model", default="")
    ap.add_argument("--only", default="")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--pace", type=int, default=8)
    args = ap.parse_args()

    if args.mode == "convert":
        if args.target == "audition":
            in_wav = os.path.join(args.wav_dir, "gemini_5x6.wav")
            convert_wav(in_wav, os.path.join(AUDITION_OUT, "gemini_5x6.m4a"))
        else:
            only = set(x.strip() for x in args.only.split(",") if x.strip())
            for sid in CHAPTER_SCRIPTS:
                if only and sid not in only:
                    continue
                in_wav = os.path.join(args.wav_dir, f"{sid}.wav")
                if os.path.exists(in_wav):
                    convert_wav(in_wav, os.path.join(CHAPTER_OUT, f"{sid}.m4a"))
        return

    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Missing GEMINI_API_KEY")

    voice_id = get_or_create_voice(api_key, args.model, args.voice_cache) if args.voice_cache else args.voice_id

    if args.mode == "audition":
        out_wav = os.path.join(args.wav_dir, "gemini_5x6.wav")
        print(f"[SYNTH] audition fusion (model={args.model}, voice={voice_id})...", flush=True)
        synthesize_beats(api_key, args.model, voice_id, AUDITION_BEATS, out_wav)
    elif args.mode == "chapters":
        only = set(x.strip() for x in args.only.split(",") if x.strip())
        done = 0
        active_model = args.model
        for sid, beats in CHAPTER_SCRIPTS.items():
            if only and sid not in only:
                continue
            out_wav = os.path.join(args.wav_dir, f"{sid}.wav")
            if not args.force and os.path.exists(out_wav) and os.path.getsize(out_wav) > 10000:
                print(f"[SKIP] {sid} already exists", flush=True)
                continue
            if done > 0 and args.pace > 0:
                print(f"[WAIT] Pacing {args.pace}s...", flush=True)
                time.sleep(args.pace)
            print(f"[SYNTH] {sid} (model={active_model}, voice={voice_id})...", flush=True)
            try:
                synthesize_beats(api_key, active_model, voice_id, beats, out_wav)
            except Exception as e:
                if args.fallback_model and active_model != args.fallback_model and "HTTP 429" in str(e):
                    print(f"[INFO] {active_model} daily quota reached, switching to {args.fallback_model}...", flush=True)
                    active_model = args.fallback_model
                    synthesize_beats(api_key, active_model, voice_id, beats, out_wav)
                else:
                    raise
            done += 1


if __name__ == "__main__":
    main()
