// Fictional fixtures. Each locale presents the same underlying record.
export const products = [
  {id: 'L01', height: 42, watts: 6, en: ['Desk light', 'A focused beam for reading.'], zh: ['书桌灯', '聚光照明，适合阅读。']},
  {id: 'L02', height: 28, watts: 4, en: ['Table light', 'A diffuse glow for a bedside table.'], zh: ['床头灯', '柔和散光，适合床头使用。']},
  {id: 'L03', height: 138, watts: 12, en: ['Floor light', 'Indirect light for a quiet corner.'], zh: ['落地灯', '间接照明，适合休息角。']}
]

export function preview(record, language) {
  if (!['en', 'zh'].includes(language)) throw Error('Unknown language')
  for (const key of ['en', 'zh']) {
    if (record[key]?.length !== 2 || !record[key].every(s => typeof s === 'string' && s.trim()))
      throw Error('Both languages need a title and description.')
  }
  if (![record.height, record.watts].every(n => Number.isFinite(n) && n > 0))
    throw Error('Check dimensions and power.')
  const [title, description] = record[language]
  const labels = language === 'en' ? ['Height', 'Power'] : ['高度', '功率']
  return {title, description, id: record.id, specs: [
    [labels[0], record.height + ' cm'], [labels[1], record.watts + ' W']
  ]}
}
