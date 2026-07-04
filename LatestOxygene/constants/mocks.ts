import dayjs from 'dayjs';
import {
  IArticle,
  IArticleOptions,
  IBasket,
  ICategory,
  IExtra,
  ILocation,
  INotification,
  IProduct,
  IUser,
} from './types';
import {Image} from 'react-native';
import {NavigationProp, useNavigation} from '@react-navigation/native';

// users
export const USERS: IUser[] = [
  {
    id: 1,
    name: 'Article 1',
    department: 'Article 1',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about: 'Article 1',
    avatar:
      'https://media.licdn.com/dms/image/D5603AQFkv0gWIaXsNg/profile-displayphoto-shrink_200_200/0/1674059696288?e=1706140800&v=beta&t=D24DXJDVeWN0BaHFfr7IrkOkSJhTnTEVPZcBcJSeuxI',
  },
  {
    id: 2,
    name: 'Article 2',
    department: 'Article 2',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about: 'Article 2',
    avatar: '../assets/images/Logo_Oxygene.png',
  },
  {
    id: 3,
    name: 'Article 3',
    department: 'Article 3',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about: 'Article 3',
    avatar: '../assets/images/Logo_Oxygene.png',
  },
  {
    id: 4,
    name: 'Article 4',
    department: 'Article 4',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about: 'Article 4',
    avatar: '../assets/images/Logo_Oxygene.png',
  },
  {
    id: 5,
    name: 'Mathew Glock',
    department: 'HR Manager',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about:
      'Decisions: If you can’t decide, the answer is no. If two equally difficult paths, choose the one more painful in the short term (pain avoidance is creating an illusion of equality).',
    avatar:
      'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?fit=crop&w=80&q=80',
  },
  {
    id: 6,
    name: 'Emma Roberts',
    department: 'HR Manager',
    stats: {posts: 323, followers: 53200, following: 749000},
    social: {twitter: 'CreativeTim', dribbble: 'creativetim'},
    about:
      'Decisions: If you can’t decide, the answer is no. If two equally difficult paths, choose the one more painful in the short term (pain avoidance is creating an illusion of equality).',
    avatar:
      'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?fit=crop&w=80&q=80',
  },
];

// following cards
export const FOLLOWING: IProduct[] = [
  {
    id: 1,
    type: 'vertical',
    title: 'Unique activities with local experts.',
    image:
      'https://images.unsplash.com/photo-1604998103924-89e012e5265a?fit=crop&w=450&q=80',
  },
  {
    id: 2,
    type: 'vertical',
    title: 'The highest status people.',
    image:
      'https://images.unsplash.com/photo-1563492065599-3520f775eeed?fit=crop&w=450&q=80',
  },
  {
    id: 3,
    type: 'horizontal',
    title: 'Experiences and things to do wherever you are.',
    image:
      'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?fit=crop&w=450&q=80',
  },
  {
    id: 4,
    type: 'vertical',
    title: 'Get more followers and grow.',
    image:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?fit=crop&w=450&q=80',
  },
  {
    id: 5,
    type: 'vertical',
    title: 'New ways to meet your business goals.',
    image:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?fit=crop&w=450&q=80',
  },
  {
    id: 6,
    type: 'horizontal',
    title: 'Adventures - Multi day trips with meals and stays.',
    image:
      'https://images.unsplash.com/photo-1468078809804-4c7b3e60a478?fit=crop&w=450&q=80',
  },
];

// trending cards
export const TRENDING: IProduct[] = [
  {
    id: 1,
    type: 'horizontal',
    title: 'Experiences and things to do wherever you are.',
    image:
      'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?fit=crop&w=450&q=80',
  },
  {
    id: 2,
    type: 'vertical',
    title: 'The highest status people.',
    image:
      'https://images.unsplash.com/photo-1563492065599-3520f775eeed?fit=crop&w=450&q=80',
  },
  {
    id: 3,
    type: 'vertical',
    title: 'Unique activities with local experts.',
    image:
      'https://images.unsplash.com/photo-1604998103924-89e012e5265a?fit=crop&w=450&q=80',
  },
  {
    id: 4,
    type: 'vertical',
    title: 'Adventures - Multi day trips with meals and stays.',
    image:
      'https://images.unsplash.com/photo-1468078809804-4c7b3e60a478?fit=crop&w=450&q=80',
  },
  {
    id: 5,
    type: 'vertical',
    title: 'New ways to meet your business goals.',
    image:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?fit=crop&w=450&q=80',
  },
];

