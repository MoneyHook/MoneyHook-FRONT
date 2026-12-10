type PaymentIconInput = {
  paymentName: string
  paymentTypeName?: string | null
}

type PaymentKind = 'bank' | 'card' | 'cash' | 'qr' | 'transfer'
type BrandedPaymentKind = Exclude<PaymentKind, 'cash' | 'transfer'>
type PaymentIconRule = {
  aliases: string[]
  fileName: string
  exact?: boolean
}

const iconPath = (fileName: string) => `/payment-icons/${fileName}.svg`

function normalize(value: string) {
  return value
    .normalize('NFKC')
    .trim()
    .toLocaleLowerCase('ja-JP')
    .replace(/[\s\u3000・_-]/g, '')
}

function normalizePaymentName(value: string, kind: BrandedPaymentKind) {
  const normalized = normalize(value)
  return kind === 'bank' ? normalized.replace(/銀行|bank/g, '') : normalized
}

function getPaymentKind(
  paymentTypeName: string | null | undefined,
): PaymentKind | null {
  switch (normalize(paymentTypeName ?? '')) {
    case 'bank':
    case 'bankaccount':
    case '銀行':
    case '銀行口座':
    case '口座':
      return 'bank'
    case 'card':
    case 'credit':
    case 'creditcard':
    case 'カード':
    case 'クレカ':
    case 'クレジット':
    case 'クレジットカード':
    case 'カード払い':
      return 'card'
    case 'cash':
    case '現金':
      return 'cash'
    case 'qr':
    case 'qrpay':
    case 'qrcode':
    case 'qrペイ':
    case 'qrコード':
    case 'qr決済':
    case 'qrコード決済':
    case 'qrpayment':
    case 'コード決済':
    case 'codepayment':
    case 'スマホ決済':
      return 'qr'
    case 'banktransfer':
    case '振込':
    case '振り込み':
    case '銀行振込':
      return 'transfer'
    default:
      return null
  }
}

const namedCardIcons: PaymentIconRule[] = [
  { aliases: ['デビット', 'Debit'], fileName: 'generic_debit' },
  {
    aliases: ['イオンカードセレクト', 'AEON Card Select'],
    fileName: 'card_aeon_select',
  },
  {
    aliases: [
      'イオンゴールド',
      'イオンカードゴールド',
      'イオンカードセレクト ゴールド',
      'イオンカードセレクト(ゴールド)',
      'AEON Gold',
      'AEON Card Gold',
      'AEON Card Select Gold',
    ],
    fileName: 'card_aeon_gold',
  },
  {
    aliases: ['イオンSuicaカード', 'イオンスイカカード', 'AEON Suica Card'],
    fileName: 'card_aeon_suica',
  },
  {
    aliases: ['イオンSuica', 'AEON Suica'],
    fileName: 'card_aeon_suica',
    exact: true,
  },
  {
    aliases: ['イオンJMBカード', 'AEON JMB Card'],
    fileName: 'card_aeon_jmb',
  },
  {
    aliases: ['イオンJMB', 'AEON JMB'],
    fileName: 'card_aeon_jmb',
    exact: true,
  },
  {
    aliases: [
      'イオンカード(ミニオンズ)',
      'イオンカード ミニオンズ',
      'イオンカードセレクト(ミニオンズ)',
      'イオンカードセレクト ミニオンズ',
      'AEON Card Minions',
      'AEON Card Select Minions',
    ],
    fileName: 'card_aeon_minions',
  },
  { aliases: ['TGC CARD', 'TGCカード'], fileName: 'card_tgc' },
  {
    aliases: ['ウエルシアカード', 'ウェルシアカード', 'Welcia Card'],
    fileName: 'card_welcia',
  },
  { aliases: ['マルエツカード', 'Maruetsu Card'], fileName: 'card_maruetsu' },
  {
    aliases: [
      'イオン銀行キャッシュ＋デビット',
      'イオン銀行キャッシュプラスデビット',
      'イオン銀行デビット',
      'イオンデビット',
      'AEON Bank Cash+Debit',
      'AEON Debit',
    ],
    fileName: 'card_aeon_debit',
  },
  {
    aliases: [
      'Amazon Mastercard',
      'Amazon Prime Mastercard',
      'Amazonカード',
      'アマゾンカード',
      'アマゾンマスターカード',
    ],
    fileName: 'card_amazon',
  },
  {
    aliases: [
      'ビューカード',
      'View Card',
      'JRE CARD',
      'ビックカメラSuicaカード',
    ],
    fileName: 'card_view',
  },
  {
    aliases: ['ENEOSカード', 'ENEOS Card', 'エネオスカード'],
    fileName: 'card_eneos',
  },
  {
    aliases: [
      'apollostation card',
      'apollostation THE GOLD',
      'apollostation THE PLATINUM',
      'アポロステーションカード',
      '出光カード',
      '出光ゴールドカード',
      'まいどプラス',
      'apollostation Pontaクレジットカード',
      'apollostation スターレックスカード',
      'シェル Pontaクレジットカード',
      'シェル スターレックスカード',
    ],
    fileName: 'card_apollostation',
  },
  {
    aliases: [
      'コスモ・ザ・カード',
      'コスモカード',
      'COSMO THE CARD',
      'COSMO CARD',
    ],
    fileName: 'card_cosmo',
  },
  {
    aliases: [
      'キグナスカード',
      'キグナスジャックスカード',
      'キグナスオブリカード',
      'KYGNUS CARD',
      'KYGNUS JACCS CARD',
    ],
    fileName: 'card_kygnus',
  },
  {
    aliases: [
      'Usappy Card プラス',
      'Usappy Card Plus',
      'うさっぴぃカードプラス',
    ],
    fileName: 'card_usappy',
  },
]

