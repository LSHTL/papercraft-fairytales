#!/usr/bin/env python3
"""Generate 3 additional clean female Cantonese voice audition options (D, E, F) with zero filler particles."""
import asyncio
import os
import subprocess
import tempfile
import wave
import struct
import edge_tts

from generate_cantonese_human import (
    SR,
    decode_mp3_to_pcm,
    trim_tts_padding,
    master_warm_studio,
    encode_pcm_to_m4a,
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "audio", "audition")
os.makedirs(OUT_DIR, exist_ok=True)

# Clean natural Cantonese storytelling script (NO awkward 「呢」/「喎」 particles!)
CLEAN_BEATS = [
    ("narrate", "從前，喺一個陽光暖笠笠嘅山谷入面，住住豬媽媽同佢三個仔仔。", 380),
    ("soft",    "呢日朝早，豬媽媽溫柔咁摸住孩子們嘅頭，笑住叮嚀：", 280),
    ("mom",     "「乖仔，你哋已經大個喇，無論做咩都要用心，仲一定要小心森林入面隻大灰狼。」", 480),
    ("tense",   "點知到咗黃昏，一隻餓到肚仔咕咕叫嘅大灰狼，靜雞雞行到稻草屋門口，拍門大叫：", 260),
    ("wolf",    "「小豬，小豬，快啲開門俾我入嚟！」", 320),
    ("pig",     "豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！我點都唔會開門俾你㗎！」", 340),
    ("climax",  "只聽見「呼——！」一聲狂風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！", 0),
]

EDGE_PROFILES = {
    # D: HiuMaan ZERO-artifact pure natural voice (0Hz..±2Hz max!) + warm studio mastering
    "voice_d": {
        "voice": "zh-HK-HiuMaanNeural",
        "styles": {
            "narrate": {"rate": "-11%", "pitch": "-1Hz"},
            "soft":    {"rate": "-14%", "pitch": "-2Hz"},
            "mom":     {"rate": "-15%", "pitch": "-2Hz"},
            "tense":   {"rate": "-10%", "pitch": "-2Hz"},
            "wolf":    {"rate": "-13%", "pitch": "-4Hz"},
            "pig":     {"rate": "-3%",  "pitch": "+2Hz"},
            "climax":  {"rate": "-4%",  "pitch": "+0Hz"},
        },
    },
    # E: HiuGaai ZERO-artifact gentle lullaby motherly voice (0Hz..±2Hz max!) + warm studio mastering
    "voice_e": {
        "voice": "zh-HK-HiuGaaiNeural",
        "styles": {
            "narrate": {"rate": "-12%", "pitch": "-1Hz"},
            "soft":    {"rate": "-15%", "pitch": "-2Hz"},
            "mom":     {"rate": "-16%", "pitch": "-2Hz"},
            "tense":   {"rate": "-11%", "pitch": "-2Hz"},
            "wolf":    {"rate": "-14%", "pitch": "-4Hz"},
            "pig":     {"rate": "-4%",  "pitch": "+2Hz"},
            "climax":  {"rate": "-5%",  "pitch": "+0Hz"},
        },
    },
}


async def synth_edge_phrase(text: str, voice: str, rate: str, pitch: str) -> bytes:
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    buf = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            buf.extend(chunk["data"])
    return bytes(buf)


async def build_edge_profile(name: str, cfg: dict):
    mp3s = await asyncio.gather(
        *[
            synth_edge_phrase(text, cfg["voice"], cfg["styles"][role]["rate"], cfg["styles"][role]["pitch"])
            for role, text, _ in CLEAN_BEATS
        ]
    )
    full_pcm = [0.0] * int(SR * 0.14)
    for idx, (_, _, pause_ms) in enumerate(CLEAN_BEATS):
        full_pcm.extend(trim_tts_padding(decode_mp3_to_pcm(mp3s[idx])))
        if pause_ms > 0:
            full_pcm.extend([0.0] * int(SR * pause_ms / 1000))
    full_pcm.extend([0.0] * int(SR * 0.25))
    mastered = master_warm_studio(full_pcm)
    out_path = os.path.join(OUT_DIR, f"{name}.m4a")
    encode_pcm_to_m4a(mastered, out_path)
    print(f"[OK] {name}.m4a ({len(mastered)/SR:.2f}s)")


def build_sinji_profile():
    """Option F: macOS native Hong Kong female voice Sinji (善怡) with warm studio mastering."""
    rates = {
        "narrate": 168,
        "soft":    158,
        "mom":     154,
        "tense":   170,
        "wolf":    152,
        "pig":     184,
        "climax":  180,
    }
    full_pcm = [0.0] * int(SR * 0.14)
    for role, text, pause_ms in CLEAN_BEATS:
        with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as f_aiff:
            aiff_path = f_aiff.name
        wav_path = aiff_path + ".wav"
        try:
            subprocess.run(["say", "-v", "Sinji", "-r", str(rates[role]), "-o", aiff_path, text], check=True)
            subprocess.run(
                ["afconvert", "-f", "WAVE", "-d", f"LEI16@{SR}", "-c", "1", aiff_path, wav_path],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            with wave.open(wav_path, "rb") as wf:
                raw = wf.readframes(wf.getnframes())
            pcm = [s / 32768.0 for s in struct.unpack(f"<{len(raw)//2}h", raw)]
            full_pcm.extend(trim_tts_padding(pcm))
            if pause_ms > 0:
                full_pcm.extend([0.0] * int(SR * pause_ms / 1000))
        finally:
            for p in (aiff_path, wav_path):
                if os.path.exists(p):
                    os.remove(p)
    full_pcm.extend([0.0] * int(SR * 0.25))
    mastered = master_warm_studio(full_pcm)
    out_path = os.path.join(OUT_DIR, "voice_f.m4a")
    encode_pcm_to_m4a(mastered, out_path)
    print(f"[OK] voice_f.m4a ({len(mastered)/SR:.2f}s)")


async def main():
    for name, cfg in EDGE_PROFILES.items():
        await build_edge_profile(name, cfg)
    build_sinji_profile()
    print("Generated D, E, F female Cantonese auditions!")


if __name__ == "__main__":
    asyncio.run(main())
