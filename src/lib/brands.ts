import {
  siAdidas,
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
  siClaude,
  siCora,
  siCultura,
  siCursor,
  siDarty,
  siDeepl,
  siDeepseek,
  siDeezer,
  siDeliveroo,
  siEasyjet,
  siEbay,
  siEdotleclerc,
  siElevenlabs,
  siEtsy,
  siFnac,
  siFranprix,
  siGithubcopilot,
  siGooglegemini,
  siGrandfrais,
  siHandm,
  siHsbc,
  siIkea,
  siIledefrancemobilites,
  siIntermarche,
  siJusteat,
  siKfc,
  siLeaderprice,
  siLeroymerlin,
  siLidl,
  siLydia,
  siMagasinsu,
  siMcdonalds,
  siMetrodeparis,
  siMistralai,
  siMonoprix,
  siN26,
  siNetflix,
  siNike,
  siOrange,
  siPaypal,
  siPerplexity,
  siPicardsurgeles,
  siPlaystation,
  siRenault,
  siReplit,
  siRevolut,
  siRyanair,
  siShell,
  siSncf,
  siSpotify,
  siStarbucks,
  siSteam,
  siSuno,
  siTacobell,
  siTwitch,
  siUber,
  siUbereats,
  siUniqlo,
  siVeepee,
  siVinted,
  siWise,
  siYoutube,
  siZalando,
  siZara,
  type SimpleIcon,
} from 'simple-icons'

/** Un logo absent de Simple Icons, rangé dans public/brands */
type LogoFile = {
  title: string
  url: string
}

export type Brand = {
  logo: SimpleIcon | LogoFile
  /** Ce qu'on écrit pour parler de l'enseigne : en minuscules, sans accent ni ponctuation */
  keywords: string[]
  /**
   * Un mot courant qui ne désigne l'enseigne que s'il est écrit seul :
   * « Free » pour une charge fixe, mais pas « Entrée free »
   */
  wholeText?: string
}

