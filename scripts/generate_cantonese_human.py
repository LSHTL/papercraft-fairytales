#!/usr/bin/env python3
"""
Humanized Warm Cantonese Storytelling Voice Producer (Option C: zh-HK-HiuMaanNeural)
- Hand-directed multi-beat spoken Hong Kong Cantonese scripts for all 10 chapters
- Organic, artifact-free pitch & tempo contours (gentle motherly warmth + lively storytelling inflection)
- Warm studio condenser mic DSP mastering:
  * Auto-trimmed TTS silence padding + natural human breath pauses
  * Warm vocal body EQ (+2.4 dB @ 230 Hz) & digital-sibilance softening (-2.8 dB high-shelf @ 5.2 kHz)
  * Subtle cozy study room early reflection + ultra-soft warm room air (eliminates eerie digital zero-silence)
  * Encoded to crisp 96 kbps AAC (.m4a) via macOS afconvert
"""
import asyncio
import math
import os
import random
import struct
import subprocess
import tempfile
import wave
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "audio", "three-little-pigs", "yue")
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "zh-HK-HiuMaanNeural"
SR = 24000

# Organic, artifact-free human prosody palette (subtle pitch shifts keep neural voice crystal clear!)
STYLES = {
    "warm":     {"rate": "-10%", "pitch": "-3Hz"},  # Kind, warm bedtime narrator
    "tender":   {"rate": "-13%", "pitch": "-4Hz"},  # Motherly tenderness / gentle reflection
    "mom":      {"rate": "-14%", "pitch": "-5Hz"},  # Mother Pig warm loving advice
    "lively":   {"rate": "-4%",  "pitch": "+2Hz"},  # Cheerful, animated storytelling
    "pig_up":   {"rate": "-2%",  "pitch": "+4Hz"},  # Excited Pig 1 / Pig 2 dialogue
    "pig_calm": {"rate": "-9%",  "pitch": "-1Hz"},  # Earnest, steady Pig 3 dialogue
    "pig_fear": {"rate": "+0%",  "pitch": "+3Hz"},  # Frightened piglet exclamation
    "suspense": {"rate": "-11%", "pitch": "-5Hz"},  # Twilight hush / building suspense
    "wolf":     {"rate": "-13%", "pitch": "-8Hz"},  # Playful theatrical deeper Big Bad Wolf (zero vocoder buzz!)
    "climax":   {"rate": "-3%",  "pitch": "+1Hz"},  # Dynamic wind / steam action burst
    "lullaby":  {"rate": "-15%", "pitch": "-4Hz"},  # Soft starry night goodnight ending
}

