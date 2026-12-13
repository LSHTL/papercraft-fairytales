#!/usr/bin/env python3
"""
Generate ultra-human warm, kind motherly Cantonese storytelling audition samples
using Google Gemini 3.8 Flash TTS (Interactions API + Voice Design),
plus optional MiniMax Audio and ElevenLabs support when their keys are provided.

Usage:
  1. Fetch Gemini 3.8 Flash TTS WAVs (requires GEMINI_API_KEY + network):
     python3 scripts/generate_pro_tts_audition.py --gemini-wav-only --wav-dir <dir> --voice-cache <json>
  2. Convert WAVs to AAC .m4a (offline, macOS afconvert):
     python3 scripts/generate_pro_tts_audition.py --convert-only --wav-dir <dir>
"""
import argparse
import base64
import json
import os
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "audio", "audition")
os.makedirs(OUT_DIR, exist_ok=True)

# Clean natural Hong Kong Cantonese storytelling audition script (zero forced 呢/喎)
AUDITION_BEATS = [
    (
        "warm, gentle Hong Kong Cantonese bedtime storytelling, unhurried and affectionate",
        "從前，喺一個陽光暖笠笠嘅山谷入面，住住豬媽媽同佢三個仔仔。 <short pause> 呢日朝早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀：",
    ),
    (
        "tender, loving motherly warmth, speaking slowly and reassuringly in Hong Kong Cantonese",
        "「乖仔，你哋已經大個喇， <short pause> 無論做咩都要用心，仲一定要小心森林入面隻大灰狼。」",
    ),
    (
        "hushed, playfully suspenseful Hong Kong Cantonese fairy-tale narration",
        "<short pause> 點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫：",
    ),
    (
        "playfully deep, rumbling storybook wolf voice in Hong Kong Cantonese, theatrical yet kid-friendly",
        "「小豬，小豬，快啲開門俾我入嚟！」",
    ),
    (
        "startled yet plucky young piglet voice in Hong Kong Cantonese, speaking briskly",
        "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」",
    ),
    (
        "vivid, animated Hong Kong Cantonese storytelling climax with gentle warmth",
        "<breath> 只聽見「呼——！」一聲狂風捲過， <short pause> 輕飄飄嘅稻草屋，即刻散成漫天草碎！",
    ),
]

VOICE_DESIGN_SPECS = [
    {
        "slot": "gemini_1",
        "label": "慈祥香港媽媽（溫柔床邊說書）",
        "display_name": "Kind HK Mother Storyteller",
        "prompt": (
            "A warm, kind, gentle Hong Kong mother in her mid-40s speaking authentic "
            "Hong Kong Cantonese, with a soft, nurturing maternal timbre, natural "
            "conversational breathiness, and a loving, unhurried bedtime-story cadence."
        ),
    },
    {
        "slot": "gemini_3",
        "label": "慈愛親切姨姨／婆婆（醇厚故事女聲）",
        "display_name": "Cozy HK Auntie Storyteller",
        "prompt": (
            "A warm, affectionate Hong Kong grandmotherly storyteller in her late 50s "
            "speaking natural Hong Kong Cantonese, with a rich, mellow, slightly deeper "
            "honeyed voice, comforting warmth, and expressive fairy-tale charm."
        ),
    },
]

YOUNG_SISTER_BEATS = [
    (
        "bright, lively, warm and gentle Hong Kong Cantonese picture-book storytelling, natural brisk pace with a friendly smile",
        "從前，喺一個陽光暖笠笠嘅山谷入面，住住豬媽媽同佢三個仔仔。 <short pause> 呢日朝早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀：",
    ),
    (
        "tender, affectionate, gently smiling Hong Kong Cantonese tone, warm and caring",
        "「乖仔，你哋已經大個喇， <short pause> 無論做咩都要用心，仲一定要小心森林入面隻大灰狼。」",
    ),
    (
        "playfully suspenseful, animated Hong Kong Cantonese storytelling, engaging and expressive",
        "<short pause> 點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫：",
    ),
    (
        "playfully deep, theatrical storybook wolf voice in Hong Kong Cantonese, fun and dramatic yet kid-friendly",
        "「小豬，小豬，快啲開門俾我入嚟！」",
    ),
    (
        "startled, adorable, energetic young piglet voice in Hong Kong Cantonese, speaking briskly",
        "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」",
    ),
    (
        "vivid, upbeat, animated Hong Kong Cantonese storytelling climax with expressive energy and warm charm",
        "<breath> 只聽見「呼——！」一聲狂風捲過， <short pause> 輕飄飄嘅稻草屋，即刻散成漫天草碎！",
    ),
]

