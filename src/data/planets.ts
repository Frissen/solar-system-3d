// Данные о планетах Солнечной системы для 3D-визуализации и информационной панели

export interface PlanetInfo {
  diameter: string
  distanceFromSun: string
  orbitalPeriod: string
  dayLength: string
  temperature: string
  moonsCount: number
  description: string
}

export interface PlanetData {
  id: string
  name: string
  englishName: string
  type: string
  /** Визуальный радиус в 3D-сцене */
  radius: number
  /** Радиус орбиты в 3D-сцене */
  orbitRadius: number
  /** Базовая угловая скорость обращения вокруг Солнца (рад/с при timeScale = 1) */
  orbitSpeed: number
  /** Скорость вращения вокруг собственной оси (рад/с) */
  rotationSpeed: number
  /** Наклон оси вращения в радианах */
  axialTilt: number
  /** Начальный угол на орбите для красивой композиции */
  initialAngle: number
  /** Основной акцентный цвет для орбиты и UI */
  color: string
  /** Цвет атмосферного свечения (Fresnel) */
  atmosphereColor?: string
  /** Интенсивность атмосферы */
  atmosphereIntensity?: number
  /** Наличие облачного слоя */
  hasClouds?: boolean
  /** Наличие колец */
  hasRings?: boolean
  /** Наличие крупного спутника (Луны) */
  hasMoon?: boolean
  /** Подробная научная справка */
  info: PlanetInfo
}

export const SUN_DATA = {
  id: 'sun',
  name: 'Солнце',
  englishName: 'Sun',
  type: 'Жёлтый карлик (G2V)',
  radius: 5.5,
  color: '#ffae42',
  info: {
    diameter: '1 392 700 км',
    distanceFromSun: '0 а.е. (Центр системы)',
    orbitalPeriod: '230 млн лет (вокруг центра Галактики)',
    dayLength: '25,4 земных суток (на экваторе)',
    temperature: '5 500 °C (поверхность)',
    moonsCount: 0,
    description:
      'Звезда в центре Солнечной системы, содержащая 99,86% всей её массы. Источник света, тепла и гравитации, удерживающей все планеты на своих орбитах.',
  },
}

