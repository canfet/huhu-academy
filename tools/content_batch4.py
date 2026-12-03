# 第四批題目：國中英文、數學、理化／自然，23 個單元、345 題
# 由 make_content.py 匯入，使用相同的 unit() / level() / Q() 函式。

# 依 108 課綱調整舊單元的年級：國二物質與化學，國三電、力與運動
for _u in UNITS:
    if _u["unit"] == "sc-1": _u["grade"] = "國中三年級"
    if _u["unit"] == "sc-3": _u["grade"] = "國中三年級"
    if _u["unit"] == "sc-4": _u["grade"] = "國中二年級"

# ================= 英文 =================
unit("en", "en-9", "be 動詞與代名詞", "國中一年級", ["人稱代名詞", "be 動詞", "所有格"])
level("en-9", 1, [
    Q("mc", "___ am a student.", "I", "Me|My|Mine", "", "當主詞的「我」用 I。"),
    Q("mc", "This is Amy. ___ is my friend.", "She", "Her|He|Hers", "", "Amy 是女生，當主詞用 she。"),
    Q("mc", "Tom and I are classmates. ___ like basketball.", "We", "Us|They|Our", "", "Tom and I（我和湯姆）＝we。"),
    Q("mc", "Please help ___.（我）", "me", "I|my|mine", "", "動詞後面當受詞，用受格 me。"),
    Q("match", "把主格和受格配成一對", "", "", "I=me|he=him|she=her|they=them", "主格當主詞，受格放在動詞或介系詞後面。"),
])
level("en-9", 2, [
    Q("mc", "My parents ___ teachers.", "are", "is|am|be", "", "主詞是複數，be 動詞用 are。"),
    Q("mc", "I ___ twelve years old.", "am", "is|are|be", "", "I 搭配 am。"),
    Q("mc", "The cat ___ under the table.", "is", "am|are|be", "", "單數主詞搭配 is。"),
    Q("mc", "___ you from Taiwan? — Yes, I am.", "Are", "Is|Am|Do", "", "you 搭配 are，問句把 be 動詞放句首。"),
    Q("spell", "拼出「老師」", "TEACHER", "", "OS", "teacher 是老師，teach（教）加 er。", "emoji:🧑‍🏫"),
])
level("en-9", 3, [
    Q("mc", "This is ___ book.（我的）", "my", "me|mine|I", "", "後面有名詞 book，用所有格 my。"),
    Q("mc", "The pen is ___.（他的）", "his", "him|he|he's", "", "his 可以當所有格，也可以當所有格代名詞。"),
    Q("mc", "Those bags are ___.（我們的）", "ours", "our|us|we", "", "後面沒有名詞，用所有格代名詞 ours。"),
    Q("mc", "___ name is Jenny.（她的）", "Her", "She|Hers|She's", "", "後面有名詞 name，用所有格 her。"),
    Q("match", "把所有格和所有格代名詞配成一對", "", "", "my=mine|your=yours|her=hers|our=ours", "所有格代名詞＝所有格＋名詞，例如 mine = my book。"),
])

unit("en", "en-10", "現在進行式", "國中一年級", ["動詞加 ing", "進行式句子", "進行式與簡單式"])
level("en-10", 1, [
    Q("mc", "run 的 -ing 形是？", "running", "runing|runnig|runeing", "", "短母音加一個子音結尾，重複字尾再加 ing。"),
    Q("mc", "make 的 -ing 形是？", "making", "makeing|makking|makin", "", "字尾是不發音的 e，去 e 加 ing。"),
    Q("mc", "swim 的 -ing 形是？", "swimming", "swiming|swimeing|swimmming", "", "swim 要重複 m 再加 ing。"),
    Q("mc", "lie（躺）的 -ing 形是？", "lying", "lieing|liing|lyeing", "", "字尾 ie 改成 y 再加 ing。"),
    Q("spell", "拼出 write 的 -ing 形", "WRITING", "", "ET", "write 去掉 e 再加 ing。", "emoji:✍️"),
])
level("en-10", 2, [
    Q("mc", "Listen! The baby ___.", "is crying", "cries|cry|are crying", "", "Listen! 表示正在發生，用現在進行式。"),
    Q("mc", "Look! They ___ soccer.", "are playing", "is playing|play|playing", "", "They 搭配 are，加上 playing。"),
    Q("mc", "What are you doing? — I ___ my homework.", "am doing", "do|does|is doing", "", "I 搭配 am，正在做功課。"),
    Q("mc", "Is your brother sleeping? — No, he ___.", "isn't", "doesn't|aren't|not", "", "用 is 問，就用 isn't 回答。"),
    Q("listen", "聽聽看，選出正確的動作", "🏊", "🏃|🚴|💃", "She is swimming.", "swimming 是游泳。"),
])
level("en-10", 3, [
    Q("mc", "My father ___ to work every day.", "goes", "is going|go|going", "", "every day 是習慣，用現在簡單式；主詞第三人稱單數加 es。"),
    Q("mc", "Now Mom ___ dinner in the kitchen.", "is cooking", "cooks|cook|cooked", "", "now 表示正在進行。"),
    Q("mc", "下列哪個詞常和現在進行式一起用？", "right now", "every day|usually|often", "", "right now（現在）表示動作正在進行。"),
    Q("mc", "We usually ___ TV after dinner.", "watch", "are watching|watches|watching", "", "usually 是習慣，用現在簡單式。"),
    Q("match", "把英文和中文配成一對", "", "", "always=總是|usually=通常|now=現在|look!=你看！", "看到 now、look! 想到進行式；always、usually 想到簡單式。"),
])

unit("en", "en-11", "助動詞與祈使句", "國中一年級", ["can 與 may", "must 與 should", "祈使句與 Let's"])
level("en-11", 1, [
    Q("mc", "Birds ___ fly.", "can", "can't|may not|must not", "", "鳥會飛，用 can。"),
    Q("mc", "___ I use your eraser? — Sure.", "May", "Must|Am|Do", "", "May I…? 禮貌地請求許可。"),
    Q("mc", "He can ___ the piano.", "play", "plays|playing|to play", "", "助動詞後面接原形動詞。"),
    Q("mc", "Penguins ___ fly, but they can swim.", "can't", "can|must|should", "", "企鵝不會飛。"),
    Q("match", "把助動詞和意思配成一對", "", "", "can=能夠、會|may=可以（請求許可）|can't=不能|may not=不可以", "can 說能力，may 說許可。"),
])
level("en-11", 2, [
    Q("mc", "You ___ stop at a red light.", "must", "may|can|don't have to", "", "紅燈一定要停，用 must（必須）。"),
    Q("mc", "You look tired. You ___ go to bed early.", "should", "shouldn't|mustn't|can't", "", "給建議用 should。"),
    Q("mc", "You ___ smoke here. It's a hospital.", "must not", "must|should|can", "", "must not 表示禁止。"),
    Q("mc", "Must I finish it today? — No, you ___.", "don't have to", "must not|mustn't|can't", "", "回答「不必」用 don't have to，mustn't 是「禁止」。"),
    Q("mc", "should 後面接哪一種動詞？", "原形動詞", "過去式|-ing 形|to + 動詞", "", "所有助動詞後面都接原形動詞。"),
])
level("en-11", 3, [
    Q("mc", "___ quiet, please.", "Be", "Is|Are|Being", "", "祈使句用原形動詞開頭，be 動詞的原形是 be。"),
    Q("mc", "___ run in the classroom.", "Don't", "Not|No|Doesn't", "", "否定祈使句用 Don't 開頭。"),
    Q("mc", "Let's ___ to the park.", "go", "goes|going|to go", "", "Let's 後面接原形動詞。"),
    Q("mc", "Let's play basketball. — ___", "Good idea!", "Yes, I am.|No, I don't.|You're welcome.", "", "回應提議可以說 Good idea! 或 OK!"),
    Q("spell", "拼出「請」", "PLEASE", "", "IO", "please 讓句子更有禮貌。", "emoji:🙏"),
])

