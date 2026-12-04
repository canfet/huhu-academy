# 英文：每個單元加到 5 關（第 4、5 關），17 個單元、170 題
# 由 make_content.py 匯入，使用 more() / Q()。

more("en-1", ["水果與飲料", "動物的特徵"], [
    Q("mc", "這是什麼？", "grape", "orange|lemon|peach", "", "grape 是「葡萄」，複數 grapes。", "emoji:🍇"),
    Q("listen", "聽聽看，選出正確的圖", "🍊", "🍇|🍉|🍓", "orange", "orange 是「柳橙」，也是「橘色」。"),
    Q("spell", "拼出「果汁」", "JUICE", "", "AO", "juice 是果汁。", "emoji:🧃"),
    Q("mc", "「水」的英文是？", "water", "milk|tea|soda", "", "water 是水。"),
    Q("match", "把英文和中文配成一對", "", "", "watermelon=西瓜|strawberry=草莓|tea=茶|cake=蛋糕", "這些都是常見的食物和飲料。"),
], [
    Q("mc", "A giraffe has a ___ neck.", "long", "short|small|red", "", "長頸鹿有長長的脖子。", "emoji:🦒"),
    Q("mc", "Which animal lives in the sea?", "whale", "lion|horse|rabbit", "", "whale（鯨魚）住在海裡。"),
    Q("listen", "聽聽看，選出正確的動物", "🐼", "🐯|🐻|🐒", "panda", "panda 是貓熊。"),
    Q("spell", "拼出「熊」", "BEAR", "", "OI", "bear 是熊。", "emoji:🐻"),
    Q("match", "把英文和中文配成一對", "", "", "long=長的|short=短的|big=大的|small=小的", "An elephant has a long nose. 大象有長長的鼻子。"),
])

more("en-2", ["大的數字", "月份"], [
    Q("mc", "thirty 是數字幾？", "30", "13|3|33", "", "thirty 是 30，thirteen 才是 13。"),
    Q("listen", "聽聽看，選出正確的數字", "15", "50|5|51", "fifteen", "fifteen 是 15，fifty 是 50。"),
    Q("spell", "拼出數字 11", "ELEVEN", "", "TA", "eleven 是 11。"),
    Q("mc", "ten + ten = ?", "twenty", "twelve|thirty|eleven", "", "10 + 10 = 20，twenty。"),
    Q("match", "把英文和數字配成一對", "", "", "forty=40|fifty=50|sixty=60|one hundred=100", "注意 forty 沒有 u。"),
], [
    Q("mc", "一年的第一個月是？", "January", "June|March|December", "", "January 是一月。"),
    Q("listen", "聽聽看，選出正確的月份", "八月", "四月|十月|六月", "August", "August 是八月。"),
    Q("mc", "How many months are there in a year?", "twelve", "ten|seven|thirty", "", "一年有 12 個月。"),
    Q("spell", "拼出「五月」", "MAY", "", "EO", "May 是五月，月份的第一個字母要大寫。"),
    Q("match", "把月份配成一對", "", "", "March=三月|July=七月|October=十月|December=十二月", "月份的英文開頭都要大寫。"),
])

more("en-3", ["家裡的地方", "職業"], [
    Q("mc", "We cook in the ___.", "kitchen", "bedroom|bathroom|garden", "", "kitchen 是廚房。"),
    Q("mc", "We sleep in the ___.", "bedroom", "kitchen|living room|garage", "", "bedroom 是臥室。"),
    Q("listen", "聽聽看，選出正確的圖", "🛋️", "🛏️|🚪|🪟", "sofa", "sofa 是沙發。"),
    Q("spell", "拼出「門」", "DOOR", "", "AE", "door 是門，有兩個 o。", "emoji:🚪"),
    Q("match", "把英文和中文配成一對", "", "", "window=窗戶|bed=床|table=桌子|lamp=檯燈", "這些都是家裡常見的東西。"),
], [
    Q("mc", "A ___ helps sick people.", "doctor", "farmer|cook|driver", "", "doctor（醫生）照顧生病的人。"),
    Q("mc", "A ___ cooks food in a restaurant.", "cook", "nurse|police officer|singer", "", "cook 當名詞是「廚師」。"),
    Q("listen", "聽聽看，選出正確的人", "👨‍🌾", "👮|👩‍⚕️|👨‍🍳", "farmer", "farmer 是農夫。"),
    Q("spell", "拼出「護士」", "NURSE", "", "AI", "nurse 是護士。", "emoji:👩‍⚕️"),
    Q("match", "把職業配成一對", "", "", "police officer=警察|firefighter=消防員|driver=司機|singer=歌手", "What do you want to be? 你想當什麼？"),
])

