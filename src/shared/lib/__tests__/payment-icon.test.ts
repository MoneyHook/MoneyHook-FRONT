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
  ])('resolves the icon for %s (%s)', (paymentName, paymentTypeName, file) => {
    expect(getPaymentIconSource({ paymentName, paymentTypeName })).toBe(
      `/payment-icons/${file}.svg`,
    )
  })

  it.each([
    ['イオンカード（WAON一体型）', 'カード', 'card_aeon'],
    ['楽天カード（Edy機能付き）', 'カード', 'card_rakuten'],
    ['AEON Pay', 'QRペイ', 'qr_aeon_pay'],
    ['楽天ペイ', 'QRペイ', 'qr_rakuten_pay'],
    ['楽天銀行', '銀行口座', 'bank_rakuten'],
    ['Comedy club', 'カード', 'generic_card'],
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
