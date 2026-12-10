export type PaymentIconRule = {
  aliases: string[]
  fileName: string
  exact?: boolean
}

export const cardVariantIconRules: PaymentIconRule[] = [
  {
    aliases: [
      '楽天PINKカード',
      '楽天ピンクカード',
      '楽天カード PINK',
      'Rakuten PINK Card',
    ],
    fileName: 'card_rakuten_pink',
  },
  {
    aliases: ['楽天ゴールドカード', '楽天ゴールド', 'Rakuten Gold'],
    fileName: 'card_rakuten_gold',
  },
  {
    aliases: ['楽天プレミアムカード', '楽天プレミアム', 'Rakuten Premium'],
    fileName: 'card_rakuten_premium',
  },
  {
    aliases: ['dカード GOLD U', 'dカード ゴールド U', 'd Card Gold U'],
    fileName: 'card_d_gold_u',
  },
  {
    aliases: ['dカード GOLD', 'dカード ゴールド', 'd Card Gold'],
    fileName: 'card_d_gold',
  },
  {
    aliases: ['dカード PLATINUM', 'dカード プラチナ', 'd Card Platinum'],
    fileName: 'card_d_platinum',
  },
  {
    aliases: [
      '三井住友カード(NL)',
      '三井住友カード NL',
      '三井住友カード ナンバーレス',
      '三井住友NL',
      'SMBC NL',
    ],
    fileName: 'card_smbc_nl',
  },
  {
    aliases: [
      'ゴールド(NL)',
      'ゴールドNL',
      'Gold (NL)',
      'Gold NL',
      '三井住友カード ゴールド（ナンバーレス）',
    ],
    fileName: 'card_smbc_nl_gold',
  },
  {
    aliases: [
      '三井住友カード プラチナプリファード',
      'SMBC Platinum Preferred',
      'プラチナプリファード',
    ],
    fileName: 'card_smbc_platinum_preferred',
  },
  {
    aliases: [
      'Oliveフレキシブルペイ',
      'オリーブフレキシブルペイ',
      'Olive',
      'オリーブ',
    ],
    fileName: 'card_olive',
  },
  {
    aliases: [
      'Oliveフレキシブルペイ ゴールド',
      'オリーブフレキシブルペイ ゴールド',
      'Olive ゴールド',
      'オリーブゴールド',
      'Olive(ゴールド)',
      'Olive Gold',
    ],
    fileName: 'card_olive_gold',
  },
  {
    aliases: [
      'Oliveフレキシブルペイ プラチナプリファード',
      'オリーブフレキシブルペイ プラチナプリファード',
      'Olive プラチナプリファード',
      'オリーブプラチナプリファード',
      'Olive(プラチナプリファード)',
      'Olive Platinum Preferred',
    ],
    fileName: 'card_olive_platinum_preferred',
  },
  {
    aliases: ['JCB カード W', 'JCB Card W', 'JCB W'],
    fileName: 'card_jcb_w',
  },
  {
    aliases: [
      'JCB カード W plus L',
      'JCB Card W plus L',
      'JCB W plus L',
      'JCB カード W+L',
      'JCB W+L',
    ],
    fileName: 'card_jcb_w_plus_l',
  },
  {
    aliases: ['JCBゴールド', 'JCB Gold'],
    fileName: 'card_jcb_gold',
  },
  {
    aliases: ['JCBプラチナ', 'JCB Platinum'],
    fileName: 'card_jcb_platinum',
  },
  {
    aliases: [
      'アメックスグリーン',
      'アメリカン・エキスプレス・グリーン',
      'アメリカン・エキスプレス®・グリーン',
      'Amex Green',
      'American Express Green',
    ],
    fileName: 'card_amex_green',
  },
  {
    aliases: [
      'アメックスゴールドプリファード',
      'アメリカン・エキスプレス・ゴールド・プリファード',
      'アメリカン・エキスプレス®・ゴールド・プリファード',
      'ゴールド・プリファード',
      'Amex Gold Preferred',
      'American Express Gold Preferred',
    ],
    fileName: 'card_amex_gold_preferred',
  },
  {
    aliases: [
      'アメックスプラチナ',
      'アメリカン・エキスプレス・プラチナ',
      'アメリカン・エキスプレス®・プラチナ',
      'Amex Platinum',
      'American Express Platinum',
    ],
    fileName: 'card_amex_platinum',
  },
  {
    aliases: ['エポスゴールド', 'EPOS Gold'],
    fileName: 'card_epos_gold',
  },
  {
    aliases: ['エポスプラチナ', 'EPOS Platinum'],
    fileName: 'card_epos_platinum',
  },
  {
    aliases: [
      'セゾンパール',
      'セゾンパール・アメリカン・エキスプレス',
      'Saison Pearl',
      'Saison Pearl American Express',
    ],
    fileName: 'card_saison_pearl',
  },
  {
    aliases: [
      'セゾンゴールドプレミアム',
      'セゾンゴールドプレミアム・アメリカン・エキスプレス',
      'Saison Gold Premium',
      'Saison Gold Premium American Express',
    ],
    fileName: 'card_saison_gold_premium',
  },
  {
    aliases: [
      'セゾンゴールド・アメリカン・エキスプレス',
      'セゾンゴールドアメックス',
      'Saison Gold American Express',
      'Saison Gold Amex',
    ],
    fileName: 'card_saison_gold_amex',
  },
  {
    aliases: [
      'PayPayカード ゴールド',
      'PayPay Card Gold',
      'PayPay ゴールドカード',
      'PayPay Gold',
      'ペイペイカードゴールド',
    ],
    fileName: 'card_paypay_gold',
  },
  {
    aliases: [
      'au PAY ゴールドカード',
      'au PAY Gold Card',
      'au PAY カード ゴールド',
      'au PAY Card Gold',
      'au PAY Gold',
      'auゴールドカード',
    ],
    fileName: 'card_au_pay_gold',
  },
]