YOUNG_SISTER_SPECS = [
    {
        "slot": "gemini_7",
        "label": "清甜軟萌大姐姐（20 歲・清澈甜美）",
        "display_name": "Sweet Clear 20yo HK Big Sister",
        "prompt": (
            "A gentle, sweet, youthful Hong Kong woman around 20 years old speaking "
            "authentic Hong Kong Cantonese, with a fresh, crystal-clear, softly melodic "
            "voice like a kind college big sister reading picture books with bright warmth and charm."
        ),
    },
    {
        "slot": "gemini_8",
        "label": "鄰家微笑大姐姐（20–21 歲・溫柔親切）",
        "display_name": "Gentle Smiling 20yo HK Big Sister",
        "prompt": (
            "A warm, gentle, friendly Hong Kong young woman aged 20 to 21 speaking "
            "natural Hong Kong Cantonese, with a soft, smiling, approachable voice, "
            "delicate clarity, and caring big-sister sweetness that feels tender and full of life."
        ),
    },
    {
        "slot": "gemini_9",
        "label": "靈動繪本少女姐姐（19–21 歲・清亮溫柔）",
        "display_name": "Bright Tender 20yo HK Story Sister",
        "prompt": (
            "A bright, tender, expressive Hong Kong young woman around 20 years old "
            "speaking authentic Hong Kong Cantonese, with a light, silvery, gentle timbre "
            "like a beloved young children's show big sister, sweet and comforting yet naturally animated."
        ),
    },
]

BIG_SISTER_SPECS = [
    {
        "slot": "gemini_4",
        "label": "甜美溫柔大姐姐（23–25 歲・鄰家暖聲）",
        "display_name": "Sweet Gentle HK Sister Storyteller",
        "prompt": (
            "A sweet, gentle, warm young Hong Kong woman in her early to mid 20s "
            "speaking authentic Hong Kong Cantonese, with a soft, friendly, affectionate "
            "big-sister timbre, light natural breathiness, and a soothing bedtime picture-book cadence."
        ),
    },
    {
        "slot": "gemini_5",
        "label": "知性治癒大姐姐（27–29 歲・清澈溫潤）",
        "display_name": "Warm Healing HK Sister Storyteller",
        "prompt": (
            "A warm, gentle, poised young Hong Kong woman in her late 20s speaking "
            "natural Hong Kong Cantonese, with a clear, smooth, comforting medium-warm voice "
            "like a caring radio host, delivering stories with tender clarity and gentle warmth."
        ),
    },
    {
        "slot": "gemini_6",
        "label": "活潑親切大姐姐（24–26 歲・生動說書）",
        "display_name": "Lively Caring HK Sister Storyteller",
        "prompt": (
            "A warm, cheerful, gentle Hong Kong woman in her mid 20s speaking authentic "
            "Hong Kong Cantonese, with an approachable, expressive big-sister voice like "
            "a beloved storyteller, naturally warm and lively with vivid playful character inflection."
        ),
    },
]


def http_json(url, api_key, method="GET", payload=None, timeout=120):
    headers = {"x-goog-api-key": api_key}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} on {method} {url}: {body[:600]}") from e


def list_cantonese_library_voices(api_key):
    candidates = []
    for params in [
        {"language_code": ["yue-HK", "yue-Hant-HK", "zh-HK", "yue"], "gender": ["female"], "page_size": 50},
        {"search": "Cantonese", "gender": ["female"], "page_size": 50},
        {"search": "Hong Kong", "gender": ["female"], "page_size": 50},
    ]:
        try:
            qs = urllib.parse.urlencode(params, doseq=True)
            res = http_json(f"https://generativelanguage.googleapis.com/v1beta/voices?{qs}", api_key)
            for v in res.get("voices", []):
                if v.get("id") and all(x.get("id") != v.get("id") for x in candidates):
                    candidates.append(v)
        except Exception as e:
            print(f"[INFO] Voice library query {params} -> {e}")
    return candidates