unit("en", "en-12", "過去進行式與連接詞", "國中二年級", ["過去進行式", "when 與 while", "and、but、so、because"])
level("en-12", 1, [
    Q("mc", "At eight last night, I ___ TV.", "was watching", "am watching|watched|were watching", "", "昨晚八點正在做的事，用過去進行式；I 搭配 was。"),
    Q("mc", "They ___ basketball at that time.", "were playing", "was playing|are playing|play", "", "They 搭配 were。"),
    Q("mc", "What ___ you doing at 9 yesterday?", "were", "are|was|did", "", "yesterday 是過去，you 搭配 were。"),
    Q("mc", "過去進行式的句型是？", "was / were + V-ing", "am / is / are + V-ing|have + p.p.|did + 原形", "", "過去進行式＝was / were＋動詞 ing。"),
    Q("mc", "She ___ a book when I came in.", "was reading", "is reading|reads|were reading", "", "我進來時她正在看書。"),
])
level("en-12", 2, [
    Q("mc", "___ I was walking home, it started to rain.", "While", "Because|So|But", "", "while 後面接持續進行的動作。"),
    Q("mc", "The phone rang ___ I was taking a shower.", "while", "so|but|because of", "", "我正在洗澡時，電話響了。"),
    Q("mc", "I was sleeping ___ Mom came home.", "when", "while|so|because", "", "Mom came home 是短暫動作，用 when。"),
    Q("mc", "while 後面最常接哪一種時態？", "進行式", "未來式|完成式|祈使句", "", "while 強調「在…的期間」，常接進行式。"),
    Q("match", "把英文和中文配成一對", "", "", "when=當…時（短動作）|while=當…時（持續動作）|at that time=在那時候|yesterday=昨天", "when 和 while 都是「當…的時候」，用法不同。"),
])
level("en-12", 3, [
    Q("mc", "I was hungry, ___ I ate a sandwich.", "so", "but|because|or", "", "前面是原因，後面是結果，用 so。"),
    Q("mc", "He is rich, ___ he isn't happy.", "but", "so|because|and", "", "前後意思相反，用 but。"),
    Q("mc", "I stayed home ___ I was sick.", "because", "so|but|or", "", "because 後面接原因。"),
    Q("mc", "Do you want tea ___ coffee?", "or", "and|so|but", "", "二選一用 or。"),
    Q("match", "把連接詞和意思配成一對", "", "", "and=和、而且|but=但是|so=所以|because=因為", "because 和 so 不能放在同一句裡。"),
])

unit("en", "en-13", "不定詞與動名詞", "國中二年級", ["to + 動詞", "動詞 + ing", "不定詞或動名詞"])
level("en-13", 1, [
    Q("mc", "I want ___ a doctor.", "to be", "be|being|to being", "", "want 後面接不定詞 to＋原形。"),
    Q("mc", "She decided ___ English harder.", "to study", "study|studying|studies", "", "decide 後面接 to＋原形。"),
    Q("mc", "It's important ___ breakfast.", "to eat", "eat|eating|ate", "", "It is＋形容詞＋to＋原形。"),
    Q("mc", "I went to the store ___ some milk.", "to buy", "buy|buying|bought", "", "to＋原形可以表示目的：去買牛奶。"),
    Q("mc", "We hope ___ you again.", "to see", "see|seeing|saw", "", "hope 後面接 to＋原形。"),
])
level("en-13", 2, [
    Q("mc", "He enjoys ___ comic books.", "reading", "to read|read|reads", "", "enjoy 後面接動名詞（V-ing）。"),
    Q("mc", "Please stop ___. It's too noisy.", "talking", "talk|to talking|talks", "", "stop＋V-ing 是停止正在做的事。"),
    Q("mc", "___ is good for your health.", "Swimming", "Swim|Swims|Swam", "", "動名詞可以當主詞。"),
    Q("mc", "Thank you for ___ me.", "helping", "help|to help|helped", "", "介系詞 for 後面接動名詞。"),
    Q("mc", "My sister finished ___ the dishes.", "washing", "to wash|wash|washed", "", "finish 後面接動名詞。"),
])
level("en-13", 3, [
    Q("mc", "like、love、start 後面可以接？", "to V 或 V-ing 都可以", "只能接 to V|只能接 V-ing|只能接原形", "", "這幾個動詞兩種都可以，意思差不多。"),
    Q("mc", "Remember ___ the door when you leave.", "to lock", "locking|lock|locked", "", "remember to V＝記得要去做（還沒做）。"),
    Q("mc", "I'm interested in ___ pictures.", "taking", "take|to take|took", "", "介系詞 in 後面接動名詞。"),
    Q("mc", "Don't forget ___ your homework.", "to bring", "bringing|bring|brought", "", "forget to V＝忘記要去做。"),
    Q("match", "把動詞和中文配成一對", "", "", "enjoy=享受|decide=決定|finish=完成|hope=希望", "enjoy、finish 接 V-ing；decide、hope 接 to V。"),
])

unit("en", "en-14", "現在完成式", "國中三年級", ["過去分詞", "have / has + p.p.", "since 與 for"])
level("en-14", 1, [
    Q("mc", "go 的過去分詞是？", "gone", "went|goed|going", "", "go – went – gone。"),
    Q("mc", "eat 的過去分詞是？", "eaten", "ate|eated|eat", "", "eat – ate – eaten。"),
    Q("mc", "see 的過去分詞是？", "seen", "saw|seed|seeing", "", "see – saw – seen。"),
    Q("match", "把原形和過去分詞配成一對", "", "", "write=written|take=taken|do=done|be=been", "不規則動詞要多唸幾次。"),
    Q("spell", "拼出 finish 的過去分詞", "FINISHED", "", "TA", "規則動詞的過去分詞加 ed。", "emoji:🏁"),
])
level("en-14", 2, [
    Q("mc", "I ___ my homework already.", "have finished", "has finished|finished have|am finish", "", "I 搭配 have＋過去分詞。"),
    Q("mc", "She ___ to Japan twice.", "has been", "have been|is been|has go", "", "has been to＝去過（已經回來）。"),
    Q("mc", "___ you ever seen a whale?", "Have", "Did|Has|Are", "", "Have you ever＋p.p.? 問「曾經…嗎」。"),
    Q("mc", "They haven't eaten lunch ___.", "yet", "already|ever|ago", "", "否定句和問句用 yet（還沒）。"),
    Q("mc", "現在完成式的句型是？", "have / has + 過去分詞", "be + V-ing|did + 原形|will + 原形", "", "現在完成式＝have / has＋p.p.。"),
])
level("en-14", 3, [
    Q("mc", "I have lived here ___ 2020.", "since", "for|ago|in", "", "since 後面接時間點。"),
    Q("mc", "He has studied English ___ five years.", "for", "since|ago|before", "", "for 後面接一段時間。"),
    Q("mc", "We have known each other ___ we were kids.", "since", "for|ago|during", "", "since 後面也可以接過去式的句子。"),
    Q("mc", "How long have you had this bike? — ___ three months.", "For", "Since|Ago|In", "", "three months 是一段時間，用 for。"),
    Q("match", "把英文和中文配成一對", "", "", "since=自從（接時間點）|for=長達（接一段時間）|already=已經|ever=曾經", "這些字常和現在完成式一起出現。"),
])

