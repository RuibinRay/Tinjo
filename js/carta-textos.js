/* Tin Jo — the wording of the "Lujo" menu PDF, in Spanish, English and Chinese.
   Every fact here comes from the kitchen's own menu, its pairings and the family's history: nothing is added.
   A line is used only while the dish still has its original name, description and options. As soon as the
   kitchen changes any of those in admin.html, the PDF prints the kitchen's words instead.
   n: name (only where the original joined two languages in one line), d: description. Order: es, en, zh. */
window.TINJO_FINE = {
  items: {
    /* soups */
    'p02-sopa-miso': { d: ['Caldo de miso y algas marinas con tofu, zanahoria y cebollín', 'Miso and seaweed broth with tofu, carrot and scallion', '海藻味噌汤底，配豆腐、胡萝卜与葱花'] },
    'p02-sopa-agripicante': { d: ['Clásico de la cocina china, ácido y picante a la vez', 'A classic of Chinese cooking, sour and spicy at once', '中式经典，酸辣兼备'] },
    'p02-sopa-wantan': { d: ['Wantanes servidos en caldo', 'Wontons served in broth', '热汤馄饨'] },
    'p02-tom-kha-gai': { d: ['Sopa tailandesa de pollo y leche de coco con hongos, tomate y frijol nacido, aromatizada con zacate de limón, jengibre, chile y salsa de pescado', 'Thai chicken and coconut milk soup with mushrooms, tomato and bean sprouts, scented with lemongrass, ginger, chili and fish sauce', '泰式椰奶鸡汤，配蘑菇、番茄与豆芽，以香茅、姜、辣椒和鱼露提香'] },
    'p02-tom-yam-tale': { d: ['Sopa tailandesa de mejillones, calamares, camarones y pescado con tallarín transparente', 'Thai soup of mussels, squid, shrimp and fish with glass noodles', '泰式海鲜汤，青口、鱿鱼、虾与鱼肉，配粉丝'] },
    'p02-t-ramen': { d: ['Nuestra versión de un clásico: fideos en caldo con huevo, frijol nacido y cebollín', 'Our take on a classic: noodles in broth with egg, bean sprouts and scallion', 'Tin Jo 演绎的经典汤面，配鸡蛋、豆芽与葱花'] },
    /* salads */
    'p03-som-tam-ensalada-de-papaya-verde': { n: ['Som Tam', 'Som Tam', '泰式青木瓜沙拉'], d: ['Ensalada tailandesa de papaya verde, tomate, zanahoria y vainica, en aderezo agripicante de ajo, chile y salsa de pescado', 'Thai green papaya salad with tomato, carrot and green beans, in a hot and sour dressing of garlic, chili and fish sauce', '青木瓜、番茄、胡萝卜与四季豆，拌以蒜、辣椒和鱼露调制的酸辣汁'] },
    'p03-ensalada-maya-papaya': { d: ['Aguacate, papaya, pepino y chile dulce en cubos, con culantro y aderezo de jengibre y limón', 'Diced avocado, papaya, cucumber and bell pepper with cilantro, in a ginger and lime dressing', '牛油果、木瓜、黄瓜与甜椒切丁，配香菜，佐姜汁柠檬汁'] },
    'p03-yam-woon-sen-ensalada-de-fideos-transparentes': { n: ['Yam Woon Sen', 'Yam Woon Sen', '泰式凉拌粉丝'], d: ['Ensalada tailandesa de fideos transparentes con hongos shiitake, culantro, hierbas y maní, en aderezo de limón y salsa de pescado', 'Thai glass noodle salad with shiitake mushrooms, cilantro, herbs and peanuts, in a lime and fish sauce dressing', '粉丝拌香菇、香菜、香草与花生，佐柠檬鱼露汁'] },
    /* starters */
    'p04-rollitos-crujientes-tin-jo': { d: ['Los rollitos fritos de la casa, con salsa agridulce', 'The house fried spring rolls, with sweet and sour sauce', '本店炸春卷，佐甜酸酱'] },
    'p04-dumplings-al-vapor-o-fritos': { n: ['Dumplings', 'Dumplings', '饺子'], d: ['Al vapor o fritos, con dos salsas: soya con ajo y aceite de chile picante', 'Steamed or fried, with two sauces: garlic soy and spicy chili oil', '蒸或煎均可，配两种蘸料：蒜蓉酱油与辣椒油'] },
    'p04-wantan-al-vapor': { d: ['Con dos salsas: soya con ajo y aceite de chile picante', 'With two sauces: garlic soy and spicy chili oil', '配两种蘸料：蒜蓉酱油与辣椒油'] },
    'p04-wantan-frito': { d: ['Dorado y crujiente', 'Golden and crisp', '金黄香脆'] },
    'p04-paseo-por-asia-para-dos-personas': { n: ['Paseo por Asia', 'Tour of Asia', '亚洲之旅'], d: ['Para dos personas: samosas, rollitos de salmón, wantan frito de pollo y brochetas de camarón', 'For two: samosas, salmon rolls, fried chicken wontons and shrimp skewers', '两人份：咖喱角、三文鱼卷、炸鸡肉馄饨与虾串'] },
    'p04-paseo-vegetariano-para-dos-personas': { n: ['Paseo vegetariano', 'Vegetarian tour', '素食之旅'], d: ['Para dos personas: samosas, rollitos frescos con salsa de maní, tofu crujiente y ensalada de mostaza china con frijol nacido', 'For two: samosas, fresh rolls with peanut sauce, crispy tofu, and Chinese mustard greens salad with bean sprouts', '两人份：咖喱角、花生酱鲜春卷、脆皮豆腐与芥菜豆芽沙拉'] },
    'p05-edamame': { d: ['Frijol de soya tierno en su cáscara: al vapor con sal, o salteado con cinco especias', 'Tender soybeans in the pod: steamed with salt, or stir-fried with five-spice', '带荚嫩毛豆：清蒸撒盐，或五香翻炒'] },
    'p05-rollitos-verano-de-salmon': { d: ['Pasta de arroz rellena de salmón, aguacate, fideos, hierbas y hongos shiitake, con salsa de maní y hoisin', 'Rice paper filled with salmon, avocado, noodles, herbs and shiitake mushrooms, with peanut and hoisin sauce', '米纸包卷三文鱼、牛油果、细面、香草与香菇，佐花生海鲜酱'] },
    'p05-rollitos-frescos-con-salsa-de-mani': { n: ['Rollitos frescos', 'Fresh rolls', '鲜春卷'], d: ['Pepino, zanahoria, lechuga y fideos de frijol verde, con salsa de maní', 'Cucumber, carrot, lettuce and mung bean noodles, with peanut sauce', '黄瓜、胡萝卜、生菜与绿豆粉丝，佐花生酱'] },
    'p05-berenjenas-al-sambal': { d: ['Dip de berenjena en salsa de cebolla, ajo y chile, con tortillas', 'Eggplant dip in an onion, garlic and chili sauce, with tortillas', '茄子蘸酱，以洋葱、蒜与辣椒调制，配薄饼'] },
    'p05-camarones-a-la-naranja': { d: ['En salsa de naranja', 'In orange sauce', '佐香橙酱汁'] },
    'p05-tofu-crujiente-leila': { d: ['Con salsa de soya y ajo', 'With soy and garlic sauce', '佐蒜蓉酱油'] },
    'p05-samosas': { d: ['Empanadas indias de papa, guisantes y especias, con salsas de tamarindo y de hierbabuena', 'Indian turnovers of potato, peas and spices, with tamarind and mint sauces', '土豆、青豆与香料馅角，佐罗望子酱与薄荷酱'] },
    'p05-pakoras': { d: ['Verduras fritas en harina de garbanzo, con chutney de hierbabuena y culantro', 'Vegetables fried in chickpea flour, with mint and cilantro chutney', '蔬菜裹鹰嘴豆粉炸制，佐薄荷香菜酱'] },
    /* sushi */
    'p06-californiano': { d: ['Kanikama, aguacate y pepino', 'Kanikama (imitation crab), avocado and cucumber', '蟹柳、牛油果与黄瓜'] },
    'p06-camaron': { d: ['Crujiente, con aguacate', 'Crispy, with avocado', '香脆，配牛油果'] },
    'p06-vegetariano': { d: ['Aguacate, pepino, lechuga, zanahoria y hongos shiitake', 'Avocado, cucumber, lettuce, carrot and shiitake mushrooms', '牛油果、黄瓜、生菜、胡萝卜与香菇'] },
    'p06-lox': { d: ['Salmón ahumado, queso crema, aguacate, pepino y cebollín', 'Smoked salmon, cream cheese, avocado, cucumber and scallion', '烟熏三文鱼、奶油奶酪、牛油果、黄瓜与葱'] },
    /* curries */
    'p07-curry-de-camaron-y-pina': { d: ['En leche de coco, servido dentro de una piña', 'In coconut milk, served inside a pineapple', '椰奶烹制，盛于菠萝中上桌'] },
    'p07-curry-de-pescado-en-leche-de-coco': { n: ['Curry de pescado', 'Fish curry', '椰奶咖喱鱼'], d: ['Trocitos de pescado y hongos en leche de coco', 'Pieces of fish and mushrooms in coconut milk', '鱼块与蘑菇，以椰奶烹制'] },
    'p07-curry-de-pollo-en-leche-de-coco': { n: ['Curry de pollo', 'Chicken curry', '椰奶咖喱鸡'], d: ['En leche de coco', 'In coconut milk', '以椰奶烹制'] },
    'p07-curry-de-res-masaman': { n: ['Curry masamán de res', 'Massaman beef curry', '马沙文咖喱牛肉'], d: ['Trozos de res guisados con papas y maní, en curry masamán y leche de coco', 'Beef stewed with potatoes and peanuts, in massaman curry and coconut milk', '牛肉与土豆、花生同炖，以马沙文咖喱与椰奶烹制'] },
    'p07-curry-verde-vegetariano': { d: ['Bok choy, espinacas, vainicas y hongos shiitake en pasta de curry verde', 'Bok choy, spinach, green beans and shiitake mushrooms in green curry paste', '小白菜、菠菜、四季豆与香菇，以绿咖喱酱烹制'] },
    'p07-curry-de-berenjena': { d: ['Sedoso, con hongos y albahaca', 'Silky, with mushrooms and basil', '口感丝滑，配蘑菇与罗勒'] },
    'p08-curry-vegetariano': { d: ['Papas, zanahoria, tomate, guisantes y culantro, con chapati', 'Potatoes, carrot, tomato, peas and cilantro, with chapati', '土豆、胡萝卜、番茄、青豆与香菜，配印度薄饼'] },
    'p08-murg-masala-curry-de-pollo': { n: ['Murg Masala', 'Murg Masala', '玛萨拉咖喱鸡'], d: ['Curry de pechuga de pollo con tomate y cebolla, en garam masala', 'Chicken breast curry with tomato and onion, in garam masala', '鸡胸肉与番茄、洋葱同煮，以葛拉姆玛萨拉香料调味'] },
    'p08-pescado-masala-curry-de-pescado': { n: ['Pescado Masala', 'Fish Masala', '玛萨拉咖喱鱼'], d: ['Curry de pescado con tomate y cebolla, en salsa de yogurt con ajo, jengibre y comino', 'Fish curry with tomato and onion, in a yogurt sauce with garlic, ginger and cumin', '鱼肉配番茄与洋葱，以蒜、姜、孜然调味的酸奶酱汁烹制'] },
    'p08-palet-panner-espinaca-con-queso': { n: ['Palak Paneer', 'Palak Paneer', '菠菜奶酪'], d: ['Espinacas con queso y cebolla, en salsa de ajo, jengibre y comino', 'Spinach with cheese and onion, in a garlic, ginger and cumin sauce', '菠菜、奶酪与洋葱，以蒜、姜与孜然酱汁烹制'] },
    /* from the grill */
    'p09-teriyaki-de-lomito-230-g': { n: ['Teriyaki de lomito, 230 g', 'Beef tenderloin teriyaki, 230 g', '照烧牛里脊，230 克'], d: ['Con salsa teriyaki artesanal, levemente dulce: vino Shaoxing, jengibre, ajo y soya', 'With handcrafted teriyaki sauce, lightly sweet: Shaoxing wine, ginger, garlic and soy', '佐手工照烧酱，微甜，以绍兴酒、姜、蒜与酱油调制'] },
    'p09-teriyaki-de-pollo': { d: ['Con nuestra salsa teriyaki', 'With our teriyaki sauce', '佐本店照烧酱'] },
    'p09-teriyaki-de-salmon': { d: ['Con nuestra salsa teriyaki', 'With our teriyaki sauce', '佐本店照烧酱'] },
    'p09-salmon-thai-al-coco': { d: ['Salmón a la parrilla sobre bok choy, en salsa de coco y albahaca', 'Grilled salmon over bok choy, in coconut and basil sauce', '烤三文鱼铺于小白菜上，佐椰子罗勒酱'] },
    /* slow-cooked and steamed */
    'p10-costillas-de-cerdo-adobo-mila': { d: ['De inspiración filipina, cocidas en vinagre, pimientos, ajo y hoja de laurel', 'Inspired by the Philippines, cooked in vinegar, peppers, garlic and bay leaf', '灵感来自菲律宾，以醋、甜椒、蒜与月桂叶炖煮'] },
    'p10-sambal-de-mariscos': { d: ['Calamares, camarones y mejillones en salsa de cebolla, ajo y chile', 'Squid, shrimp and mussels in an onion, garlic and chili sauce', '鱿鱼、虾与青口，以洋葱、蒜与辣椒酱汁烹制'] },
    'p10-ma-po-tofu-picante-sichuan': { n: ['Ma Po Tofu', 'Ma Po Tofu', '麻婆豆腐'], d: ['Cubitos de tofu con vainica, palmito, chile dulce y hongos, en pimienta de Sichuan', 'Tofu with green beans, hearts of palm, bell pepper and mushrooms, in Sichuan pepper', '豆腐丁与四季豆、棕榈心、甜椒和蘑菇同烧，以四川花椒调味'] },
    'p10-filet-de-pescado-chino-al-vapor': { d: ['Con jengibre, cebollín, salsa de soya y aceite de ajonjolí', 'With ginger, scallion, soy sauce and sesame oil', '配姜、葱、酱油与芝麻油'] },
    'p10-filet-de-pescado-vietnamita-al-vapor': { d: ['Con hongos shiitake, tomate y jengibre, en salsa de pescado', 'With shiitake mushrooms, tomato and ginger, in fish sauce', '配香菇、番茄与姜，佐鱼露'] },
    /* toasted rice */
    'p11-tesoros-de-la-tierra': { d: ['Pollo, lechón y lomito', 'Chicken, roast pork and beef tenderloin', '鸡肉、烤猪肉与牛里脊'] },
    'p11-tesoros-de-la-mar': { d: ['Camarón, pescado y calamar', 'Shrimp, fish and squid', '虾、鱼与鱿鱼'] },
    'p11-tesoros-de-verduras-y-tofu': { d: ['En salsa de soya', 'In soy sauce', '以酱油调味'] },
    /* stir-fries */
    'p12-bulgogi': { d: ['Tiras de res al estilo coreano con cebolla y chile dulce, acompañadas de kimchi', 'Korean-style strips of beef with onion and bell pepper, served with kimchi', '韩式牛肉条炒洋葱与甜椒，配泡菜'] },
    'p12-mongolian-beef-tin-jo': { d: ['Con vainica, cebollín y semillas de ajonjolí', 'With green beans, scallion and sesame seeds', '配四季豆、葱与芝麻'] },
    'p12-camarones-al-sichuan': { d: ['Con cebolla y semillas de ajonjolí', 'With onion and sesame seeds', '配洋葱与芝麻'] },
    'p12-plato-tin-jo': { d: ['Carnes y mariscos con vegetales, en canasta crujiente de tiquisque y yuca', 'Meats and seafood with vegetables, in a crisp basket of taro (tiquisque) and cassava', '肉类与海鲜配蔬菜，盛于香脆芋头木薯篮中'] },
    'p12-camaron-kung-pao': { d: ['Con chile, jerez, ajo y semillas de marañón, en canasta crujiente de tiquisque y yuca', 'With chili, sherry, garlic and cashews, in a crisp basket of taro (tiquisque) and cassava', '以辣椒、雪利酒与蒜爆炒，配腰果，盛于香脆芋头木薯篮中'] },
    'p12-pollo-kung-pao': { d: ['Con chile, jerez, ajo y semillas de marañón', 'With chili, sherry, garlic and cashews', '以辣椒、雪利酒与蒜爆炒，配腰果'] },
    'p12-tofu-kung-pao': { d: ['Con chile, jerez, ajo y semillas de marañón', 'With chili, sherry, garlic and cashews', '以辣椒、雪利酒与蒜爆炒，配腰果'] },
    'p12-bok-choy-salteado': { d: ['Con hongos shiitake', 'With shiitake mushrooms', '配香菇'] },
    /* sweet and sour */
    'p13-a-la-naranja': { d: ['Salsa de naranja, entre ácida y dulce, con cebollín y tiras de cáscara de naranja', 'Orange sauce, between tart and sweet, with scallion and strips of orange peel', '香橙酱汁，微酸带甜，配葱与橙皮丝'] },
    'p13-pescado-frito-festivo-agridulce': { n: ['Pescado festivo agridulce', 'Festive sweet and sour fish', '喜庆糖醋鱼'], d: ['Tajadas de pescado empanizado sobre salsa agridulce, con tiras de jengibre y cebollín', 'Breaded slices of fish over sweet and sour sauce, with strips of ginger and scallion', '裹粉炸鱼片铺于糖醋酱汁上，配姜丝与葱丝'] },
    'p13-pollo-frito-coreano': { d: ['Muslo de pollo deshuesado y empanizado, en salsa gochujang, con kimchi de mostaza china', 'Boneless breaded chicken thigh in gochujang sauce, with Chinese mustard greens kimchi', '去骨鸡腿肉裹粉炸制，拌韩式辣酱，配芥菜泡菜'] },
    /* rice, sides, noodles, children */
    'p14-arroz-tin-jo': { d: ['El arroz de la casa: camarón, pollo, lechón, chorizo, huevo y tomate', 'The house rice: shrimp, chicken, roast pork, chorizo, egg and tomato', '本店招牌饭：虾、鸡肉、烤猪肉、香肠、鸡蛋与番茄'] },
    'p14-arroz-frito-con-camarones': { d: ['Con huevo, frijol nacido y cebollín', 'With egg, bean sprouts and scallion', '配鸡蛋、豆芽与葱'] },
    'p14-hojas-verdes-de-temporada': { d: ['Bok choy, mostaza china y espinacas salteadas en aceite de oliva y ajo', 'Bok choy, Chinese mustard greens and spinach sautéed in olive oil and garlic', '小白菜、芥菜与菠菜，以橄榄油和蒜同炒'] },
    'p15-chapche-coreano': { d: ['Fideos de camote salteados con huevo, hongos shiitake y verduras', 'Sweet potato noodles stir-fried with egg, shiitake mushrooms and vegetables', '红薯粉丝与鸡蛋、香菇和蔬菜同炒'] },
    'p15-pad-thai': { d: ['Pasta de arroz salteada con huevo, frijol nacido y maní, en salsa de pescado', 'Rice noodles stir-fried with egg, bean sprouts and peanuts, in fish sauce', '河粉与鸡蛋、豆芽和花生同炒，以鱼露调味'] },
    'p15-chop-suey-tin-jo': { d: ['Camarón, muslo de pollo, lechón y verduras; seco, en salsa o en sopa, a su elección', 'Shrimp, chicken thigh, roast pork and vegetables; dry, in sauce or in soup, as you prefer', '虾、鸡腿肉、烤猪肉与蔬菜；干炒、带酱汁或做成汤，任选'] },
    'kids-menu-de-ninos': { d: ['Una proteína y un acompañamiento a elegir, siempre con vegetales', 'One protein and one side of your choice, always with vegetables', '任选一种蛋白质与一种主食，均配蔬菜'] },
    /* desserts */
    'p16-khao-neao-con-helado-de-coco': { n: ['Khao Neao', 'Khao Neao', '泰式糯米饭'], d: ['Arroz glutinoso en leche de coco y ajonjolí, con mango, papaya o fresa y helado de coco', 'Sticky rice in coconut milk and sesame, with mango, papaya or strawberry and coconut ice cream', '椰奶糯米饭撒芝麻，配芒果、木瓜或草莓与椰子冰淇淋'] },
    'p16-mousse-de-chocolate': { d: ['Con licor de café', 'With coffee liqueur', '配咖啡利口酒'] },
    'p16-lotus-de-manzana': { d: ['Wantan frito de manzana con canela y jengibre, servido con helado', 'Fried apple wonton with cinnamon and ginger, served with ice cream', '肉桂与姜调味的炸苹果馄饨，配冰淇淋'] },
    'p16-tempura-de-banano': { d: ['Con helado de vainilla o de coco', 'With vanilla or coconut ice cream', '配香草或椰子冰淇淋'] },
    'p16-kheer': { d: ['Arroz con leche del norte de la India, con pasas, almendras, semillas de marañón y especias', 'Rice pudding from northern India, with raisins, almonds, cashews and spices', '北印度风味牛奶米布丁，加葡萄干、杏仁、腰果与香料'] },
    'p16-tin-jo-sorbets-y-helados': { n: ['Sorbets y helados Tin Jo', 'Tin Jo sorbets and ice creams', 'Tin Jo 雪葩与冰淇淋'], d: ['Sorbets veganos: mora con anís, maracuyá, papaya con romero y, de temporada, mango con chile o jackfruit. Helados veganos de leche de coco: matcha, jengibre, coco con salsa de maracuyá. Helados no veganos: naranja con albahaca, zacate de limón con hierbabuena, vainilla, chocolate', 'Vegan sorbets: blackberry with anise, passion fruit, papaya with rosemary and, in season, mango with chili or jackfruit. Vegan coconut milk ice creams: matcha, ginger, coconut with passion fruit sauce. Non-vegan ice creams: orange with basil, lemongrass with mint, vanilla, chocolate', '纯素雪葩：黑莓茴芹、百香果、木瓜迷迭香，时令供应芒果辣椒与菠萝蜜。椰奶纯素冰淇淋：抹茶、姜、椰子配百香果酱。非纯素冰淇淋：香橙罗勒、香茅薄荷、香草、巧克力'] },
    'p16-trio-de-sorbet': { d: ['Tres pelotitas, del mismo sabor o combinadas', 'Three scoops, of one flavor or mixed', '三球，同一口味或混搭'] },
    /* vegetarian: soups and salads */
    'p17-ensalada-maya-papaya': { d: ['Aguacate, papaya, pepino y chile dulce en cubos, con culantro y aderezo de jengibre y limón', 'Diced avocado, papaya, cucumber and bell pepper with cilantro, in a ginger and lime dressing', '牛油果、木瓜、黄瓜与甜椒切丁，配香菜，佐姜汁柠檬汁'] },
    'p17-sopa-miso': { d: ['Caldo de miso y algas marinas con tofu, zanahoria y cebollín', 'Miso and seaweed broth with tofu, carrot and scallion', '海藻味噌汤底，配豆腐、胡萝卜与葱花'] },
    'p17-som-tam-ensalada-de-papaya-verde': { n: ['Som Tam', 'Som Tam', '泰式青木瓜沙拉'], d: ['Ensalada tailandesa de papaya verde, tomate, zanahoria y vainica, en aderezo agripicante de ajo y chile', 'Thai green papaya salad with tomato, carrot and green beans, in a hot and sour garlic and chili dressing', '青木瓜、番茄、胡萝卜与四季豆，拌以蒜和辣椒调制的酸辣汁'] },
    'p17-yam-woon-sen': { d: ['Ensalada agripicante de fideos transparentes con hongos shiitake, hierbas y maní', 'Hot and sour glass noodle salad with shiitake mushrooms, herbs and peanuts', '酸辣凉拌粉丝，配香菇、香草与花生'] },
    'p17-t-ramen': { d: ['Nuestra versión de un clásico: fideos en caldo con vegetales', 'Our take on a classic: noodles in broth with vegetables', 'Tin Jo 演绎的经典汤面，配蔬菜'] },
    /* vegetarian: starters */
    'p18-paseo-vegetariano-para-dos': { n: ['Paseo vegetariano', 'Vegetarian tour', '素食之旅'], d: ['Para dos personas: samosas, rollitos frescos con salsa de maní, tofu crujiente y ensalada de mostaza china con frijol nacido', 'For two: samosas, fresh rolls with peanut sauce, crispy tofu, and Chinese mustard greens salad with bean sprouts', '两人份：咖喱角、花生酱鲜春卷、脆皮豆腐与芥菜豆芽沙拉'] },
    'p18-sushi-nori-maki': { d: ['Aguacate, zanahoria, pepino, lechuga y hongos shiitake', 'Avocado, carrot, cucumber, lettuce and shiitake mushrooms', '牛油果、胡萝卜、黄瓜、生菜与香菇'] },
    'p18-edamame': { d: ['Frijol de soya tierno en su cáscara: al vapor con sal, o salteado con cinco especias', 'Tender soybeans in the pod: steamed with salt, or stir-fried with five-spice', '带荚嫩毛豆：清蒸撒盐，或五香翻炒'] },
    'p18-dumplings-al-vapor-o-fritas': { n: ['Dumplings', 'Dumplings', '饺子'], d: ['Al vapor o fritos, con dos salsas: soya con ajo y aceite de chile picante', 'Steamed or fried, with two sauces: garlic soy and spicy chili oil', '蒸或煎均可，配两种蘸料：蒜蓉酱油与辣椒油'] },
    'p18-wantan-al-vapor-con-dos-salsas': { n: ['Wantan al vapor', 'Steamed wontons', '蒸馄饨'], d: ['Con dos salsas: soya con ajo y aceite de chile picante', 'With two sauces: garlic soy and spicy chili oil', '配两种蘸料：蒜蓉酱油与辣椒油'] },
    'p18-berenjenas-al-sambal': { d: ['Dip de berenjena en pasta de cebolla, ajo, chile y jugo de limón, con tortillas', 'Eggplant dip in an onion, garlic, chili and lime paste, with tortillas', '茄子蘸酱，以洋葱、蒜、辣椒与柠檬汁调制，配薄饼'] },
    'p18-rollitos-frescos-con-salsa-de-mani': { n: ['Rollitos frescos', 'Fresh rolls', '鲜春卷'], d: ['Pepino, zanahoria, lechuga y fideos de frijol verde, con salsa de maní', 'Cucumber, carrot, lettuce and mung bean noodles, with peanut sauce', '黄瓜、胡萝卜、生菜与绿豆粉丝，佐花生酱'] },
    'p19-rollitos-crujientes-tin-jo': { d: ['Los rollitos fritos de la casa, con salsa agridulce', 'The house fried spring rolls, with sweet and sour sauce', '本店炸春卷，佐甜酸酱'] },
    'p19-wantan-frito-vegetariano': { n: ['Wantan frito', 'Fried wontons', '炸馄饨'], d: ['Dorado y crujiente', 'Golden and crisp', '金黄香脆'] },
    'p19-tofu-crujiente-leila': { d: ['Con salsa de soya y ajo', 'With soy and garlic sauce', '佐蒜蓉酱油'] },
    'p19-pakoras': { d: ['Verduras fritas en harina de garbanzo, con chutney de hierbabuena y culantro', 'Vegetables fried in chickpea flour, with mint and cilantro chutney', '蔬菜裹鹰嘴豆粉炸制，佐薄荷香菜酱'] },
    'p19-samosas': { d: ['Empanadas indias de papa, guisantes y especias, con salsas de tamarindo y de hierbabuena', 'Indian turnovers of potato, peas and spices, with tamarind and mint sauces', '土豆、青豆与香料馅角，佐罗望子酱与薄荷酱'] },
    /* vegetarian: mains */
    'p20-palak-panner': { d: ['Espinacas con cebolla y queso frito o tofu, en salsa de ajo, jengibre y comino', 'Spinach with onion and fried cheese or tofu, in a garlic, ginger and cumin sauce', '菠菜配洋葱与炸奶酪或豆腐，以蒜、姜与孜然酱汁烹制'] },
    'p20-curry-verde-tailandes-vegetariano': { n: ['Curry verde tailandés', 'Thai green curry', '泰式绿咖喱'], d: ['Bok choy, espinacas, vainicas y hongos shiitake en leche de coco', 'Bok choy, spinach, green beans and shiitake mushrooms in coconut milk', '小白菜、菠菜、四季豆与香菇，以椰奶烹制'] },
    'p20-curry-tailandes-de-berenjena': { d: ['Con hongos y albahaca, en leche de coco', 'With mushrooms and basil, in coconut milk', '配蘑菇与罗勒，以椰奶烹制'] },
    'p20-curry-vegetariano-de-la-india': { n: ['Curry de la India', 'Indian curry', '印度咖喱'], d: ['Papas, zanahoria, tomate, guisantes y culantro en garam masala, con chapati', 'Potatoes, carrot, tomato, peas and cilantro in garam masala, with chapati', '土豆、胡萝卜、番茄、青豆与香菜，以葛拉姆玛萨拉香料调味，配印度薄饼'] },
    'p20-bok-choy-salteado': { d: ['Con hongos shiitake', 'With shiitake mushrooms', '配香菇'] },
    'p20-pad-krapao-de-tofu': { d: ['Salteado con albahaca y vegetales, en una salsa aromática un poco picante', 'Stir-fried with basil and vegetables, in an aromatic, mildly spicy sauce', '与罗勒和蔬菜同炒，酱汁香浓，微辣'] },
    'p21-tofu-kung-pao': { d: ['Con semillas de marañón, en canasta crujiente de tiquisque', 'With cashews, in a crisp taro (tiquisque) basket', '配腰果，盛于香脆芋头篮中'] },
    'p21-hojas-verdes-de-temporada': { d: ['Bok choy, mostaza china, hierbas y espinacas salteadas en aceite de oliva y ajo', 'Bok choy, Chinese mustard greens, herbs and spinach sautéed in olive oil and garlic', '小白菜、芥菜、香草与菠菜，以橄榄油和蒜同炒'] },
    'p21-tofu-crujiente-a-la-naranja': { d: ['Salsa de naranja, entre ácida y dulce, con cebollín y tiras de cáscara de naranja', 'Orange sauce, between tart and sweet, with scallion and strips of orange peel', '香橙酱汁，微酸带甜，配葱与橙皮丝'] },
    'p21-ma-po-tofu-picante-sichuan': { n: ['Ma Po Tofu', 'Ma Po Tofu', '麻婆豆腐'], d: ['Cubitos de tofu con vainica, palmito, chile dulce y hongos, en pimienta de Sichuan', 'Tofu with green beans, hearts of palm, bell pepper and mushrooms, in Sichuan pepper', '豆腐丁与四季豆、棕榈心、甜椒和蘑菇同烧，以四川花椒调味'] },
    /* vegetarian: noodles and rice */
    'p22-chapche-coreano-vegetariano': { n: ['Chapché coreano', 'Korean Chapché', '韩式杂菜粉丝'], d: ['Fideos de camote con huevo, tofu, verduras, hongos shiitake y semillas de ajonjolí', 'Sweet potato noodles with egg, tofu, vegetables, shiitake mushrooms and sesame seeds', '红薯粉丝配鸡蛋、豆腐、蔬菜、香菇与芝麻'] },
    'p22-pad-thai-vegetariano': { n: ['Pad Thai', 'Pad Thai', '泰式炒河粉'], d: ['Pasta de arroz salteada con huevo, tofu, vegetales y maní, en salsa de pescado', 'Rice noodles stir-fried with egg, tofu, vegetables and peanuts, in fish sauce', '河粉与鸡蛋、豆腐、蔬菜和花生同炒，以鱼露调味'] },
    'p22-shop-suey-vegetariano': { n: ['Chop Suey', 'Chop Suey', '杂碎'], d: ['Seco, en salsa o en sopa, a su elección', 'Dry, in sauce or in soup, as you prefer', '干炒、带酱汁或做成汤，任选'] },
    'p22-arroz-tostado-vegetariano': { n: ['Arroz tostado', 'Sizzling toasted rice', '铁板锅巴'], d: ['Verduras y tofu en salsa de soya sobre arroz tostado, en plancha caliente', 'Vegetables and tofu in soy sauce over toasted rice, on a hot plate', '酱油烧蔬菜豆腐，浇在热铁板的锅巴上'] },
    /* drinks */
    'p23-te-chai-de-ligia': { d: ['Frío o caliente: canela, pimienta de Jamaica, cardamomo, clavo de olor, anís estrella, pimienta negra, jengibre y cúrcuma', 'Iced or hot: cinnamon, allspice, cardamom, cloves, star anise, black pepper, ginger and turmeric', '冷热均可：肉桂、多香果、小豆蔻、丁香、八角、黑胡椒、姜与姜黄'] },
    'p23-limoncello': { d: ['De limón', 'Lemon', '柠檬风味'] },
    'p23-baileys-irish-cream': { d: ['Cremoso, de vainilla y cacao', 'Creamy, with vanilla and cocoa', '香草与可可，口感奶滑'] },
    'p23-frangelico': { d: ['De avellana', 'Hazelnut', '榛子风味'] },
    'p23-romana-sambuca': { d: ['De anís', 'Anise', '茴芹风味'] },
    /* cocktails */
    'p26-margarita-coreana': { d: ['Tequila, triple sec y salsa gochujang', 'Tequila, triple sec and gochujang sauce', '龙舌兰酒、橙皮利口酒与韩式辣酱'] },
    'p26-ginger-beer-saketini': { d: ['Sake, ginebra, limón y ginger beer', 'Sake, gin, lime and ginger beer', '清酒、金酒、柠檬与姜汁啤酒'] },
    'p26-tokio-bloody-mary': { d: ['Vodka, jugo de tomate, wasabi y gari, el jengibre del sushi', 'Vodka, tomato juice, wasabi and gari, the ginger served with sushi', '伏特加、番茄汁、山葵与寿司姜'] },
    'p26-margarita-thai': { d: ['Tequila claro, jengibre, limón y lima', 'Silver tequila, ginger, lemon and lime', '白龙舌兰酒、姜、柠檬与青柠'] },
    'p26-pasion-vietnamita': { d: ['Ron claro, triple sec, jugo de maracuyá, lichi y limón', 'White rum, triple sec, passion fruit juice, lychee and lime', '白朗姆酒、橙皮利口酒、百香果汁、荔枝与柠檬'] },
    'p26-cbd-gin-tonic': { d: ['Ginebra, tónica Fever-Tree, limón deshidratado y aceite de CBD', 'Gin, Fever-Tree tonic, dehydrated lime and CBD oil', '金酒、Fever-Tree 汤力水、柠檬干片与 CBD 油'] },
    'p26-lichi-martini': { d: ['Vodka, vermouth, jugo de lichi y lichi', 'Vodka, vermouth, lychee juice and lychee', '伏特加、味美思、荔枝汁与荔枝'] },
    'p26-tingria-tin-jo-sangria': { n: ['Tingria', 'Tingria', 'Tingria'], d: ['La sangría de Tin Jo: vino tinto con jugo de arándano', 'The Tin Jo sangria: red wine with cranberry juice', 'Tin Jo 桑格利亚：红葡萄酒加蔓越莓汁'] },
    'p26-ginger-margarita': { d: ['Tequila, triple sec, jengibre y jugo de limón', 'Tequila, triple sec, ginger and lime juice', '龙舌兰酒、橙皮利口酒、姜与柠檬汁'] },
    'p26-burbujas-de-japon': { d: ['Sake, jugo de arándano, soda y menta', 'Sake, cranberry juice, soda and mint', '清酒、蔓越莓汁、苏打水与薄荷'] },
    'p26-lemon-grass-mojito': { d: ['Ron, zacate de limón, hierbabuena y limón', 'Rum, lemongrass, mint and lime', '朗姆酒、香茅、薄荷与柠檬'] },
    'p26-mai-thai': { d: ['Ron, brandy de albaricoque, triple sec y limón', 'Rum, apricot brandy, triple sec and lime', '朗姆酒、杏子白兰地、橙皮利口酒与柠檬'] },
    'p26-ginger-bomb': { d: ['Ron con infusión de jengibre y zacate de limón', 'Rum with a ginger and lemongrass infusion', '朗姆酒配姜与香茅茶'] },
    'p26-moscu-mule-tin-jo': { d: ['Vodka, esencia de jengibre y limón', 'Vodka, ginger essence and lime', '伏特加、姜汁精华与柠檬'] },
    'p26-gin-tonic': { d: ['Ginebra y agua tónica sobre hielo, con el sabor que prefiera: pepino, lichi, maracuyá, matcha, frutos rojos, pimienta, naranja o limón', 'Gin and tonic water over ice, with the flavor you prefer: cucumber, lychee, passion fruit, matcha, red berries, pepper, orange or lime', '金酒与汤力水加冰，口味任选：黄瓜、荔枝、百香果、抹茶、红莓、胡椒、橙子或柠檬'] }
  },
  /* what each section says under its title; the kitchen's own notes on spice and rice are kept */
  intros: {
    'carta-sopas': ['Sopas de Japón, China y Tailandia.', 'Soups from Japan, China and Thailand.', '来自日本、中国与泰国的汤品。'],
    'carta-ensaladas': ['Papaya verde, fideos transparentes y fruta, con aderezos de limón, hierbas y chile.', 'Green papaya, glass noodles and fruit, dressed with lime, herbs and chili.', '青木瓜、粉丝与水果，佐以柠檬、香草与辣椒调汁。'],
    'carta-entradas': ['Bocados de China, India, Japón y el Sureste de Asia, para abrir la mesa.', 'Small plates from China, India, Japan and Southeast Asia, to open the meal.', '来自中国、印度、日本与东南亚的开席小点。'],
    'carta-sushi-nori-maki': ['Rollos en alga nori. Los acompaña bien un Sauvignon Blanc o un vino espumante.', 'Rolls in nori seaweed. A Sauvignon Blanc or a sparkling wine goes well with them.', '海苔寿司卷，适合搭配长相思或起泡酒。'],
    'carta-curry-de-tailandia': ['Cremosos, dulces y picantes, a base de leche de coco con verduras. Indíquenos su grado de picante.', 'Creamy, sweet and spicy, built on coconut milk and vegetables. Tell us how hot you like it.', '以椰奶与蔬菜为底，香浓微甜，略带辣意。辣度请告知。'],
    'carta-curry-de-india': ['A base de garam masala, una mezcla de especias, en salsa de yogurt. Se sirven con arroz de jazmín o integral. Indíquenos su grado de picante.', 'Built on garam masala, a blend of spices, in a yogurt sauce. Served with jasmine or brown rice. Tell us how hot you like it.', '以葛拉姆玛萨拉混合香料与酸奶酱汁烹制，配茉莉香米饭或糙米饭。辣度请告知。'],
    'carta-a-la-parrilla': ['Lomito, pollo y salmón, a la manera de Japón y de Tailandia.', 'Tenderloin, chicken and salmon, in the manner of Japan and Thailand.', '牛里脊、鸡肉与三文鱼，日式与泰式风味。'],
    'carta-a-fuego-lento-y-al-vapor': ['Recetas de Filipinas, Indonesia, China y Vietnam, guisadas o al vapor.', 'Recipes from the Philippines, Indonesia, China and Vietnam, simmered or steamed.', '来自菲律宾、印度尼西亚、中国与越南的炖煮与清蒸菜式。'],
    'carta-pad-krapao': ['Salteado tailandés con albahaca y vegetales, en una salsa aromática un poco picante.', 'A Thai stir-fry with basil and vegetables, in an aromatic, mildly spicy sauce.', '泰式小炒，以罗勒与蔬菜同炒，酱汁香浓，微辣。'],
    'carta-arroz-tostado': ['Carnes, mariscos o verduras en salsa, sobre arroz tostado en plancha caliente.', 'Meats, seafood or vegetables in sauce, over toasted rice on a hot plate.', '肉类、海鲜或蔬菜浇汁，盖在热铁板锅巴上。'],
    'carta-salteados': ['Del wok, a la manera de China y de Corea.', 'From the wok, in the manner of China and Korea.', '镬中小炒，中式与韩式风味。'],
    'carta-agridulces': ['Salsas en las que se encuentran lo ácido, lo dulce y lo picante.', 'Sauces where sour, sweet and spicy meet.', '酸、甜、辣在此相遇。'],
    'carta-pastas-y-chop-suey': ['Fideos de Corea y de Tailandia, y el chop suey de la casa.', 'Noodles from Korea and Thailand, and the house chop suey.', '韩国与泰国风味的粉面，以及本店杂碎。'],
    'carta-postres': ['Fruta, coco y especias para terminar.', 'Fruit, coconut and spices to finish.', '以水果、椰香与香料收尾。'],
    'veg-platos-fuertes-vegetarianos': ['Servidos con arroz de jazmín aromático o arroz integral.', 'Served with jasmine rice or brown rice.', '配茉莉香米饭或糙米饭。'],
    'bebidas-infusiones-frias-y-tes-frios-tin-jo': ['Endulzados levemente con tapa dulce o miel.', 'Lightly sweetened with cane sugar or honey.', '以红糖或蜂蜜微微调甜。'],
    'bebidas-burbujas-tin-jo-sodas-saborizadas': ['Ideales con platos picantes, sushi y mariscos.', 'Ideal with spicy dishes, sushi and seafood.', '适合搭配辣味菜、寿司与海鲜。'],
    'bebidas-agua-embotellada': ['El agua que servimos en la mesa es de tubo, con hierbabuena.', 'The water we serve at the table is tap water with mint.', '席间供应的是加薄荷的自来水。'],
    'bebidas-vinos-blancos': ['Vinos frescos, frutales y ligeros, de acidez balanceada y bajo contenido alcohólico, en armonía con nuestra cocina.', 'Fresh, fruity and light wines, with balanced acidity and low alcohol, in harmony with our cooking.', '清新、果香、轻盈，酸度平衡，酒精度低，与本店菜肴相得益彰。'],
    'bebidas-cocteles-premium-con-inspiracion-asiatica': ['Sake, gochujang, wasabi y lichi: la coctelería clásica con acento de Asia.', 'Sake, gochujang, wasabi and lychee: classic cocktails with an Asian accent.', '清酒、韩式辣酱、山葵与荔枝：经典鸡尾酒的亚洲演绎。']
  },
  notes: { /* the house notes that sit after a section */
    'carta-pad-krapao': ['La albahaca sagrada, krapao, da nombre al plato. Saltearla a fuego alto en wok es una técnica que llevaron los inmigrantes chinos, y se cree que el plato se popularizó en Tailandia después de la Segunda Guerra Mundial.', 'Holy basil, krapao, gives the dish its name. Stir-frying it over high heat in a wok is a technique brought by Chinese immigrants, and the dish is thought to have become popular in Thailand after the Second World War.', '菜名取自主角圣罗勒（krapao）。大火快炒的镬气技法由华人移民带入，据说这道菜在二战后风靡泰国。'],
    'carta-agridulces': ['El pollo frito con cerveza es tan querido en Corea del Sur que tiene nombre propio: chimaek, unión de chicken y maekju, «cerveza» en coreano.', 'Fried chicken with beer is so well loved in South Korea that it has a name of its own: chimaek, from chicken and maekju, the Korean word for beer.', '炸鸡配啤酒在韩国深受喜爱，还有专属名称 chimaek，由 chicken（炸鸡）与 maekju（韩语“啤酒”）合成。'],
    'carta-pastas-y-chop-suey': ['El chapché es uno de los platos más representativos de Corea del Sur. Nació durante la dinastía Joseon: se cuenta que un noble lo preparó para el rey, quien quedó tan encantado que lo nombró funcionario.', 'Chapché is one of South Korea’s best-known dishes. It dates from the Joseon dynasty: a nobleman is said to have made it for the king, who liked it so much that he gave him a post at court.', '韩式杂菜（chapché）是韩国最具代表性的菜肴之一，源于朝鲜王朝。相传一位贵族为国王烹制此菜，国王大为赞赏，遂封其为官。']
  }
};

