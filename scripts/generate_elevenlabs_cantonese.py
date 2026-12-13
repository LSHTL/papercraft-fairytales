#!/usr/bin/env python3
"""
Generate authentic Hong Kong Cantonese storytelling auditions & full 10-chapter narration
using ElevenLabs Eleven v3 (model_id="eleven_v3") with native Hong Kong Cantonese voices.

Usage:
  1. Generate 3 native HK Cantonese young female big-sister auditions:
     ELEVENLABS_API_KEY=sk_... python3 scripts/generate_elevenlabs_cantonese.py --mode audition
  2. Generate all 10 chapters with chosen voice (e.g. eleven_1 / eleven_2 / eleven_3 or voice_id):
     ELEVENLABS_API_KEY=sk_... python3 scripts/generate_elevenlabs_cantonese.py --mode chapters --voice eleven_1
"""
import argparse
import json
import os
import urllib.error
import urllib.request

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDITION_OUT = os.path.join(BASE_DIR, "assets", "audio", "audition")
CHAPTER_OUT = os.path.join(BASE_DIR, "assets", "audio", "three-little-pigs", "yue")
os.makedirs(AUDITION_OUT, exist_ok=True)
os.makedirs(CHAPTER_OUT, exist_ok=True)

# Free-tier API compatible premade young/warm female voices (for Eleven v3 yue synthesis)
PREMADE_API_VOICES = {
    "eleven_1": {
        "voice_id": "cgSgspJ2msm6clMCkdW9",
        "name": "Jessica - Playful, Bright, Warm",
        "label": "Eleven v3 選項 1｜Jessica（活潑清甜 20 代大姐姐）",
    },
    "eleven_2": {
        "voice_id": "EXAVITQu4vr4xnSDxMaL",
        "name": "Sarah - Mature, Reassuring, Confident",
        "label": "Eleven v3 選項 2｜Sarah（溫柔治癒清澈大姐姐）",
    },
    "eleven_3": {
        "voice_id": "pFZP5JQG7iQjIQuC4Bku",
        "name": "Lily - Velvety Actress",
        "label": "Eleven v3 選項 3｜Lily（絲絨質感戲劇說書姐姐）",
    },
}

# Native Hong Kong Cantonese (lang=yue) library voices (usable in Free Web Studio; API requires paid plan)
HK_VOICES = {
    "hk_cathy": {
        "voice_id": "pyCpQJNpFBywhVAwOzn6",
        "owner_id": "a20197893ba6f8514f323aae4cbb78a03cfe56e10d3430cee380bc010bb681de",
        "name": "Cathy - Natural Hong Kong Cantonese",
    },
    "hk_lily": {
        "voice_id": "vUKZCo1m0ujxcvx2Grhp",
        "owner_id": "bf486f279f50b00dd565786c862d822cf6f6971b3f21f2b9e183d213deb7bd8a",
        "name": "Lily L - Friendly",
    },
    "hk_lotus": {
        "voice_id": "eVQGYWLFAYLvlBbvSyCs",
        "owner_id": "38cfadc2f0e623eee53e87ae684b7e295fd0a530cffa84c004cf78fe367af5a0",
        "name": "Lotus J - Storyteller",
    },
}

# Expressive Eleven v3 audition script with bracketed performance cues (zero 呢/喎)
AUDITION_TEXT_V3 = (
    "[warmly] 從前，喺一個陽光暖笠笠嘅山谷入面，住咗豬媽媽同佢三個仔仔。"
    "呢日一早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀："
    "「乖仔呀，你哋已經大個喇，無論做咩嘢都要用心，仲一定要小心森林入面隻大灰狼。」"
    "[whispers] 點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫："
    "[dramatic tone] 「小豬，小豬，快啲開門俾我入嚟！」"
    "[gasps] 豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」"
    "[excited] 只聽見「呼——！」一聲狂風捲過，輕飄飄嘅稻草屋，即刻散成漫天草碎！"
)