unit("en", "en-15", "被動語態", "國中三年級", ["be + 過去分詞", "各種時態的被動", "主動改被動"])
level("en-15", 1, [
    Q("mc", "被動語態的基本句型是？", "be + 過去分詞", "have + 過去分詞|be + V-ing|will + 原形", "", "被動語態＝be 動詞＋p.p.。"),
    Q("mc", "English ___ in many countries.", "is spoken", "speaks|is speaking|spoke", "", "英語「被說」，用被動。"),
    Q("mc", "This window ___ by Tom yesterday.", "was broken", "is broken|broke|was breaking", "", "yesterday 是過去，用 was＋p.p.。"),
    Q("mc", "The room ___ every day.", "is cleaned", "cleans|is cleaning|cleaned", "", "房間每天被打掃。"),
    Q("match", "把原形和過去分詞配成一對", "", "", "speak=spoken|build=built|break=broken|make=made", "被動語態一定要用過去分詞。"),
])
level("en-15", 2, [
    Q("mc", "The bridge ___ next year.", "will be built", "will build|is built|was built", "", "未來式被動＝will be＋p.p.。"),
    Q("mc", "The cake ___ by my mom last night.", "was made", "is made|made|will be made", "", "last night 是過去。"),
    Q("mc", "These photos ___ in 1990.", "were taken", "was taken|are taken|took", "", "photos 是複數，用 were。"),
    Q("mc", "Rice ___ in Taiwan.", "is grown", "grows by|is growing|grown", "", "稻米在臺灣被種植。"),
    Q("mc", "被動語態中，表示「被誰」用哪個介系詞？", "by", "with|of|for", "", "by＋動作者，例如 by Tom。"),
])
level("en-15", 3, [
    Q("mc", "「Tom cleans the room.」改成被動是？", "The room is cleaned by Tom.", "The room cleans by Tom.|Tom is cleaned by the room.|The room was cleaned by Tom.", "", "受詞變主詞，動詞改成 be＋p.p.，時態不變。"),
    Q("mc", "「Many people visit the museum.」改成被動是？", "The museum is visited by many people.", "The museum visits many people.|Many people are visited by the museum.|The museum was visited by many people.", "", "現在式，主詞 the museum 是單數，用 is visited。"),
    Q("mc", "「She wrote the letter.」改成被動是？", "The letter was written by her.", "The letter is written by her.|The letter was written by she.|She was written by the letter.", "", "by 後面用受格 her。"),
    Q("mc", "「They will hold the party.」改成被動是？", "The party will be held by them.", "The party will hold by them.|The party is held by them.|The party will be hold by them.", "", "hold 的過去分詞是 held。"),
    Q("mc", "下列哪一句是被動語態？", "The song was sung by Amy.", "Amy sang the song.|Amy is singing.|Amy has sung the song.", "", "was＋p.p.＋by 是被動語態。"),
])

unit("en", "en-16", "關係代名詞", "國中三年級", ["who 與 which", "that 與 whose", "合併句子"])
level("en-16", 1, [
    Q("mc", "The girl ___ is singing is my sister.", "who", "which|what|whose", "", "前面是人（the girl），用 who。"),
    Q("mc", "I have a dog ___ can swim.", "which", "who|what|where", "", "前面是動物，用 which。"),
    Q("mc", "He is the man ___ helped me.", "who", "which|what|when", "", "前面是人，用 who。"),
    Q("mc", "This is the book ___ I bought yesterday.", "which", "who|what|where", "", "前面是物，用 which。"),
    Q("match", "把先行詞和關係代名詞配成一對", "", "", "人=who|物=which|人或物=that|表示「…的」=whose", "選關係代名詞，先看前面的名詞是人還是物。"),
])
level("en-16", 2, [
    Q("mc", "The bike ___ is red is mine.", "that", "who|what|where", "", "that 可以指物。"),
    Q("mc", "She is the only student ___ passed the test.", "that", "which|what|whose", "", "前面有 the only，常用 that。"),
    Q("mc", "關係代名詞 that 可以用來指？", "人或物都可以", "只能指人|只能指物|只能指地方", "", "that 人和物都能用。"),
    Q("mc", "I know a boy ___ father is a pilot.", "whose", "who|which|that", "", "他的爸爸是飛行員，表示「…的」用 whose。"),
    Q("mc", "The house ___ roof is blue is Amy's.", "whose", "which|who|what", "", "那間屋頂是藍色的房子，用 whose。"),
])
level("en-16", 3, [
    Q("mc", "合併「I have a friend. She lives in Tainan.」", "I have a friend who lives in Tainan.", "I have a friend which lives in Tainan.|I have a friend who she lives in Tainan.|I have a friend whose lives in Tainan.", "", "who 取代 she，不能再重複 she。"),
    Q("mc", "合併「This is the cake. Mom made it.」", "This is the cake that Mom made.", "This is the cake who Mom made.|This is the cake that Mom made it.|This is the cake whose Mom made.", "", "that 取代 it，it 要拿掉。"),
    Q("mc", "The students who ___ in the library are quiet.", "are", "is|be|being", "", "who 指 the students（複數），用 are。"),
    Q("mc", "The cat that ___ on the sofa is lazy.", "sleeps", "sleep|sleeping|are sleeping", "", "that 指 the cat（單數），動詞加 s。"),
    Q("mc", "下列哪一句正確？", "The man who is talking is my uncle.", "The man which is talking is my uncle.|The man who are talking is my uncle.|The man whose is talking is my uncle.", "", "人用 who，單數用 is。"),
])

unit("en", "en-17", "間接問句與附加問句", "國中三年級", ["間接問句", "附加問句", "句型綜合"])
level("en-17", 1, [
    Q("mc", "Do you know where ___?", "he lives", "does he live|he live|lives he", "", "間接問句用直述句語序：疑問詞＋主詞＋動詞。"),
    Q("mc", "Can you tell me what time ___?", "it is", "is it|it|does it", "", "語序改成 it is。"),
    Q("mc", "I don't know why ___ late.", "she was", "was she|did she|she does", "", "間接問句不倒裝。"),
    Q("mc", "Please tell me how ___ to the station.", "I can get", "can I get|I get can|do I get", "", "主詞放在助動詞前面。"),
    Q("mc", "間接問句的語序是？", "疑問詞 + 主詞 + 動詞", "疑問詞 + 動詞 + 主詞|動詞 + 主詞 + 疑問詞|主詞 + 疑問詞 + 動詞", "", "間接問句不倒裝。"),
])
level("en-17", 2, [
    Q("mc", "I wonder ___ he will come.", "if", "what|that|which", "", "Yes/No 問句改成間接問句，用 if 或 whether。"),
    Q("mc", "You are a student, ___?", "aren't you", "are you|don't you|isn't it", "", "前面肯定，附加問句用否定。"),
    Q("mc", "She can't swim, ___?", "can she", "can't she|does she|is she", "", "前面否定，附加問句用肯定。"),
    Q("mc", "Tom likes music, ___?", "doesn't he", "does he|isn't he|don't he", "", "一般動詞現在式，用 doesn't。"),
    Q("mc", "They went home, ___?", "didn't they", "did they|don't they|weren't they", "", "went 是過去式，用 didn't。"),
])
level("en-17", 3, [
    Q("mc", "Let's go swimming, ___?", "shall we", "will you|don't we|let's we", "", "Let's 開頭的附加問句用 shall we。"),
    Q("mc", "Close the door, ___?", "will you", "shall we|don't you|do you", "", "祈使句的附加問句用 will you。"),
    Q("mc", "There is a cat on the bed, ___?", "isn't there", "is there|isn't it|doesn't it", "", "There is 句型用 isn't there。"),
    Q("mc", "Could you tell me ___?", "where the restroom is", "where is the restroom|where the restroom|the restroom where is", "", "間接問句：疑問詞＋主詞＋動詞。"),
    Q("match", "把句子和附加問句配成一對", "", "", "肯定句=附加否定問句|否定句=附加肯定問句|Let's…=shall we?|祈使句=will you?", "附加問句和前面的句子「一正一反」。"),
])