def create_designed_voice(api_key, display_name, prompt):
    # Try preferred Cantonese BCP-47 tags in order
    last_err = None
    for lang in ("yue-Hant-HK", "yue-HK", "zh-HK", "yue", None):
        voice_obj = {
            "model": "gemini-3.8-flash-tts",
            "type": "prompted",
            "display_name": display_name,
            "gender": "female",
            "prompted": {"input": prompt},
        }
        if lang:
            voice_obj["language_code"] = lang
        try:
            res = http_json(
                "https://generativelanguage.googleapis.com/v1beta/voices",
                api_key,
                method="POST",
                payload={"store": True, "voice": voice_obj},
                timeout=90,
            )
            print(f"[OK] Designed voice '{display_name}' (lang={lang}) -> id={res.get('id')}")
            return res
        except Exception as e:
            last_err = e
            print(f"[INFO] CreateVoice lang={lang} failed: {e}")
    raise RuntimeError(f"Could not create designed voice '{display_name}': {last_err}")


def extract_audio_b64(interaction_resp):
    # Official REST shape: steps[].content[] where step.type == "model_output" and item.type == "audio"
    audio_chunks = []
    for step in interaction_resp.get("steps", []):
        if step.get("type") == "model_output":
            for item in step.get("content", []):
                if item.get("type") == "audio" and item.get("data"):
                    audio_chunks.append(item["data"])
    if audio_chunks:
        return audio_chunks[-1]
    # Fallback: outputs[] if alternate envelope
    for out in interaction_resp.get("outputs", []):
        if out.get("type") == "audio" and out.get("data"):
            audio_chunks.append(out["data"])
    if audio_chunks:
        return audio_chunks[-1]
    raise RuntimeError(f"No audio block found in response keys={list(interaction_resp.keys())}: {str(interaction_resp)[:400]}")


def synthesize_gemini_38(api_key, voice_id_or_name, out_wav_path, beats=None):
    beats = beats or AUDITION_BEATS
    content_items = []
    for style, text in beats:
        content_items.append({
            "type": "text",
            "text": text,
            "annotations": [{
                "type": "speech_metadata",
                "style": style,
            }],
        })

    payload_multi_beat = {
        "model": "gemini-3.8-flash-tts",
        "input": [{"type": "user_input", "content": content_items}],
        "response_format": {"type": "audio"},
        "generation_config": {
            "speech_config": [{"voice": voice_id_or_name}]
        },
    }

    resp = None
    for attempt in range(4):
        try:
            resp = http_json(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                api_key,
                method="POST",
                payload=payload_multi_beat,
                timeout=150,
            )
            break
        except Exception as e:
            msg = str(e)
            if "HTTP 429" in msg and attempt < 3:
                print(f"[WAIT] Rate limited (429), retrying in 32s (attempt {attempt + 1}/3)...")
                time.sleep(32)
                continue
            if "HTTP 400" in msg:
                print(f"[INFO] Multi-beat content failed ({msg[:200]}), falling back to single text turn...")
                full_text = " ".join(t for _, t in AUDITION_BEATS)
                payload_multi_beat = {
                    "model": "gemini-3.8-flash-tts",
                    "input": [{
                        "type": "user_input",
                        "content": [{
                            "type": "text",
                            "text": full_text,
                            "annotations": [{
                                "type": "speech_metadata",
                                "style": "warm, kind Hong Kong Cantonese motherly bedtime storyteller with gentle pacing and vivid character inflection for Mother Pig, piglet, and playful wolf",
                            }],
                        }],
                    }],
                    "response_format": {"type": "audio"},
                    "generation_config": {
                        "speech_config": [{"voice": voice_id_or_name}]
                    },
                }
                continue
            raise

    b64 = extract_audio_b64(resp)
    audio_bytes = base64.b64decode(b64)
    with open(out_wav_path, "wb") as f:
        f.write(audio_bytes)
    print(f"[OK] Saved WAV ({len(audio_bytes)} bytes) -> {out_wav_path}")