more("en-4", ["現在式的否定與問句", "過去式的否定與問句"], [
    Q("mc", "I ___ like carrots.", "don't", "doesn't|am not|isn't", "", "I 的否定用 don't＋原形動詞。"),
    Q("mc", "She ___ eat meat.", "doesn't", "don't|isn't|not", "", "第三人稱單數的否定用 doesn't。"),
    Q("mc", "___ they play soccer after school?", "Do", "Does|Are|Is", "", "They 的問句用 Do 開頭。"),
    Q("mc", "Does your dad cook? — Yes, he ___.", "does", "do|is|cooks", "", "用 Does 問，就用 does 回答。"),
    Q("mc", "My brother ___ TV every night.（watch）", "watches", "watch|watchs|watching", "", "watch 字尾是 ch，第三人稱單數加 es。"),
], [
    Q("mc", "___ you go to the zoo last Sunday?", "Did", "Do|Are|Were", "", "過去式問句用 Did 開頭。"),
    Q("mc", "She didn't ___ her homework.", "do", "did|does|doing", "", "didn't 後面接原形動詞。"),
    Q("mc", "Did they see the movie? — No, they ___.", "didn't", "don't|weren't|aren't", "", "用 Did 問，否定回答用 didn't。"),
    Q("mc", "Where ___ you yesterday?", "were", "are|did|was", "", "yesterday 是過去，you 搭配 were。"),
    Q("match", "配對動詞和它的過去式", "", "", "drink=drank|come=came|run=ran|sit=sat", "這些都是不規則動詞。"),
])

more("en-5", ["氣溫與天氣", "四季的活動"], [
    Q("mc", "It's 35°C today. It's very ___.", "hot", "cold|cool|snowy", "", "35 度很熱，hot。"),
    Q("mc", "It's 5°C. It's ___.", "cold", "hot|warm|sunny", "", "5 度很冷，cold。"),
    Q("listen", "聽聽看，選出正確的天氣", "⛈️", "☀️|🌈|🌤️", "stormy", "stormy 是「暴風雨的」。"),
    Q("spell", "拼出「颳風的」", "WINDY", "", "OA", "wind 是風，windy 是颳風的。", "emoji:💨"),
    Q("mc", "How's the weather in Taipei? — It's ___.", "cloudy", "a cloud|clouds|cloud", "", "說天氣用形容詞 cloudy。"),
], [
    Q("mc", "We often go swimming in ___.", "summer", "winter|December|snow", "", "夏天常常去游泳。"),
    Q("mc", "Leaves turn red and yellow in ___.", "fall", "spring|summer|winter", "", "秋天葉子會變紅變黃。"),
    Q("listen", "聽聽看，選出正確的圖", "⛄", "🏖️|🌸|🍂", "We make a snowman in winter.", "snowman 是雪人。"),
    Q("mc", "Flowers bloom in ___.", "spring", "fall|winter|night", "", "春天花開。"),
    Q("match", "把活動配成一對", "", "", "fly a kite=放風箏|go swimming=去游泳|go hiking=去健行|make a snowman=堆雪人", "What do you like to do in summer?"),
])

more("en-6", ["五官與身體", "保持健康"], [
    Q("mc", "We hear with our ___.", "ears", "eyes|hands|feet", "", "我們用耳朵聽。"),
    Q("mc", "We smell with our ___.", "nose", "mouth|ears|legs", "", "我們用鼻子聞。"),
    Q("listen", "聽聽看，選出正確的圖", "👄", "👃|👂|👀", "mouth", "mouth 是嘴巴。"),
    Q("spell", "拼出「牙齒」（複數）", "TEETH", "", "OA", "一顆牙是 tooth，很多顆是 teeth。", "emoji:🦷"),
    Q("match", "把英文和中文配成一對", "", "", "hair=頭髮|neck=脖子|shoulder=肩膀|knee=膝蓋", "Head, shoulders, knees and toes!"),
], [
    Q("mc", "To stay healthy, you should ___.", "exercise every day", "eat lots of candy|sleep very late|watch TV all day", "", "每天運動才健康。"),
    Q("mc", "You shouldn't ___ too much junk food.", "eat", "eats|eating|ate", "", "shouldn't 後面接原形動詞。"),
    Q("mc", "Brush your ___ after meals.", "teeth", "hairs|ears|nose", "", "飯後要刷牙。"),
    Q("listen", "聽聽看，選出正確的圖", "🏃", "🛌|📺|🍔", "I go jogging every morning.", "jog 是慢跑。"),
    Q("match", "把英文和中文配成一對", "", "", "vegetables=蔬菜|exercise=運動|sleep=睡覺|fruit=水果", "多吃蔬果、多運動、早點睡。"),
])