# Full 10 chapters of 《三隻小豬》 in natural Hong Kong Cantonese with Eleven v3 performance tags
CHAPTER_SCRIPTS_V3 = {
    "scene_0": (
        "[warmly] 從前，喺一個陽光暖笠笠嘅山谷入面，有一間好溫馨嘅小農舍，住咗豬媽媽同佢三個可愛嘅仔仔。"
        "三隻小豬雖然一齊長大，但係性格各有不同："
        "[cheerfully] 豬大哥最鍾意玩耍同瞓懶覺，樣樣嘢都想越輕鬆越好；"
        "豬二哥活潑好動，做嘢成日急急腳；"
        "[warmly] 只有最細嘅豬三弟，生性踏實又細心，無論做咩嘢，都肯一步一腳印咁慢慢做好。"
    ),
    "scene_1": (
        "[warmly] 日子一日一日咁過去，三隻小豬慢慢大個仔喇，原本間小農舍，再都住唔落四口人。"
        "呢日一早，豬媽媽溫柔咁摸住三個仔嘅頭，笑住話："
        "「乖仔呀，你哋已經大個喇，係時候出去見識下外邊嘅世界，自己起一間穩陣嘅屋企啦。"
        "記住呀，無論做咩嘢都要用心，仲一定要小心森林入面隻大灰狼！」"
        "[cheerfully] 三隻小豬背起小包袱，依依不捨咁同媽媽揮手講再見，踏上通去山谷深處嘅田園小路。"
    ),
    "scene_2": (
        "[warmly] 三兄弟行過清澈小溪上面嘅拱形木橋，嚟到一片金黃燦爛嘅麥田。"
        "[excited] 豬大哥一眼見到成地乾爽又軟綿綿嘅稻草，雙眼即刻發光，開心咁話："
        "「用稻草起屋又輕便又省力，一個上晝就搞掂啦！」"
        "[cheerfully] 講完，佢手腳好快咁紮起一把把稻草，草草搭起咗一間金黃色嘅稻草屋。"
        "[warmly] 望住啱啱搭好嘅屋仔，豬大哥得意洋洋咁攤喺草地度曬太陽、瞓午覺，早就將媽媽嘅叮嚀，拋諸腦後喇。"
    ),
    "scene_3": (
        "[warmly] 豬二哥同豬三弟繼續向前行，行入咗一片散發住松木清香嘅樹林。"
        "[excited] 豬二哥執起地上面嘅樹枝同圓木，興沖沖咁話："
        "「稻草屋太單薄啦！我用木頭起屋，肯定穩陣好多，而且一樣好快就起好！」"
        "[cheerfully] 佢拎起鎚仔，叮叮噹噹咁敲咗成日，果然搭出一間睇落好精緻嘅小木屋。"
        "間屋一完工，豬二哥就急不及待咁拉埋大哥一齊唱歌跳舞，仲笑三弟做嘢太慢添。"
    ),
    "scene_4": (
        "[warmly] 豬三弟並冇理會哥哥們嘅取笑，佢獨自嚟到開滿野花嘅山坡，揀選咗最堅硬嘅紅磚同厚實嘅水泥。"
        "太陽曬住，佢一塊又一塊咁搬紅磚，細心抹平泥漿，一日又一日咁將四面牆砌得又直又實淨，"
        "仲裝上厚重嘅橡木門，喺屋頂砌咗一座高高嘅磚煙囪同暖烘烘嘅壁爐。"
        "[warmly] 望住終於起好嘅紅磚屋，三弟抹抹額頭嘅汗水，笑住話："
        "「花多啲心機起穩陣啲，以後無論風吹雨打，都唔使驚啦。」"
    ),
    "scene_5": (
        "[whispers] 黃昏嘅時候，山谷染上一層淡淡嘅暮色，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞由樹林入面溜咗出嚟。"
        "佢聞住味嚟到稻草屋門口，拍門大叫："
        "[dramatic tone] 「小豬，小豬，快啲開門俾我入嚟！」"
        "[gasps] 豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！你係壞心腸嘅大灰狼，我點都唔會開門俾你㗎！」"
        "[dramatic tone] 大灰狼陰陰嘴笑：「咁我就深深吸一口氣、用力一吹，將你間屋吹冧！」"
        "[excited] 只聽見「呼——！」一聲大風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！"
        "豬大哥嚇到拔足狂奔，一路衝去搵二哥幫手。"
    ),
    "scene_6": (
        "[excited] 豬大哥喘晒大氣咁衝入木頭屋、啱啱閂實道門，大灰狼就追到門口喇。佢大大力拍門嗌："
        "[dramatic tone] 「小豬，小豬，快啲開門俾我入嚟！」"
        "[gasps] 兩隻小豬攬實一齊答佢：「唔得，唔得！我哋先唔會上當，點都唔會俾你入嚟！」"
        "[dramatic tone] 大灰狼脹起塊面，再深深吸一口氣：「咁我就用力吹氣，連呢間木頭屋都吹冧佢！」"
        "[excited] 呼——呼——！一陣猛烈大風吹埋嚟，木板同樹枝喺風入面係咁搖，跟住啪嗒啪嗒咁冧晒落地下！"
        "兩隻小豬嚇到六神無主，唯有拼命沿住山路，跑去三弟間紅磚屋。"
    ),
    "scene_7": (
        "[excited] 三弟即刻打開厚重嘅橡木門俾兩位哥哥入屋，隨即穩陣咁閂實道大門。"
        "[whispers] 冇幾耐，大灰狼就氣勢洶洶咁追到紅磚屋門口，以為今次一樣輕鬆搞掂。佢拍門大叫："
        "[dramatic tone] 「小豬，小豬，快啲俾我入嚟！」"
        "[warmly] 豬三弟好冷靜咁答佢：「你咪發夢啦！呢間紅磚屋實淨無比，我哋點都唔會開門俾你！」"
        "[dramatic tone] 大灰狼嬲到深深吸一口氣，脹紅晒塊面出盡九牛二虎之力狂吹：「呼——呼——呼——！」"
        "[cheerfully] 點知紅磚屋實淨到好似大石頭咁，連一片瓦仔都冇郁過；"
        "反而吹到大灰狼自己頭暈眼花、喘晒大氣，點吹都冇晒辦法！"
    ),
    "scene_8": (
        "[whispers] 吹唔冧紅磚屋嘅大灰狼非常唔甘心，眼珠一轉，望見屋頂上面個高大煙囪，"
        "就鬼鬼祟祟爬上屋頂，諗住由煙囪滑入屋企。"
        "[excited] 聰明嘅豬三弟一聽到屋頂傳嚟沙沙聲，即刻睇穿大灰狼嘅詭計！"
        "佢好鎮定咁叫兩位哥哥一齊加柴生火，喺壁爐度煲起一大鍋滾辣辣嘅熱水。"
        "[dramatic tone] 正當大灰狼得意洋洋咁滑落煙囪嗰陣，一股滾燙熱蒸汽「嘭」一聲衝上嚟！"
        "[cheerfully] 燙到大灰狼大叫一聲，成隻彈返出煙囪，夾住尾巴逃入森林深處，以後都唔敢再返嚟喇！"
    ),
    "scene_9": (
        "[warmly] 危險終於過去喇，溫柔嘅夜幕慢慢蓋住成個山谷。"
        "滿天星星輕輕眨下眼，彎彎嘅紙月亮掛喺夜空，紅磚屋嘅窗戶透出暖融融嘅橘黃燈光。"
        "屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱辣辣嘅濃湯、享用溫馨嘅晚餐。"
        "豬大哥同豬二哥真心多謝三弟，亦都終於明白腳踏實地嘅重要，約定聽日開始唔再偷懶，要跟三弟一齊用心起返穩陣嘅屋企。"
        "[whispers] 喺呢個靜謐溫馨嘅童話夜晚，願你都有一個安穩甜美嘅好夢。晚安。"
    ),
}