def run_gemini_wav_only(wav_dir, voice_cache_path):
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Missing GEMINI_API_KEY environment variable.")
    os.makedirs(wav_dir, exist_ok=True)

    cache = {}
    if voice_cache_path and os.path.exists(voice_cache_path):
        with open(voice_cache_path, "r", encoding="utf-8") as f:
            cache = json.load(f)

    # 1. Discover any native Cantonese female voices in Extended Voice Library (if not cached)
    if "gemini_2" in cache and cache["gemini_2"].get("voice"):
        print(f"[INFO] Reusing cached voice for gemini_2: {cache['gemini_2']['voice']}")
    else:
        lib_voices = list_cantonese_library_voices(api_key)
        print(f"[INFO] Extended Voice Library Cantonese female matches: {len(lib_voices)}")
        for v in lib_voices[:15]:
            print(
                f"  - {v.get('id')} | {v.get('display_name')} | lang={v.get('language_code')} "
                f"| accent={v.get('accent')} | pitch={v.get('pitch')} | ctx={v.get('contexts')}"
            )

        slot2_voice = None
        slot2_meta = {}
        for v in lib_voices:
            desc = (v.get("description") or "").lower()
            ctxs = [c.lower() for c in (v.get("contexts") or [])]
            if v.get("type") == "prebuilt" and (
                "audiobook" in ctxs or "warm" in desc or "gentle" in desc or "story" in desc
            ):
                slot2_voice = v.get("id")
                slot2_meta = {
                    "voice": slot2_voice,
                    "display_name": v.get("display_name"),
                    "source": "extended_library",
                    "language_code": v.get("language_code"),
                    "description": v.get("description"),
                }
                break
        if not slot2_voice and lib_voices:
            v = lib_voices[0]
            if v.get("type") == "prebuilt":
                slot2_voice = v.get("id")
                slot2_meta = {
                    "voice": slot2_voice,
                    "display_name": v.get("display_name"),
                    "source": "extended_library",
                    "language_code": v.get("language_code"),
                    "description": v.get("description"),
                }
        if not slot2_voice:
            slot2_voice = "Sulafat"
            slot2_meta = {
                "voice": "Sulafat",
                "display_name": "Sulafat (Warm Studio)",
                "source": "prebuilt_studio",
            }
        cache["gemini_2"] = slot2_meta
        print(f"[INFO] Slot gemini_2 selected: {slot2_meta}")

    # 2. Create (or reuse cached) Voice Designed personas for gemini_1 and gemini_3
    for spec in VOICE_DESIGN_SPECS:
        slot = spec["slot"]
        if slot in cache and cache[slot].get("voice"):
            print(f"[INFO] Reusing cached voice for {slot}: {cache[slot]['voice']}")
        else:
            created = create_designed_voice(api_key, spec["display_name"], spec["prompt"])
            cache[slot] = {
                "voice": created["id"],
                "display_name": spec["display_name"],
                "label": spec["label"],
                "source": "voice_design",
                "language_code": created.get("language_code"),
                "prompt": spec["prompt"],
            }
            if voice_cache_path:
                os.makedirs(os.path.dirname(voice_cache_path), exist_ok=True)
                with open(voice_cache_path, "w", encoding="utf-8") as f:
                    json.dump(cache, f, ensure_ascii=False, indent=2)

    if voice_cache_path:
        os.makedirs(os.path.dirname(voice_cache_path), exist_ok=True)
        with open(voice_cache_path, "w", encoding="utf-8") as f:
            json.dump(cache, f, ensure_ascii=False, indent=2)

    # 3. Synthesize missing auditions with gemini-3.8-flash-tts
    for slot in ("gemini_1", "gemini_2", "gemini_3"):
        vid = cache[slot]["voice"]
        out_wav = os.path.join(wav_dir, f"{slot}.wav")
        if os.path.exists(out_wav) and os.path.getsize(out_wav) > 10000:
            print(f"[SKIP] {slot} already exists ({os.path.getsize(out_wav)} bytes): {out_wav}")
            continue
        print(f"[SYNTH] {slot} using voice={vid} ...")
        synthesize_gemini_38(api_key, vid, out_wav)