# ================= 數學 =================
unit("ma", "ma-9", "指數與科學記號", "國中一年級", ["指數記法", "指數律", "科學記號"])
level("ma-9", 1, [
    Q("fill", "2⁵ = ?", "32", "", "", "2 × 2 × 2 × 2 × 2 = 32。"),
    Q("fill", "(−3)² = ?", "9", "", "", "(−3) × (−3) = 9，負負得正。"),
    Q("fill", "−3² = ?", "-9", "", "", "先算 3² = 9，再加上負號，是 −9。"),
    Q("fill", "10⁴ = ?", "10000", "", "", "10 的 4 次方是 1 後面 4 個 0。"),
    Q("mc", "a × a × a × a 可以寫成？", "a⁴", "4a|a + 4|4⁴", "", "4 個 a 相乘，寫成 a⁴。"),
])
level("ma-9", 2, [
    Q("fill", "2³ × 2⁴ = 2 的幾次方？", "7", "", "", "同底數相乘，指數相加：3 + 4 = 7。"),
    Q("fill", "5⁶ ÷ 5² = 5 的幾次方？", "4", "", "", "同底數相除，指數相減：6 − 2 = 4。"),
    Q("fill", "(3²)³ = 3 的幾次方？", "6", "", "", "次方的次方，指數相乘：2 × 3 = 6。"),
    Q("fill", "7⁰ = ?", "1", "", "", "不是 0 的數，0 次方都等於 1。"),
    Q("mc", "aᵐ × aⁿ = ?", "aᵐ⁺ⁿ", "aᵐⁿ|aᵐ⁻ⁿ|2aᵐⁿ", "", "同底數相乘，底數不變，指數相加。"),
])
level("ma-9", 3, [
    Q("mc", "3200000 用科學記號表示是？", "3.2 × 10⁶", "32 × 10⁵|3.2 × 10⁵|0.32 × 10⁷", "", "小數點往左移 6 位，前面的數要在 1 到 10 之間。"),
    Q("mc", "0.00045 用科學記號表示是？", "4.5 × 10⁻⁴", "4.5 × 10⁻³|45 × 10⁻⁵|4.5 × 10⁴", "", "小數點往右移 4 位，指數是 −4。"),
    Q("fill", "6 × 10³ 等於多少？", "6000", "", "", "10³ = 1000，6 × 1000 = 6000。"),
    Q("mc", "科學記號 a × 10ⁿ 中，a 的範圍是？", "1 ≤ a < 10", "0 < a < 1|1 < a ≤ 10|0 ≤ a < 100", "", "a 大於等於 1、小於 10。"),
    Q("mc", "下列哪一個數最大？", "2 × 10⁵", "9 × 10⁴|8.5 × 10³|9.9 × 10⁴", "", "先比 10 的指數，指數大的數比較大。"),
])

unit("ma", "ma-10", "二元一次聯立方程式", "國中一年級", ["二元一次方程式", "代入消去法", "加減消去法與應用"])
level("ma-10", 1, [
    Q("mc", "下列哪一個是二元一次方程式？", "x + y = 5", "x² + y = 5|x + 3 = 5|xy = 5", "", "有兩個未知數，而且次數都是 1。"),
    Q("mc", "x = 2、y = 3 是哪一個方程式的解？", "x + y = 5", "x − y = 1|2x + y = 6|x + 2y = 7", "", "代入看看：2 + 3 = 5 成立。"),
    Q("fill", "若 x + y = 10 且 x = 4，y = ?", "6", "", "", "4 + y = 10，y = 6。"),
    Q("fill", "若 2x + y = 9 且 x = 3，y = ?", "3", "", "", "6 + y = 9，y = 3。"),
    Q("fill", "若 x − 2y = 1 且 y = 2，x = ?", "5", "", "", "x − 4 = 1，x = 5。"),
])
level("ma-10", 2, [
    Q("fill", "y = 2x，x + y = 9，求 x。", "3", "", "", "把 y = 2x 代入：x + 2x = 9，x = 3。"),
    Q("fill", "x = y + 1，x + y = 7，求 y。", "3", "", "", "(y + 1) + y = 7，2y = 6，y = 3。"),
    Q("fill", "y = x − 2，2x + y = 10，求 x。", "4", "", "", "2x + x − 2 = 10，3x = 12，x = 4。"),
    Q("fill", "x = 3y，x − y = 8，求 x。", "12", "", "", "3y − y = 8，y = 4，x = 12。"),
    Q("mc", "代入消去法的第一步是？", "把一式改寫成「x = …」或「y = …」", "兩式直接相乘|把兩式相加|畫出圖形", "", "先用一個未知數表示另一個，再代入。"),
])
level("ma-10", 3, [
    Q("fill", "x + y = 8，x − y = 2，求 x。", "5", "", "", "兩式相加：2x = 10，x = 5。"),
    Q("fill", "2x + y = 11，x + y = 7，求 x。", "4", "", "", "兩式相減：x = 4。"),
    Q("fill", "3x + 2y = 12，x − 2y = −4，求 x。", "2", "", "", "兩式相加：4x = 8，x = 2。"),
    Q("fill", "雞兔同籠共 10 隻，腳共 28 隻，兔子有幾隻？", "4", "", "", "設雞 x、兔 y：x + y = 10，2x + 4y = 28，解得 y = 4。"),
    Q("fill", "兩數和是 20，差是 4，較大的數是多少？", "12", "", "", "x + y = 20，x − y = 4，2x = 24，x = 12。"),
])

unit("ma", "ma-11", "乘法公式與多項式", "國中二年級", ["乘法公式", "多項式的加減", "多項式的乘除"])
level("ma-11", 1, [
    Q("mc", "(a + b)² = ?", "a² + 2ab + b²", "a² + b²|a² + ab + b²|2a + 2b", "", "和的平方公式，中間要記得 2ab。"),
    Q("mc", "(a − b)² = ?", "a² − 2ab + b²", "a² − b²|a² + 2ab − b²|a² − ab + b²", "", "差的平方公式。"),
    Q("mc", "(a + b)(a − b) = ?", "a² − b²", "a² + b²|a² − 2ab + b²|(a − b)²", "", "平方差公式。"),
    Q("fill", "用乘法公式算 101² = ?", "10201", "", "", "(100 + 1)² = 10000 + 200 + 1 = 10201。"),
    Q("fill", "用乘法公式算 99 × 101 = ?", "9999", "", "", "(100 − 1)(100 + 1) = 10000 − 1 = 9999。"),
])
level("ma-11", 2, [
    Q("mc", "(3x + 2) + (x − 5) = ?", "4x − 3", "4x + 7|3x − 3|4x − 7", "", "同類項相加：3x + x = 4x，2 − 5 = −3。"),
    Q("mc", "(5x² + 2x) − (2x² − x) = ?", "3x² + 3x", "3x² + x|7x² + x|3x² − 3x", "", "減去括號要變號：2x − (−x) = 3x。"),
    Q("fill", "多項式 4x³ − 2x + 7 的次數是？", "3", "", "", "最高次項是 4x³，次數是 3。"),
    Q("fill", "多項式 3x² − 5x + 8 的常數項是？", "8", "", "", "不含 x 的項是常數項。"),
    Q("mc", "下列哪兩項是同類項？", "3x² 和 −5x²", "3x 和 3x²|2xy 和 2x|5 和 5x", "", "文字和次數都相同才是同類項。"),
])
level("ma-11", 3, [
    Q("mc", "2x(x + 3) = ?", "2x² + 6x", "2x² + 3|2x + 6x|x² + 6x", "", "分配律：2x · x + 2x · 3。"),
    Q("mc", "(x + 2)(x + 3) = ?", "x² + 5x + 6", "x² + 6x + 5|x² + 6|x² + 5x + 5", "", "x² + 3x + 2x + 6 = x² + 5x + 6。"),
    Q("mc", "(6x² + 9x) ÷ 3x = ?", "2x + 3", "2x + 9x|6x + 3|2x² + 3x", "", "每一項分別除以 3x。"),
    Q("fill", "(x + 4)(x − 1) 展開後，x 項的係數是？", "3", "", "", "−x + 4x = 3x，係數是 3。"),
    Q("fill", "(2x − 1)² 展開後，常數項是？", "1", "", "", "4x² − 4x + 1，常數項是 1。"),
])