# All 10 chapters directed beat-by-beat with natural spoken Hong Kong Cantonese flow & human breath pauses (ms)
CHAPTER_SCRIPTS = {
    "scene_0": [
        ("warm",     "從前，喺一個陽光暖笠笠嘅山谷入面，", 180),
        ("tender",   "有一間好溫馨嘅小農舍，住住豬媽媽同佢三個可愛嘅仔仔。", 420),
        ("warm",     "三隻小豬雖然一齊長大，但係性格各有不同：", 260),
        ("lively",   "豬大哥最鍾意玩耍同瞓懶覺，樣樣嘢都想越輕鬆越好；", 300),
        ("lively",   "豬二哥活潑好動，做嘢成日急急腳；", 320),
        ("tender",   "只有最細嘅豬三弟，生性踏實又細心，無論做咩，都肯一步一腳印咁慢慢做好。", 0),
    ],
    "scene_1": [
        ("warm",     "日子一日一日咁過去，三隻小豬慢慢大個仔喇，原本間小農舍，再都住唔落四口人。", 420),
        ("tender",   "呢日朝早，豬媽媽溫柔咁摸住三個仔嘅頭，笑住話：", 260),
        ("mom",      "「乖仔呀，你哋已經大個喇，係時候出去見識下外邊嘅世界，自己起一間穩陣嘅屋企啦。」", 360),
        ("mom",      "「記住呀，無論做咩都要用心，仲一定要小心森林入面隻大灰狼！」", 460),
        ("warm",     "三隻小豬孭起小包袱，依依不捨咁同媽媽揮手講再見，", 220),
        ("lively",   "踏上通去山谷深處嘅田園小路。", 0),
    ],
    "scene_2": [
        ("warm",     "三兄弟行過清澈小溪上面嘅拱形木橋，嚟到一片金黃燦爛嘅麥田。", 380),
        ("lively",   "豬大哥一眼見到成地乾爽又軟綿綿嘅稻草，雙眼即刻發光，開心咁話：", 220),
        ("pig_up",   "「用稻草起屋又輕便又慳力，一個朝早就搞掂啦！」", 360),
        ("lively",   "講完，佢手腳好快咁紮起一紮紮稻草，求其搭起咗一間金黃色嘅稻草屋。", 420),
        ("warm",     "望住剛剛搭好嘅屋仔，豬大哥得意洋洋咁攤喺草地度曬太陽、瞓午覺，", 240),
        ("tender",   "早就將媽媽嘅叮嚀，拋諸腦後喇。", 0),
    ],
    "scene_3": [
        ("warm",     "豬二哥同豬三弟繼續向前行，行入咗一片散發住松木清香嘅樹林。", 360),
        ("lively",   "豬二哥執起地上面嘅樹枝同圓木，興沖沖咁話：", 200),
        ("pig_up",   "「稻草屋太單薄啦！我用木頭起屋，肯定穩陣好多，而且一樣好快就起好！」", 360),
        ("lively",   "佢拎起鎚仔，叮叮噹噹咁敲咗成日，果然搭出一間睇落幾精緻嘅小木屋。", 400),
        ("lively",   "間屋一完工，豬二哥就急不及待咁拉埋大哥一齊唱歌跳舞，", 220),
        ("warm",     "仲笑三弟做嘢太慢添。", 0),
    ],
    "scene_4": [
        ("tender",   "豬三弟並冇理會哥哥們嘅取笑，佢獨自嚟到開滿野花嘅山坡，揀選咗最堅硬嘅紅磚同厚實嘅水泥。", 400),
        ("warm",     "日頭曬住，佢一塊又一塊咁搬紅磚，細心抹平泥漿，", 220),
        ("warm",     "一日又一日咁將四面牆砌得又直又實淨，", 240),
        ("warm",     "仲裝上厚重嘅橡木門，喺屋頂砌咗一座高高嘅磚煙囪同暖烘烘嘅壁爐。", 420),
        ("tender",   "望住終於起好嘅紅磚屋，三弟抹抹額頭嘅汗水，笑住話：", 220),
        ("pig_calm", "「花多啲心機起穩陣啲，以後無論風吹雨打，都唔使驚啦。」", 0),
    ],
    "scene_5": [
        ("suspense", "黃昏嘅時候，山谷染上一層淡淡嘅暮色，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞由樹林入面溜咗出嚟。", 400),
        ("suspense", "佢聞住味嚟到稻草屋門口，拍門大叫：", 220),
        ("wolf",     "「小豬，小豬，快啲開門俾我入嚟！」", 340),
        ("pig_fear", "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！你係壞心腸嘅大灰狼，我點都唔會開門俾你㗎！」", 360),
        ("wolf",     "大灰狼陰陰嘴笑：「咁我就吸大啖氣、用力一吹，將你間屋吹冧！」", 320),
        ("climax",   "只聽見「呼——！」一聲大風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！", 340),
        ("lively",   "豬大哥嚇到拔足狂奔，一路衝去搵二哥幫手。", 0),
    ],
    "scene_6": [
        ("suspense", "豬大哥喘晒大氣咁匿入木頭屋、啱啱閂實道門，大灰狼就追到門口喇。", 340),
        ("suspense", "佢大大力拍門嗌：", 180),
        ("wolf",     "「小豬，小豬，快啲開門俾我入嚟！」", 320),
        ("pig_fear", "兩隻小豬攬實一齊答佢：「唔得，唔得！我哋先唔會上當，點都唔會俾你入嚟！」", 340),
        ("wolf",     "大灰狼脹起塊面，吸一大啖更深嘅氣：「咁我就吸氣、吹氣，連呢間木頭屋都吹冧佢！」", 320),
        ("climax",   "呼——呼——！一陣猛烈大風吹埋嚟，木板同樹枝喺風入面係咁搖，跟住啪嗒啪嗒咁冧晒落地下！", 360),
        ("lively",   "兩隻小豬嚇到六神無主，唯有拼命沿住山路，跑去三弟間紅磚屋。", 0),
    ],
    "scene_7": [
        ("lively",   "三弟即刻打開厚重嘅橡木門俾兩位哥哥入屋，隨即穩陣咁閂實道大門。", 360),
        ("suspense", "冇幾耐，大灰狼就氣勢洶洶咁追到紅磚屋門口，以為今次一樣輕鬆搞掂。佢拍門大叫：", 200),
        ("wolf",     "「小豬，小豬，快啲俾我入嚟！」", 320),
        ("pig_calm", "豬三弟好冷靜咁答佢：「你咪發夢啦！呢間紅磚屋實淨無比，我哋點都唔會開門俾你！」", 360),
        ("wolf",     "大灰狼嬲到猛吸一大啖氣，脹紅晒塊面出盡九牛二虎之力狂吹：", 220),
        ("climax",   "「呼——呼——呼——！」", 320),
        ("lively",   "點知紅磚屋實淨到好似嚿大石咁，連一片瓦仔都冇郁過；", 260),
        ("warm",     "反而吹到大灰狼自己頭暈眼花、喘晒大氣，點吹都冇晒辦法！", 0),
    ],
    "scene_8": [
        ("suspense", "吹唔冧紅磚屋嘅大灰狼非常唔甘心，眼珠一轉，望見屋頂上面個高大煙囪，", 240),
        ("suspense", "就鬼鬼祟祟爬上屋頂，諗住由煙囪瀡入屋企。", 360),
        ("lively",   "聰明嘅豬三弟一聽到屋頂傳嚟沙沙聲，即刻睇穿大灰狼嘅詭計！", 300),
        ("warm",     "佢好鎮定咁叫兩位哥哥一齊加柴生火，喺壁爐度煲起一大鍋滾辣辣嘅熱水。", 380),
        ("climax",   "正當大灰狼得意洋洋咁瀡落煙囪嗰陣，一股滾燙熱蒸汽「嘭」一聲衝上嚟！", 320),
        ("lively",   "辣到大灰狼大叫一聲，成隻彈返出煙囪，夾住尾巴逃入森林深處，以後都唔敢再返嚟喇！", 0),
    ],
    "scene_9": [
        ("lullaby",  "危險終於過去喇，溫柔嘅夜幕慢慢蓋住成個山谷。", 460),
        ("tender",   "滿天星星輕輕眨下眼，彎彎嘅紙月亮掛喺夜空，紅磚屋嘅窗戶透出暖融融嘅橘黃燈光。", 440),
        ("warm",     "屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱辣辣嘅濃湯、享用溫馨嘅晚餐。", 440),
        ("tender",   "豬大哥同豬二哥真心多謝三弟，亦都終於明白腳踏實地嘅重要，", 260),
        ("tender",   "約定聽日開始唔再偷懶，要跟三弟一齊用心起返穩陣嘅屋企。", 480),
        ("lullaby",  "喺呢個靜謐溫馨嘅童話夜晚，願你都有一個安穩甜美嘅好夢。", 420),
        ("lullaby",  "晚安。", 0),
    ],
}


