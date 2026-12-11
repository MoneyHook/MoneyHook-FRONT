import { describe, expect, it } from 'vitest'

import { getPaymentIconSource } from '../payment-icon'

describe('getPaymentIconSource', () => {
  it.each([
    ['モバイルＳｕｉｃａ', '現金', 'ic_suica'],
    ['パスモ', 'QRペイ', 'ic_pasmo'],
    ['スマートICOCA', '現金', 'ic_icoca'],
    ['電子マネーWAON', '現金', 'emoney_waon'],
    ['Apple Payのnanaco', 'QRペイ', 'emoney_nanaco'],
    ['Rakuten Edy', 'カード', 'emoney_edy'],
    ['Amazon Prime Mastercard', 'カード', 'card_amazon'],
    ['ビックカメラSuicaカード', 'カード', 'card_view'],
    ['楽天銀行デビットカード', 'カード', 'generic_debit'],
    ['ＥＮＥＯＳ カード（NICOS）', 'カード', 'card_eneos'],
    ['ENEOS', 'カード', 'card_eneos'],
    ['apollostation THE GOLD', 'カード', 'card_apollostation'],
    ['出光カードまいどプラス', 'カード', 'card_apollostation'],
    ['シェル-Pontaクレジットカード', 'カード', 'card_apollostation'],
    ['apollostation Pontaクレジットカード', 'カード', 'card_apollostation'],
    ['コスモ・ザ・カード・オーパス（イオンカード）', 'カード', 'card_cosmo'],
    ['キグナスオブリカードα', 'カード', 'card_kygnus'],
    ['KYGNUS JACCS CARD', 'カード', 'card_kygnus'],
    ['Usappy Card プラス＋', 'カード', 'card_usappy'],
    ['給油カード', 'カード', 'generic_fuel_card'],
    ['イオンカードセレクト', 'カード', 'card_aeon_select'],
    ['イオンゴールドカードセレクト', 'カード', 'card_aeon_gold'],
    ['イオンカードセレクト（ゴールド）', 'カード', 'card_aeon_gold'],
    ['イオンＳｕｉｃａカード', 'カード', 'card_aeon_suica'],
    ['イオンSuica', 'カード', 'card_aeon_suica'],
    ['イオンＪＭＢカード（ＪＭＢ ＷＡＯＮ一体型）', 'カード', 'card_aeon_jmb'],
    ['イオンカードセレクト（ミニオンズ）', 'カード', 'card_aeon_minions'],
    ['イオンカード ミニオンズ', 'カード', 'card_aeon_minions'],
    ['ＴＧＣ ＣＡＲＤ', 'カード', 'card_tgc'],
    ['ウェルシアカード', 'カード', 'card_welcia'],
    ['マルエツカード', 'カード', 'card_maruetsu'],
    ['イオン銀行キャッシュ＋デビット', 'カード', 'card_aeon_debit'],
    ['イオンデビットカード', 'カード', 'card_aeon_debit'],
  ])('resolves the icon for %s (%s)', (paymentName, paymentTypeName, file) => {
    expect(getPaymentIconSource({ paymentName, paymentTypeName })).toBe(
      `/payment-icons/${file}.svg`,
    )
  })

  it.each([
    ['楽天ＰＩＮＫカード', 'card_rakuten_pink'],
    ['楽天ゴールドカード', 'card_rakuten_gold'],
    ['楽天プレミアムカード', 'card_rakuten_premium'],
    ['ｄカード ＧＯＬＤ Ｕ', 'card_d_gold_u'],
    ['dカード GOLD', 'card_d_gold'],
    ['dカード PLATINUM', 'card_d_platinum'],
    ['三井住友カード（ＮＬ）', 'card_smbc_nl'],
    ['三井住友カード ゴールド（NL）', 'card_smbc_nl_gold'],
    ['三井住友カード プラチナプリファード', 'card_smbc_platinum_preferred'],
    ['Oliveフレキシブルペイ', 'card_olive'],
    ['オリーブゴールド', 'card_olive_gold'],
    ['Olive（プラチナプリファード）', 'card_olive_platinum_preferred'],
    ['JCB カード W', 'card_jcb_w'],
    ['JCB カード Ｗ＋Ｌ', 'card_jcb_w_plus_l'],
    ['JCBゴールド', 'card_jcb_gold'],
    ['JCBプラチナ', 'card_jcb_platinum'],
    ['アメリカン・エキスプレス®・グリーン・カード', 'card_amex_green'],
    [
      'アメリカン・エキスプレス®・ゴールド・プリファード・カード',
      'card_amex_gold_preferred',
    ],
    ['Amex Platinum', 'card_amex_platinum'],
    ['エポスゴールドカード', 'card_epos_gold'],
    ['エポスプラチナカード', 'card_epos_platinum'],
    ['Saison Pearl American Express Card', 'card_saison_pearl'],
    [
      'セゾンゴールドプレミアム・アメリカン・エキスプレス',
      'card_saison_gold_premium',
    ],
    ['セゾンゴールド・アメリカン・エキスプレス', 'card_saison_gold_amex'],
    ['PayPayカード ゴールド', 'card_paypay_gold'],
    ['au PAY ゴールドカード', 'card_au_pay_gold'],
  ])('resolves the card variant for %s', (paymentName, file) => {
    expect(
      getPaymentIconSource({ paymentName, paymentTypeName: 'カード' }),
    ).toBe(`/payment-icons/${file}.svg`)
  })

  it.each([
    ['イオンカード（WAON一体型）', 'カード', 'card_aeon'],
    ['楽天カード（Edy機能付き）', 'カード', 'card_rakuten'],
    ['AEON Pay', 'QRペイ', 'qr_aeon_pay'],
    ['イオン銀行', '銀行口座', 'bank_aeon'],
    ['JMB WAON', '現金', 'emoney_waon'],
    ['dカード', 'カード', 'card_d'],
    ['三井住友カード', 'カード', 'card_smbc'],
    ['Oliveフレキシブルペイ（デビット）', 'カード', 'generic_debit'],
    ['Oliveゴールド', '銀行口座', 'bank_smbc'],
    ['PayPayカード', 'カード', 'card_paypay'],
    ['PayPay', 'QRペイ', 'qr_paypay'],
    ['au PAY', 'QRペイ', 'qr_au_pay'],
    ['楽天ペイ', 'QRペイ', 'qr_rakuten_pay'],
    ['楽天銀行', '銀行口座', 'bank_rakuten'],
    ['Comedy club', 'カード', 'generic_card'],
    ['ENEOS Pay', 'QRペイ', 'generic_qr'],
    ['楽天カード（給油カード）', 'カード', 'card_rakuten'],
    ['コスモスカード', 'カード', 'generic_card'],
    ['Usappy Card', 'カード', 'generic_card'],
    ['財布', '現金', 'generic_cash'],
  ])('keeps the icon for %s (%s)', (paymentName, paymentTypeName, file) => {
    expect(getPaymentIconSource({ paymentName, paymentTypeName })).toBe(
      `/payment-icons/${file}.svg`,
    )
  })

  it('uses name matching when payment types have yet to load', () => {
    expect(getPaymentIconSource({ paymentName: 'Suica' })).toBe(
      '/payment-icons/ic_suica.svg',
    )
    expect(getPaymentIconSource({ paymentName: '財布' })).toBeNull()
  })
})