unit("ma", "ma-12", "因式分解與一元二次方程式", "國中二年級", ["提公因式與公式", "十字交乘", "解一元二次方程式"])
level("ma-12", 1, [
    Q("mc", "6x + 9 因式分解是？", "3(2x + 3)", "6(x + 9)|3(2x + 9)|9(x + 1)", "", "提出公因數 3。"),
    Q("mc", "x² − 5x 因式分解是？", "x(x − 5)", "x(x + 5)|(x − 5)²|5x(x − 1)", "", "提出公因式 x。"),
    Q("mc", "x² − 9 因式分解是？", "(x + 3)(x − 3)", "(x − 3)²|(x + 9)(x − 1)|x(x − 9)", "", "平方差公式：x² − 3²。"),
    Q("mc", "x² + 6x + 9 因式分解是？", "(x + 3)²", "(x − 3)²|(x + 9)(x + 1)|(x + 3)(x − 3)", "", "和的平方公式：x² + 2·3·x + 3²。"),
    Q("fill", "4ab + 6a 的最大公因式是 ?a，問號是多少？", "2", "", "", "4 和 6 的最大公因數是 2，公因式是 2a。"),
])
level("ma-12", 2, [
    Q("mc", "x² + 5x + 6 因式分解是？", "(x + 2)(x + 3)", "(x + 1)(x + 6)|(x − 2)(x − 3)|(x + 5)(x + 1)", "", "找兩數相乘 6、相加 5：2 和 3。"),
    Q("mc", "x² − x − 12 因式分解是？", "(x − 4)(x + 3)", "(x + 4)(x − 3)|(x − 6)(x + 2)|(x − 12)(x + 1)", "", "相乘 −12、相加 −1：−4 和 3。"),
    Q("mc", "x² − 7x + 10 因式分解是？", "(x − 2)(x − 5)", "(x + 2)(x + 5)|(x − 1)(x − 10)|(x + 2)(x − 5)", "", "相乘 10、相加 −7：−2 和 −5。"),
    Q("mc", "2x² + 7x + 3 因式分解是？", "(2x + 1)(x + 3)", "(2x + 3)(x + 1)|(x + 7)(2x + 3)|(2x − 1)(x − 3)", "", "十字交乘：2x · 3 + 1 · x = 7x。"),
    Q("fill", "x² + 8x + 15 = (x + 3)(x + ?)", "5", "", "", "3 × 5 = 15，3 + 5 = 8。"),
])
level("ma-12", 3, [
    Q("fill", "x² = 49，x 的正數解是？", "7", "", "", "x = ±7，正數解是 7。"),
    Q("fill", "(x − 3)(x + 5) = 0，x 的正數解是？", "3", "", "", "x − 3 = 0 或 x + 5 = 0，所以 x = 3 或 −5。"),
    Q("fill", "x² − 6x + 8 = 0，較大的解是？", "4", "", "", "(x − 2)(x − 4) = 0，x = 2 或 4。"),
    Q("fill", "x² + 4x = 0，不是 0 的那個解是？", "-4", "", "", "x(x + 4) = 0，x = 0 或 −4。"),
    Q("mc", "x² + 1 = 0 有幾個實數解？", "沒有實數解", "1 個|2 個|無限多個", "", "x² 不可能是負數，所以沒有實數解。"),
])

unit("ma", "ma-13", "數列與等差級數", "國中二年級", ["認識數列", "等差數列", "等差級數"])
level("ma-13", 1, [
    Q("fill", "數列 2, 4, 6, 8, … 的下一項是？", "10", "", "", "每次加 2。"),
    Q("fill", "數列 1, 4, 9, 16, … 的下一項是？", "25", "", "", "這是 1²、2²、3²、4²，下一項是 5² = 25。"),
    Q("fill", "數列 3, 6, 12, 24, … 的下一項是？", "48", "", "", "每次乘以 2。"),
    Q("fill", "數列 1, 1, 2, 3, 5, 8, … 的下一項是？", "13", "", "", "每一項是前兩項的和：5 + 8 = 13。"),
    Q("mc", "數列 5, 8, 11, 14 的首項是？", "5", "8|14|3", "", "第 1 項叫做首項。"),
])
level("ma-13", 2, [
    Q("fill", "等差數列 3, 7, 11, 15, … 的公差是？", "4", "", "", "後項減前項：7 − 3 = 4。"),
    Q("fill", "等差數列 20, 17, 14, … 的公差是？", "-3", "", "", "17 − 20 = −3，公差可以是負數。"),
    Q("fill", "首項 2、公差 5 的等差數列，第 10 項是？", "47", "", "", "2 + (10 − 1) × 5 = 47。"),
    Q("fill", "等差數列 5, 9, 13, … 的第 20 項是？", "81", "", "", "5 + 19 × 4 = 81。"),
    Q("mc", "等差數列第 n 項的公式是？", "a₁ + (n − 1)d", "a₁ + nd|a₁ × dⁿ|n × d", "", "首項加上 (n − 1) 個公差。"),
])
level("ma-13", 3, [
    Q("fill", "1 + 2 + 3 + … + 100 = ?", "5050", "", "", "(1 + 100) × 100 ÷ 2 = 5050。"),
    Q("fill", "2 + 4 + 6 + … + 20 = ?", "110", "", "", "共 10 項：(2 + 20) × 10 ÷ 2 = 110。"),
    Q("fill", "首項 3、末項 21、共 7 項的等差級數和是？", "84", "", "", "(3 + 21) × 7 ÷ 2 = 84。"),
    Q("fill", "1 + 3 + 5 + … + 19 = ?", "100", "", "", "共 10 項：(1 + 19) × 10 ÷ 2 = 100。"),
    Q("mc", "等差級數和的公式是？", "(首項 + 末項) × 項數 ÷ 2", "首項 × 末項 × 項數|(首項 + 末項) ÷ 項數|首項 × 項數 + 公差", "", "梯形公式：上底加下底，乘以高，除以 2。"),
])

unit("ma", "ma-14", "相似形", "國中三年級", ["比例線段", "相似三角形", "相似的應用"])
level("ma-14", 1, [
    Q("fill", "a : b = 2 : 3，a = 8，b = ?", "12", "", "", "2 : 3 = 8 : b，b = 12。"),
    Q("mc", "△ABC 中 DE // BC，AD : DB = 1 : 2，則 AE : EC = ?", "1 : 2", "2 : 1|1 : 3|1 : 1", "", "平行線截比例線段，比例相同。"),
    Q("fill", "D、E 是 AB、AC 的中點，BC = 10，DE = ?", "5", "", "", "中點連線等於第三邊的一半。"),
    Q("mc", "三角形兩邊中點的連線，和第三邊的關係是？", "平行且等於第三邊的一半", "垂直於第三邊|等於第三邊|平行且等於第三邊的兩倍", "", "這叫三角形兩邊中點連線性質。"),
    Q("fill", "x : 6 = 4 : 3，x = ?", "8", "", "", "內項乘積等於外項乘積：3x = 24。"),
])
level("ma-14", 2, [
    Q("mc", "下列哪一個不是三角形相似的判別性質？", "SSA", "AA|SAS|SSS", "", "相似的判別有 AA、SAS、SSS。"),
    Q("mc", "兩個三角形有兩組角對應相等，則它們？", "相似", "全等|面積相等|周長相等", "", "AA 相似。"),
    Q("fill", "兩相似三角形邊長比 2 : 3，小三角形一邊 6，對應大三角形的邊是？", "9", "", "", "6 × 3 ÷ 2 = 9。"),
    Q("fill", "兩相似三角形邊長比 1 : 3，面積比是 1 : ?", "9", "", "", "面積比是邊長比的平方。"),
    Q("fill", "兩相似三角形邊長比 2 : 5，周長比是 2 : ?", "5", "", "", "周長比等於邊長比。"),
])
level("ma-14", 3, [
    Q("fill", "身高 1.5 公尺的人影長 2 公尺，同時旗桿影長 12 公尺，旗桿高幾公尺？", "9", "", "", "1.5 : 2 = 旗桿 : 12，旗桿 = 9。"),
    Q("fill", "地圖比例尺 1 : 50000，圖上 4 公分，實際是幾公里？", "2", "", "", "4 × 50000 = 200000 公分 = 2 公里。"),
    Q("fill", "放大 3 倍影印，原本 5 公分的線段變成幾公分？", "15", "", "", "5 × 3 = 15。"),
    Q("fill", "正方形邊長變成 2 倍，面積變成原來的幾倍？", "4", "", "", "面積比是邊長比的平方：2² = 4。"),
    Q("mc", "下列哪一種圖形，任兩個一定相似？", "正方形", "長方形|菱形|直角三角形", "", "正方形的角都是 90°，邊長比例也固定。"),
])

