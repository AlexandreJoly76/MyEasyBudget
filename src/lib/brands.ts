import {
  siAirbnb,
  siAirfrance,
  siAldinord,
  siAliexpress,
  siApple,
  siAuchan,
  siBookingdotcom,
  siBoulanger,
  siBurgerking,
  siCarrefour,
  siCastorama,
  siCora,
  siDarty,
  siDeezer,
  siDeliveroo,
  siEasyjet,
  siEbay,
  siEdotleclerc,
  siEtsy,
  siFnac,
  siFranprix,
  siGrandfrais,
  siHandm,
  siHsbc,
  siIkea,
  siIntermarche,
  siJusteat,
  siKfc,
  siLeroymerlin,
  siLidl,
  siLydia,
  siMcdonalds,
  siMonoprix,
  siN26,
  siNetflix,
  siOrange,
  siPaypal,
  siPlaystation,
  siRenault,
  siRevolut,
  siRyanair,
  siShell,
  siSncf,
  siSpotify,
  siStarbucks,
  siSteam,
  siTacobell,
  siUber,
  siUbereats,
  siVinted,
  siWise,
  siYoutube,
  siZalando,
  siZara,
  type SimpleIcon,
} from 'simple-icons'

export type Brand = {
  logo: SimpleIcon
  /** Ce qu'on écrit pour parler de l'enseigne : en minuscules, sans accent ni ponctuation */
  keywords: string[]
}

/**
 * Les enseignes reconnues dans la note d'une dépense.
 * Les logos viennent de Simple Icons (fichiers libres) et restent des marques déposées :
 * on les affiche tels quels, seulement pour désigner l'enseigne.
 *
 * Un nom qui est aussi un mot courant demande plus de précision : « boulanger » est
 * d'abord un métier, « orange » un fruit, « Lydia » un prénom.
 */
const BRANDS: Brand[] = [
  // Supermarchés
  { logo: siCarrefour, keywords: ['carrefour'] },
  { logo: siEdotleclerc, keywords: ['leclerc'] },
  { logo: siLidl, keywords: ['lidl'] },
  { logo: siAldinord, keywords: ['aldi'] },
  { logo: siAuchan, keywords: ['auchan'] },
  { logo: siIntermarche, keywords: ['intermarche', 'inter marche'] },
  { logo: siMonoprix, keywords: ['monoprix'] },
  { logo: siFranprix, keywords: ['franprix'] },
  { logo: siGrandfrais, keywords: ['grand frais'] },
  { logo: siCora, keywords: ['cora'] },
  // Magasins
  { logo: siIkea, keywords: ['ikea'] },
  { logo: siLeroymerlin, keywords: ['leroy merlin'] },
  { logo: siCastorama, keywords: ['castorama'] },
  { logo: siFnac, keywords: ['fnac'] },
  { logo: siDarty, keywords: ['darty'] },
  { logo: siBoulanger, keywords: ['boulanger com', 'magasin boulanger'] },
  { logo: siZara, keywords: ['zara'] },
  { logo: siHandm, keywords: ['h m', 'hm'] },
  { logo: siZalando, keywords: ['zalando'] },
  { logo: siVinted, keywords: ['vinted'] },
  { logo: siEtsy, keywords: ['etsy'] },
  { logo: siEbay, keywords: ['ebay'] },
  { logo: siAliexpress, keywords: ['aliexpress'] },
  // Restauration et livraison
  {
    logo: siMcdonalds,
    keywords: ['mcdonald s', 'mcdonalds', 'mcdonald', 'mcdo', 'macdo'],
  },
  { logo: siBurgerking, keywords: ['burger king'] },
  { logo: siKfc, keywords: ['kfc'] },
  { logo: siStarbucks, keywords: ['starbucks'] },
  { logo: siTacobell, keywords: ['taco bell'] },
  // Avant Uber : la première enseigne trouvée est la bonne
  { logo: siUbereats, keywords: ['uber eats', 'ubereats'] },
  { logo: siDeliveroo, keywords: ['deliveroo'] },
  { logo: siJusteat, keywords: ['just eat'] },
  // Banques et paiement
  { logo: siRevolut, keywords: ['revolut'] },
  { logo: siN26, keywords: ['n26'] },
  { logo: siPaypal, keywords: ['paypal'] },
  { logo: siLydia, keywords: ['lydia app', 'appli lydia'] },
  { logo: siWise, keywords: ['wise'] },
  { logo: siHsbc, keywords: ['hsbc'] },
  // Transport
  { logo: siSncf, keywords: ['sncf'] },
  { logo: siShell, keywords: ['shell'] },
  { logo: siUber, keywords: ['uber'] },
  { logo: siRenault, keywords: ['renault'] },
  { logo: siAirfrance, keywords: ['air france'] },
  { logo: siRyanair, keywords: ['ryanair'] },
  { logo: siEasyjet, keywords: ['easyjet'] },
  // Abonnements et loisirs
  { logo: siNetflix, keywords: ['netflix'] },
  { logo: siSpotify, keywords: ['spotify'] },
  { logo: siYoutube, keywords: ['youtube'] },
  { logo: siDeezer, keywords: ['deezer'] },
  { logo: siApple, keywords: ['apple store', 'apple com', 'apple music', 'app store'] },
  {
    logo: siOrange,
    keywords: [
      'orange mobile',
      'orange internet',
      'orange box',
      'forfait orange',
      'facture orange',
      'box orange',
    ],
  },
  { logo: siSteam, keywords: ['steam'] },
  { logo: siPlaystation, keywords: ['playstation'] },
  { logo: siAirbnb, keywords: ['airbnb'] },
  { logo: siBookingdotcom, keywords: ['booking'] },
]

/** Retrouve l'enseigne citée dans une note (« Courses Lidl »), ou null */
export function findBrand(note: string | null): Brand | null {
  if (!note) {
    return null
  }

  // Les espaces autour évitent de trouver « uber » dans « Hubert »
  const words = ` ${simplifyText(note)} `
  for (const brand of BRANDS) {
    if (brand.keywords.some((keyword) => words.includes(` ${keyword} `))) {
      return brand
    }
  }
  return null
}

/** « Intermarché, McDonald's » devient « intermarche mcdonald s » */
function simplifyText(text: string): string {
  return (
    text
      // NFD sépare les lettres de leurs accents, qu'on retire ensuite
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      // Tout ce qui n'est ni une lettre ni un chiffre devient un espace
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  )
}
