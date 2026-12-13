#!/usr/bin/env python3
"""
Generate warm trilingual neural voiceover MP3 files for all 10 chapters of
The Three Little Pigs (Disney 6-stage classic narrative structure).
- Cantonese (yue): zh-HK-HiuMaanNeural (natural warm Hong Kong storytelling voice; paired with standard written Traditional Chinese subtitles)
- Mandarin (cmn):  zh-CN-XiaoxiaoNeural (warm standard written Chinese storytelling)
- English (en):    en-GB-SoniaNeural (cozy British storybook narrator)
"""
import asyncio
import os
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(BASE_DIR, "assets", "audio", "three-little-pigs")

VOICES = {
    "yue": "zh-HK-HiuMaanNeural",
    "cmn": "zh-CN-XiaoxiaoNeural",
    "en":  "en-GB-SoniaNeural",
}

SCENES = [
    {
        "id": "scene_0",
        "rate": "-6%",
        "yue": "從前，喺一個陽光暖笠笠嘅山谷入面，有一間溫馨嘅小農舍，住住豬媽媽同佢三個仔仔。三隻小豬雖然一齊長大，但性格就各有不同：豬大哥最鍾意玩耍同訓懶覺，樣樣嘢都想越輕鬆越好；豬二哥活潑好動，做嘢成日急急腳；只有最細嘅豬三弟生性踏實又細心，無論做咩都肯一步一腳印咁慢慢做好。",
        "cmn": "从前，在一座阳光和煦的山谷里，有一间温馨的小农舍，住着猪妈妈和她的三个孩子。三只小猪虽然同住一屋，性格却各有不同：猪大哥最爱玩耍与睡懒觉，凡事总想图个省力；猪二哥活泼好动，做事总是急急忙忙；只有最小的猪三弟生性踏实细心，无论做什么都愿意一步一个脚印地慢慢做好。",
        "en":  "Once upon a time, in a sunlit green valley stood a cozy little farmhouse where Mother Pig lived with her three young sons. Though they shared the same warm roof, each little pig had a character all his own: the eldest loved to play and nap and always sought the easiest path; the second was lively and hasty; while the youngest was patient, thoughtful, and took pride in doing every task with care.",
    },
    {
        "id": "scene_1",
        "rate": "-6%",
        "yue": "日子一日一日咁過去，三隻小豬慢慢大個仔喇，原本間小農舍再都住唔落四口人。呢日朝早，豬媽媽溫柔咁摸住三個仔嘅頭話：「乖仔，你哋已經大個喇，係時候出去見識下外邊嘅世界，自己起一間穩陣嘅屋企啦。記住呀，無論做咩都要用心，仲一定要小心森林入面隻大灰狼！」三隻小豬孭起小包袱，依依不捨咁同媽媽揮手講再見，踏上通去山谷深處嘅田園小路。",
        "cmn": "日子一天天过去，三只小猪渐渐长大了，原本的小农舍再也住不下四口人。这天清晨，猪妈妈温柔地摸着孩子们的头说：「孩子们，你们已经长大，该到外面的世界寻找属于自己的生活，各自建造一间稳固的房子了。记住，无论做什么都要用心，更要提防森林里的大灰狼！」三只小猪背起小包袱，依依不舍地向妈妈挥手道别，踏上了通往山谷深处的田园小路。",
        "en":  "Season by season, the three little pigs grew bigger until the tiny farmhouse could no longer hold all four of them. One bright morning, Mother Pig patted their heads gently and said, My dears, you have grown up. It is time to make your way in the wide world and build sturdy homes of your own. Whatever you build, do it with care, and always beware the Big Bad Wolf in the woods! With bundles on their backs, the brothers waved goodbye and stepped onto the winding country lane.",
    },
    {
        "id": "scene_2",
        "rate": "-5%",
        "yue": "三兄弟行過清澈小溪上面嘅拱形木橋，嚟到一片金黃燦爛嘅麥田。豬大哥一眼見到成地乾爽又軟綿綿嘅稻草，雙眼即刻發光：「用稻草起屋又輕便又慳力，一個朝早就搞掂啦！」講完，佢手腳好快咁紮起一紮紮稻草，求其搭起咗一間金黃色嘅稻草屋。望住剛剛搭好嘅屋仔，豬大哥得意洋洋咁攤喺草地度曬太陽、瞓午覺，早就將媽媽嘅叮嚀拋諸腦後喇。",
        "cmn": "三兄弟走过清澈小溪上的拱形木桥，来到一片金黄灿烂的麦田。猪大哥一眼看见满地干燥柔软的稻草，眼睛顿时亮了起来：「用稻草盖房子又轻便又省事，一个上午就能完工！」说完，他飞快地捆起一束束稻草，草草搭起了一间金黄色的稻草屋。看着刚搭好的屋子，猪大哥得意洋洋地躺到草地上，开心地晒太阳、打起盹来，早已把妈妈的叮咛抛在脑后。",
        "en":  "Crossing the arched wooden bridge over a sparkling stream, the brothers came upon a bright field of golden wheat. The eldest pig spotted bundles of soft, dry straw and grinned: A straw cottage is light and quick, I can finish it before lunchtime! He tied bundle after bundle together and swiftly put up a golden straw house. Proud of finishing so early, he stretched out in the sunny grass for a nap, quite forgetting his mother’s careful warning.",
    },
    {
        "id": "scene_3",
        "rate": "-5%",
        "yue": "豬二哥同豬三弟繼續向前行，行入咗一片散發住松木清香嘅樹林。豬二哥執起地上面嘅樹枝同圓木，興沖沖咁話：「稻草屋太單薄啦，我用木頭起屋，肯定穩陣好多，而且一樣好快就起好！」佢拎起鎚仔叮叮噹噹咁敲咗成日，果然搭出一間睇落幾精緻嘅小木屋。間屋一完工，豬二哥就急不及待咁拉埋大哥一齊唱歌跳舞，仲笑三弟做嘢太慢添。",
        "cmn": "猪二哥与猪小弟继续往前走，走进了一片散发着松木清香的树林。猪二哥捡起地上的树枝与圆木，兴冲冲地说：「稻草屋太单薄了，我用木头来盖房子，肯定结实得多，而且同样很快就能完成！」他拿起铁锤叮叮当当地敲了一整天，果然搭出一间看起来颇为精致的小木屋。房子一完工，猪二哥便迫不及待地拉着大哥一起唱歌跳舞，还笑三弟做事太慢。",
        "en":  "The second and third little pigs journeyed on into a fragrant pine forest. Gathering fallen branches and timber, the second pig declared, Straw is far too flimsy! I shall build my house of sturdy sticks, it will be much stronger and still finish in no time! All day he hammered tap-tap-tap until a charming little stick cabin stood among the pines. As soon as the roof was on, he called his eldest brother over to sing and dance, teasing their youngest brother for working so slowly.",
    },
    {
        "id": "scene_4",
        "rate": "-6%",
        "yue": "豬三弟並冇理會哥哥們嘅取笑，佢獨自嚟到開滿野花嘅山坡，揀選咗最堅硬嘅紅磚同厚實嘅水泥。日頭曬住，佢一塊又一塊咁搬紅磚，細心抹平泥漿，一日又一日咁將四面牆砌得又直又實淨，仲裝上厚重嘅橡木門，喺屋頂砌咗一座高高嘅磚煙囪同暖烘烘嘅壁爐。望住終於起好嘅紅磚屋，三弟抹抹額頭嘅汗水笑住話：「花多啲心機起穩陣啲，以後無論風吹雨打都唔使驚啦。」",
        "cmn": "猪小弟并没有理会哥哥们的玩笑，他独自来到开满野花的山坡上，挑选了最坚硬的红砖与厚实的水泥。烈日当空，他一块又一块地搬运红砖，细心抹平泥浆，日复一日地把四面墙壁砌得笔直牢靠，又装上厚重的橡木门，在屋顶砌出一座高高的砖烟囱和温暖的壁炉。看着终于落成的红砖屋，三弟擦去额头的汗水微笑着说：「花点功夫建得稳固些，以后无论风吹雨打都不怕了。」",
        "en":  "Paying no mind to his brothers’ teasing, the youngest pig climbed a flower-strewn hillside and gathered heavy red bricks and mortar. Day after day beneath the warm sun, he laid every brick straight and true, fitted a thick oak door with a strong latch, and built a tall brick chimney above a cozy hearth. Wiping his brow as the last tile settled into place, he smiled: Slow and steady takes time, but a well-built home will keep us safe in any storm.",
    },
    {
        "id": "scene_5",
        "rate": "-3%",
        "yue": "黃昏嘅時候，山谷染上一層淡淡嘅暮色，一隻餓到肚仔咕咕叫嘅大灰狼由樹林入面溜咗出嚟。佢聞住味嚟到稻草屋門口，拍門大叫：「小豬，小豬，快啲開門俾我入嚟！」豬大哥嚇到腳軟，即刻大聲回佢：「唔得，唔得！你係壞心腸嘅大灰狼，我點都唔會開門俾你㗎！」大灰狼陰陰嘴笑：「咁我就吸大啖氣、用力一吹，將你間屋吹冧！」只聽見「呼——！」一聲大風捲過，輕飄飄嘅稻草屋即刻散成漫天草碎！豬大哥嚇到拔足狂奔，一路衝去搵二哥幫手。",
        "cmn": "黄昏时分，山谷染上一层淡淡的暮色，一只饥肠辘辘的大灰狼从树林里溜了出来。他循着气味来到稻草屋前，敲着门喊道：「小猪，小猪，快开门让我进去！」猪大哥吓得双腿发抖，连忙回喊：「不行，不行！你是狡猾的大灰狼，我绝对不会开门给你！」大灰狼冷笑一声说：「那我就吸足一口气、用力一吹，把你的房子吹倒！」只听见「呼——！」的一声狂风大作，轻飘飘的稻草屋瞬间散成漫天草屑！猪大哥吓得拔腿就跑，一路狂奔去投靠二哥。",
        "en":  "As twilight painted the valley in dusty rose, a hungry Big Bad Wolf crept out of the woods. Catching the scent of pig, he knocked loudly at the straw cottage: Little pig, little pig, let me come in! Trembling inside, the eldest pig cried back: No, no! You are the sneaky Big Bad Wolf, I will never open the door for you! The wolf grinned: Then I’ll huff, and I’ll puff, and I’ll blow your house in! With one mighty WHOOSH, the fragile straw cottage tumbled flat like paper, and the frightened eldest pig dashed down the road toward his brother’s cabin.",
    },
    {
        "id": "scene_6",
        "rate": "-3%",
        "yue": "豬大哥喘晒大氣咁匿入木頭屋、啱啱閂實道門，大灰狼就追到門口喇。佢大大力拍門嗌：「小豬，小豬，快啲開門俾我入嚟！」兩隻小豬攬實一齊答佢：「唔得，唔得！我哋先唔會上當，點都唔會俾你入嚟！」大灰狼脹起塊面，吸一大啖更深嘅氣：「咁我就吸氣、吹氣，連呢間木頭屋都吹冧佢！」呼——呼——！一陣猛烈大風吹埋嚟，木板同樹枝喺風入面係咁搖，跟住啪嗒啪嗒咁冧晒落地下！兩隻小豬嚇到六神無主，唯有拼命沿住山路跑去三弟間紅磚屋。",
        "cmn": "猪大哥气喘吁吁地躲进木头屋、刚锁上门闩，大灰狼就紧追而至。他重重敲门喊道：「小猪，小猪，快开门让我进去！」两只小猪紧紧抱在一起回答：「不行，不行！我们绝不会上当，一定不会让你进来！」大灰狼鼓起腮帮子，吸足一口更深的大气：「那我就吸气、吹气，把这间木头屋也吹倒！」呼——呼——！一阵猛烈狂风袭来，木板与树枝在风中剧烈摇晃，随即啪嗒啪嗒地坍塌在地！两只小猪惊慌失措，只能拼命沿着山路逃往三弟的红砖屋。",
        "en":  "Hardly had the eldest brother bolted the stick cabin’s door when the wolf came pounding up the path. Little pigs, little pigs, let me come in! he bellowed. Huddled close together, both brothers shouted: No, no! We won’t be fooled, we will never let you inside! Puffing his cheeks twice as wide, the wolf roared: Then I’ll huff, and I’ll puff, and I’ll blow your house in! Whoosh, WHOOSH! The wooden planks rattled and crashed flat upon the moss, sending both terrified pigs racing up the hillside to their youngest brother’s brick home.",
    },
    {
        "id": "scene_7",
        "rate": "-3%",
        "yue": "三弟即刻打開厚重嘅橡木門俾兩位哥哥入屋，隨即穩陣咁閂實道大門。冇幾耐，大灰狼就氣勢洶洶咁追到紅磚屋門口，以為今次一樣輕鬆搞掂。佢拍門大叫：「小豬，小豬，快啲俾我入嚟！」豬三弟好冷靜咁答佢：「你咪發夢啦！呢間紅磚屋實淨無比，我哋點都唔會開門俾你！」大灰狼嬲到猛吸一大啖氣，脹紅晒塊面出盡九牛二虎之力狂吹：「呼——呼——呼——！」點知紅磚屋實淨到好似嚿大石咁，連一片瓦仔都冇郁過；反而吹到大灰狼自己頭暈眼花、喘晒大氣，點吹都冇晒辦法！",
        "cmn": "三弟连忙打开厚重的橡木门让两位哥哥进屋，随即稳稳拴紧大门。不多久，大灰狼便气势汹汹地追到红砖屋前，以为这次同样胜券在握。他敲门喊道：「小猪，小猪，快让我进去！」猪三弟沉着冷静地回答：「休想！这间红砖屋坚固无比，我们绝不会开门！」大灰狼愤怒地猛吸一口气，胀红了脸拼尽全力猛吹：「呼——呼——呼——！」然而，红砖屋坚固得宛如山石，连一片屋瓦也没有动摇；反倒把大灰狼自己吹得头晕眼花、气喘如牛，怎么吹都无计可施！",
        "en":  "The youngest brother swung open his heavy oak door, pulled both breathless brothers safely inside, and slid the iron bolt shut. Moments later, the boastful wolf arrived and knocked: Little pigs, little pigs, let me come in! Calm and steady, the youngest pig replied: Never! This brick house is strong and solid, we will never open the door! The wolf drew the deepest breath of his life and blew with all his might, HUFF, PUFF, WHOOSH! Yet not a single red brick budged. Dizzy, red-faced, and out of breath, the wolf could not move the sturdy cottage an inch.",
    },
    {
        "id": "scene_8",
        "rate": "-3%",
        "yue": "吹唔冧紅磚屋嘅大灰狼非常唔甘心，眼珠一轉，望見屋頂上面個高大煙囪，就鬼鬼祟祟爬上屋頂，諗住由煙囪瀡入屋企。聰明嘅豬三弟一聽到屋頂傳嚟沙沙聲，即刻睇穿大灰狼嘅詭計！佢好鎮定咁叫兩位哥哥一齊加柴生火，喺壁爐度煲起一大鍋滾辣辣嘅熱水。正當大灰狼得意洋洋咁瀡落煙囪嗰陣，一股滾燙熱蒸汽「嘭」一聲衝上嚟，辣到大灰狼大叫一聲，成隻彈返出煙囪，夾住尾巴逃入森林深處，以後都唔敢再返嚟喇！",
        "cmn": "吹不倒红砖屋的大灰狼很不甘心，眼珠一转，抬头看见屋顶上的高大烟囱，便偷偷顺着屋檐爬上屋顶，打算从烟囱钻进屋内。聪明的猪三弟听见屋顶传来沙沙的声响，立刻看穿了大灰狼的诡计！他镇定地请哥哥们一起添柴加火，在壁炉上烧起一大锅滚烫的热水。正当大灰狼得意洋洋地滑进烟囱时，滚滚热气与沸水「噗」的一声迎面冲上，烫得大灰狼大叫一声，猛地弹出烟囱，夹着尾巴逃进森林深处，从此再也不敢回来了！",
        "en":  "Refusing to give up, the sneaky wolf glanced up, spotted the tall brick chimney, and scrambled onto the roof to slide right down inside. Hearing paws scraping above the rafters, the clever youngest pig guessed his trick at once! Quickly, the three brothers stoked the fireplace beneath a great kettle of boiling water. Down slid the wolf, only to be met by a towering puff of sizzling steam! With a startled yelp, he popped straight back out of the chimney and scampered deep into the forest, never to bother the little pigs again.",
    },
    {
        "id": "scene_9",
        "rate": "-11%",
        "yue": "危險終於過去喇，溫柔嘅夜幕慢慢蓋住成個山谷。滿天星星輕輕眨下眼，彎彎嘅紙月亮掛喺夜空，紅磚屋嘅窗戶透出暖融融嘅橘黃燈光。屋入面壁爐燒得劈啪作響，三隻小豬圍埋一齊飲住熱辣辣嘅濃湯、享用溫馨嘅晚餐。豬大哥同豬二哥真心多謝三弟，亦都終於明白腳踏實地嘅重要，約定聽日開始唔再偷懶，要跟三弟一齊用心起返穩陣嘅屋企。喺呢個靜謐溫馨嘅童話夜晚，願你都有一個安穩甜美嘅好夢。晚安。",
        "cmn": "危险终于过去，温柔的夜幕缓缓覆盖整个山谷。满天繁星轻轻眨眼，弯弯的纸月亮高挂夜空，红砖屋的窗户透出暖融融的橘黄灯光。屋里壁炉烧得劈啪作响，三只小猪围坐在一起喝着热气腾腾的浓汤，享用温馨的晚餐。猪大哥与猪二哥真心向三弟道谢，也终于明白了脚踏实地的重要，约定明天起不再偷懒，要跟三弟一起用心筑起稳固的家园。在这个静谧温馨的童话夜晚，愿你也有一个安稳甜美的好梦。晚安。",
        "en":  "At last the danger had passed, and peaceful night gently wrapped the valley. Stars twinkled overhead beside a glowing paper crescent moon, while warm amber light shone from the brick cottage windows. Inside by the crackling hearth, the three little pigs shared a steaming supper. The two elder brothers thanked their youngest brother warmly, truly learning the value of patience and hard work, and promised to build sturdy new homes with care come morning. Under this quiet, cozy storybook sky, may your dreams be just as sweet. Goodnight.",
    },
]


async def synth_one(lang: str, scene: dict):
    out_dir = os.path.join(AUDIO_DIR, lang)
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, f"{scene['id']}.mp3")
    voice = VOICES[lang]
    comm = edge_tts.Communicate(scene[lang], voice=voice, rate=scene["rate"])
    await comm.save(out_path)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"[OK] {lang}/{scene['id']}.mp3 ({size_kb:.1f} KB) - {voice}")


async def main():
    import sys
    only = set(sys.argv[1:])
    targets = [sc for sc in SCENES if not only or sc["id"] in only]
    tasks = [synth_one(lang, sc) for lang in ("yue", "cmn", "en") for sc in targets]
    await asyncio.gather(*tasks)
    print(f"Done! Generated {len(tasks)} voiceover files.")


if __name__ == "__main__":
    asyncio.run(main())