more("en-7", ["時間與頻率", "問答綜合"], [
    Q("mc", "___ time do you get up? — At six.", "What", "Where|Who|Which", "", "What time 問幾點。"),
    Q("mc", "How often do you exercise? — ___", "Three times a week.", "At seven o'clock.|By bus.|For two hours.", "", "How often 問頻率（多常）。"),
    Q("mc", "How long is the movie? — ___", "About two hours.", "At eight.|Every day.|In the park.", "", "How long 問時間有多長。"),
    Q("mc", "___ do you like better, cats or dogs?", "Which", "What|Who|Where", "", "在幾個選項中挑一個，用 Which。"),
    Q("match", "把英文和中文配成一對", "", "", "once=一次|twice=兩次|never=從不|sometimes=有時候", "回答 How often 常用這些字。"),
], [
    Q("mc", "A: ___ is the bank?　B: It's on Park Road.", "Where", "When|Who|Why", "", "回答是地點，用 Where 問。"),
    Q("mc", "A: How old is your sister?　B: ___", "She's ten.", "She's fine.|She's tall.|She's a student.", "", "How old 問年紀。"),
    Q("mc", "A: Whose shoes are these?　B: ___", "They're Tom's.", "They're red.|They're cheap.|They're new.", "", "Whose 問「誰的」。"),
    Q("mc", "A: Why do you like summer?　B: ___", "Because I can swim.", "In July.|With my friends.|At the beach.", "", "Why 問原因，用 Because 回答。"),
    Q("mc", "「What does he do?」問的是？", "他的職業", "他現在在做什麼|他住在哪裡|他幾歲", "", "What does he do? 問職業；What is he doing? 才是問現在在做什麼。"),
])

more("en-8", ["as…as 與比較", "be going to"], [
    Q("mc", "Amy is as tall ___ Jenny.", "as", "than|so|more", "", "as＋形容詞＋as 表示「和…一樣」。"),
    Q("mc", "My bag is not as heavy as ___.", "yours", "you|your|you're", "", "比較的是包包，用 yours（你的包包）。"),
    Q("mc", "Which is ___, a car or a bike?", "faster", "fast|fastest|more fast", "", "兩個比較用比較級。"),
    Q("mc", "This test is ___ than the last one.", "easier", "easyer|more easy|easiest", "", "子音＋y 結尾，改 y 為 i 加 er。"),
    Q("match", "配對形容詞和它的比較級", "", "", "fast=faster|easy=easier|thin=thinner|beautiful=more beautiful", "長的形容詞前面加 more。"),
], [
    Q("mc", "Look at the dark clouds! It ___ rain.", "is going to", "going to|will to|is go to", "", "看到徵兆預測會發生，用 be going to。"),
    Q("mc", "What are you going to ___ this weekend?", "do", "does|doing|did", "", "be going to 後面接原形動詞。"),
    Q("mc", "We ___ going to visit Tainan.", "are", "is|am|be", "", "We 搭配 are。"),
    Q("mc", "下列哪一個時間詞常和未來式一起出現？", "tomorrow", "yesterday|last week|two days ago", "", "tomorrow（明天）是未來。"),
    Q("match", "把英文和中文配成一對", "", "", "tomorrow=明天|next week=下週|tonight=今晚|soon=很快", "這些時間詞常搭配未來式。"),
])

more("en-9", ["this、that、these、those", "There is / There are"], [
    Q("mc", "___ is my pencil.（這）", "This", "These|Those|They", "", "單數、近的用 this。"),
    Q("mc", "___ are my shoes.（那些）", "Those", "That|This|It", "", "複數、遠的用 those。"),
    Q("mc", "Are these your books? — Yes, ___ are.", "they", "these|it|those", "", "回答時 these 改成 they。"),
    Q("mc", "What's that? — ___ a bird.", "It's", "They're|These are|Those are", "", "回答 that 用 it。"),
    Q("match", "把英文和中文配成一對", "", "", "this=這個|that=那個|these=這些|those=那些", "this、that 是單數；these、those 是複數。"),
], [
    Q("mc", "There ___ a cat under the chair.", "is", "are|am|be", "", "a cat 是單數，用 There is。"),
    Q("mc", "There ___ three apples on the table.", "are", "is|am|be", "", "three apples 是複數，用 There are。"),
    Q("mc", "___ there any milk in the fridge?", "Is", "Are|Do|Does", "", "milk 不可數，用 Is there。"),
    Q("mc", "How many students are there in your class? — There ___ thirty.", "are", "is|have|has", "", "thirty 是複數。"),
    Q("mc", "There is ___ egg in the box.", "an", "a|two|many", "", "egg 是母音開頭，用 an。"),
])