/**
 * Les enseignes reconnues dans la note d'une dépense ou le nom d'une charge fixe.
 * Les logos viennent de Simple Icons, et ceux de public/brands de Wikimedia Commons
 * (domaine public), sauf Subway, Decathlon, Canva et ceux des IA, de theSVG (licence MIT).
 * Ils restent des marques déposées : on les affiche tels quels, seulement pour désigner l'enseigne.
 *
 * Un nom qui est aussi un mot courant demande plus de précision : « boulanger » est
 * d'abord un métier, « orange » un fruit, « Lydia » un prénom, « total » une somme.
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
  {
    logo: siMagasinsu,
    keywords: ['super u', 'hyper u', 'u express', 'magasin u', 'station u'],
  },
  { logo: siPicardsurgeles, keywords: ['picard'] },
  { logo: siLeaderprice, keywords: ['leader price'] },
  { logo: logoFile('Action', 'action'), keywords: ['action'] },
  { logo: logoFile('Naturalia', 'naturalia'), keywords: ['naturalia'] },
  // Magasins
  { logo: logoFile('Amazon', 'amazon'), keywords: ['amazon'] },
  { logo: logoFile('Decathlon', 'decathlon'), keywords: ['decathlon'] },
  { logo: logoFile('Leboncoin', 'leboncoin'), keywords: ['leboncoin', 'le bon coin'] },
  { logo: logoFile('Kiabi', 'kiabi'), keywords: ['kiabi'] },
  { logo: logoFile('Primark', 'primark'), keywords: ['primark'] },
  { logo: logoFile('Celio', 'celio'), keywords: ['celio'] },
  { logo: logoFile('Intersport', 'intersport'), keywords: ['intersport'] },
  { logo: logoFile('Conforama', 'conforama'), keywords: ['conforama'] },
  { logo: logoFile('But', 'but'), keywords: ['magasin but', 'but fr'] },
  {
    logo: logoFile('Maisons du Monde', 'maisons-du-monde'),
    keywords: ['maisons du monde', 'maison du monde'],
  },
  { logo: logoFile('Brico Dépôt', 'brico-depot'), keywords: ['brico depot'] },
  { logo: logoFile('Bricomarché', 'bricomarche'), keywords: ['bricomarche'] },
  { logo: logoFile('Norauto', 'norauto'), keywords: ['norauto'] },
  { logo: logoFile('Nocibé', 'nocibe'), keywords: ['nocibe'] },
  { logo: logoFile('Marionnaud', 'marionnaud'), keywords: ['marionnaud'] },
  { logo: logoFile('Nespresso', 'nespresso'), keywords: ['nespresso'] },
  { logo: siCultura, keywords: ['cultura'] },
  { logo: siVeepee, keywords: ['veepee'] },
  { logo: siNike, keywords: ['nike'] },
  { logo: siAdidas, keywords: ['adidas'] },
  { logo: siUniqlo, keywords: ['uniqlo'] },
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
  { logo: logoFile('Subway', 'subway'), keywords: ['subway'] },
  { logo: logoFile("Domino's", 'dominos'), keywords: ['domino s', 'dominos'] },
  { logo: logoFile('Pizza Hut', 'pizza-hut'), keywords: ['pizza hut'] },
  { logo: logoFile('Five Guys', 'five-guys'), keywords: ['five guys'] },
  { logo: logoFile('Too Good To Go', 'too-good-to-go'), keywords: ['too good to go'] },
  // Banques et paiement
  { logo: logoFile('BNP Paribas', 'bnp-paribas'), keywords: ['bnp'] },
  { logo: logoFile('Crédit Agricole', 'credit-agricole'), keywords: ['credit agricole'] },
  {
    logo: logoFile('Société Générale', 'societe-generale'),
    keywords: ['societe generale'],
  },
  {
    logo: logoFile('La Banque Postale', 'la-banque-postale'),
    keywords: ['banque postale'],
  },
  { logo: logoFile('Crédit Mutuel', 'credit-mutuel'), keywords: ['credit mutuel'] },
  { logo: logoFile('CIC', 'cic'), keywords: ['cic'] },
  {
    logo: logoFile('Banque Populaire', 'banque-populaire'),
    keywords: ['banque populaire'],
  },
  { logo: logoFile('BoursoBank', 'boursorama'), keywords: ['boursorama', 'boursobank'] },
  { logo: siRevolut, keywords: ['revolut'] },
  { logo: siN26, keywords: ['n26'] },
  { logo: siPaypal, keywords: ['paypal'] },
  { logo: siLydia, keywords: ['lydia app', 'appli lydia'] },
  { logo: siWise, keywords: ['wise'] },
  { logo: siHsbc, keywords: ['hsbc'] },
  // Assurances et crédits
  { logo: logoFile('MAIF', 'maif'), keywords: ['maif'] },
  { logo: logoFile('AXA', 'axa'), keywords: ['axa'] },
  { logo: logoFile('Allianz', 'allianz'), keywords: ['allianz'] },
  { logo: logoFile('Groupama', 'groupama'), keywords: ['groupama'] },
  { logo: logoFile('Generali', 'generali'), keywords: ['generali'] },
  { logo: logoFile('AG2R La Mondiale', 'ag2r-la-mondiale'), keywords: ['ag2r'] },
  { logo: logoFile('Cofidis', 'cofidis'), keywords: ['cofidis'] },
  // Transport
  { logo: siSncf, keywords: ['sncf'] },
  { logo: siShell, keywords: ['shell'] },
  { logo: siUber, keywords: ['uber'] },
  { logo: siRenault, keywords: ['renault'] },
  { logo: siAirfrance, keywords: ['air france'] },
  { logo: siRyanair, keywords: ['ryanair'] },
  { logo: siEasyjet, keywords: ['easyjet'] },
  {
    logo: logoFile('TotalEnergies', 'totalenergies'),
    keywords: ['totalenergies', 'total energies', 'station total', 'essence total'],
    wholeText: 'total',
  },
  { logo: logoFile('BP', 'bp'), keywords: ['station bp', 'essence bp'] },
  { logo: logoFile('BlaBlaCar', 'blablacar'), keywords: ['blablacar'] },
  { logo: siMetrodeparis, keywords: ['ratp', 'metro de paris'] },
  { logo: siIledefrancemobilites, keywords: ['navigo', 'ile de france mobilites'] },
  // Téléphone, énergie, eau et courrier
  { logo: logoFile('Sosh', 'sosh'), keywords: ['sosh'] },
  { logo: logoFile('Prixtel', 'prixtel'), keywords: ['prixtel'] },
  { logo: logoFile('Eni', 'eni'), keywords: ['eni'] },
  { logo: logoFile('Vattenfall', 'vattenfall'), keywords: ['vattenfall'] },
  { logo: logoFile('Veolia', 'veolia'), keywords: ['veolia'] },
  { logo: logoFile('SFR', 'sfr'), keywords: ['sfr'] },
  { logo: logoFile('Bouygues Telecom', 'bouygues-telecom'), keywords: ['bouygues'] },
  {
    logo: logoFile('Free', 'free'),
    keywords: [
      'free mobile',
      'free box',
      'freebox',
      'forfait free',
      'facture free',
      'box free',
    ],
    wholeText: 'free',
  },
  { logo: logoFile('EDF', 'edf'), keywords: ['edf'] },
  { logo: logoFile('Engie', 'engie'), keywords: ['engie'] },
  { logo: logoFile('La Poste', 'la-poste'), keywords: ['la poste'] },
  // Intelligence artificielle
  { logo: logoFile('ChatGPT', 'chatgpt'), keywords: ['chatgpt', 'chat gpt', 'openai'] },
  {
    logo: siClaude,
    keywords: [
      'claude ai',
      'claude pro',
      'claude max',
      'claude code',
      'abonnement claude',
      'anthropic',
    ],
    wholeText: 'claude',
  },
  { logo: siGooglegemini, keywords: ['gemini'] },
  {
    logo: siMistralai,
    keywords: ['mistral ai', 'abonnement mistral'],
    wholeText: 'mistral',
  },
  { logo: siPerplexity, keywords: ['perplexity'] },
  // Avant Microsoft Copilot : la première enseigne trouvée est la bonne
  { logo: siGithubcopilot, keywords: ['github copilot'] },
  { logo: logoFile('Microsoft Copilot', 'microsoft-copilot'), keywords: ['copilot'] },
  { logo: logoFile('Grok', 'grok'), keywords: ['grok'] },
  { logo: siDeepseek, keywords: ['deepseek'] },
  { logo: logoFile('Midjourney', 'midjourney'), keywords: ['midjourney'] },
  { logo: siSuno, keywords: ['suno'] },
  { logo: siElevenlabs, keywords: ['elevenlabs', 'eleven labs'] },
  { logo: siCursor, keywords: ['cursor'] },
  { logo: logoFile('Lovable', 'lovable'), keywords: ['lovable'] },
  { logo: siReplit, keywords: ['replit'] },
  { logo: siDeepl, keywords: ['deepl'] },
  { logo: logoFile('Canva', 'canva'), keywords: ['canva'] },
  // Abonnements et loisirs
  { logo: logoFile('Canal+', 'canal'), keywords: ['canal plus'], wholeText: 'canal' },
  { logo: logoFile('Disney+', 'disney-plus'), keywords: ['disney plus'] },
  { logo: siTwitch, keywords: ['twitch'] },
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
    wholeText: 'orange',
  },
  { logo: siSteam, keywords: ['steam'] },
  { logo: siPlaystation, keywords: ['playstation'] },
  { logo: siAirbnb, keywords: ['airbnb'] },
  { logo: siBookingdotcom, keywords: ['booking'] },
]

function logoFile(title: string, fileName: string): LogoFile {
  return { title, url: `/brands/${fileName}.svg` }
}

/** Retrouve l'enseigne citée dans un texte (« Courses Lidl », « Facture EDF »), ou null */
export function findBrand(text: string | null): Brand | null {
  if (!text) {
    return null
  }

  // Les espaces autour évitent de trouver « uber » dans « Hubert »
  const simpleText = simplifyText(text)
  const words = ` ${simpleText} `
  for (const brand of BRANDS) {
    if (brand.keywords.some((keyword) => words.includes(` ${keyword} `))) {
      return brand
    }
    if (brand.wholeText === simpleText) {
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
      // « Canal+ » s'écrit aussi « Canal plus »
      .replace(/\+/g, ' plus ')
      // Tout ce qui n'est ni une lettre ni un chiffre devient un espace
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  )
}
