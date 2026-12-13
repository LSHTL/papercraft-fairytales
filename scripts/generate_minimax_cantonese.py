#!/usr/bin/env python3
"""
Generate crystal-clear, native Hong Kong Cantonese storytelling auditions & full 10-chapter audio
using MiniMax Audio Speech 2.8 HD (t2a_v2, language_boost="Chinese,Yue").

Usage:
  1. Generate native Cantonese female auditions:
     MINIMAX_API_KEY=sk-api-... python3 scripts/generate_minimax_cantonese.py --mode audition
  2. Generate all 10 chapters with chosen voice (e.g. Cantonese_GentleLady / Cantonese_CuteGirl / Cantonese_KindWoman):
     MINIMAX_API_KEY=sk-api-... python3 scripts/generate_minimax_cantonese.py --mode chapters --voice Cantonese_GentleLady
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

ENDPOINTS = [
    "https://api.minimax.io/v1/t2a_v2",
    "https://api.minimaxi.com/v1/t2a_v2",
]

AUDITION_VOICES = [
    ("minimax_1", "Cantonese_GentleLady", "MiniMax 選項 1｜溫柔大姐姐（Cantonese_GentleLady）"),
    ("minimax_2", "Cantonese_CuteGirl",   "MiniMax 選項 2｜清甜 20 歲少女大姐姐（Cantonese_CuteGirl）"),
    ("minimax_3", "Cantonese_KindWoman",  "MiniMax 選項 3｜親切慈愛說書姐姐（Cantonese_KindWoman）"),
    ("minimax_4", "Cantonese_ProfessionalHost（F)", "MiniMax 選項 4｜清澈專業繪本女聲（ProfessionalHost F）"),
]

# Clean natural Hong Kong Cantonese audition script (zero 呢/喎, natural storytelling pauses)
AUDITION_TEXT = (
    "從前，喺一個陽光暖笠笠嘅山谷入面，住咗豬媽媽同佢三個仔仔。<#0.45#>"
    "呢日一早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀：<#0.3#>"
    "「乖仔呀，你哋已經大個喇，無論做咩嘢都要用心，仲一定要小心森林入面隻大灰狼。」<#0.6#>"
    "點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫：<#0.3#>"
    "「小豬，小豬，快啲開門俾我入嚟！」<#0.4#>"
    "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」<#0.45#>"
    "只聽見「呼——！」一聲狂風捲過，輕飄飄嘅稻草屋，即刻散成漫天草碎！"
)

# Full 10 chapters of 《三隻小豬》 in crisp, natural Hong Kong Cantonese (zero 呢/喎)
CHAPTER_SCRIPTS = {
    "scene_0": (
        "從前，喺一個陽光暖笠笠嘅山谷入面，有一間好溫馨嘅小農舍，住咗豬媽媽同佢三個可愛嘅仔仔。<#0.5#>"
        "三隻小豬雖然一齊長大，但係性格各有不同：<#0.3#>"
        "豬大哥最鍾意玩耍同瞓懶覺，樣樣嘢都想越輕鬆越好；<#0.35#>"
        "豬二哥活潑好動，做嘢成日急急腳；<#0.35#>"
        "只有最細嘅豬三弟，生性踏實又細心，無論做咩嘢，都肯一步一腳印咁慢慢做好。"
    ),
    "scene_1": (
        "日子一日一日咁過去，三隻小豬慢慢大個仔喇，原本間小農舍，再都住唔落四口人。<#0.45#>"
        "呢日一早，豬媽媽溫柔咁摸住三個仔嘅頭，笑住話：<#0.3#>"
        "「乖仔呀，你哋已經大個喇，係時候出去見識下外邊嘅世界，自己起一間穩陣嘅屋企啦。<#0.35#>"
        "記住呀，無論做咩嘢都要用心，仲一定要小心森林入面隻大灰狼！」<#0.5#>"
        "三隻小豬背起小包袱，依依不捨咁同媽媽揮手講再見，踏上通去山谷深處嘅田園小路。"
    ),
    "scene_2": (
        "三兄弟行過清澈小溪上面嘅拱形木橋，嚟到一片金黃燦爛嘅麥田。<#0.45#>"
        "豬大哥一眼見到成地乾爽又軟綿綿嘅稻草，雙眼即刻發光，開心咁話：<#0.25#>"
        "「用稻草起屋又輕便又慳力，一個上晝就搞掂啦！」<#0.4#>"
        "講完，佢手腳好快咁紮起一紮紮稻草，求其搭起咗一間金黃色嘅稻草屋。<#0.45#>"
        "望住啱啱搭好嘅屋仔，豬大哥得意洋洋咁攤喺草地度曬太陽、瞓午覺，早就將媽媽嘅叮嚀，拋諸腦後喇。"
    ),
    "scene_3": (
        "豬二哥同豬三弟繼續向前行，行入咗一片散發住松木清香嘅樹林。<#0.45#>"
        "豬二哥執起地上面嘅樹枝同圓木，興沖沖咁話：<#0.25#>"
        "「稻草屋太單薄啦！我用木頭起屋，肯定穩陣好多，而且一樣好快就起好！」<#0.4#>"
        "佢拎起鎚仔，叮叮噹噹咁敲咗成日，果然搭出一間睇落好精緻嘅小木屋。<#0.45#>"
        "間屋一完工，豬二哥就急不及待咁拉埋大哥一齊唱歌跳舞，仲笑三弟做嘢太慢添。"
    ),
    "scene_4": (
        "豬三弟並冇理會哥哥們嘅取笑，佢獨自嚟到開滿野花嘅山坡，揀選咗最堅硬嘅紅磚同厚實嘅水泥。<#0.45#>"
        "太陽曬住，佢一塊又一塊咁搬紅磚，細心抹平泥漿，一日又一日咁將四面牆砌得又直又實淨，<#0.3#>"
        "仲裝上厚重嘅橡木門，喺屋頂砌咗一座高高嘅磚煙囪同暖烘烘嘅壁爐。<#0.45#>"
        "望住終於起好嘅紅磚屋，三弟抹抹額頭嘅汗水，笑住話：<#0.25#>"
        "「花多啲心機起穩陣啲，以後無論風吹雨打，都唔使驚啦。」"
    ),
    "scene_5": (
        "黃昏嘅時候，山谷染上一層淡淡嘅暮色，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞由樹林入面溜咗出嚟。<#0.4#>"
        "佢聞住味嚟到稻草屋門口，拍門大叫：<#0.25#>"
        "「小豬，小豬，快啲開門俾我入嚟！」<#0.35#>"
        "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！你係壞心腸嘅大灰狼，我點都唔會開門俾你㗎！」<#0.35#>"
        "大灰狼陰陰嘴笑：「咁我就吸大啖氣、用力一吹，將你間屋吹冧！」<#0.35#>"
        "只聽見「呼——！」一聲大風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！<#0.4#>"
        "豬大哥嚇到拔足狂奔，一路衝去搵二哥幫手。"
    ),
    "scene_6": (
        "豬大哥喘晒大氣咁衝入木頭屋、啱啱閂實道門，大灰狼就追到門口喇。佢大大力拍門嗌：<#0.25#>"
        "「小豬，小豬，快啲開門俾我入嚟！」<#0.35#>"
        "兩隻小豬攬實一齊答佢：「唔得，唔得！我哋先唔會上當，點都唔會俾你入嚟！」<#0.35#>"
        "大灰狼脹起塊面，吸一大啖更深嘅氣：「咁我就吸氣、吹氣，連呢間木頭屋都吹冧佢！」<#0.35#>"
        "呼——呼——！一陣猛烈大風吹埋嚟，木板同樹枝喺風入面係咁搖，跟住啪嗒啪嗒咁冧晒落地下！<#0.4#>"
        "兩隻小豬嚇到六神無主，唯有拼命沿住山路，跑去三弟間紅磚屋。"
    ),
    "scene_7": (
        "三弟即刻打開厚重嘅橡木門俾兩位哥哥入屋，隨即穩陣咁閂實道大門。<#0.4#>"
        "冇幾耐，大灰狼就氣勢洶洶咁追到紅磚屋門口，以為今次一樣輕鬆搞掂。佢拍門大叫：<#0.25#>"
        "「小豬，小豬，快啲俾我入嚟！」<#0.35#>"
        "豬三弟好冷靜咁答佢：「你咪發夢啦！呢間紅磚屋實淨無比，我哋點都唔會開門俾你！」<#0.35#>"
        "大灰狼嬲到猛吸一大啖氣，脹紅晒塊面出盡九牛二虎之力狂吹：「呼——呼——呼——！」<#0.4#>"
        "點知紅磚屋實淨到好似嚿大石咁，連一片瓦仔都冇郁過；<#0.3#>"
        "反而吹到大灰狼自己頭暈眼花、喘晒大氣，點吹都冇晒辦法！"
    ),
    "scene_8": (
        "吹唔冧紅磚屋嘅大灰狼非常唔甘心，眼珠一轉，望見屋頂上面個高大煙囪，<#0.3#>"
        "就鬼鬼祟祟爬上屋頂，諗住由煙囪瀡入屋企。<#0.4#>"
        "聰明嘅豬三弟一聽到屋頂傳嚟沙沙聲，即刻睇穿大灰狼嘅詭計！<#0.3#>"
        "佢好鎮定咁叫兩位哥哥一齊加柴生火，喺壁爐度煲起一大鍋滾辣辣嘅熱水。<#0.4#>"
        "正當大灰狼得意洋洋咁瀡落煙囪嗰陣，一股滾燙熱蒸汽「嘭」一聲衝上嚟！<#0.35#>"
        "燙到大灰狼大叫一聲，成隻彈返出煙囪，夾住尾巴逃入森林深處，以後都唔敢再返嚟喇！"
    ),
    "scene_9": (
        "危險終於過去喇，溫柔嘅夜幕慢慢蓋住成個山谷。<#0.5#>"
        "滿天星星輕輕眨下眼，彎彎嘅紙月亮掛喺夜空，紅磚屋嘅窗戶透出暖融融嘅橘黃燈光。<#0.45#>"
        "屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱辣辣嘅濃湯、享用溫馨嘅晚餐。<#0.45#>"
        "豬大哥同豬二哥真心多謝三弟，亦都終於明白腳踏實地嘅重要，<#0.3#>"
        "約定聽日開始唔再偷懶，要跟三弟一齊用心起返穩陣嘅屋企。<#0.55#>"
        "喺呢個靜謐溫馨嘅童話夜晚，願你都有一個安穩甜美嘅好夢。<#0.5#>"
        "晚安。"
    ),
}


def post_json(url, api_key, payload, timeout=90):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} on {url}: {body[:500]}") from e


def detect_working_endpoint(api_key):
    # Try querying Cantonese voices via get_voice on minimax.io then minimaxi.com
    for base in ("https://api.minimax.io", "https://api.minimaxi.com"):
        try:
            res = post_json(f"{base}/v1/get_voice", api_key, {"voice_type": "system"}, timeout=30)
            status = res.get("base_resp", {})
            if status.get("status_code", -1) == 0:
                sys_voices = res.get("system_voice", [])
                yue_voices = [
                    v for v in sys_voices
                    if "cantonese" in (v.get("voice_id", "") + " " + v.get("voice_name", "") + " " + " ".join(v.get("description", []))).lower()
                    or "粵" in (v.get("voice_name", "") + " " + " ".join(v.get("description", [])))
                    or "粤" in (v.get("voice_name", "") + " " + " ".join(v.get("description", [])))
                ]
                print(f"[OK] Connected to {base} (system Cantonese voices found: {len(yue_voices)})", flush=True)
                for v in yue_voices[:20]:
                    print(f"  - {v.get('voice_id')} | {v.get('voice_name')} | {v.get('description')}", flush=True)
                return f"{base}/v1/t2a_v2", yue_voices
            else:
                print(f"[INFO] {base}/v1/get_voice -> {status}", flush=True)
        except Exception as e:
            print(f"[INFO] {base}/v1/get_voice error -> {e}", flush=True)
    return ENDPOINTS[0], []


def synthesize_minimax(endpoint, api_key, voice_id, text, out_mp3_path, model="speech-2.8-hd", speed=0.96, pitch=0):
    last_err = None
    for m in (model, "speech-2.6-hd", "speech-02-hd"):
        payload = {
            "model": m,
            "text": text,
            "stream": False,
            "language_boost": "Chinese,Yue",
            "voice_setting": {
                "voice_id": voice_id,
                "speed": speed,
                "vol": 1.0,
                "pitch": pitch,
            },
            "audio_setting": {
                "sample_rate": 32000,
                "bitrate": 128000,
                "format": "mp3",
                "channel": 1,
            },
        }
        try:
            res = post_json(endpoint, api_key, payload, timeout=120)
        except Exception as e:
            last_err = e
            continue
        br = res.get("base_resp", {})
        if br.get("status_code", 0) != 0:
            last_err = RuntimeError(f"model={m} voice={voice_id} resp={br}")
            print(f"[INFO] Retry fallback: {last_err}", flush=True)
            continue
        audio_hex = (res.get("data") or {}).get("audio")
        if not audio_hex:
            last_err = RuntimeError(f"Empty audio for model={m} voice={voice_id}: {str(res)[:300]}")
            continue
        mp3_bytes = bytes.fromhex(audio_hex)
        os.makedirs(os.path.dirname(out_mp3_path), exist_ok=True)
        with open(out_mp3_path, "wb") as f:
            f.write(mp3_bytes)
        extra = res.get("extra_info") or {}
        print(
            f"[OK] {os.path.basename(out_mp3_path)} model={m} voice={voice_id} "
            f"bytes={len(mp3_bytes)} dur={extra.get('audio_length', 0)/1000:.2f}s "
            f"usage_chars={extra.get('usage_characters')}",
            flush=True,
        )
        return m
    raise RuntimeError(f"MiniMax synthesis failed for voice={voice_id}: {last_err}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["audition", "chapters"], required=True)
    ap.add_argument("--voice", default="Cantonese_GentleLady")
    ap.add_argument("--model", default="speech-2.8-hd")
    ap.add_argument("--speed", type=float, default=0.96)
    ap.add_argument("--pitch", type=int, default=0)
    ap.add_argument("--only", default="")
    args = ap.parse_args()

    api_key = os.environ.get("MINIMAX_API_KEY")
    if not api_key:
        raise SystemExit("Missing MINIMAX_API_KEY")

    endpoint, yue_voices = detect_working_endpoint(api_key)

    if args.mode == "audition":
        # If API returned live Cantonese female voice_ids, verify ProfessionalHost exact ID
        host_vid = "Cantonese_ProfessionalHost（F)"
        for v in yue_voices:
            vid = v.get("voice_id", "")
            if "professionalhost" in vid.lower() and ("f" in vid.lower()):
                host_vid = vid
                break
        targets = [
            ("minimax_1", "Cantonese_GentleLady"),
            ("minimax_2", "Cantonese_CuteGirl"),
            ("minimax_3", "Cantonese_KindWoman"),
            ("minimax_4", host_vid),
        ]
        for slot, vid in targets:
            out_mp3 = os.path.join(AUDITION_OUT, f"{slot}.mp3")
            try:
                synthesize_minimax(endpoint, api_key, vid, AUDITION_TEXT, out_mp3, model=args.model, speed=args.speed, pitch=args.pitch)
            except Exception as e:
                print(f"[ERR] {slot} ({vid}): {e}", flush=True)
    else:
        only = set(x.strip() for x in args.only.split(",") if x.strip())
        for sid, text in CHAPTER_SCRIPTS.items():
            if only and sid not in only:
                continue
            out_mp3 = os.path.join(CHAPTER_OUT, f"{sid}.mp3")
            synthesize_minimax(endpoint, api_key, args.voice, text, out_mp3, model=args.model, speed=args.speed, pitch=args.pitch)


if __name__ == "__main__":
    main()