more("en-10", ["進行式問答", "ing 拼字練習"], [
    Q("mc", "What is Tom doing? — He ___.", "is reading", "reads|read|are reading", "", "問現在在做什麼，用現在進行式回答。"),
    Q("mc", "___ they eating lunch now?", "Are", "Is|Do|Does", "", "They 搭配 are。"),
    Q("mc", "Are you listening to me? — Yes, I ___.", "am", "do|are|is", "", "用 I am 回答。"),
    Q("mc", "Where is Mom? — She ___ in the garden.", "is working", "works|work|working", "", "她正在花園工作。"),
    Q("listen", "聽聽看，選出正確的動作", "💃", "🏊|🚴|🧘", "They are dancing.", "dancing 是跳舞。"),
], [
    Q("spell", "拼出 sit 的 -ing 形", "SITTING", "", "TE", "sit 要重複 t 再加 ing。", "emoji:🪑"),
    Q("spell", "拼出 dance 的 -ing 形", "DANCING", "", "EO", "dance 去 e 加 ing。", "emoji:💃"),
    Q("mc", "study 的 -ing 形是？", "studying", "studing|studiing|studyng", "", "y 結尾直接加 ing。"),
    Q("mc", "die（死亡）的 -ing 形是？", "dying", "dieing|diing|dyeing", "", "ie 結尾改成 y 再加 ing。"),
    Q("match", "配對動詞和它的 -ing 形", "", "", "cut=cutting|ride=riding|play=playing|get=getting", "記住三種規則：直接加、去 e、重複字尾。"),
])

more("en-11", ["have to", "禮貌的請求"], [
    Q("mc", "I ___ to wear a uniform at school.", "have", "has|having|had to", "", "I 搭配 have to。"),
    Q("mc", "She ___ to take care of her brother.", "has", "have|having|is", "", "第三人稱單數用 has to。"),
    Q("mc", "Do you have to get up early? — No, I ___.", "don't", "doesn't|haven't|am not", "", "Do 問句用 don't 回答。"),
    Q("mc", "have to 的意思是？", "必須、不得不", "可以|也許|應該", "", "have to 和 must 意思接近。"),
    Q("mc", "We ___ go to school on Sunday.", "don't have to", "doesn't have to|must|has to", "", "星期天不必上學。"),
], [
    Q("mc", "___ you open the window, please?", "Could", "Must|Should|Did", "", "Could you…? 禮貌地請別人幫忙。"),
    Q("mc", "Would you like some tea? — ___", "Yes, please.", "Yes, I would like.|No, I don't.|Yes, I do.", "", "接受別人的提議說 Yes, please。"),
    Q("mc", "May I sit here? — ___", "Sure. Go ahead.", "No, you may.|Yes, I may.|Sure, you can't.", "", "答應別人可以說 Sure. Go ahead."),
    Q("mc", "I'd like ___ a hamburger.", "to have", "have|having|has", "", "would like 後面接 to＋原形。"),
    Q("match", "把句型和意思配成一對", "", "", "Could you…?=可以請你…嗎？|Would you like…?=你想要…嗎？|May I…?=我可以…嗎？|Let's…=我們一起…吧", "這些都是有禮貌的說法。"),
])