def decode_mp3_to_pcm(mp3_bytes: bytes) -> list:
    """Decode edge-tts MP3 bytes to normalized float PCM [-1..1] at 24kHz mono using macOS afconvert."""
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f_in:
        f_in.write(mp3_bytes)
        in_path = f_in.name
    wav_path = in_path + ".wav"
    try:
        subprocess.run(
            ["afconvert", "-f", "WAVE", "-d", f"LEI16@{SR}", "-c", "1", in_path, wav_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        with wave.open(wav_path, "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        samples = struct.unpack(f"<{len(raw)//2}h", raw)
        return [s / 32768.0 for s in samples]
    finally:
        for p in (in_path, wav_path):
            if os.path.exists(p):
                os.remove(p)


def trim_tts_padding(samples: list, thresh: float = 0.008, keep_head_ms: int = 35, keep_tail_ms: int = 65) -> list:
    """Trim robotic TTS dead-silence padding at start/end while keeping natural soft breath tails."""
    n = len(samples)
    if n < 200:
        return samples
    win = 120  # 5ms window
    start = 0
    for i in range(0, n - win, win):
        peak = max(abs(x) for x in samples[i : i + win])
        if peak > thresh:
            start = max(0, i - int(SR * keep_head_ms / 1000))
            break
    end = n
    for i in range(n - win, start, -win):
        peak = max(abs(x) for x in samples[i : i + win])
        if peak > thresh:
            end = min(n, i + win + int(SR * keep_tail_ms / 1000))
            break
    trimmed = samples[start:end]
    # Gentle 10ms fade-in & fade-out for zero clicks
    fade = min(int(SR * 0.010), len(trimmed) // 4)
    for k in range(fade):
        w = 0.5 - 0.5 * math.cos(math.pi * k / fade)
        trimmed[k] *= w
        trimmed[-1 - k] *= w
    return trimmed


def apply_biquad(samples: list, b0, b1, b2, a1, a2) -> list:
    out = [0.0] * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x0 in enumerate(samples):
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        out[i] = y0
        x2, x1 = x1, x0
        y2, y1 = y1, y0
    return out


def peaking_eq_coeffs(fc: float, gain_db: float, q: float, fs: float = SR):
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * fc / fs
    alpha = math.sin(w0) / (2.0 * q)
    cosw = math.cos(w0)
    b0 = 1.0 + alpha * A
    b1 = -2.0 * cosw
    b2 = 1.0 - alpha * A
    a0 = 1.0 + alpha / A
    a1 = -2.0 * cosw
    a2 = 1.0 - alpha / A
    return b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0


def high_shelf_coeffs(fc: float, gain_db: float, s: float = 0.7, fs: float = SR):
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * fc / fs
    cosw = math.cos(w0)
    sinw = math.sin(w0)
    alpha = (sinw / 2.0) * math.sqrt((A + 1.0 / A) * (1.0 / s - 1.0) + 2.0)
    sq = 2.0 * math.sqrt(A) * alpha
    b0 = A * ((A + 1.0) + (A - 1.0) * cosw + sq)
    b1 = -2.0 * A * ((A - 1.0) + (A + 1.0) * cosw)
    b2 = A * ((A + 1.0) + (A - 1.0) * cosw - sq)
    a0 = (A + 1.0) - (A - 1.0) * cosw + sq
    a1 = 2.0 * ((A - 1.0) - (A + 1.0) * cosw)
    a2 = (A + 1.0) - (A - 1.0) * cosw - sq
    return b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0


def master_warm_studio(samples: list) -> list:
    """Apply subtle warm broadcast condenser mic mastering + cozy wooden study room acoustics."""
    # 1. Warm vocal chest resonance (+2.4 dB @ 230 Hz)
    y = apply_biquad(samples, *peaking_eq_coeffs(230.0, +2.4, 0.9))
    # 2. Soften digital TTS sibilance/metallic high-end (-3.0 dB high shelf @ 4800 Hz)
    y = apply_biquad(y, *high_shelf_coeffs(4800.0, -3.0, 0.75))

    # 3. Subtle cozy study early reflections (14ms @ 3.5%, 28ms @ 1.8%) + ultra-soft warm room air (-58 dB)
    d1 = int(SR * 0.014)
    d2 = int(SR * 0.028)
    rng = random.Random(2026)
    room_lp = 0.0
    n = len(y)
    out = [0.0] * n
    peak = 0.001
    for i in range(n):
        dry = y[i]
        wet = 0.0
        if i >= d1:
            wet += y[i - d1] * 0.036
        if i >= d2:
            wet += y[i - d2] * 0.018
        # Gentle low-passed warm room air so pauses never hit eerie dead digital 0.0
        room_lp = room_lp * 0.92 + (rng.random() * 2.0 - 1.0) * 0.08
        v = dry + wet + room_lp * 0.0012
        out[i] = v
        av = abs(v)
        if av > peak:
            peak = av

    # Gentle soft-knee normalization to -1.2 dBFS
    target = 0.87
    gain = target / peak
    return [math.tanh(v * gain * 1.04) / math.tanh(1.04) for v in out]


def encode_pcm_to_m4a(samples: list, out_path: str):
    """Write PCM WAV and encode to crisp 96kbps AAC .m4a via macOS afconvert."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f_wav:
        wav_path = f_wav.name
    try:
        pcm16 = [max(-32767, min(32767, int(s * 32767.0))) for s in samples]
        with wave.open(wav_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(struct.pack(f"<{len(pcm16)}h", *pcm16))
        subprocess.run(
            ["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", wav_path, out_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)


async def synth_phrase(text: str, style_name: str) -> bytes:
    st = STYLES[style_name]
    comm = edge_tts.Communicate(text, voice=VOICE, rate=st["rate"], pitch=st["pitch"])
    buf = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            buf.extend(chunk["data"])
    return bytes(buf)


async def produce_scene(scene_id: str, beats: list):
    # Synthesize all beats of this chapter in parallel for speed
    mp3_list = await asyncio.gather(*[synth_phrase(text, role) for role, text, _ in beats])
    full_pcm = [0.0] * int(SR * 0.14)  # gentle 140ms lead-in room breath
    for idx, (role, text, pause_ms) in enumerate(beats):
        pcm = trim_tts_padding(decode_mp3_to_pcm(mp3_list[idx]))
        full_pcm.extend(pcm)
        if pause_ms > 0:
            # Slight organic jitter (+/- 25ms) so pauses never feel metronomic
            jitter = ((idx * 17) % 50) - 25
            gap = max(80, pause_ms + jitter)
            full_pcm.extend([0.0] * int(SR * gap / 1000))
    full_pcm.extend([0.0] * int(SR * 0.25))  # gentle warm tail

    mastered = master_warm_studio(full_pcm)
    out_path = os.path.join(OUT_DIR, f"{scene_id}.m4a")
    encode_pcm_to_m4a(mastered, out_path)
    dur = len(mastered) / SR
    size_kb = os.path.getsize(out_path) / 1024
    print(f"[OK] yue/{scene_id}.m4a  {dur:5.2f}s  ({size_kb:.1f} KB)", flush=True)


async def main():
    import sys
    only = set(sys.argv[1:])
    for sid, beats in CHAPTER_SCRIPTS.items():
        if only and sid not in only:
            continue
        await produce_scene(sid, beats)
    print("All humanized Cantonese storytelling chapters mastered!")


if __name__ == "__main__":
    asyncio.run(main())