def run_spec_group_wav_only(specs, wav_dir, voice_cache_path, beats=None):
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Missing GEMINI_API_KEY environment variable.")
    os.makedirs(wav_dir, exist_ok=True)

    cache = {}
    if voice_cache_path and os.path.exists(voice_cache_path):
        with open(voice_cache_path, "r", encoding="utf-8") as f:
            cache = json.load(f)

    for spec in specs:
        slot = spec["slot"]
        if slot in cache and cache[slot].get("voice"):
            print(f"[INFO] Reusing cached voice for {slot}: {cache[slot]['voice']}")
        else:
            created = create_designed_voice(api_key, spec["display_name"], spec["prompt"])
            cache[slot] = {
                "voice": created["id"],
                "display_name": spec["display_name"],
                "label": spec["label"],
                "source": "voice_design",
                "language_code": created.get("language_code"),
                "prompt": spec["prompt"],
            }
            if voice_cache_path:
                os.makedirs(os.path.dirname(voice_cache_path), exist_ok=True)
                with open(voice_cache_path, "w", encoding="utf-8") as f:
                    json.dump(cache, f, ensure_ascii=False, indent=2)

    synth_count = 0
    for spec in specs:
        slot = spec["slot"]
        vid = cache[slot]["voice"]
        out_wav = os.path.join(wav_dir, f"{slot}.wav")
        if os.path.exists(out_wav) and os.path.getsize(out_wav) > 10000:
            print(f"[SKIP] {slot} already exists ({os.path.getsize(out_wav)} bytes): {out_wav}")
            continue
        if synth_count > 0:
            print("[WAIT] Pacing 22s to respect Gemini 3.8 TTS Free Tier RPM...")
            time.sleep(22)
        print(f"[SYNTH] {slot} using voice={vid} ...")
        synthesize_gemini_38(api_key, vid, out_wav, beats=beats)
        synth_count += 1


def convert_wavs_to_m4a(wav_dir, slots=("gemini_1", "gemini_2", "gemini_3")):
    for slot in slots:
        in_wav = os.path.join(wav_dir, f"{slot}.wav")
        if not os.path.exists(in_wav):
            print(f"[SKIP] Missing {in_wav}")
            continue
        out_m4a = os.path.join(OUT_DIR, f"{slot}.m4a")
        subprocess.run(
            ["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", in_wav, out_m4a],
            check=True,
        )
        print(f"[OK] Converted {in_wav} -> {out_m4a}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--gemini-wav-only", action="store_true")
    ap.add_argument("--convert-only", action="store_true")
    ap.add_argument("--group", choices=["mother", "big-sister", "young-sister", "all"], default="mother")
    ap.add_argument("--wav-dir", default="/tmp/gemini_audition_wavs")
    ap.add_argument("--voice-cache", default="")
    args = ap.parse_args()

    slots = (
        ("gemini_7", "gemini_8", "gemini_9")
        if args.group == "young-sister"
        else ("gemini_4", "gemini_5", "gemini_6")
        if args.group == "big-sister"
        else ("gemini_1", "gemini_2", "gemini_3", "gemini_4", "gemini_5", "gemini_6", "gemini_7", "gemini_8", "gemini_9")
        if args.group == "all"
        else ("gemini_1", "gemini_2", "gemini_3")
    )

    if args.gemini_wav_only:
        if args.group in ("mother", "all"):
            run_gemini_wav_only(args.wav_dir, args.voice_cache)
        if args.group in ("big-sister", "all"):
            run_spec_group_wav_only(BIG_SISTER_SPECS, args.wav_dir, args.voice_cache)
        if args.group in ("young-sister", "all"):
            run_spec_group_wav_only(YOUNG_SISTER_SPECS, args.wav_dir, args.voice_cache, beats=YOUNG_SISTER_BEATS)
    elif args.convert_only:
        convert_wavs_to_m4a(args.wav_dir, slots=slots)
    else:
        if args.group in ("mother", "all"):
            run_gemini_wav_only(args.wav_dir, args.voice_cache)
        if args.group in ("big-sister", "all"):
            run_spec_group_wav_only(BIG_SISTER_SPECS, args.wav_dir, args.voice_cache)
        if args.group in ("young-sister", "all"):
            run_spec_group_wav_only(YOUNG_SISTER_SPECS, args.wav_dir, args.voice_cache, beats=YOUNG_SISTER_BEATS)
        convert_wavs_to_m4a(args.wav_dir, slots=slots)