unit("ma", "ma-15", "圓", "國中三年級", ["圓的基本性質", "圓心角與圓周角", "切線"])
level("ma-15", 1, [
    Q("fill", "圓的半徑 5，直徑是？", "10", "", "", "直徑 = 半徑 × 2。"),
    Q("fill", "圓心到弦的距離 3，半徑 5，弦長是？", "8", "", "", "半弦長 = 4（3、4、5 直角三角形），弦長 8。"),
    Q("mc", "弦的垂直平分線一定通過？", "圓心", "弦的端點|切點|圓外一點", "", "弦的垂直平分線必過圓心。"),
    Q("mc", "圓上任兩點連成的線段叫做？", "弦", "弧|半徑|切線", "", "連接圓上兩點的線段是弦。"),
    Q("mc", "一個圓的對稱軸有幾條？", "無限多條", "1 條|2 條|4 條", "", "每一條直徑所在的直線都是對稱軸。"),
])
level("ma-15", 2, [
    Q("fill", "圓心角 80°，同弧所對的圓周角是幾度？", "40", "", "", "圓周角是圓心角的一半。"),
    Q("fill", "圓周角 35°，同弧所對的圓心角是幾度？", "70", "", "", "圓心角是圓周角的兩倍。"),
    Q("fill", "直徑所對的圓周角是幾度？", "90", "", "", "半圓所對的圓周角是直角。"),
    Q("fill", "圓內接四邊形一個內角 110°，它的對角是幾度？", "70", "", "", "圓內接四邊形對角互補：180 − 110 = 70。"),
    Q("mc", "同一弧所對的圓周角？", "都相等", "都不相等|和圓心角相等|都是 90°", "", "同弧所對的圓周角都相等。"),
])
level("ma-15", 3, [
    Q("fill", "切線和過切點的半徑夾角是幾度？", "90", "", "", "切線垂直於過切點的半徑。"),
    Q("fill", "圓外一點 P 畫兩條切線，切線段 PA = 7，PB = ?", "7", "", "", "圓外一點到圓的兩切線段等長。"),
    Q("fill", "半徑 3，圓心到直線距離 5，直線和圓有幾個交點？", "0", "", "", "距離大於半徑，直線和圓不相交。"),
    Q("fill", "半徑 6，圓外一點到圓心 10，切線段長是？", "8", "", "", "切線、半徑、連心線組成直角三角形：6、8、10。"),
    Q("mc", "圓心到直線的距離等於半徑時，直線和圓？", "相切", "相交於兩點|不相交|重合", "", "距離等於半徑時只有一個交點，叫做相切。"),
])

unit("ma", "ma-16", "二次函數", "國中三年級", ["認識二次函數", "圖形與頂點", "最大值與最小值"])
level("ma-16", 1, [
    Q("mc", "下列哪一個是二次函數？", "y = 2x² + 1", "y = 3x + 1|y = 5|y = x³", "", "x 的最高次數是 2。"),
    Q("fill", "y = x² + 3，x = 2 時 y = ?", "7", "", "", "4 + 3 = 7。"),
    Q("fill", "y = 2x² − 1，x = −3 時 y = ?", "17", "", "", "2 × 9 − 1 = 17。"),
    Q("fill", "y = −x² + 4，x = 0 時 y = ?", "4", "", "", "0 + 4 = 4。"),
    Q("mc", "二次函數的圖形叫做？", "拋物線", "直線|圓|雙曲線", "", "二次函數的圖形是拋物線。"),
])
level("ma-16", 2, [
    Q("mc", "y = x² 的頂點是？", "(0, 0)", "(1, 1)|(0, 1)|(1, 0)", "", "y = x² 的頂點在原點。"),
    Q("mc", "y = (x − 2)² + 3 的頂點是？", "(2, 3)", "(−2, 3)|(2, −3)|(3, 2)", "", "y = a(x − h)² + k 的頂點是 (h, k)。"),
    Q("mc", "y = −2x² 的開口方向？", "向下", "向上|向左|向右", "", "x² 前面是負數，開口向下。"),
    Q("mc", "y = (x + 1)² − 4 的對稱軸是？", "x = −1", "x = 1|x = −4|y = −4", "", "x + 1 = 0，對稱軸是 x = −1。"),
    Q("fill", "y = 3(x − 5)² + 1 的對稱軸是 x = ?", "5", "", "", "對稱軸是 x = 5。"),
])
level("ma-16", 3, [
    Q("fill", "y = (x − 1)² + 2 的最小值是？", "2", "", "", "開口向上，頂點 (1, 2) 是最低點。"),
    Q("fill", "y = −(x + 3)² + 6 的最大值是？", "6", "", "", "開口向下，頂點 (−3, 6) 是最高點。"),
    Q("mc", "y = 2x² + 5 有最大值還是最小值？", "最小值", "最大值|兩者都有|兩者都沒有", "", "開口向上的拋物線有最小值。"),
    Q("fill", "y = x² − 4x + 7 的最小值是？", "3", "", "", "配方：y = (x − 2)² + 3，最小值 3。"),
    Q("fill", "y = −x² + 2x 的最大值是？", "1", "", "", "配方：y = −(x − 1)² + 1，最大值 1。"),
])

unit("ma", "ma-17", "統計與機率", "國中三年級", ["平均數與中位數", "四分位數與盒狀圖", "機率"])
level("ma-17", 1, [
    Q("fill", "3, 5, 7, 9, 11 的平均數是？", "7", "", "", "(3 + 5 + 7 + 9 + 11) ÷ 5 = 7。"),
    Q("fill", "2, 8, 4, 6, 9 的中位數是？", "6", "", "", "先排好：2, 4, 6, 8, 9，中間是 6。"),
    Q("fill", "1, 3, 3, 5, 3, 7 的眾數是？", "3", "", "", "3 出現最多次。"),
    Q("fill", "4, 9, 2, 10, 5 的全距是？", "8", "", "", "最大減最小：10 − 2 = 8。"),
    Q("mc", "資料中有一個特別大的數，最不受影響的統計量是？", "中位數", "平均數|全距|總和", "", "中位數只看中間的位置，不怕極端值。"),
])
level("ma-17", 2, [
    Q("fill", "1, 2, 3, 4, 5, 6, 7 的第一四分位數 Q1 是？", "2", "", "", "中位數 4 左邊是 1, 2, 3，中間是 2。"),
    Q("fill", "1, 2, 3, 4, 5, 6, 7 的第三四分位數 Q3 是？", "6", "", "", "中位數 4 右邊是 5, 6, 7，中間是 6。"),
    Q("fill", "Q1 = 20、Q3 = 35，四分位距是？", "15", "", "", "四分位距 = Q3 − Q1 = 15。"),
    Q("mc", "盒狀圖中，盒子裡的那條線代表？", "中位數", "平均數|最大值|眾數", "", "盒子中間的線是中位數（Q2）。"),
    Q("mc", "盒狀圖用到哪五個數？", "最小值、Q1、中位數、Q3、最大值", "平均數、眾數、中位數、全距、總和|最小值、Q1、平均數、Q3、最大值|Q1、Q2、Q3、Q4、Q5", "", "盒狀圖叫五數綜合。"),
])
level("ma-17", 3, [
    Q("fill", "擲一顆公正骰子，出現偶數的機率是？", "1/2", "", "", "偶數有 2、4、6，共 3 種，3/6 = 1/2。"),
    Q("fill", "擲一顆公正骰子，出現 6 的機率是？", "1/6", "", "", "6 種結果中只有 1 種。"),
    Q("fill", "袋中 3 顆紅球、2 顆白球，抽到白球的機率是？", "2/5", "", "", "白球 2 顆，共 5 顆。"),
    Q("fill", "丟兩枚公正硬幣，兩枚都是正面的機率是？", "1/4", "", "", "正正、正反、反正、反反，4 種中有 1 種。"),
    Q("mc", "一定會發生的事件，機率是？", "1", "0|1/2|100", "", "機率在 0 到 1 之間，一定發生是 1。"),
])