export const ANNOUNCERS: IProduct[] = [
  {
    id: 0,
    type: 'horizontal',
    name: 'Orange',
    gps: 'Orange Tunisie Siège',
    latitude: 36.85847168764056,
    longitude: 10.20170931333941,
    facebook: 'https://www.facebook.com/orange.tn/?brand_redir=7558451780',
    phone: '31111150',
    website: 'https://www.orange.tn/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/Orange.mp4',
    title:
      "Orange, Fournisseur d'accès Internet, est un leader des télécommunications en Tunisie, offrant des services haut débit et des solutions connectées. Avec innovation et fiabilité, Orange garde les Tunisiens connectés, informés et divertis, redéfinissant les normes de l'accès Internet.",
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/03/Logo-Orange.jpg',
  },
  {
    id: 1,
    type: 'vertical',
    name: 'Ooredoo Tunisie',
    latitude: 36.835098080231816,
    longitude: 10.242619204828856,
    facebook: 'https://www.facebook.com/ooredootn',
    gps: 'Ooredoo, 1bis Rue du Lac Windemere, Tunis 2053',
    website: 'https://www.ooredoo.tn/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/Ooredoo.mp4',
    phone: '22111111',
    title:
      'Ooredoo Tunisie, 1er opérateur privé de télécommunications en Tunisie.',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/03/Logo-Ooredoo.jpg',
  },
  {
    id: 2,
    type: 'vertical',
    name: 'Tunisie Telecom',
    latitude: 37.27292482920853,
    longitude: 9.873252820270283,
    gps: '37.27281093899886, 9.873287679437366',
    facebook: 'https://www.facebook.com/TunisieTelecom',
    phone: '71001298',
    website: 'https://www.tunisietelecom.tn/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/TT.mp4',
    title:
      'Tunisie Telecom élu meilleur réseau en 2019, 2020, 2021,2022 et 2023 🥇.',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/TT.jpg',
  },
  {
    id: 3,
    type: 'horizontal',
    name: 'Sanabel Carthage',
    latitude: 36.77277955184787,
    longitude: 10.230284628413415,
    gps: 'sanabel carthage, ZI MEGRINE COUTEAU 2033, Ben Arous 2033',
    facebook: 'https://www.facebook.com/sanabelcarthage',
    phone: '73322582',
    website: 'https://www.sanabelcarthage.com/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Sanebel.mp4',
    title: `Sanabel Carthage est une marque tunisienne spécialisée dans la fabrication de semoule, farine, pâtes et couscous de qualité supérieure 100% blé dur. Leader de la semoule en Tunisie, nous cultivons l'amour et la passion pour des saveurs exceptionnelles.`,
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Sanabel.jpg',
  },
  {
    id: 4,
    type: 'vertical',
    name: 'Coca-Cola',
    latitude: 36.847104987328876,
    longitude: 10.243869520208028,
    gps: 'Coca-Cola',
    facebook: 'https://www.facebook.com/cocacolatn',
    website: 'https://www.coca-cola.com/xa/fr',
    phone: '',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2025/08/coca.mp4',
    title: `The Coca-Cola Facebook Page is a collection of your stories showing how people from around the world have helped make Coke into what it is today.`,
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/cocacola.png',
  },
  {
    id: 5,
    type: 'vertical',
    gps: '28-34 Ave Habib Bourguiba, Tunis',
    name: 'Boga Tunisie',
    latitude: 36.80043497296278,
    longitude: 10.183267916392017,
    facebook: 'https://www.facebook.com/bogatunisie',
    phone: '',
    website: '',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Sanebel.mp4',
    title:
      'Boga est une boisson gazeuse authentiquement tunisienne, lancée en 1947 qui compte différentes saveurs !',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Boga.jpg',
  },
  {
    id: 6,
    type: 'horizontal',
    name: 'Attijari bank Tunisie',
    latitude: 36.84680087273855,
    longitude: 10.188288965907676,
    gps: '36.847821244457286, 10.188079047446225',
    facebook: 'https://www.facebook.com/AttijariBankTunisie',
    phone: '70012000',
    website: 'https://www.attijaribank.com.tn/fr',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/07/Attijari.mp4',
    title: 'Attijari bank Tunisie est une banque tunisienne universelle.',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/log.jpg',
  },
  {
    id: 7,
    type: 'vertical',
    name: 'Wafacash Tunisie',
    latitude: 36.847104987328876,
    longitude: 10.243869520208028,
    gps: 'Wafacash Tunisie',
    facebook: 'https://www.facebook.com/wafacashtunisie',
    phone: '36031818',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Wafacash-Tunisie.mp4',
    title: `Acteur Majeur de l'inclusion financière en Tunisie. One-stop-shop des services financiers de proximité.`,
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/11/WafaCash.jpg',
  },
  {
    id: 8,
    type: 'vertical',
    gps: 'Zitouna Payment, Immeuble Majda',
    name: 'IZI - Zitouna Payment',
    latitude: 36.84594938442447,
    longitude: 10.281524606070585,
    facebook: 'https://www.facebook.com/izitunisie',
    phone: '70223388',
    website: 'https://www.zitounapayment.com/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2024/08/IZI.mp4',
    title:
      'Bienvenue sur la page officielle de Zitouna Paiement.مرحبا في الصفحة الرسمية لمؤسسة الزيتونة للدفع',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/08/434074555_403915552341284_5730590550079763801_n.jpg',
  },
  {
    id: 9,
    type: 'horizontal',
    name: 'BIAT',
    latitude: 36.800977843257684,
    longitude: 10.179283616236127,
    gps: 'BIAT Agence France',
    facebook: 'https://www.facebook.com/BanqueInternationaleArabedeTunisie',
    phone: '71131000',
    website: 'https://www.biat.com.tn/',
    video: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/BIAT.mp4',
    title: 'La BIAT est une banque de proximité, socialement responsable',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/12/BIAT.jpg',
  },
  {
    id: 10,
    type: 'vertical',
    name: 'Société nationale de distribution des pétroles AGIL Energy S.A',
    latitude: 36.84101485899898,
    longitude: 10.195405516268421,
    gps: 'National Distribution Company Ajil Oil H.kh.a.',
    facebook: 'https://www.facebook.com/agil.com.tn',
    phone: '70284500',
    website: 'https://agilenergy.com.tn/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Societe-nationale-de-distribution-des-petroles-AGIL-Energy-S.A.mp4',
    title:
      'La Société Nationale de Distribution des Pétroles AGIL Energy S.A. Entreprise de production et de distribution d’énergie',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/11/Agil.jpg',
  },
  {
    id: 11,
    type: 'vertical',
    name: 'Yaourt Délice Tunisie',
    latitude: 36.85388485051349,
    longitude: 10.297975865833537,
    gps: 'immeuble JOUMANA',
    facebook: 'https://www.facebook.com/YaourtDeliceTunisie?locale=fr_FR',
    phone: '80100400',
    website: 'https://www.delice.tn/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Delice-Fruits.mp4',
    title:
      'Délice met aujourd’hui tout son savoir-faire et son expertise au service des consommateurs afin de leur fournir des produits de qualités leur permettant d’avoir une alimentation saine. Du lait soigneusement sélectionné et collecté de chez nos agriculteurs locaux, un contrôle qualité aux normes internationales et de l’innovation tous les jours pour vous servir le meilleur des produits laitiers !',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Delicetn.jpg',
  },
  {
    id: 12,
    type: 'vertical',
    name: 'Vitalait',
    latitude: 36.82313353724087,
    longitude: 10.157240727674347,
    gps: 'Vitalait',
    facebook: 'https://www.facebook.com/vitalait.tn',
    phone: '36277000',
    website: 'https://www.vitalait.net/tun/fr',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Vitalait.mp4',
    title:
      'La marque Vitalait est présente sur le marché Tunisien depuis 25 ans. Elle opère sur une gamme variée de produits laitiers. ',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Vitalait.jpg',
  },
  {
    id: 13,
    type: 'vertical',
    name: 'SICAM Tunisia',
    latitude: 36.65735251940254,
    longitude: 9.613033650252893,
    gps: 'Route du KEF 9070 Medjez el-Bab, Tunisie',
    facebook: 'https://www.facebook.com/SICAMTunisia',
    phone: '78560577',
    website: 'https://www.sicam-tunisia.com/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/07/SICAM-Tunisia.mp4',
    title:
      'SICAM (Société Industrielle des Conserves Alimentaires de Medjez el Bab)',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/07/382855432_713683317471597_7930959864831843077_n.jpg',
  },
  {
    id: 14,
    type: 'horizontal',
    name: 'Danup Tunisie',
    latitude: 36.839535794226535,
    longitude: 10.298392873289165,
    gps: 'Iguane Solutions Tunisie, 8e étage , immeuble Joumana, III',
    facebook: 'https://www.facebook.com/DanupTunisie',
    phone: '80100400',
    website: 'https://www.instagram.com/danuptunisia/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/03/Danup-Tunisie.mp4',
    title: 'Bienvenue chez Danup Tunisie',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/07/Danup.jpg',
  },
  {
    id: 15,
    type: 'vertical',
    name: 'EL MAZRAA',
    latitude: 37.214027641638125,
    longitude: 10.121087702471213,
    facebook: 'https://www.facebook.com/ElMazraaTN',
    gps: 'EL MAZRAA RAS JEBEL',
    website:
      'https://www.elmazraa.com/?fbclid=IwAR260OxErBIox96Bf38lhF9vM00AhoTnAXqssJVbIfxAwCKOjN6WW1e-KN0_aem_Afv0sQuaX0n2mOTthR_PCIaH3MIyGVrulN3AZYYELIjNmCAiu3LwoNUm1WLzd2Igc-vUx_xGjmS5xPY0vJlYLJmH',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/mazr3a-ezgif.com-resize-video.mp4',
    phone: '70020680',
    title:
      'La société El Mazraa, filiale de Poulina Group Holding (PGH) est spécialisée dans l’élevage et l’abattage des volailles ainsi que dans la transformation et la commercialisation de produits avicoles.',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/El-Mazraa.jpg',
  },
  {
    id: 16,
    type: 'vertical',
    gps: 'Intermeuble Bizerte, bizerte, Zarzouna 7021',
    name: 'InterMeuble',
    latitude: 37.262793848645444,
    longitude: 9.883084351075532,
    facebook: 'https://www.facebook.com/InterMeuble',
    phone: '25690001',
    website: 'https://intermeuble.com.tn/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/08/7d0c9be9-34b4-48d8-839c-0e507b47e76e.mp4',
    title:
      'toujours plus chic moins cher في أنتــــار موبل الأسوام و المودالات',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/08/InterMeuble.jpg',
  },
  {
    id: 17,
    type: 'vertical',
    name: 'Meubles et décor abbassi MB ',
    facebook:
      'https://www.facebook.com/profile.php?id=100027227571209&locale=fr_FR',
    latitude: 37.13866135143224,
    longitude: 9.77863343068944,
    phone: '26831465',
    website: '72462296',
    gps: 'Meuble et electro ABBASSI',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/meubleabassi-ezgif.com-resize-video.mp4',
    title: `Produits,service et des prix incommparable chez nous
Profitez tres vite á cet occasion et vous etes bienvenu`,
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Meuble_AbbassiV2.jpg',
  },
  {
    id: 18,
    type: 'vertical',
    name: 'Julia Maison de Beauté',
    facebook: 'https://www.facebook.com/profile.php?id=100090778387917',
    gps: 'Maison Julia',
    latitude: 37.28453629749017,
    longitude: 9.870822866825236,
    phone: '21633392',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/maisonjulia-ezgif.com-resize-video.mp4',
    title:
      "Maison Julia vous offre le raffinement esthétique et l'élégance afin d'avoir la présence de vos rêves",
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Julia-Maison.jpg',
  },
  {
    id: 19,
    type: 'horizontal',
    name: 'TPM Maghraoui',
    latitude: 37.276823714987835,
    longitude: 9.861403266824807,
    facebook: 'https://www.facebook.com/TPM.Maghraoui',
    phone: '26262749',
    gps: 'TPM Maghraoui',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/tpmmaghraoui-ezgif.com-resize-video.mp4',
    title:
      'Société TPM est une société de vente des produits métallurgiques , article de décoration',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/TP-Maghraoui.jpg',
  },
  {
    id: 20,
    type: 'vertical',
    name: 'Bizerta Cuisine',
    gps: '6WV6+4QC, Menzel Jemil',
    facebook: 'https://www.facebook.com/profile.php?id=100041536490717',
    phone: '29639266',
    website: '',
    latitude: 37.24288934099701,
    longitude: 9.911879866823053,
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/bizertacuisine-ezgif.com-resize-video-1.mp4',
    title:
      'Bizerta Cuisine entreprise spécialisée dans la fabrication des meubles de cuisine . Elle intervient de la conception de vos projets en dessins 3D (Bureau d’Études) à la fabrication, la livraison et la pose de toute réalisation de rénovation d’espaces notamment les meubles de chambres (dressings, placards), de cuisines et de salles de bain ainsi que les composites en MDF, la peinture et les faux plafonds…. Dans le respect des normes et des préoccupations écologiques',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Bizerta_Cuisine.jpg',
  },
  {
    id: 21,
    type: 'vertical',
    name: 'SOPAT',
    gps: 'SOPAT',
    facebook: 'https://www.facebook.com/profile.php?id=100063740123072',
    phone: '27957623',
    latitude: 37.218856127799576,
    longitude: 10.119070124494096,
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/sopat-ezgif.com-resize-video.mp4',
    title:
      'Société Pièces Auto Mondher Tmime. Vente des pièces de rechanges automobile en gros et en détail',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/SOPAT.jpg',
  },
  {
    id: 22,
    type: 'vertical',
    name: 'Arc en Ciel',
    facebook: 'https://www.facebook.com/profile.php?id=100077011765007',
    phone: '92614609',
    latitude: 36.87791431341266,
    longitude: 10.32493055882403,
    gps: '37.219472, 10.117472',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/arcenciel-ezgif.com-resize-video.mp4',
    title:
      "Bienvenue chez Arc en Ciel! Votre destination pour tous les besoins en équipements domestiques. Découvrez notre gamme complète d'articles de cuisine, Électroménagers, Sanitaires, Portes et bien plus encore.",
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Arc-En-Ciel.jpg',
  },
  {
    id: 23,
    type: 'vertical',
    gps: 'Bijouterie prestige',
    name: 'Bijouterie prestige',
    latitude: 37.27319384598557,
    longitude: 9.870198280316016,
    facebook: 'https://www.facebook.com/bijprestige',
    phone: '25828500',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/bijouterieprestige-ezgif.com-resize-video.mp4',
    title:
      'Bijouterie-Prestige peut concevoir, réaliser, acheter, ou vendre des bijoux fabriqués à partir de métaux précieu. or, argent ou de platine façonnées ou non.',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/Bijouterie-Prestige.png',
  },
  {
    id: 24,
    type: 'horizontal',
    name: 'Khadraoui TEK',
    gps: 'Av. Habib Bourguiba, 7000 Bizerte, Tunisia',
    facebook: 'https://www.facebook.com/KhadraouiTek',
    phone: '98136397',
    latitude: 37.21740435271987,
    longitude: 10.120027438874931,
    website: 'https://khadraouitek.tn/',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Khadhraoui-Tek.mp4',
    title:
      'Découvrez chez Khadraoui TEK une large gamme de smartphones à prix imbattable !',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/08/Khadhraoui-Tek.jpg',
  },
  {
    id: 25,
    type: 'vertical',
    gps: 'R R 31, Cebalat Ben Ammar',
    name: 'Bergachi Meubles',

    latitude: 36.872171446856285,
    longitude: 10.115459198097266,
    facebook: 'https://www.facebook.com/profile.php?id=100064514840260',
    phone: '50807859',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/02/Barguechi.mp4',
    title: 'Meubles . Electro . Cuisine. Décoration. Dressing.',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/02/barguechi.jpg',
  },
  {
    id: 26,
    type: 'vertical',
    gps: 'Menzel Bourguiba',
    name: 'Housni Arbi',
    latitude: 37.1553217565845,
    longitude: 9.790939483007037,
    facebook: 'https://www.facebook.com/housni.arbi',
    phone: '50847298',
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/02/Electro-Hosni.mp4',
    title: 'Electro Hosni.',
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2025/02/electro.jpg',
  },
  {
    id: 27,
    type: 'horizontal',
    name: 'Centre de formation Mahmoud SAM',
    gps: 'Centre de formation Mahmoud SAM',
    facebook: 'https://www.facebook.com/profile.php?id=61550030205362',
    phone: '98141462',
    latitude: 37.27844619920418,
    longitude: 9.86975763981624,
    website: '',
    video:
      'https://www.radiooxygene.tn/wp-content/uploads/2024/04/sam-ezgif.com-resize-video.mp4',
    title: "Centre de Formation Professionnelle agréé par l'Etat",
    image: 'https://www.radiooxygene.tn/wp-content/uploads/2024/04/SAM.jpg',
  },
];

