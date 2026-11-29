import { PlanetInfo, PlanetStageId, GameMission, MissionProgressSnapshot } from './types';

export const PLANET_UNLOCK_ORDER: PlanetStageId[] = [
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune'
];

export const SOLAR_SYSTEM_PLANETS: PlanetInfo[] = [
  {
    id: 'sun',
    name: 'Mặt Trời',
    englishName: 'Sun',
    typeLabel: 'Ngôi Sao Trung Tâm (G2V)',
    distanceAU: '0 AU (Trung tâm Hệ Mặt Trời)',
    diameterKm: '1.392.700 km',
    temperature: '5.500°C (bề mặt)',
    orbitalPeriod: '230 triệu năm (quanh Ngân Hà)',
    gravity: '274 m/s²',
    moons: '8 hành tinh quay quanh',
    radiusPx: 42,
    orbitIndex: 0,
    primaryColor: '#fbbf24',
    secondaryColor: '#ea580c',
    isStar: true,
    unlockAltitude: 0,
    exploreRewardGold: 800,
    summary:
      'Ngôi sao trung tâm chiếm tới 99,86% tổng khối lượng của toàn Hệ Mặt Trời, cung cấp bức xạ ánh sáng và năng lượng nhiệt hạch.'
  },
  {
    id: 'mercury',
    name: 'Sao Thủy',
    englishName: 'Mercury',
    typeLabel: 'Hành Tinh Đất Đá · Màn 1',
    distanceAU: '0,39 AU (~58 triệu km)',
    diameterKm: '4.879 km',
    temperature: '-180°C đến 430°C',
    orbitalPeriod: '88 ngày Trái Đất',
    gravity: '3,7 m/s²',
    moons: '0 vệ tinh',
    radiusPx: 14,
    orbitIndex: 1,
    primaryColor: '#cbd5e1',
    secondaryColor: '#64748b',
    unlockAltitude: 10000,
    exploreRewardGold: 1000,
    summary:
      'Hành tinh nhỏ nhất và gần Mặt Trời nhất. Bề mặt nóng bỏng, đầy hố va chạm thiên thạch và biên độ nhiệt ngày-đêm khắc nghiệt.',
    stageOrder: 1,
    bossName: 'Quái vật dung nham',
    bossTitle: 'Mercury Boss',
    bossDifficulty: 'Dễ – Trung bình',
    bossMaxHp: 1250,
    bossSkills: 'Phóng các quả cầu nhiệt và tạo vùng nóng trên đường bay.',
    environmentDesc: 'Bề mặt nóng, nhiều hố va chạm thiên thạch và tro lửa.',
    stageGoalAltitude: 18000,
    skyColors: ['#1c0904', '#431407', '#7c2d12']
  },
  {
    id: 'venus',
    name: 'Sao Kim',
    englishName: 'Venus',
    typeLabel: 'Hành Tinh Đất Đá · Màn 2',
    distanceAU: '0,72 AU (~108 triệu km)',
    diameterKm: '12.104 km',
    temperature: '465°C (nóng nhất)',
    orbitalPeriod: '225 ngày Trái Đất',
    gravity: '8,87 m/s²',
    moons: '0 vệ tinh',
    radiusPx: 19,
    orbitIndex: 2,
    primaryColor: '#fcd34d',
    secondaryColor: '#b45309',
    unlockAltitude: 15000,
    exploreRewardGold: 1100,
    summary:
      'Hành tinh nóng nhất Hệ Mặt Trời với bầu khí quyển dày đặc CO₂, nhiều mây độc axit sunfuric và những cơn gió bão dữ dội.',
    stageOrder: 2,
    bossName: 'Rồng bão Venus',
    bossTitle: 'Venus Boss',
    bossDifficulty: 'Trung bình',
    bossMaxHp: 1750,
    bossSkills: 'Tạo luồng gió mạnh đẩy tên lửa và phóng đám mây độc cản trở.',
    environmentDesc: 'Khí quyển dày đặc, nhiều mây độc và nhiệt độ cực cao.',
    stageGoalAltitude: 22000,
    skyColors: ['#1e1102', '#422006', '#713f12']
  },
  {
    id: 'earth',
    name: 'Trái Đất',
    englishName: 'Earth',
    typeLabel: 'Hành Tinh Đất Đá · Màn 3',
    distanceAU: '1,00 AU (~150 triệu km)',
    diameterKm: '12.742 km',
    temperature: '15°C (trung bình)',
    orbitalPeriod: '365,25 ngày',
    gravity: '9,81 m/s²',
    moons: '1 vệ tinh (Mặt Trăng)',
    radiusPx: 21,
    orbitIndex: 3,
    primaryColor: '#38bdf8',
    secondaryColor: '#10b981',
    unlockAltitude: 0,
    exploreRewardGold: 1200,
    summary:
      'Quỹ đạo Trái Đất dày đặc vệ tinh nhân tạo, mảnh vỡ không gian và thiên thạch bay ngang tầng khí quyển bảo vệ hành tinh xanh.',
    stageOrder: 3,
    bossName: 'Vệ thần hành tinh',
    bossTitle: 'Earth Boss',
    bossDifficulty: 'Trung bình – Khó',
    bossMaxHp: 2450,
    bossSkills: 'Bật lá chắn năng lượng dày đặc, bắn chùm tia 5 hướng và triệu hồi mưa thiên thạch.',
    environmentDesc: 'Không gian quỹ đạo quanh Trái Đất, có vệ tinh và mảnh thiên thạch.',
    stageGoalAltitude: 26000,
    skyColors: ['#020617', '#082f49', '#0c4a6e']
  },
  {
    id: 'mars',
    name: 'Sao Hỏa',
    englishName: 'Mars',
    typeLabel: 'Hành Tinh Đất Đá · Màn 4',
    distanceAU: '1,52 AU (~228 triệu km)',
    diameterKm: '6.779 km',
    temperature: '-63°C (trung bình)',
    orbitalPeriod: '687 ngày Trái Đất',
    gravity: '3,72 m/s²',
    moons: '2 vệ tinh (Phobos, Deimos)',
    radiusPx: 17,
    orbitIndex: 4,
    primaryColor: '#f87171',
    secondaryColor: '#991b1b',
    unlockAltitude: 25000,
    exploreRewardGold: 1400,
    summary:
      'Hành tinh Đỏ nổi tiếng với những dãy núi đá khổng lồ giàu oxit sắt và các cơn bão bụi mù mịt quét qua bề mặt.',
    stageOrder: 4,
    bossName: 'Người máy sao Hỏa',
    bossTitle: 'Mars Boss',
    bossDifficulty: 'Khó',
    bossMaxHp: 2800,
    bossSkills: 'Bắn tia năng lượng quét dọc và kích hoạt bão bụi đẩy lệch hướng.',
    environmentDesc: 'Bề mặt đỏ rực, nhiều núi đá và bão bụi hoành hành.',
    stageGoalAltitude: 30000,
    skyColors: ['#180404', '#450a0a', '#7f1d1d']
  },
  {
    id: 'jupiter',
    name: 'Sao Mộc',
    englishName: 'Jupiter',
    typeLabel: 'Hành Tinh Khí Khổng Lồ · Màn 5',
    distanceAU: '5,20 AU (~778 triệu km)',
    diameterKm: '139.820 km',
    temperature: '-110°C (tầng mây)',
    orbitalPeriod: '11,86 năm Trái Đất',
    gravity: '24,79 m/s²',
    moons: '95 vệ tinh đã xác nhận',
    radiusPx: 32,
    orbitIndex: 5,
    primaryColor: '#fdba74',
    secondaryColor: '#c2410c',
    unlockAltitude: 45000,
    exploreRewardGold: 1800,
    summary:
      'Hành tinh lớn nhất Hệ Mặt Trời với trường hấp dẫn khổng lồ, dải mây sọc và siêu bão xoáy Vết Đỏ Lớn tồn tại hàng thế kỷ.',
    stageOrder: 5,
    bossName: 'Vua bão Jupiter',
    bossTitle: 'Jupiter Boss',
    bossDifficulty: 'Khó',
    bossMaxHp: 3300,
    bossSkills: 'Tạo lốc xoáy, phóng luồng khí áp suất cao và hút tên lửa vào tâm bão.',
    environmentDesc: 'Khí quyển khổng lồ với các dải mây và siêu bão lớn.',
    stageGoalAltitude: 34000,
    skyColors: ['#1c0d06', '#431407', '#7c2d12']
  },
  {
    id: 'saturn',
    name: 'Sao Thổ',
    englishName: 'Saturn',
    typeLabel: 'Hành Tinh Khí Khổng Lồ · Màn 6',
    distanceAU: '9,58 AU (~1,43 tỷ km)',
    diameterKm: '116.460 km',
    temperature: '-140°C (tầng mây)',
    orbitalPeriod: '29,45 năm Trái Đất',
    gravity: '10,44 m/s²',
    moons: '146 vệ tinh (lớn nhất: Titan)',
    radiusPx: 28,
    orbitIndex: 6,
    primaryColor: '#fde68a',
    secondaryColor: '#d97706',
    hasRings: true,
    unlockAltitude: 70000,
    exploreRewardGold: 2200,
    summary:
      'Sở hữu hệ thống vành đai ngoạn mục tạo thành từ hàng tỷ tảng đá và mảnh băng quay quanh với tốc độ cực cao.',
    stageOrder: 6,
    bossName: 'Hộ vệ vành đai',
    bossTitle: 'Saturn Boss',
    bossDifficulty: 'Rất khó',
    bossMaxHp: 3850,
    bossSkills: 'Điều khiển các vòng đá xoay tỏa rộng và gọi mưa thiên thạch.',
    environmentDesc: 'Hệ thống vành đai rực rỡ với nhiều tảng đá và mảnh băng.',
    stageGoalAltitude: 38000,
    skyColors: ['#141106', '#29200b', '#422006']
  },
  {
    id: 'uranus',
    name: 'Sao Thiên Vương',
    englishName: 'Uranus',
    typeLabel: 'Hành Tinh Băng Khổng Lồ · Màn 7',
    distanceAU: '19,20 AU (~2,87 tỷ km)',
    diameterKm: '50.724 km',
    temperature: '-195°C (lạnh nhất)',
    orbitalPeriod: '84 năm Trái Đất',
    gravity: '8,69 m/s²',
    moons: '28 vệ tinh',
    radiusPx: 23,
    orbitIndex: 7,
    primaryColor: '#67e8f9',
    secondaryColor: '#0e7490',
    hasRings: true,
    unlockAltitude: 95000,
    exploreRewardGold: 2700,
    summary:
      'Hành tinh băng khổng lồ quay nghiêng gần 98 độ với bầu khí quyển metan xanh ngọc lạnh giá và những luồng gió siêu thanh.',
    stageOrder: 7,
    bossName: 'Băng thần Uranus',
    bossTitle: 'Uranus Boss',
    bossDifficulty: 'Rất khó',
    bossMaxHp: 4450,
    bossSkills: 'Tạo sóng băng giá và làm giảm khả năng điều khiển tên lửa tạm thời.',
    environmentDesc: 'Không gian lạnh giá sắc xanh ngọc, luồng khí băng cực mạnh.',
    stageGoalAltitude: 42000,
    skyColors: ['#02131a', '#062c38', '#083344']
  },
  {
    id: 'neptune',
    name: 'Sao Hải Vương',
    englishName: 'Neptune',
    typeLabel: 'Hành Tinh Băng Khổng Lồ · Màn Cuối',
    distanceAU: '30,05 AU (~4,5 tỷ km)',
    diameterKm: '49.244 km',
    temperature: '-200°C (tầng mây)',
    orbitalPeriod: '164,8 năm Trái Đất',
    gravity: '11,15 m/s²',
    moons: '16 vệ tinh (lớn nhất: Triton)',
    radiusPx: 23,
    orbitIndex: 8,
    primaryColor: '#60a5fa',
    secondaryColor: '#1d4ed8',
    unlockAltitude: 120000,
    exploreRewardGold: 3500,
    summary:
      'Hành tinh xa Mặt Trời nhất với màu xanh dương thẫm, những cơn bão đại dương siêu thanh mạnh nhất Hệ Mặt Trời và mưa mảnh băng.',
    stageOrder: 8,
    bossName: 'Chúa tể đại dương không gian',
    bossTitle: 'Neptune Boss',
    bossDifficulty: 'Boss cuối · Cực khó',
    bossMaxHp: 5200,
    bossSkills: 'Tạo bão lớn, phóng luồng năng lượng và triệu hồi mưa mảnh băng.',
    environmentDesc: 'Không gian xanh đậm thẫm, gió cực mạnh và nhiều mảnh băng sắc bén.',
    stageGoalAltitude: 48000,
    skyColors: ['#020617', '#0f172a', '#172554']
  }
];