more("en-12", ["過去進行式問答", "if、before、after"], [
    Q("mc", "Were you sleeping at ten? — No, I ___.", "wasn't", "weren't|didn't|am not", "", "I 搭配 was，否定 wasn't。"),
    Q("mc", "What was Mom doing when you got home? — She ___.", "was cooking", "cooked|is cooking|were cooking", "", "當時正在做的事，用過去進行式。"),
    Q("mc", "___ it raining this morning?", "Was", "Were|Did|Is", "", "it 搭配 was。"),
    Q("mc", "We were ___ when the teacher came in.", "talking", "talk|talked|talks", "", "were＋V-ing。"),
    Q("mc", "I ___ my homework while my sister was watching TV.", "was doing", "am doing|did do|were doing", "", "兩件事同時進行，都用過去進行式。"),
], [
    Q("mc", "If it rains tomorrow, we ___ at home.", "will stay", "stayed|stay|are stay", "", "if 子句用現在式，主要子句用未來式。"),
    Q("mc", "If you ___ hard, you will pass the test.", "study", "will study|studied|studying", "", "if 子句用現在式表示未來。"),
    Q("mc", "Wash your hands ___ you eat.", "before", "after|because|so", "", "吃飯之前要洗手。"),
    Q("mc", "I brush my teeth ___ I eat breakfast.（吃完早餐後）", "after", "before|while|if", "", "after 是「在…之後」。"),
    Q("match", "把連接詞和意思配成一對", "", "", "if=如果|before=在…之前|after=在…之後|until=直到", "這些字都可以連接兩個句子。"),
])

more("en-13", ["疑問詞 + to V", "too…to 與 enough"], [
    Q("mc", "I don't know what ___.", "to do", "do|doing|to doing", "", "疑問詞＋to＋原形，例如 what to do（該做什麼）。"),
    Q("mc", "Can you show me how ___ this machine?", "to use", "use|using|used", "", "how to use＝如何使用。"),
    Q("mc", "She doesn't know where ___.", "to go", "go|going|goes", "", "where to go＝該去哪裡。"),
    Q("mc", "Tell me when ___.", "to start", "start|starting|started", "", "when to start＝什麼時候開始。"),
    Q("mc", "「我不知道該選哪一個。」英文是？", "I don't know which to choose.", "I don't know which choose.|I don't know to choose which.|I don't know choosing which.", "", "which to choose＝該選哪一個。"),
], [
    Q("mc", "He is too young ___ drive.", "to", "for|so|that", "", "too…to＝太…而不能。"),
    Q("mc", "She is old ___ to go to school.", "enough", "too|very|so", "", "形容詞＋enough to＝夠…可以。"),
    Q("mc", "The box is too heavy for me ___.", "to carry", "carry|carrying|carried", "", "too heavy to carry＝太重搬不動。"),
    Q("mc", "Are you tall enough ___ the shelf?", "to reach", "reach|reaching|reached", "", "enough to＋原形。"),
    Q("match", "把句型和意思配成一對", "", "", "too…to=太…而不能|enough to=足以|want to=想要|how to=如何", "注意 enough 放在形容詞後面。"),
])

more("en-14", ["have been to / have gone to", "完成式與過去式"], [
    Q("mc", "Tom isn't here. He ___ to the library.", "has gone", "has been|have gone|is been", "", "人不在這裡，表示去了還沒回來，用 has gone to。"),
    Q("mc", "I ___ to Japan three times.", "have been", "have gone|has been|was", "", "去過（已回來），用 have been to。"),
    Q("mc", "Have you ever ___ sushi?", "eaten", "ate|eat|eating", "", "have＋過去分詞 eaten。"),
    Q("mc", "I have ___ seen snow.（從來沒有）", "never", "ever|yet|already", "", "never＝從來沒有。"),
    Q("match", "把英文和中文配成一對", "", "", "has been to=去過（已回來）|has gone to=去了（還沒回來）|never=從來沒有|just=剛剛", "been 和 gone 的意思不一樣。"),
], [
    Q("mc", "I ___ him yesterday.", "saw", "have seen|has seen|see", "", "yesterday 是明確的過去時間，用過去式。"),
    Q("mc", "I ___ him since last year.", "haven't seen", "didn't see|don't see|wasn't see", "", "since 搭配現在完成式。"),
    Q("mc", "She ___ in Taipei in 2019.", "lived", "has lived|have lived|lives", "", "in 2019 是過去的時間點，用過去式。"),
    Q("mc", "下列哪個時間詞不能和現在完成式一起用？", "yesterday", "since 2020|for two years|already", "", "yesterday 是明確的過去時間，要用過去式。"),
    Q("mc", "We ___ here for ten years.", "have lived", "lived|live|are living", "", "從過去持續到現在，用現在完成式。"),
])