// categories
export const CATEGORIES: ICategory[] = [
  {id: 1, name: 'title1'},
  {id: 3, name: 'title3'},
  {id: 5, name: 'title5'},
  {id: 2, name: 'title2'},
  {id: 6, name: 'title6'},
  {id: 4, name: 'title4'},
];

// article options
export const ARTICLE_OPTIONS: IArticleOptions[] = [
  {
    id: 1,
    title: 'Single room in center',
    description:
      'As Uber works through a huge amount of internal management turmoil, the company is also consolidating.',
    type: 'room',
    guests: 1,
    sleeping: {total: 1, type: 'sofa'},
    price: 89,
    user: USERS[0],
    image:
      'https://images.unsplash.com/photo-1543489822-c49534f3271f?fit=crop&w=450&q=80',
  },
  {
    id: 2,
    title: 'Cosy apartment',
    description:
      'Different people have different taste, and various types of music have many ways of leaving an impact on someone.',
    type: 'apartment',
    guests: 3,
    sleeping: {total: 2, type: 'bed'},
    price: 200,
    user: USERS[0],
    image:
      'https://images.unsplash.com/photo-1603034203013-d532350372c6?fit=crop&w=450&q=80',
  },
  {
    id: 3,
    title: 'Single room in center',
    description:
      'As Uber works through a huge amount of internal management turmoil, the company is also consolidating.',
    type: 'room',
    guests: 1,
    sleeping: {total: 1, type: 'sofa'},
    price: 89,
    user: USERS[0],
    image:
      'https://images.unsplash.com/photo-1543489822-c49534f3271f?fit=crop&w=450&q=80',
  },
];