# ================= 自然／理化 =================
unit("sc", "sc-9", "消化與循環", "國中一年級", ["養分與酵素", "消化系統", "循環系統"])
level("sc-9", 1, [
    Q("mc", "下列何者是人體主要的能量來源？", "醣類", "維生素|礦物質|水", "", "米飯、麵包裡的醣類是主要能量來源。"),
    Q("mc", "酵素的主要成分是？", "蛋白質", "脂質|醣類|礦物質", "", "大部分的酵素是蛋白質。"),
    Q("mc", "澱粉遇到碘液會變成什麼顏色？", "藍黑色", "紅色|黃色|白色", "", "碘液可以用來檢驗澱粉。"),
    Q("mc", "酵素的活性最容易受什麼影響？", "溫度與酸鹼度", "光線與聲音|重量與體積|顏色與形狀", "", "溫度太高或酸鹼不對，酵素就會失去作用。"),
    Q("match", "把養分和功用配成一對", "", "", "醣類=主要能量來源|蛋白質=構成身體與酵素|脂質=儲存能量|維生素=調節生理作用", "均衡飲食，各種養分都需要。"),
])
level("sc-9", 2, [
    Q("mc", "食物消化與吸收最主要的器官是？", "小腸", "胃|大腸|食道", "", "小腸很長，有絨毛，吸收面積很大。"),
    Q("mc", "唾液中的酵素主要分解什麼？", "澱粉", "蛋白質|脂肪|維生素", "", "飯嚼久了會變甜，就是澱粉被分解。"),
    Q("mc", "胃液主要開始分解哪一種養分？", "蛋白質", "澱粉|脂質|纖維素", "", "胃蛋白酶在酸性環境下分解蛋白質。"),
    Q("mc", "膽汁的作用是？", "乳化脂肪", "分解澱粉|分解蛋白質|吸收水分", "", "膽汁不含酵素，幫助脂肪變成小油滴。"),
    Q("mc", "大腸的主要功能是？", "吸收水分", "分解蛋白質|分泌膽汁|消化澱粉", "", "大腸吸收水分，剩下的形成糞便。"),
])
level("sc-9", 3, [
    Q("mc", "把血液送往全身的心臟腔室是？", "左心室", "右心室|左心房|右心房", "", "左心室的肌肉最厚，把血送到全身。"),
    Q("mc", "把血液送離心臟的血管叫做？", "動脈", "靜脈|微血管|淋巴管", "", "動脈離心，靜脈回心。"),
    Q("mc", "負責運送氧氣的血球是？", "紅血球", "白血球|血小板|血漿", "", "紅血球裡的血紅素可以和氧結合。"),
    Q("mc", "物質交換主要發生在哪一種血管？", "微血管", "動脈|靜脈|主動脈", "", "微血管管壁很薄，物質容易進出。"),
    Q("match", "把血液成分和功能配成一對", "", "", "紅血球=運送氧氣|白血球=抵抗病菌|血小板=幫助凝血|血漿=運送養分和廢物", "血液就像身體裡的運輸系統。"),
])

unit("sc", "sc-10", "生殖與遺傳", "國中一年級", ["細胞分裂與生殖", "遺傳與基因", "顯性與隱性"])
level("sc-10", 1, [
    Q("mc", "人體的體細胞有幾條染色體？", "46 條", "23 條|48 條|92 條", "", "人類體細胞有 23 對、共 46 條染色體。"),
    Q("mc", "人類的精子或卵細胞中有幾條染色體？", "23 條", "46 條|12 條|92 條", "", "經過減數分裂，染色體數目減半。"),
    Q("mc", "產生精子和卵的細胞分裂是？", "減數分裂", "有絲分裂|出芽生殖|斷裂生殖", "", "減數分裂讓配子的染色體減半。"),
    Q("mc", "下列哪一種是無性生殖？", "馬鈴薯用塊莖繁殖", "青蛙產卵受精|人類懷孕生子|植物開花結果", "", "不經過精卵結合的生殖是無性生殖。"),
    Q("mc", "無性生殖產生的子代，和親代的遺傳特徵？", "完全相同", "完全不同|一半相同|隨機", "", "無性生殖的子代和親代基因相同。"),
])
level("sc-10", 2, [
    Q("mc", "基因位在細胞的哪個構造上？", "染色體", "細胞膜|細胞壁|液胞", "", "基因在細胞核的染色體上。"),
    Q("mc", "決定人類性別的是哪一對染色體？", "性染色體", "第一對染色體|體染色體|葉綠體", "", "第 23 對是性染色體。"),
    Q("mc", "男生的性染色體組成是？", "XY", "XX|YY|X", "", "男生 XY，女生 XX。"),
    Q("mc", "孟德爾用來做遺傳實驗的植物是？", "豌豆", "玉米|稻子|向日葵", "", "孟德爾用豌豆發現了遺傳法則。"),
    Q("mc", "生男生女的機率大約是？", "各 1/2", "男 1/4|女 3/4|男 2/3", "", "精子帶 X 或 Y 的機率各一半。"),
])
level("sc-10", 3, [
    Q("mc", "A 是顯性、a 是隱性，基因型 Aa 表現出？", "顯性性狀", "隱性性狀|兩種都有|都不表現", "", "只要有一個顯性基因，就表現顯性性狀。"),
    Q("mc", "Aa × Aa，子代表現隱性性狀的機率是？", "1/4", "1/2|3/4|0", "", "子代 AA : Aa : aa = 1 : 2 : 1，只有 aa 表現隱性。"),
    Q("mc", "Aa × aa，子代是 Aa 的機率是？", "1/2", "1/4|3/4|1", "", "子代 Aa 和 aa 各一半。"),
    Q("mc", "AA × aa，子代全部是？", "Aa", "AA|aa|一半 AA 一半 aa", "", "一個來自父方 A，一個來自母方 a。"),
    Q("match", "把基因型和說明配成一對", "", "", "AA=顯性純種|Aa=雜種，表現顯性|aa=隱性純種|基因型=控制性狀的基因組合", "大寫代表顯性，小寫代表隱性。"),
])