const electronicMoneyIcons: PaymentIconRule[] = [
  { aliases: ['Suica', 'スイカ'], fileName: 'ic_suica' },
  { aliases: ['PASMO', 'パスモ'], fileName: 'ic_pasmo' },
  { aliases: ['ICOCA', 'イコカ'], fileName: 'ic_icoca' },
  { aliases: ['WAON', 'ワオン'], fileName: 'emoney_waon' },
  { aliases: ['nanaco', 'ナナコ'], fileName: 'emoney_nanaco' },
  { aliases: ['楽天Edy', 'Rakuten Edy', '楽天エディ'], fileName: 'emoney_edy' },
  { aliases: ['Edy'], fileName: 'emoney_edy', exact: true },
]

const brandedIcons: Record<BrandedPaymentKind, PaymentIconRule[]> = {
  bank: [
    { aliases: ['イオン', 'AEON'], fileName: 'bank_aeon' },
    { aliases: ['auじぶん', 'じぶん'], fileName: 'bank_jibun' },
    { aliases: ['みずほ', 'Mizuho'], fileName: 'bank_mizuho' },
    {
      aliases: ['三菱東京UFJ', '三菱UFJ', 'Mitsubishi UFJ', 'MUFG'],
      fileName: 'bank_mufg',
    },
    { aliases: ['PayPay', 'ペイペイ'], fileName: 'bank_paypay' },
    { aliases: ['楽天', 'Rakuten'], fileName: 'bank_rakuten' },
    {
      aliases: [
        '住信SBIネット',
        'SBIネット',
        'Sumishin SBI Net',
        '住信SBI',
        'SBI',
      ],
      fileName: 'bank_sbi',
    },
    {
      aliases: ['三井住友', 'Sumitomo Mitsui', 'SMBC', 'Olive', 'オリーブ'],
      fileName: 'bank_smbc',
    },
    { aliases: ['ソニー', 'Sony'], fileName: 'bank_sony' },
    { aliases: ['ゆうちょ', 'Japan Post'], fileName: 'bank_yucho' },
  ],
  card: [
    { aliases: ['ENEOS', 'エネオス'], fileName: 'card_eneos', exact: true },
    {
      aliases: ['apollostation', 'アポロステーション', '出光'],
      fileName: 'card_apollostation',
      exact: true,
    },
    { aliases: ['COSMO', 'コスモ'], fileName: 'card_cosmo', exact: true },
    { aliases: ['KYGNUS', 'キグナス'], fileName: 'card_kygnus', exact: true },
    {
      aliases: ['ガソリンカード', '給油カード'],
      fileName: 'generic_fuel_card',
      exact: true,
    },
    { aliases: ['イオンカード', 'AEON Card', 'イオン'], fileName: 'card_aeon' },
    {
      aliases: [
        'アメリカン・エキスプレス',
        'American Express',
        'アメックス',
        'Amex',
      ],
      fileName: 'card_amex',
    },
    {
      aliases: [
        'au PAY カード',
        'au PAY Card',
        'au PAY',
        'au WALLET クレジットカード',
        'auカード',
        'auwallet',
      ],
      fileName: 'card_au_pay',
    },
    { aliases: ['dカード', 'd Card', 'dcard'], fileName: 'card_d' },
    {
      aliases: ['エポスカード', 'EPOS Card', 'エポス', 'EPOS'],
      fileName: 'card_epos',
    },
    { aliases: ['JCBカード', 'JCB Card', 'JCB'], fileName: 'card_jcb' },
    {
      aliases: ['PayPayカード', 'PayPay Card', 'PayPay', 'ペイペイ'],
      fileName: 'card_paypay',
    },
    {
      aliases: ['楽天カード', 'Rakuten Card', '楽天'],
      fileName: 'card_rakuten',
    },
    {
      aliases: [
        'セゾンカード',
        'SAISON CARD',
        'クレディセゾン',
        'セゾン',
        'Saison',
      ],
      fileName: 'card_saison',
    },
    {
      aliases: [
        '三井住友カード',
        'Sumitomo Mitsui Card',
        'SMBCカード',
        '三井住友',
        'SMBC',
        'Oliveフレキシブルペイ',
        'Olive',
        'オリーブ',
      ],
      fileName: 'card_smbc',
    },
  ],
  qr: [
    { aliases: ['イオンペイ', 'AEON Pay', 'AEONPAY'], fileName: 'qr_aeon_pay' },
    {
      aliases: ['au PAY', 'auペイ', 'aupay', 'エーユーペイ'],
      fileName: 'qr_au_pay',
    },
    { aliases: ['d払い', 'd Barai', 'dbarai'], fileName: 'qr_dbarai' },
    { aliases: ['ファミペイ', 'FamiPay', 'Fami Pay'], fileName: 'qr_famipay' },
    {
      aliases: ['J-Coin Pay', 'J Coin Pay', 'Jコインペイ', 'jcoinpay', 'jcoin'],
      fileName: 'qr_jcoin',
    },
    { aliases: ['メルペイ', 'Merpay', 'Mer Pay'], fileName: 'qr_merpay' },
    { aliases: ['PayPay', 'Pay Pay', 'ペイペイ'], fileName: 'qr_paypay' },
    {
      aliases: ['楽天ペイ', 'Rakuten Pay', '楽天Pay', 'rakutenpay'],
      fileName: 'qr_rakuten_pay',
    },
  ],
}