// offers
export const OFFERS: IProduct[] = [
  {
    id: 1,
    type: 'vertical',
    title: 'Unique activities with local experts.',
    image:
      'https://images.unsplash.com/photo-1604998103924-89e012e5265a?fit=crop&w=450&q=80',
  },
  {
    id: 2,
    type: 'vertical',
    title: 'The highest status people.',
    image:
      'https://images.unsplash.com/photo-1563492065599-3520f775eeed?fit=crop&w=450&q=80',
  },
  {
    id: 3,
    type: 'vertical',
    title: 'Get more followers and grow.',
    image:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?fit=crop&w=450&q=80',
  },
  {
    id: 4,
    type: 'vertical',
    title: 'New ways to meet your business goals.',
    image:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?fit=crop&w=450&q=80',
  },
];

// rental locations
export const LOCATIONS: ILocation[] = [
  {id: 1, city: 'Paris', country: 'France'},
  {id: 2, city: 'Rome', country: 'Italy'},
  {id: 3, city: 'London', country: 'United Kingdom'},
];

// articles
export const ARTICLES: IArticle[] = [
  {
    id: 1,
    title: 'Radio Oxygene 1',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[0],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[0],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Gym/Programs',
  },
  {
    id: 2,
    title: 'Radio Oxygene 2',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[0],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Logo_Oxygene.png'),
    user: USERS[1],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Food',
  },
  {
    id: 3,
    title: 'Radio Oxygene 3',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[0],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Logo_Oxygene.png'),
    user: USERS[2],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Food',
  },
  {
    id: 25,
    title: 'Radio Oxygene 3',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[4],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Logo_Oxygene.png'),
    user: USERS[2],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Food',
  },
  {
    id: 26,
    title: 'Radio Oxygene 3',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[5],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Logo_Oxygene.png'),
    user: USERS[2],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Food',
  },
  {
    id: 4,
    title: 'Radio Oxygene 4',
    description:
      'Radio Oxygene FM is a vibrant Tunisian radio station known for its eclectic mix of music genres, engaging talk shows, and informative news broadcasts, captivating listeners with its dynamic and diverse programming.',
    category: CATEGORIES[0],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Logo_Oxygene.png'),
    user: USERS[3],
    timestamp: dayjs().unix(),
    name: 'Radio Oxygene',
    type: 'Food',
  },
  {
    id: 5,
    title: 'Exotic Fruit Blends',
    description: `Pineapple Ginger Zing: Juice fresh pineapples with a hint of ginger for a zingy and tropical elixir. Add a squeeze of lime juice and a touch of honey for a well-balanced flavor. Serve over ice and garnish with a ginger slice for an extra kick.`,
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[4],
    timestamp: dayjs().unix(),
    name: 'Pineapple_Ginger_Zing_Juice',
    type: 'Juices',
  },
  {
    id: 6,
    title: 'Exotic Fruit Blends',
    description:
      'Pomegranate Punch: Juice fresh pomegranate seeds and mix with a splash of cranberry juice for a vibrant and antioxidant-rich juice. Serve chilled and garnish with a few pomegranate arils for an elegant touch.',
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[5],
    timestamp: dayjs().unix(),
    name: 'Pomegranate_Punch',
    type: 'Juices',
  },
  {
    id: 7,
    title: 'Exotic Fruit Blends',
    description:
      'Tropical Paradise: Blend together fresh pineapple, mango, and a splash of orange juice for a vibrant and tropical fruit juice. Serve over ice and garnish with a pineapple wedge for a taste of paradise.',
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[6],
    timestamp: dayjs().unix(),
    name: 'Tropical_Paradise_Juice',
    type: 'Juices',
  },
  {
    id: 8,
    title: 'Exotic Fruit Blends',
    description:
      'Watermelon Refresher: Juice juicy watermelon chunks for a sweet and hydrating summer drink. Add a splash of lime juice and garnish with a sprig of mint for a refreshing twist.',
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[1],
    timestamp: dayjs().unix(),
    name: 'Watermelon_Refresher',
    type: 'Juices',
  },
  {
    id: 9,
    title: 'Exotic Fruit Blends',
    description:
      'Berry Blast: Combine a mix of fresh berries such as strawberries, blueberries, and raspberries with a squeeze of lemon juice and a touch of honey. Blend until smooth and strain for a delicious and tangy berry juice.',
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[5],
    timestamp: dayjs().unix(),
    name: 'Berry_Blast',
    type: 'Juices',
  },
  {
    id: 10,
    title: 'Exotic Fruit Blends',
    description:
      'Citrus Sunrise: Squeeze the juice of oranges, grapefruits, and a splash of lime to create a zesty and invigorating citrus juice. Serve chilled and garnish with a citrus slice for a vibrant presentation.',
    category: CATEGORIES[1],
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    user: USERS[6],
    timestamp: dayjs().unix(),
    name: 'Citrus_Sunrise_juice',
    type: 'Juices',
  },
  {
    id: 11,
    description:
      'Nutty Delight: Prepare a caramel pecan cake drizzled with caramel sauce, decorated with toasted pecans, and finished with a sprinkle of sea salt for a perfect balance of flavors.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    location: LOCATIONS[0],
    rating: 4.9,
    timestamp: dayjs().unix(),
    name: 'Chocolate',
    type: 'Cakes',
    title: 'Flavors of Elegance',
  },
  {
    id: 12,
    description:
      'Decadent Chocolate Delight: Craft a multi-layered chocolate cake with luscious ganache, topped with curls of dark and white chocolate for an irresistible treat.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    location: LOCATIONS[1],
    rating: 4.5,
    timestamp: dayjs().unix(),
    name: 'Decadent',
    type: 'Cakes',
    title: 'Flavors of Elegance',
  },
  {
    id: 13,
    description:
      'Red Velvet Indulgence: Prepare a classic red velvet cake with a velvety cream cheese frosting, garnished with delicate red velvet crumbs for an elegant presentation.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'Red',
    type: 'Cakes',
    title: 'Flavors of Elegance',
  },
  {
    id: 14,
    description:
      'Nutty Delight: Prepare a caramel pecan cake drizzled with caramel sauce, decorated with toasted pecans, and finished with a sprinkle of sea salt for a perfect balance of flavors.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://restoappbucket.s3.amazonaws.com/resto/Cakes/Nutty_Delight/Nutty_Delight.jpg',
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'Nutty_Delight',
    type: 'Cakes',
    title: 'Flavors of Elegance',
  },
  {
    id: 15,
    description:
      'Berry Bliss: Design a vanilla cake filled with layers of fresh berries—strawberries, blueberries, and raspberries—topped with a glossy berry glaze.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://restoappbucket.s3.amazonaws.com/resto/Cakes/Berry_Bliss/Berry_Bliss.jpg',
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'Berry_Bliss',
    type: 'Cakes',
    title: 'Flavors of Elegance',
  },
  {
    id: 16,
    description:
      'BBQ Chicken Pizza: Top a pizza crust with tangy barbecue sauce, cooked chicken, red onions, bell peppers, and a generous amount of melted cheese for a delightful and savory meal.',
    category: CATEGORIES[2], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://restoappbucket.s3.amazonaws.com/resto/Pizzas/BBQ_Chicken_Pizza/BBQ_Chicken_Pizza.jpg',
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'BBQ_Chicken_Pizza',
    type: 'Pizzas',
    title: 'International Inspired Pizzas',
  },
  {
    id: 17,
    description:
      'A classic margherita pizza with melted mozzarella, fresh basil, and vibrant tomato sauce',
    category: CATEGORIES[2], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://restoappbucket.s3.amazonaws.com/resto/Pizzas/Classic_Margherita_Pizza/Classic_Margherita_Pizza.jpg',
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'Classic_Margherita_Pizza',
    type: 'Pizzas',
    title: 'International Inspired Pizzas',
  },
  {
    id: 18,
    description:
      'A traditional pizza with melted cheese, pepperoni, and vegetables',
    category: CATEGORIES[2], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://restoappbucket.s3.amazonaws.com/resto/Pizzas/Traditional_Pizza/Traditional_Pizza.jpg',
    location: LOCATIONS[2],
    rating: 4.8,
    timestamp: dayjs().unix(),
    name: 'Traditional_Pizza',
    type: 'Pizzas',
    title: 'International Inspired Pizzas',
  },
];