unit("sc", "sc-11", "分類、演化與生態", "國中一年級", ["生物分類", "生物間的關係", "生態系"])
level("sc-11", 1, [
    Q("mc", "生物分類最基本的單位是？", "種", "界|門|屬", "", "界門綱目科屬種，「種」是最基本的單位。"),
    Q("mc", "學名使用哪一種命名法？", "二名法", "三名法|單名法|俗名法", "", "學名＝屬名＋種小名，是林奈提出的二名法。"),
    Q("mc", "鯨魚屬於哪一類動物？", "哺乳類", "魚類|兩生類|爬蟲類", "", "鯨魚用肺呼吸、胎生哺乳。"),
    Q("mc", "蝙蝠屬於哪一類動物？", "哺乳類", "鳥類|昆蟲|爬蟲類", "", "蝙蝠有毛、胎生哺乳，是會飛的哺乳類。"),
    Q("match", "把動物類別和特徵配成一對", "", "", "昆蟲=六隻腳、身體分三部分|蜘蛛=八隻腳|鳥類=身上有羽毛|兩生類=幼體用鰓、成體用肺", "看特徵就能分辨動物的類別。"),
])
level("sc-11", 2, [
    Q("mc", "同一地區、同一種生物的全部個體叫做？", "族群", "群集|生態系|生物圈", "", "例如一座池塘裡所有的吳郭魚。"),
    Q("mc", "同一地區所有族群的總和叫做？", "群集", "族群|個體|物種", "", "群集包含所有不同種的生物。"),
    Q("mc", "獅子吃斑馬，兩者的關係是？", "掠食", "共生|寄生|競爭", "", "一方捕食另一方，是掠食。"),
    Q("mc", "蛔蟲住在人體腸道吸取養分，這是？", "寄生", "互利共生|掠食|片利共生", "", "一方得利、一方受害，是寄生。"),
    Q("mc", "螞蟻保護蚜蟲、吃蚜蟲分泌的蜜露，這是？", "互利共生", "寄生|競爭|掠食", "", "雙方都得到好處，是互利共生。"),
])
level("sc-11", 3, [
    Q("mc", "生態系中，能自己製造養分的是？", "生產者", "消費者|分解者|清除者", "", "綠色植物行光合作用，是生產者。"),
    Q("mc", "細菌和真菌在生態系中扮演？", "分解者", "生產者|初級消費者|頂級消費者", "", "分解者把生物遺體分解，讓物質回到環境。"),
    Q("mc", "食物鏈「草 → 兔 → 狐狸」中，初級消費者是？", "兔", "草|狐狸|細菌", "", "直接吃生產者的是初級消費者。"),
    Q("mc", "能量在食物鏈中往上傳遞時，會？", "越來越少", "越來越多|不變|先增後減", "", "每一層都會消耗能量，所以越往上越少。"),
    Q("mc", "提出「天擇說」解釋生物演化的是？", "達爾文", "孟德爾|牛頓|虎克", "", "達爾文搭小獵犬號航行，提出天擇說。"),
])

unit("sc", "sc-12", "原子與化學反應", "國中二年級", ["元素與化合物", "原子與分子", "化學反應"])
level("sc-12", 1, [
    Q("mc", "下列何者是元素？", "氧氣", "水|二氧化碳|食鹽", "", "氧氣只由氧一種元素組成。"),
    Q("mc", "下列何者是化合物？", "水", "鐵|氧氣|金", "", "水由氫和氧兩種元素組成。"),
    Q("mc", "下列何者是混合物？", "空氣", "純水|氧氣|二氧化碳", "", "空氣是氮氣、氧氣等多種物質混合而成。"),
    Q("match", "把元素符號和名稱配成一對", "", "", "H=氫|O=氧|C=碳|Na=鈉", "元素符號第一個字母大寫。"),
    Q("match", "把元素符號和名稱配成一對", "", "", "Fe=鐵|Cu=銅|N=氮|Ca=鈣", "Fe、Cu 來自拉丁文。"),
])
level("sc-12", 2, [
    Q("mc", "原子核由哪兩種粒子組成？", "質子和中子", "質子和電子|中子和電子|電子和離子", "", "電子在原子核外面。"),
    Q("mc", "帶負電的粒子是？", "電子", "質子|中子|原子核", "", "質子帶正電，中子不帶電，電子帶負電。"),
    Q("mc", "原子序等於原子中的什麼數目？", "質子數", "中子數|質量數|分子數", "", "原子序＝質子數。"),
    Q("fill", "一個水分子（H₂O）有幾個原子？", "3", "", "", "2 個氫原子＋1 個氧原子。"),
    Q("fill", "一個二氧化碳分子（CO₂）有幾個氧原子？", "2", "", "", "O 右下角的 2 代表 2 個氧原子。"),
])
level("sc-12", 3, [
    Q("mc", "化學反應前後，什麼一定不變？", "總質量", "分子種類|物質顏色|物質狀態", "", "質量守恆定律：反應前後總質量相同。"),
    Q("mc", "下列哪一個是化學變化？", "鐵生鏽", "冰融化|水沸騰|糖溶於水", "", "鐵生鏽產生新物質，是化學變化。"),
    Q("fill", "10 公克的鎂和 X 公克的氧完全反應，生成 16 公克氧化鎂。X = ?", "6", "", "", "質量守恆：16 − 10 = 6。"),
    Q("mc", "2H₂ + O₂ → 2H₂O 中，H₂O 前面的 2 叫做？", "係數", "原子量|下標|價數", "", "化學式前面的數字是係數，表示分子數。"),
    Q("mc", "燃燒需要可燃物、助燃物和什麼？", "溫度達到燃點", "二氧化碳|水|氮氣", "", "燃燒三要素：可燃物、助燃物、燃點。"),
])

unit("sc", "sc-13", "功與能量", "國中三年級", ["功與功率", "動能與位能", "簡單機械"])
level("sc-13", 1, [
    Q("fill", "用 10 牛頓的力，沿力的方向推物體移動 3 公尺，作功幾焦耳？", "30", "", "", "功 = 力 × 位移 = 10 × 3 = 30。"),
    Q("fill", "100 焦耳的功在 5 秒內完成，功率是幾瓦？", "20", "", "", "功率 = 功 ÷ 時間 = 100 ÷ 5 = 20。"),
    Q("mc", "提著書包水平走路，手對書包作的功是？", "0", "很大|等於書包重量|無法判斷", "", "手的力向上，移動方向水平，兩者垂直，作功為 0。"),
    Q("mc", "功的單位是？", "焦耳", "牛頓|瓦特|公斤", "", "1 焦耳＝1 牛頓 × 1 公尺。"),
    Q("mc", "功率的單位是？", "瓦特", "焦耳|牛頓|帕", "", "1 瓦特＝每秒作功 1 焦耳。"),
])
level("sc-13", 2, [
    Q("mc", "物體的速度變成 2 倍，動能變成幾倍？", "4 倍", "2 倍|8 倍|不變", "", "動能 = ½mv²，和速度的平方成正比。"),
    Q("fill", "質量 2 公斤的物體以每秒 3 公尺運動，動能是幾焦耳？", "9", "", "", "½ × 2 × 3² = 9。"),
    Q("fill", "質量 1 公斤的物體在 5 公尺高處，重力位能約幾焦耳？（g = 10）", "50", "", "", "位能 = mgh = 1 × 10 × 5 = 50。"),
    Q("mc", "球從高處自由落下（不計空氣阻力），什麼不變？", "力學能（動能＋位能）", "動能|位能|速度", "", "位能變成動能，總和不變，叫做力學能守恆。"),
    Q("mc", "拉開的弓具有哪一種能量？", "彈力位能", "動能|熱能|化學能", "", "物體被拉長或壓縮，會儲存彈力位能。"),
])
level("sc-13", 3, [
    Q("mc", "槓桿原理是？", "施力 × 施力臂 = 抗力 × 抗力臂", "施力 + 施力臂 = 抗力 + 抗力臂|施力 = 抗力|施力臂 = 抗力臂", "", "槓桿平衡時，兩邊的力矩相等。"),
    Q("fill", "抗力 60 牛頓、抗力臂 1 公尺，施力臂 3 公尺，需要施力幾牛頓？", "20", "", "", "施力 × 3 = 60 × 1，施力 = 20。"),
    Q("mc", "定滑輪的作用是？", "改變施力方向", "省一半的力|省時間|增加抗力", "", "定滑輪不省力，但可以改變施力方向。"),
    Q("mc", "動滑輪（不計摩擦與滑輪重）可以？", "省一半的力", "改變施力方向|省功|費力", "", "動滑輪省力一半，但繩子要拉兩倍長。"),
    Q("mc", "使用任何簡單機械都不能省什麼？", "功", "力|距離|時間", "", "省力就費距離，功不會減少。"),
])