more("en-15", ["被動的否定與問句", "生活中的被動語態"], [
    Q("mc", "The letter ___ written by Tom.", "wasn't", "didn't|doesn't|weren't", "", "被動的否定：be 動詞＋not＋p.p.。"),
    Q("mc", "___ the window broken by the ball?", "Was", "Did|Does|Were", "", "被動的問句把 be 動詞放句首。"),
    Q("mc", "Is English taught in your school? — Yes, it ___.", "is", "does|teaches|was", "", "用 Is 問，就用 is 回答。"),
    Q("mc", "These cookies ___ made by my mom.", "were", "was|did|are making", "", "cookies 是複數，過去式用 were。"),
    Q("mc", "When ___ this temple built?", "was", "did|is|were", "", "temple 是單數，用 was built。"),
], [
    Q("mc", "This bike ___ in Taiwan.", "is made", "makes|made by|is making", "", "be made in＝在…製造。"),
    Q("mc", "The museum ___ by thousands of people every year.", "is visited", "visits|visited|is visiting", "", "博物館被參觀，用被動。"),
    Q("mc", "Many trees ___ by the typhoon last week.", "were blown down", "blew down|are blown down|was blown down", "", "last week 是過去，trees 是複數。"),
    Q("mc", "Harry Potter books ___ into many languages.", "have been translated", "have translated|translated|are translating", "", "完成式的被動：have been＋p.p.。"),
    Q("match", "把片語和意思配成一對", "", "", "be made in=在…製造|be made of=由…製成|be covered with=被…覆蓋|be known as=被稱為", "這些被動片語很常見。"),
])

more("en-16", ["關係代名詞當受詞", "關係子句練習"], [
    Q("mc", "The man ___ you met yesterday is my teacher.", "who", "which|whose|what", "", "先行詞是人，用 who（或 whom、that）。"),
    Q("mc", "The cake ___ I made is delicious.", "that", "who|whose|what", "", "先行詞是物，用 that 或 which。"),
    Q("mc", "關係代名詞當受詞時，可以？", "省略", "改成 what|放在句尾|改成 whose", "", "The cake (that) I made… 的 that 可以省略。"),
    Q("mc", "This is the song ___ I like best.", "that", "who|whom|whose", "", "有 best（最高級）時常用 that。"),
    Q("mc", "下列哪一句的關係代名詞可以省略？", "The book that I read was fun.", "The boy who sings is Tom.|The dog that barks is mine.|The girl whose hair is long is Amy.", "", "關係代名詞當受詞才能省略。"),
], [
    Q("mc", "The girl ___ is wearing a red dress is my cousin.", "who", "which|whose|what", "", "先行詞是人。"),
    Q("mc", "Taipei is a city ___ has many night markets.", "that", "who|whose|where", "", "先行詞是物，後面缺主詞，用 that 或 which。"),
    Q("mc", "I like stories ___ have happy endings.", "that", "who|whose|what", "", "stories 是物。"),
    Q("mc", "Do you know the boy ___ bike was stolen?", "whose", "who|which|that", "", "他的腳踏車被偷了，用 whose。"),
    Q("match", "把關係代名詞和用法配成一對", "", "", "who=指人|which=指物|whose=表示「…的」|that=人或物都可以", "再複習一次關係代名詞的用法。"),
])

more("en-17", ["間接問句練習", "附加問句練習"], [
    Q("mc", "Do you know ___?", "what her name is", "what is her name|her name is what|what her name", "", "間接問句：疑問詞＋主詞＋動詞。"),
    Q("mc", "I wonder when ___.", "the bus will come", "will the bus come|the bus come|does the bus come", "", "語序改成主詞＋助動詞＋動詞。"),
    Q("mc", "Could you tell me how much ___?", "this book is", "is this book|this book|does this book is", "", "how much＋主詞＋be 動詞。"),
    Q("mc", "Please tell me whether ___ coming.", "you are", "are you|do you|you", "", "whether 後面接直述句語序。"),
    Q("mc", "I don't know who ___ the window.", "broke", "did break|does break|breaking", "", "疑問詞當主詞時，後面直接接動詞。"),
], [
    Q("mc", "It's a nice day, ___?", "isn't it", "is it|doesn't it|isn't today", "", "前面肯定，附加問句否定，用代名詞 it。"),
    Q("mc", "You have finished your homework, ___?", "haven't you", "have you|didn't you|don't you", "", "完成式用 have 來做附加問句。"),
    Q("mc", "He will come tomorrow, ___?", "won't he", "will he|doesn't he|isn't he", "", "will 的否定是 won't。"),
    Q("mc", "Nobody knows the answer, ___?", "do they", "don't they|does he|doesn't it", "", "nobody 是否定的意思，附加問句用肯定，代名詞用 they。"),
    Q("mc", "Amy never eats meat, ___?", "does she", "doesn't she|is she|isn't she", "", "never 是否定的意思，附加問句用肯定。"),
])