// rental recommendations
export const RECOMMENDATIONS: IArticle[] = [
  {
    id: 1,
    description:
      'A great to stay in Paris without feeling you are in the city!',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    location: LOCATIONS[0],
    rating: 4.9,
    offers: OFFERS,
    timestamp: dayjs().unix(),
  },
  {
    id: 2,
    description: 'Best Italy location in a bustling neighbourhood, 2 min.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image: require('../assets/images/Prayer_Times/aser.jpg'),
    location: LOCATIONS[1],
    rating: 4.5,
    offers: OFFERS,
    timestamp: dayjs().unix(),
  },
  {
    id: 3,
    description:
      'The most beautiful and complex UI Kits built by Creative Tim.',
    category: CATEGORIES[3], // best deal
    options: ARTICLE_OPTIONS,
    image:
      'https://images.unsplash.com/photo-1486299267070-83823f5448dd?fit=crop&w=450&q=80',
    location: LOCATIONS[2],
    rating: 4.8,
    offers: OFFERS,
    timestamp: dayjs().unix(),
  },
];

// chat messages
export const MESSSAGES = [
  {
    _id: 1,
    text: 'Bye, bye 👋🏻',
    createdAt: dayjs().subtract(1, 'm').toDate(),
    user: {
      _id: USERS[0].id,
      name: USERS[0].name,
      avatar: USERS[0].avatar,
    },
  },
  {
    _id: 2,
    text: 'Ok. Cool! See you 😁',
    createdAt: dayjs().subtract(2, 'm').toDate(),
    user: {
      _id: USERS[1].id,
      name: USERS[1].name,
      avatar: USERS[1].avatar,
    },
  },
  {
    _id: 3,
    text: 'Sure, just let me finish somerhing and I’ll call you.',
    createdAt: dayjs().subtract(3, 'm').toDate(),
    user: {
      _id: USERS[0].id,
      name: USERS[0].name,
      avatar: USERS[0].avatar,
    },
  },
  {
    _id: 4,
    text: 'Hey there! How are you today? Can we meet and talk about location? Thanks!',
    createdAt: dayjs().subtract(4, 'm').toDate(),
    user: {
      _id: USERS[1].id,
      name: USERS[1].name,
      avatar: USERS[1].avatar,
    },
  },
];