// Относительные скорости обращения основаны на реальных периодах (быстрее у внутренних планет, медленнее у внешних)
export const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    name: 'Меркурий',
    englishName: 'Mercury',
    type: 'Каменистая планета',
    radius: 0.72,
    orbitRadius: 11,
    orbitSpeed: 0.24,
    rotationSpeed: 0.12,
    axialTilt: 0.03,
    initialAngle: 0.8,
    color: '#a8a29e',
    info: {
      diameter: '4 879 км',
      distanceFromSun: '57,9 млн км (0,39 а.е.)',
      orbitalPeriod: '88 земных суток',
      dayLength: '58,6 земных суток',
      temperature: 'от -180 °C до +430 °C',
      moonsCount: 0,
      description:
        'Самая маленькая и ближайшая к Солнцу планета. Лишена плотной атмосферы, поэтому её поверхность испещрена тысячами ударных кратеров.',
    },
  },
  {
    id: 'venus',
    name: 'Венера',
    englishName: 'Venus',
    type: 'Каменистая планета',
    radius: 1.18,
    orbitRadius: 16,
    orbitSpeed: 0.16,
    rotationSpeed: -0.08, // Ретроградное вращение
    axialTilt: 3.09,
    initialAngle: 2.3,
    color: '#eab308',
    atmosphereColor: '#fde047',
    atmosphereIntensity: 0.75,
    info: {
      diameter: '12 104 км',
      distanceFromSun: '108,2 млн км (0,72 а.е.)',
      orbitalPeriod: '225 земных суток',
      dayLength: '243 земных суток',
      temperature: '+464 °C (средняя)',
      moonsCount: 0,
      description:
        'Самая горячая планета Солнечной системы из-за экстремального парникового эффекта в плотной атмосфере из углекислого газа и сернокислых облаков.',
    },
  },
  {
    id: 'earth',
    name: 'Земля',
    englishName: 'Earth',
    type: 'Каменистая планета',
    radius: 1.28,
    orbitRadius: 22.5,
    orbitSpeed: 0.115,
    rotationSpeed: 0.45,
    axialTilt: 0.409, // ~23.4°
    initialAngle: 4.1,
    color: '#38bdf8',
    atmosphereColor: '#60a5fa',
    atmosphereIntensity: 0.85,
    hasClouds: true,
    hasMoon: true,
    info: {
      diameter: '12 742 км',
      distanceFromSun: '149,6 млн км (1,00 а.е.)',
      orbitalPeriod: '365,25 суток',
      dayLength: '23 ч 56 мин',
      temperature: '+15 °C (средняя)',
      moonsCount: 1,
      description:
        'Третья планета от Солнца и единственный известный мир с жидкими океанами на поверхности, кислородной атмосферой и биосферой.',
    },
  },
  {
    id: 'mars',
    name: 'Марс',
    englishName: 'Mars',
    type: 'Каменистая планета',
    radius: 0.88,
    orbitRadius: 29,
    orbitSpeed: 0.085,
    rotationSpeed: 0.42,
    axialTilt: 0.439, // ~25.2°
    initialAngle: 5.5,
    color: '#ef4444',
    atmosphereColor: '#fb923c',
    atmosphereIntensity: 0.4,
    info: {
      diameter: '6 779 км',
      distanceFromSun: '227,9 млн км (1,52 а.е.)',
      orbitalPeriod: '687 земных суток',
      dayLength: '24 ч 37 мин',
      temperature: '-63 °C (средняя)',
      moonsCount: 2,
      description:
        'Красная планета, покрытая богатой оксидом железа пылью. Здесь расположены высочайший вулкан Олимп и гигантская система каньонов Долина Маринер.',
    },
  },
  {
    id: 'jupiter',
    name: 'Юпитер',
    englishName: 'Jupiter',
    type: 'Газовый гигант',
    radius: 3.1,
    orbitRadius: 41,
    orbitSpeed: 0.048,
    rotationSpeed: 0.85, // Очень быстрое вращение (~10 часов)
    axialTilt: 0.054,
    initialAngle: 1.35,
    color: '#f59e0b',
    atmosphereColor: '#fcd34d',
    atmosphereIntensity: 0.45,
    info: {
      diameter: '139 820 км',
      distanceFromSun: '778,5 млн км (5,20 а.е.)',
      orbitalPeriod: '11,86 земных лет',
      dayLength: '9 ч 55 мин',
      temperature: '-110 °C (верхние слои)',
      moonsCount: 95,
      description:
        'Крупнейшая планета Солнечной системы. Знаменита полосатыми облачными поясами и Большим красным пятном — гигантским штормом, бушующим веками.',
    },
  },
  {
    id: 'saturn',
    name: 'Сатурн',
    englishName: 'Saturn',
    type: 'Газовый гигант',
    radius: 2.6,
    orbitRadius: 56,
    orbitSpeed: 0.034,
    rotationSpeed: 0.78,
    axialTilt: 0.466, // ~26.7°
    initialAngle: 3.3,
    color: '#fde68a',
    atmosphereColor: '#fef08a',
    atmosphereIntensity: 0.4,
    hasRings: true,
    info: {
      diameter: '116 460 км',
      distanceFromSun: '1,43 млрд км (9,58 а.е.)',
      orbitalPeriod: '29,45 земных лет',
      dayLength: '10 ч 33 мин',
      temperature: '-140 °C (верхние слои)',
      moonsCount: 146,
      description:
        'Вторая по величине планета, окружённая величественной системой ледяных и каменистых колец шириной в сотни тысяч километров.',
    },
  },
  {
    id: 'uranus',
    name: 'Уран',
    englishName: 'Uranus',
    type: 'Ледяной гигант',
    radius: 1.75,
    orbitRadius: 70,
    orbitSpeed: 0.022,
    rotationSpeed: -0.55,
    axialTilt: 1.706, // ~97.7° — вращается «на боку»
    initialAngle: 0.25,
    color: '#67e8f9',
    atmosphereColor: '#a5f3fc',
    atmosphereIntensity: 0.55,
    info: {
      diameter: '50 724 км',
      distanceFromSun: '2,87 млрд км (19,2 а.е.)',
      orbitalPeriod: '84 земных года',
      dayLength: '17 ч 14 мин',
      temperature: '-195 °C',
      moonsCount: 28,
      description:
        'Ледяной гигант с бирюзовым оттенком из-за метана в атмосфере. Его ось вращения наклонена почти на 98°, поэтому планета словно катится по орбите на боку.',
    },
  },
  {
    id: 'neptune',
    name: 'Нептун',
    englishName: 'Neptune',
    type: 'Ледяной гигант',
    radius: 1.68,
    orbitRadius: 84,
    orbitSpeed: 0.015,
    rotationSpeed: 0.6,
    axialTilt: 0.494, // ~28.3°
    initialAngle: 4.9,
    color: '#3b82f6',
    atmosphereColor: '#60a5fa',
    atmosphereIntensity: 0.65,
    info: {
      diameter: '49 244 км',
      distanceFromSun: '4,50 млрд км (30,1 а.е.)',
      orbitalPeriod: '164,8 земных лет',
      dayLength: '16 ч 6 мин',
      temperature: '-200 °C',
      moonsCount: 16,
      description:
        'Самая далёкая от Солнца планета с самыми быстрыми ветрами в Солнечной системе, достигающими 2 100 км/ч.',
    },
  },
]
