import { describe, expect, it } from 'vitest'

import { getBrandIconSource } from '../brand-icon'

describe('getBrandIconSource', () => {
  it.each([
    ['GOOGLE *YouTube Premium 月額', 'youtube'],
    ['Ｙｏｕ　Ｔｕｂｅ Ｍｕｓｉｃ', 'youtube'],
    ['ﾕｰﾁｭｰﾌﾞ利用料', 'youtube'],
    ['ゆーちゅーぶ', 'youtube'],
    ['YT Premium', 'youtube'],
    ['イオンモール幕張新都心', 'aeon'],
    ['Amazon Prime Video チャンネル', 'prime_video'],
    ['APPLE.COM/BILL Apple Music', 'apple_music'],
    ['Apple TV+', 'apple_tv'],
    ['楽天Kobo 電子書籍', 'rakuten_kobo'],
    ['セブン-イレブン 新宿店', 'seven_eleven'],
    ['朝食（ファミマ）', 'familymart'],
    ['スタバ 渋谷店', 'starbucks'],
    ['Disney＋ 月額', 'disney_plus'],
    ['LINEスタンプ', 'line'],
    ['X Premium', 'x'],
    ['EA Play', 'ea'],
  ])('%s のブランドを判定する', (name, icon) => {
    expect(getBrandIconSource(name)).toBe(`/brand-icons/${icon}.svg`)
  })

  it.each([
    '',
    '食料品',
    'ONLINE SHOP',
    'EXTRA',
    'MEAL',
    'インスタント食品',
    '楽天カード',
    'ライオン 歯磨き粉',
    'イオン銀行',
    'パスタバー',
    'ミニコンポ',
    'ガソリン代',
  ])('%s はカテゴリ表示に任せる', (name) => {
    expect(getBrandIconSource(name)).toBeNull()
  })
})