// extras cards
export const EXTRAS: IExtra[] = [
  {
    id: 1,
    name: 'BMW X5',
    time: dayjs().format('hh:00'),
    image: require('../assets/images/Cover/Oxygene1.png'),
    saved: false,
    booked: false,
    available: true,
  },
  {
    id: 2,
    name: 'Tesla',
    time: dayjs().format('hh:00'),
    image: require('../assets/images/Cover/Oxygene1.png'),
    saved: false,
    booked: false,
    available: true,
  },
  {
    id: 3,
    name: 'Mercedes GLE',
    time: dayjs().format('hh:00'),
    image: require('../assets/images/Cover/Oxygene1.png'),
    saved: false,
    booked: false,
    available: false,
  },
];

// shopping basket recommentations
export const BASKET_RECOMMENDATIONS: IBasket['items'] = [
  {
    id: 4,
    title: 'Polo T-Shirt',
    description: 'Impeccably tailored in Italy.',
    image:
      'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?fit=crop&w=450&q=80',
    stock: true,
    qty: 1,
    size: 'M',
    price: 200,
  },
  {
    id: 5,
    title: 'Orange Jacket',
    description: 'Mustard About Me - South Africa',
    image:
      'https://images.unsplash.com/photo-1599407950360-8b8642d423dc?fit=crop&w=450&q=80',
    stock: true,
    qty: 1,
    size: 'M',
    price: 489,
  },
];