const genericIcons: Record<PaymentKind, string> = {
  bank: 'generic_bank',
  card: 'generic_card',
  cash: 'generic_cash',
  qr: 'generic_qr',
  transfer: 'generic_transfer',
}

function findIconRule(
  rules: PaymentIconRule[],
  paymentName: string,
  normalizeName = normalize,
) {
  const normalizedPaymentName = normalizeName(paymentName)

  return rules
    .flatMap((rule) =>
      rule.aliases.map((alias) => ({
        alias: normalizeName(alias),
        fileName: rule.fileName,
        exact: rule.exact,
      })),
    )
    .sort((left, right) => right.alias.length - left.alias.length)
    .find(({ alias, exact }) =>
      exact
        ? normalizedPaymentName === alias
        : normalizedPaymentName.includes(alias),
    )
}

/** Returns a decorative icon URL based on the payment name and type. */
export function getPaymentIconSource({
  paymentName,
  paymentTypeName,
}: PaymentIconInput) {
  const namedCardIcon = findIconRule(namedCardIcons, paymentName)
  if (namedCardIcon) return iconPath(namedCardIcon.fileName)

  const kind = getPaymentKind(paymentTypeName)
  const brandedIcon =
    kind && kind !== 'cash' && kind !== 'transfer'
      ? findIconRule(brandedIcons[kind], paymentName, (name) =>
          normalizePaymentName(name, kind),
        )
      : undefined

  // A named credit card can also carry a separate electronic-money balance.
  if (
    kind === 'card' &&
    brandedIcon &&
    /(?:カード|card)$/.test(brandedIcon.alias)
  ) {
    return iconPath(brandedIcon.fileName)
  }

  const fileName =
    findIconRule(electronicMoneyIcons, paymentName)?.fileName ??
    brandedIcon?.fileName ??
    (kind ? genericIcons[kind] : null)

  return fileName ? iconPath(fileName) : null
}