/* The words of one dish, the same in every version of the menu: ours while the dish is as the house first wrote it, the kitchen's after that. */
(function () {
  'use strict';
  var FINE = window.TINJO_FINE, ORIG = {};
  function print(i) { return JSON.stringify([i.n, i.d || 0, i.v.map(function (v) { return v.l || 0; })]); }
  window.TINJO_MENU.items.forEach(function (i) { ORIG[i.id] = print(i); });
  window.TINJO_WORDS = function (K) {
    var at = { es: 0, en: 1, zh: 2 }[K.lang], L = K.L;
    function own(it) { return ORIG[it.id] !== print(it); } /* the kitchen has touched it: its words, not ours */
    function word(it, k) { var f = FINE.items[it.id]; return f && f[k] && !own(it) ? f[k][at] : it[k] ? L(it[k]) : ''; }
    function intro(id) { /* under the title of a section; it stops promising rice when one of its dishes comes without */
      var s = FINE.intros[id] ? FINE.intros[id][at] : K.plan.intros[id] ? L(K.plan.intros[id]) : '', live = window.TINJO_LIVE;
      return s && live ? live.riceIntro(s, K.cat(id), K.items(id)) : s;
    }
    function rice(it) { var live = window.TINJO_LIVE; return live ? live.riceNote(it, K.cat(it.c), K.items(it.c), K.lang) : ''; } /* and then each dish says it */
    function price(p) { return p == null ? '' : String(p).replace(/\B(?=(\d{3})+(?!\d))/g, K.lang === 'es' ? '\u00a0' : ','); }
    function either(o) { /* "chicken or fried tofu" */
      var w = o.map(L).map(function (x, i) { return i && K.lang !== 'zh' ? x.charAt(0).toLowerCase() + x.slice(1) : x; }), last = w.pop();
      return w.length ? w.join(K.lang === 'zh' ? '、' : ', ') + K.own('or') + last : last;
    }
    function marks(it) { var m = ' ' + (K.marks(it) || '') + ' '; return { hot: +(/ hot([123]) /.exec(m) || [0, 0])[1], veg: / veg /.test(m), gf: / gfopt /.test(m), from: (/ (jp|cn|th|in|kr|vn|ph|id|cr) /.exec(m) || [0, ''])[1] }; }
    function options(it) { /* what one can order it with. same: every choice costs the same; rows: [{ l: 'Shrimp', p: [['small', 6500], ['large', 9800]] }] */
      var v = it.v, all = v.map(function (x) { return x.p; }), same = !(v.length === 1 && !v[0].l) && v.length > 2 && all[0] != null && all.every(function (p) { return p === all[0]; });
      if (same || v.length < 2) return { same: same, price: all[0], names: same ? v.map(function (x) { return L(x.l); }) : [], unit: !same && v[0].l ? L(v[0].l) : '', rows: [] };
      var cut = v.map(function (x) { return L(x.l).split(' · '); }), pair = v.length > 2 && cut.every(function (c) { return c.length === 2; }), rows = [], seen = {};
      cut.forEach(function (c, k) { if (!pair) return rows.push({ l: L(v[k].l), p: [['', all[k]]] }); if (!seen[c[0]]) rows.push(seen[c[0]] = { l: c[0], p: [] }); seen[c[0]].p.push([c[1], all[k]]); });
      return { same: false, price: null, names: [], unit: '', pair: pair, rows: rows };
    }
    return { at: at, own: own, word: word, intro: intro, rice: rice, price: price, either: either, marks: marks, options: options };
  };
})();
