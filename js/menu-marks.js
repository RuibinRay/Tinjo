/* Tin Jo — las marcas de cada plato en la carta interactiva (menu.html).
   Este archivo SI se edita a mano. Una linea por plato:  'id-del-plato': 'marcas',
   Marcas, separadas por un espacio:
     pais de origen (la banderita sobre la foto):  jp cn th in kr vn ph id cr
     veg     vegetariano (esta en la carta vegetariana de la casa)
     vegopt  se puede pedir en version vegetariana
     gfopt   se puede pedir sin gluten (lista publicada por el restaurante)
     hot1    un poco picante     hot2  picante     hot3  muy picante
   Deje las comillas vacias si el plato no lleva ninguna marca.
   El picante y varios paises son una primera lectura de la carta impresa: confirmelos con cocina. */
window.TINJO_MENU_MARKS = {

  /* Sopas */
  'p02-sopa-miso': 'jp veg',
  'p02-sopa-agripicante': 'cn hot1',
  'p02-sopa-wantan': 'cn',
  'p02-tom-kha-gai': 'th hot1 gfopt',
  'p02-tom-yam-tale': 'th hot1 gfopt',
  'p02-t-ramen': 'jp',

  /* Ensaladas */
  'p03-som-tam-ensalada-de-papaya-verde': 'th hot1 gfopt',
  'p03-ensalada-maya-papaya': 'cr veg gfopt',
  'p03-yam-woon-sen-ensalada-de-fideos-transparentes': 'th vegopt hot1 gfopt',

  /* Entradas */
  'p04-rollitos-crujientes-tin-jo': 'cn vegopt',
  'p04-dumplings-al-vapor-o-fritos': 'cn vegopt',
  'p04-wantan-al-vapor': 'cn vegopt',
  'p04-wantan-frito': 'cn vegopt',
  'p04-paseo-por-asia-para-dos-personas': '',
  'p04-paseo-vegetariano-para-dos-personas': 'veg',
  'p05-edamame': 'jp veg gfopt',
  'p05-rollitos-verano-de-salmon': 'vn gfopt',
  'p05-rollitos-frescos-con-salsa-de-mani': 'vn veg gfopt',
  'p05-berenjenas-al-sambal': 'id veg hot1 gfopt',
  'p05-camarones-a-la-naranja': 'cn',
  'p05-tofu-crujiente-leila': 'cn veg',
  'p05-samosas': 'in veg',
  'p05-pakoras': 'in veg gfopt',

  /* Sushi nori-maki */
  'p06-californiano': 'jp',
  'p06-camaron': 'jp gfopt',
  'p06-vegetariano': 'jp veg gfopt',
  'p06-lox': 'jp gfopt',

  /* Curry de Tailandia */
  'p07-curry-de-camaron-y-pina': 'th gfopt',
  'p07-curry-de-pescado-en-leche-de-coco': 'th gfopt',
  'p07-curry-de-pollo-en-leche-de-coco': 'th gfopt',
  'p07-curry-de-res-masaman': 'th gfopt',
  'p07-curry-verde-vegetariano': 'th veg gfopt',
  'p07-curry-de-berenjena': 'th veg gfopt',

  /* Curry de India */
  'p08-curry-vegetariano': 'in veg',
  'p08-murg-masala-curry-de-pollo': 'in gfopt',
  'p08-pescado-masala-curry-de-pescado': 'in gfopt',
  'p08-palet-panner-espinaca-con-queso': 'in veg gfopt',

  /* A la parrilla */
  'p09-teriyaki-de-lomito-230-g': 'jp',
  'p09-teriyaki-de-pollo': 'jp',
  'p09-teriyaki-de-salmon': 'jp',
  'p09-salmon-thai-al-coco': 'th gfopt',

  /* A fuego lento y al vapor */
  'p10-costillas-de-cerdo-adobo-mila': 'ph',
  'p10-sambal-de-mariscos': 'id hot2 gfopt',
  'p10-ma-po-tofu-picante-sichuan': 'cn veg hot2',
  'p10-filet-de-pescado-chino-al-vapor': 'cn',
  'p10-filet-de-pescado-vietnamita-al-vapor': 'vn gfopt',

  /* Pad Krapao */
  'p11-pad-krapao-de-pescado': 'th hot1 gfopt',
  'p11-pad-krapao-de-camaron': 'th hot1 gfopt',
  'p11-pad-krapao-de-pollo': 'th hot1 gfopt',
  'p11-pad-krapao-de-res': 'th hot1 gfopt',

  /* Arroz tostado */
  'p11-tesoros-de-la-tierra': 'cn gfopt',
  'p11-tesoros-de-la-mar': 'cn gfopt',
  'p11-tesoros-de-verduras-y-tofu': 'cn veg gfopt',

  /* Salteados */
  'p12-bulgogi': 'kr gfopt',
  'p12-mongolian-beef-tin-jo': 'cn',
  'p12-camarones-al-sichuan': 'cn hot2',
  'p12-plato-tin-jo': 'cn',
  'p12-camaron-kung-pao': 'cn hot1 gfopt',
  'p12-pollo-kung-pao': 'cn hot1 gfopt',
  'p12-tofu-kung-pao': 'cn veg hot1 gfopt',
  'p12-verduras-mixtas-con-tofu': 'cn veg gfopt',
  'p12-bok-choy-salteado': 'cn veg gfopt',

  /* Agridulces */
  'p13-a-la-naranja': 'cn vegopt',
  'p13-pescado-frito-festivo-agridulce': 'cn gfopt',
  'p13-pollo-frito-coreano': 'kr hot2 gfopt',

  /* Arroces */
  'p14-arroz-tin-jo': 'cn gfopt',
  'p14-arroz-frito-con-camarones': 'cn gfopt',
  'p14-arroz-frito-vegetariano-con-hierbas': 'cn veg gfopt',

  /* Acompañamientos */
  'p14-hojas-verdes-de-temporada': 'veg gfopt',
  'p14-arroz-frito-con-huevo-y-cebollin': 'cn',
  'p14-ensalada-de-mostaza-china': 'cn',
  'p14-arroz-aromatico-de-jazmin': 'th',
  'p14-papas-a-la-plancha': '',
  'p14-vegetales-salteados-o-al-vapor': '',
  'p14-kimchi-de-mostaza-china': 'kr hot1',

  /* Pastas y chop suey */
  'p15-chapche-coreano': 'kr vegopt gfopt',
  'p15-pad-thai': 'th vegopt gfopt',
  'p15-chop-suey-tin-jo': 'cn',

  /* Menú de niños */
  'kids-menu-de-ninos': 'vegopt',

  /* Postres */
  'p16-khao-neao-con-helado-de-coco': 'th',
  'p16-mousse-de-chocolate': '',
  'p16-tarta-cremosa-de-maracuya': '',
  'p16-lotus-de-manzana': '',
  'p16-tempura-de-banano': '',
  'p16-kheer': 'in',
  'p16-flan-de-coco': '',
  'p16-lichis-sobre-hielo': '',
  'p16-tin-jo-sorbets-y-helados': '',
  'p16-trio-de-sorbet': '',

  /* Sopas y ensaladas (carta vegetariana) */
  'p17-ensalada-maya-papaya': 'cr veg gfopt',
  'p17-sopa-miso': 'jp veg',
  'p17-sopa-de-coco-con-hongos-y-hierbas': 'th veg',
  'p17-som-tam-ensalada-de-papaya-verde': 'th veg hot1 gfopt',
  'p17-yam-woon-sen': 'th veg hot1 gfopt',
  'p17-t-ramen': 'jp veg',

  /* Entradas (carta vegetariana) */
  'p18-paseo-vegetariano-para-dos': 'veg',
  'p18-sushi-nori-maki': 'jp veg',
  'p18-edamame': 'jp veg gfopt',
  'p18-dumplings-al-vapor-o-fritas': 'cn veg',
  'p18-wantan-al-vapor-con-dos-salsas': 'cn veg',
  'p18-berenjenas-al-sambal': 'id veg hot1 gfopt',
  'p18-rollitos-frescos-con-salsa-de-mani': 'vn veg gfopt',
  'p19-rollitos-crujientes-tin-jo': 'cn veg',
  'p19-wantan-frito-vegetariano': 'cn veg',
  'p19-tofu-crujiente-leila': 'cn veg',
  'p19-pakoras': 'in veg gfopt',
  'p19-samosas': 'in veg',

  /* Platos fuertes (carta vegetariana) */
  'p20-palak-panner': 'in veg gfopt',
  'p20-curry-verde-tailandes-vegetariano': 'th veg gfopt',
  'p20-curry-tailandes-de-berenjena': 'th veg gfopt',
  'p20-curry-vegetariano-de-la-india': 'in veg',
  'p20-bok-choy-salteado': 'cn veg gfopt',
  'p20-pad-krapao-de-tofu': 'th veg hot1',
  'p21-verduras-mixtas-salteadas-con-tofu': 'cn veg gfopt',
  'p21-tofu-kung-pao': 'cn veg hot1 gfopt',
  'p21-hojas-verdes-de-temporada': 'veg gfopt',
  'p21-tofu-crujiente-a-la-naranja': 'cn veg',
  'p21-ma-po-tofu-picante-sichuan': 'cn veg hot2',

  /* Fideos y arroces (carta vegetariana) */
  'p22-chapche-coreano-vegetariano': 'kr veg gfopt',
  'p22-pad-thai-vegetariano': 'th veg gfopt',
  'p22-shop-suey-vegetariano': 'cn veg',
  'p22-arroz-frito-vegetariano-con-hierbas': 'cn veg gfopt',
  'p22-arroz-tostado-vegetariano': 'cn veg gfopt'
};
