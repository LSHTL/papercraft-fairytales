#!/usr/bin/env python3
"""
Generate warm trilingual neural voiceover MP3 files for Papercraft Fairytales.
Uses Microsoft Edge Neural TTS (zh-HK, zh-CN, en-GB) with gentle storytelling pacing.
"""
import asyncio
import os
import sys
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(BASE_DIR, "assets", "audio", "three-little-pigs")

VOICES = {
    "yue": "zh-HK-HiuMaanNeural",   # Warm, natural Hong Kong Cantonese storyteller
    "cmn": "zh-CN-XiaoxiaoNeural",  # Warm, expressive Mandarin storyteller
    "en":  "en-GB-SoniaNeural",     # Cozy British storybook narrator
}

SCENES = [
    {
        "id": "scene_0",
        "rate": "-6%",
        "yue": "喺一個陽光暖笠笠嘅朝早，山谷小農舍入面住咗三隻肥嘟嘟嘅小豬。媽媽摸摸佢哋嘅頭，溫柔咁話：「乖仔，你哋大個喇，係時候出發去起屬於自己嘅安樂窩啦！」三隻小豬孭起小包袱，開開心心咁踏上田園小路。",
        "cmn": "在一个阳光暖洋洋的清晨，山谷农舍里住着三只胖嘟嘟的小猪。猪妈妈温柔地摸摸它们的头说：「宝贝们，你们长大啦，该出发去建一座属于自己的温暖小屋了！」三只小猪背上小包袱，欢欢喜喜地踏上了田园小路。",
        "en":  "On a warm, golden morning in a cozy valley cottage lived three chubby little pigs. Mother Pig patted their heads gently and smiled, You've grown so big, my darlings — it's time to build cozy little homes of your very own! With tiny bundles on their backs, the three little pigs set off down the sunny country lane.",
    },
    {
        "id": "scene_1",
        "rate": "-5%",
        "yue": "佢哋行過小溪上面嘅木橋，嚟到金黃色嘅麥田。豬大哥最鍾意偷懶玩耍，佢一見到成地軟綿綿嘅稻草，就笑住話：「好正呀！用稻草起屋又快又輕鬆！」好快，佢就搭好咗一間金燦燦嘅稻草屋，即刻喺草地度吹住風訓覺。",
        "cmn": "他们走过小溪上的木桥，来到金灿灿的麦田边。猪大哥最喜欢玩耍，一看见满地柔软的稻草，就乐呵呵地说：「太好了！用稻草盖房子又快又省力！」不一会儿，他就搭好了一间金黄的稻草屋，开心地在草地上吹风打盹。",
        "en":  "They crossed the little wooden bridge over the sparkling stream and reached a field of golden wheat. The eldest pig loved to play and rest. Spotting the soft bundles of straw, he grinned, How easy! A straw cottage will be ready in no time! Before long, his golden straw house popped right up, and he happily napped in the breeze.",
    },
    {
        "id": "scene_2",
        "rate": "-5%",
        "yue": "豬二哥同豬三弟繼續向前行，行入咗香噴噴嘅松樹林。豬二哥執起地上面嘅樹枝同木頭，覺得好似砌積木咁好玩：「木頭屋實比稻草屋穩陣好多啦！」佢叮叮噹噹咁敲咗一陣，就起好咗一間精緻嘅小木屋，仲約埋大哥一齊唱歌跳舞。",
        "cmn": "猪二哥和猪小弟继续往前走，走进了飘着松香的树林。猪二哥捡起树枝和圆木，觉得像搭积木一样有趣：「木头屋肯定比稻草屋结实多啦！」他叮叮当当地敲了一阵子，就建好了一间精致的小木屋，还拉着大哥一起唱歌跳舞。",
        "en":  "The second and third little pigs wandered onward into a fragrant pine forest. Gathering twigs and sturdy logs, the second pig beamed, A wooden cabin will be much stronger than straw! With cheerful taps of his hammer, he built a charming stick cottage and soon joined his brother for songs and dancing.",
    },
    {
        "id": "scene_3",
        "rate": "-6%",
        "yue": "只有豬三弟一步一腳印，喺開滿鮮花嘅小山坡停低。佢唔怕辛苦，一塊又一塊咁搬起紅磚頭，細心咁抹上泥漿，仲砌咗一個高高嘅大煙囪同暖烘烘嘅壁爐。佢抹抹汗笑住話：「慢慢起、起穩陣啲，咁風吹雨打都唔使驚啦！」",
        "cmn": "只有猪小弟踏踏实实地走上开满鲜花的小山坡。他不怕辛苦，一块又一块地搬起红砖，细心抹上泥浆，还砌出了高高的烟囱和暖烘烘的壁炉。他擦擦汗笑着说：「慢慢建、建结实些，以后刮风下雨都不怕啦！」",
        "en":  "Only the youngest pig took his time on a flower-covered hillside. Brick by heavy brick, he carefully mortared sturdy red walls, fitted a cozy wooden door, and built a tall chimney above a warm fireplace. Wiping his brow, he smiled, Slow and steady makes a safe and snug home!",
    },
    {
        "id": "scene_4",
        "rate": "-3%",
        "yue": "黃昏嘅時候，樹林後面閃出一隻貪心又論盡嘅大灰狼！佢聞到小豬嘅香味，深吸一大啖氣：「呼——！」一陣大風吹過，紙片一樣輕飄飄嘅稻草屋同木頭屋，即刻「啪嗒啪嗒」咁散開咗！大哥同二哥嚇到拔足狂奔，一路大叫住衝去三弟嘅紅磚屋！",
        "cmn": "傍晚时分，树林后面溜出一只贪心又笨拙的大灰狼！它闻到了小猪的香味，鼓起腮帮子深吸一口气：「呼——！」一阵大风刮过，轻飘飘的稻草屋和木头屋立刻「啪嗒啪嗒」散了架！大哥和二哥吓得拔腿就跑，一路喊着冲向三弟的红砖屋！",
        "en":  "As twilight settled over the valley, a sneaky, clumsy Big Bad Wolf crept out of the woods! Sniffing the air, he puffed out his cheeks and blew: Huff, and PUFF! With a mighty whoosh, both the straw house and the stick house tumbled flat like paper cards! The two frightened brothers dashed straight down the lane to their youngest brother's brick house.",
    },
    {
        "id": "scene_5",
        "rate": "-3%",
        "yue": "大灰狼追到紅磚屋門口，脹紅晒塊面用力狂吹：「呼——呼——！」點知紅磚屋紋風不動，反而吹到大灰狼自己頭暈眼花、毛髮亂晒！佢唔死心偷偷爬上煙囪，點知三隻小豬早就喺壁爐煲好咗一大鍋熱辣辣嘅香甜湯水，一陣暖煙「嘭」一聲將大灰狼彈上天，嚇到佢夾住尾巴逃回森林！",
        "cmn": "大灰狼追到红砖屋门口，憋红了脸拼命吹气：「呼——呼——！」可红砖屋纹丝不动，反倒把大灰狼自己吹得头晕眼花！它不甘心地爬上烟囱，没想到三只小猪早就在壁炉里烧好了一大锅滚烫的香甜浓汤，一股热蒸汽「噗」地把大灰狼弹飞，吓得它夹着尾巴逃回了森林！",
        "en":  "At the red brick door, the wolf huffed and puffed till his cheeks turned rosy red — yet the sturdy brick cottage didn't budge an inch! Dizzy and tumbled, he tried sneaking down the chimney, only to be greeted by a bubbly puff of steam from the pigs' simmering pot of soup. Pop! Up went the startled wolf, scampering back into the forest for good!",
    },
    {
        "id": "scene_6",
        "rate": "-11%",
        "yue": "夜幕慢慢降臨，滿天星星眨下眨下，紅磚屋嘅窗戶透出溫柔嘅暖黃燈光。屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱湯、唱歌大笑。大哥同二哥都笑住話以後要跟三弟學做勤力小豬。喺呢個靜謐溫馨嘅童話夜晚，願你都有一個好夢，晚安。",
        "cmn": "夜幕温柔地降临，满天繁星轻轻眨眼，红砖屋的窗户透出暖融融的橘黄灯光。屋里的壁炉劈啪作响，三只小猪围坐在一起喝着热汤、唱着歌。大哥和二哥笑着说，以后也要像三弟一样勤劳踏实。在这个宁静温馨的童话夜晚，愿你也有一个甜甜的好梦，晚安。",
        "en":  "Night gently blanketed the valley as stars twinkled above and warm golden light glowed from the brick cottage windows. Inside, the fireplace crackled merrily while the three little pigs sipped warm soup, sang songs, and laughed together — promising to always work with care. Under this peaceful storybook sky, may your dreams be just as cozy. Goodnight.",
    },
]


async def synth_one(lang: str, scene: dict):
    out_dir = os.path.join(AUDIO_DIR, lang)
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{scene['id']}.mp3")
    voice = VOICES[lang]
    text = scene[lang]
    rate = scene["rate"]
    comm = edge_tts.Communicate(text, voice=voice, rate=rate)
    await comm.save(out_path)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"[OK] {lang}/{scene['id']}.mp3 ({size_kb:.1f} KB) - {voice}")


async def main():
    tasks = []
    for lang in ("yue", "cmn", "en"):
        for scene in SCENES:
            tasks.append(synth_one(lang, scene))
    await asyncio.gather(*tasks)
    print(f"Done! Generated {len(tasks)} voiceover files.")


if __name__ == "__main__":
    asyncio.run(main())
