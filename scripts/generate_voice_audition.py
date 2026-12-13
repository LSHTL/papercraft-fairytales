#!/usr/bin/env python3
"""
Generate 3 warm, expressive Cantonese female storytelling voice audition samples
using multi-beat prosody (tailored rate, pitch, and natural breathing pauses)
so the user can audition and choose their favorite voice before re-recording all 10 chapters.
"""
import asyncio
import os
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "audio", "audition")
os.makedirs(OUT_DIR, exist_ok=True)

# Valid MPEG-2 Layer III 24kHz 48kbps mono silent frame (24ms per frame, 144 bytes)
SILENT_FRAME = b"\xff\xf3\x64\xc4" + (b"\x00" * 140)


def make_silence(ms: int) -> bytes:
    frames = max(1, round(ms / 24))
    return SILENT_FRAME * frames


# Expressive audition script covering: warm narration, gentle motherly dialogue, dramatic suspense & wolf voice!
# Each beat has a role tag so each voice profile shapes its storytelling contour uniquely.
AUDITION_BEATS = [
    ("narrate", "從前，喺一個陽光暖笠笠嘅山谷入面，住住豬媽媽同佢三個仔仔。", 420),
    ("narrate_soft", "呢日朝早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀話：", 340),
    ("mom", "「乖仔呀，你哋已經大個喇，無論做咩都要用心，仲一定要小心森林入面隻大灰狼！」", 540),
    ("suspense", "點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫：", 320),
    ("wolf", "「小豬，小豬，快啲開門俾我入嚟！」", 360),
    ("pig", "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」", 400),
    ("climax", "只聽見「呼——！」一聲狂風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！", 0),
]

PROFILES = {
    # Option A: 慈祥媽媽・曉佳（HiuGaai 溫柔慈祥說書版）
    "voice_a": {
        "voice": "zh-HK-HiuGaaiNeural",
        "styles": {
            "narrate":      {"rate": "-11%", "pitch": "-5Hz"},
            "narrate_soft": {"rate": "-13%", "pitch": "-6Hz"},
            "mom":          {"rate": "-15%", "pitch": "-7Hz"},
            "suspense":     {"rate": "-10%", "pitch": "-6Hz"},
            "wolf":         {"rate": "-14%", "pitch": "-16Hz"},
            "pig":          {"rate": "-4%",  "pitch": "+6Hz"},
            "climax":       {"rate": "-5%",  "pitch": "-2Hz"},
        },
    },
    # Option B: 親切繪本女聲・曉佳（HiuGaai 生動起伏版）
    "voice_b": {
        "voice": "zh-HK-HiuGaaiNeural",
        "styles": {
            "narrate":      {"rate": "-6%",  "pitch": "-1Hz"},
            "narrate_soft": {"rate": "-9%",  "pitch": "-3Hz"},
            "mom":          {"rate": "-11%", "pitch": "-4Hz"},
            "suspense":     {"rate": "-7%",  "pitch": "-4Hz"},
            "wolf":         {"rate": "-12%", "pitch": "-14Hz"},
            "pig":          {"rate": "+2%",  "pitch": "+10Hz"},
            "climax":       {"rate": "+0%",  "pitch": "+3Hz"},
        },
    },
    # Option C: 溫潤知性女聲・曉曼（HiuMaan 慈祥起伏升級版）
    "voice_c": {
        "voice": "zh-HK-HiuMaanNeural",
        "styles": {
            "narrate":      {"rate": "-10%", "pitch": "-6Hz"},
            "narrate_soft": {"rate": "-13%", "pitch": "-8Hz"},
            "mom":          {"rate": "-14%", "pitch": "-9Hz"},
            "suspense":     {"rate": "-9%",  "pitch": "-7Hz"},
            "wolf":         {"rate": "-13%", "pitch": "-17Hz"},
            "pig":          {"rate": "-2%",  "pitch": "+6Hz"},
            "climax":       {"rate": "-4%",  "pitch": "-2Hz"},
        },
    },
}


async def synth_chunk(text: str, voice: str, rate: str, pitch: str) -> bytes:
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    buf = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            buf.extend(chunk["data"])
    return bytes(buf)


async def build_profile(name: str, cfg: dict):
    out_path = os.path.join(OUT_DIR, f"{name}.mp3")
    voice = cfg["voice"]
    styles = cfg["styles"]
    parts = bytearray()
    for role, text, pause_ms in AUDITION_BEATS:
        st = styles[role]
        audio_bytes = await synth_chunk(text, voice, st["rate"], st["pitch"])
        parts.extend(audio_bytes)
        if pause_ms > 0:
            parts.extend(make_silence(pause_ms))
    with open(out_path, "wb") as f:
        f.write(parts)
    print(f"[OK] {out_path} ({len(parts)/1024:.1f} KB)")


async def main():
    for name, cfg in PROFILES.items():
        await build_profile(name, cfg)
    print("All 3 audition samples generated!")


if __name__ == "__main__":
    asyncio.run(main())