// shopping basket
export const BASKET: IBasket = {
  subtotal: 750,
  recommendations: BASKET_RECOMMENDATIONS,
  items: [
    {
      id: 1,
      title: 'Leather Jacket',
      description: 'Impeccably tailored in Italy from lightweight navy.',
      image:
        'https://images.unsplash.com/photo-1562751361-ac86e0a245d1?fit=crop&w=450&q=80',
      stock: true,
      qty: 1,
      size: 'M',
      price: 250,
      qtys: [1, 2, 3, 4, 5],
      sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'],
    },
    {
      id: 2,
      title: 'Dark T-Shirt',
      description: 'Dark-grey slub wool, pintucked notch lapels.',
      image:
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?fit=crop&w=450&q=80',
      stock: true,
      qty: 1,
      size: 'l',
      price: 150,
      qtys: [1, 2, 3, 4, 5],
      sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'],
    },
    {
      id: 3,
      title: 'Leather Handbag',
      description: "Immaculate tailoring is TOM FORD's forte",
      image:
        'https://images.unsplash.com/photo-1608060434411-0c3fa9049e7b?fit=crop&w=450&q=80',
      stock: true,
      qty: 1,
      size: 'm',
      price: 350,
      qtys: [1, 2, 3],
      sizes: ['s', 'm', 'l'],
    },
  ],
};