def req_json(url, api_key, method="GET", payload=None, timeout=60):
    headers = {"xi-api-key": api_key, "Accept": "application/json"}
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
        raise RuntimeError(f"HTTP {e.code} on {method} {url}: {body[:500]}") from e


def ensure_voice_added(api_key, existing_ids, spec):
    vid = spec["voice_id"]
    if vid in existing_ids:
        print(f"[INFO] Voice already in library: {spec['name']} ({vid})", flush=True)
        return vid
    url = f"https://api.elevenlabs.io/v1/voices/add/{spec['owner_id']}/{vid}"
    try:
        res = req_json(url, api_key, method="POST", payload={"new_name": spec["name"]})
        new_id = res.get("voice_id") or vid
        print(f"[OK] Added voice to library: {spec['name']} -> {new_id}", flush=True)
        existing_ids.add(new_id)
        return new_id
    except Exception as e:
        print(f"[WARN] Could not add {spec['name']} ({e}), trying direct voice_id...", flush=True)
        return vid


def synthesize_v3(api_key, voice_id, text, out_mp3_path, stability=0.45):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
    payload = {
        "text": text,
        "model_id": "eleven_v3",
        "language_code": "yue",
        "voice_settings": {
            "stability": stability,
            "similarity_boost": 0.80,
            "style": 0.25,
            "use_speaker_boost": True,
        },
    }
    for try_lang in (True, False):
        p = dict(payload)
        if not try_lang:
            p.pop("language_code", None)
        req = urllib.request.Request(
            url,
            data=json.dumps(p).encode("utf-8"),
            headers={
                "xi-api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                mp3_bytes = resp.read()
            os.makedirs(os.path.dirname(out_mp3_path), exist_ok=True)
            with open(out_mp3_path, "wb") as f:
                f.write(mp3_bytes)
            print(f"[OK] MP3 ({len(mp3_bytes)} bytes, lang_yue={try_lang}) -> {out_mp3_path}", flush=True)
            return
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="replace")
            if try_lang and e.code in (400, 422) and "language_code" in body:
                print(f"[INFO] language_code='yue' rejected ({body[:200]}), retrying auto-detect...", flush=True)
                continue
            raise RuntimeError(f"HTTP {e.code} on TTS {voice_id}: {body[:500]}") from e


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["audition", "chapters"], required=True)
    ap.add_argument("--voice", default="eleven_1", help="eleven_1 / eleven_2 / eleven_3 or raw voice_id")
    ap.add_argument("--only", default="")
    args = ap.parse_args()

    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise SystemExit("Missing ELEVENLABS_API_KEY")

    acct = req_json("https://api.elevenlabs.io/v1/voices", api_key)
    existing_ids = {v["voice_id"] for v in acct.get("voices", [])}

    if args.mode == "audition":
        # Also bookmark the other 2 free native HK Cantonese voices into Web Studio slots (total 3/3)
        for hk_spec in HK_VOICES.values():
            ensure_voice_added(api_key, existing_ids, hk_spec)
        for slot in ("eleven_1", "eleven_2", "eleven_3"):
            spec = PREMADE_API_VOICES[slot]
            vid = spec["voice_id"]
            out_mp3 = os.path.join(AUDITION_OUT, f"{slot}.mp3")
            print(f"[SYNTH] {slot} ({spec['name']})...", flush=True)
            synthesize_v3(api_key, vid, AUDITION_TEXT_V3, out_mp3)
    else:
        spec = PREMADE_API_VOICES.get(args.voice) or HK_VOICES.get(args.voice)
        vid = spec["voice_id"] if spec else args.voice
        only = set(x.strip() for x in args.only.split(",") if x.strip())
        for sid, text in CHAPTER_SCRIPTS_V3.items():
            if only and sid not in only:
                continue
            out_mp3 = os.path.join(CHAPTER_OUT, f"{sid}.mp3")
            print(f"[SYNTH] {sid} using voice={vid}...", flush=True)
            synthesize_v3(api_key, vid, text, out_mp3)

    sub = req_json("https://api.elevenlabs.io/v1/user/subscription", api_key)
    print(f"[QUOTA] chars used: {sub.get('character_count')}/{sub.get('character_limit')}", flush=True)


if __name__ == "__main__":
    main()