export const PLAYABLE_PLANETS: PlanetInfo[] = SOLAR_SYSTEM_PLANETS.filter(p => !p.isStar);

export const getPlanetById = (id: string): PlanetInfo =>
  PLAYABLE_PLANETS.find(p => p.id === id) || PLAYABLE_PLANETS[0];

export const getNextPlanetId = (currentId: string): PlanetStageId | null => {
  const idx = PLANET_UNLOCK_ORDER.indexOf(currentId as PlanetStageId);
  if (idx < 0 || idx >= PLANET_UNLOCK_ORDER.length - 1) return null;
  return PLANET_UNLOCK_ORDER[idx + 1];
};

export const GAME_MISSIONS: GameMission[] = [
  {
    id: 'mission_first_launch',
    title: 'Cất Cánh Đầu Tiên',
    description: 'Phóng tên lửa đạt chuẩn thành công từ bệ phóng CosmoCraft.',
    category: 'launch',
    targetValue: 1,
    unit: 'lần phóng',
    rewardGold: 1200,
    rewardTrophies: 1,
    rewardPartId: 'body_alloy'
  },
  {
    id: 'mission_alt_15k',
    title: 'Vượt Tầng Bình Lưu',
    description: 'Đạt độ cao tối thiểu 15.000 m trong một chuyến bay.',
    category: 'altitude',
    targetValue: 15000,
    unit: 'm',
    rewardGold: 1600,
    rewardTrophies: 1
  },
  {
    id: 'mission_thrust_700',
    title: 'Động Cơ Công Suất Cao',
    description: 'Phóng tên lửa có tổng lực đẩy từ 700 kN trở lên.',
    category: 'thrust',
    targetValue: 700,
    unit: 'kN',
    rewardGold: 2000,
    rewardTrophies: 1,
    rewardPartId: 'engine_afterburner'
  },
  {
    id: 'mission_alt_50k',
    title: 'Vươn Ra Vũ Trụ Sâu',
    description: 'Đạt độ cao từ 50.000 m trở lên trong hành trình bay.',
    category: 'altitude',
    targetValue: 50000,
    unit: 'm',
    rewardGold: 2800,
    rewardTrophies: 2,
    rewardPartId: 'body_cryo'
  },
  {
    id: 'mission_complete_1',
    title: 'Chiến Công Chặng Đầu',
    description: 'Hoàn thành trọn vẹn 1 chuyến bay và đánh bại Boss hành tinh.',
    category: 'flight',
    targetValue: 1,
    unit: 'chuyến',
    rewardGold: 3200,
    rewardTrophies: 2
  },
  {
    id: 'mission_explore_3',
    title: 'Nhà Thám Hiểm Hệ Mặt Trời',
    description: 'Khám phá ít nhất 3 thiên thể trên Bản Đồ Vũ Trụ 2D.',
    category: 'explore',
    targetValue: 3,
    unit: 'thiên thể',
    rewardGold: 2200,
    rewardTrophies: 1,
    rewardPartId: 'wing_stealth_left'
  },
  {
    id: 'mission_thrust_1500',
    title: 'Siêu Lực Đẩy Liên Hành Tinh',
    description: 'Lắp ráp và phóng tên lửa đạt lực đẩy từ 1.500 kN trở lên.',
    category: 'thrust',
    targetValue: 1500,
    unit: 'kN',
    rewardGold: 4500,
    rewardTrophies: 2,
    rewardPartId: 'wing_stealth_right'
  },
  {
    id: 'mission_alt_100k',
    title: 'Chinh Phục Quỹ Đạo 100 KM',
    description: 'Đạt độ cao từ 100.000 m trở lên trong các chuyến bay.',
    category: 'altitude',
    targetValue: 100000,
    unit: 'm',
    rewardGold: 5500,
    rewardTrophies: 3,
    rewardPartId: 'engine_plasma'
  },
  {
    id: 'mission_complete_3',
    title: 'Huyền Thoại Không Gian',
    description: 'Đánh bại ít nhất 3 Boss hành tinh trong hành trình Hệ Mặt Trời.',
    category: 'flight',
    targetValue: 3,
    unit: 'chuyến',
    rewardGold: 6500,
    rewardTrophies: 3,
    rewardPartId: 'cockpit_cyber'
  },
  {
    id: 'mission_explore_7',
    title: 'Chủ Nhân Hệ Mặt Trời',
    description: 'Khám phá toàn bộ Hệ Mặt Trời (từ Mặt Trời đến Sao Hải Vương).',
    category: 'explore',
    targetValue: 9,
    unit: 'thiên thể',
    rewardGold: 5000,
    rewardTrophies: 3,
    rewardPartId: 'body_starforge'
  }
];

export const getMissionCurrentValue = (
  mission: GameMission,
  snapshot: MissionProgressSnapshot
): number => {
  switch (mission.category) {
    case 'launch':
      return snapshot.launchedSuccessfully ? 1 : 0;
    case 'altitude':
      return Math.round(snapshot.bestAltitude);
    case 'thrust':
      return Math.round(snapshot.bestThrust);
    case 'flight':
      return snapshot.flightsCompleted;
    case 'explore':
      return snapshot.exploredPlanetCount;
  }
};

export const isMissionConditionMet = (
  mission: GameMission,
  snapshot: MissionProgressSnapshot
): boolean => {
  return getMissionCurrentValue(mission, snapshot) >= mission.targetValue;
};