// notifications
export const NOTIFICATIONS: INotification[] = [
  {
    id: 1,
    subject: 'New Message',
    message: 'You have a new message from the owner.',
    type: 'document',
    business: true,
    read: false,
    createdAt: dayjs().subtract(2, 'h').toDate(),
  },
  {
    id: 2,
    subject: 'New Order',
    message: 'A confirmed request by one client.',
    type: 'extras',
    business: true,
    read: false,
    createdAt: dayjs().subtract(4, 'h').toDate(),
  },
  {
    id: 3,
    subject: 'New Likes',
    message: 'Your posts have been liked by 2,342.',
    type: 'notification',
    business: true,
    read: true,
    createdAt: dayjs().subtract(6, 'h').toDate(),
  },
  {
    id: 4,
    subject: 'Last Message',
    message: 'Your posts have been liked by 2,342.',
    type: 'document',
    business: true,
    read: true,
    createdAt: dayjs().subtract(2, 'd').toDate(),
  },
  {
    id: 5,
    subject: 'Check your profile',
    message: 'Your profile has new updates.',
    type: 'profile',
    business: true,
    read: true,
    createdAt: dayjs().subtract(3, 'd').toDate(),
  },
  {
    id: 6,
    subject: 'Product Update',
    message: 'Your product has been updated',
    type: 'documentation',
    business: true,
    read: true,
    createdAt: dayjs().subtract(2, 'w').toDate(),
  },
  {
    id: 7,
    subject: 'Last Message',
    message: 'Your posts have been liked by 2,342.',
    type: 'document',
    business: true,
    read: true,
    createdAt: dayjs().subtract(3, 'w').toDate(),
  },
  {
    id: 8,
    subject: 'Learn new things',
    message:
      'Like so many organizations these days, Autodesk is a company in transition. It was until recently.',
    type: 'document',
    business: false,
    read: false,
    createdAt: dayjs().subtract(2, 'h').toDate(),
  },
  {
    id: 9,
    subject: 'Give your best',
    message:
      'The time is now for it to be okay to be great. People in this world shun people for being great. For being a bright color.',
    type: 'payment',
    business: false,
    read: false,
    createdAt: dayjs().subtract(9, 'h').toDate(),
  },
  {
    id: 10,
    subject: 'Come and meet us',
    message:
      'Technology is applied science. Science is the study of nature. Mathematics is the language of nature.',
    type: 'office',
    business: false,
    read: false,
    createdAt: dayjs().subtract(12, 'h').toDate(),
  },
];

export const PEOPLE: IProduct[] = [
  {
    id: 0,
    type: 'horizontal',
    name: 'Bejaoui Aymen',
    latitude: 36.85847168764056,
    longitude: 10.20170931333941,
    gps: 'xgjlfjsgkl',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/04/map-marker.png',
  },
  {
    id: 0,
    type: 'horizontal',
    name: 'Bejaoui Fatma',
    latitude: 36.89347168764056,
    longitude: 10.40570931333941,
    gps: 'xgjlfjsgkl',
    image:
      'https://www.radiooxygene.tn/wp-content/uploads/2025/04/map-marker.png',
  },
];

export default {
  USERS,
  FOLLOWING,
  TRENDING,
  ANNOUNCERS,
  CATEGORIES,
  ARTICLES,
  RECOMMENDATIONS,
  MESSSAGES,
  EXTRAS,
  NOTIFICATIONS,
  PEOPLE,
};
