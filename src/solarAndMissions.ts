import { PlanetInfo, GameMission, MissionProgressSnapshot } from './types';

export const SOLAR_SYSTEM_PLANETS: PlanetInfo[] = [
  {
    id: 'sun',
    name: 'Mặt Trời',
    englishName: 'Sun',
    typeLabel: 'Ngôi Sao Lùn Vàng (G2V)',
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
    summary: 'Ngôi sao trung tâm chiếm tới 99,86% tổng khối lượng của toàn Hệ Mặt Trời, cung cấp bức xạ ánh sáng và năng lượng nhiệt hạch.'
  },
  {
    id: 'mercury',
    name: 'Sao Thủy',
    englishName: 'Mercury',
    typeLabel: 'Hành Tinh Đất Đá',
    distanceAU: '0,39 AU (~58 triệu km)',
    diameterKm: '4.879 km',
    temperature: '-180°C đến 430°C',
    orbitalPeriod: '88 ngày Trái Đất',
    gravity: '3,7 m/s²',
    moons: '0 vệ tinh',
    radiusPx: 14,
    orbitIndex: 1,
    primaryColor: '#94a3b8',
    secondaryColor: '#475569',
    unlockAltitude: 10000,
    exploreRewardGold: 1000,
    summary: 'Hành tinh nhỏ nhất và gần Mặt Trời nhất. Bề mặt đầy hố va chạm thiên thạch và có biên độ nhiệt ngày-đêm khắc nghiệt nhất.'
  },
  {
    id: 'venus',
    name: 'Sao Kim',
    englishName: 'Venus',
    typeLabel: 'Hành Tinh Đất Đá',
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
    summary: 'Hành tinh nóng nhất Hệ Mặt Trời do hiệu ứng nhà kính cực mạnh từ bầu khí quyển CO₂ dày đặc và các đám mây axit sunfuric.'
  },
  {
    id: 'earth',
    name: 'Trái Đất',
    englishName: 'Earth',
    typeLabel: 'Hành Tinh Đất Đá',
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
    exploreRewardGold: 600,
    summary: 'Hành tinh xanh duy nhất được biết có nước lỏng ổn định trên bề mặt, bầu khí quyển giàu oxy và hệ sinh thái sự sống phong phú.'
  },
  {
    id: 'mars',
    name: 'Sao Hỏa',
    englishName: 'Mars',
    typeLabel: 'Hành Tinh Đất Đá',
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
    exploreRewardGold: 1300,
    summary: 'Hành tinh Đỏ với bề mặt giàu oxit sắt, sở hữu ngọn núi lửa Olympus Mons cao nhất Hệ Mặt Trời và hẻm núi Valles Marineris khổng lồ.'
  },
  {
    id: 'jupiter',
    name: 'Sao Mộc',
    englishName: 'Jupiter',
    typeLabel: 'Hành Tinh Khí Khổng Lồ',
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
    summary: 'Hành tinh lớn nhất Hệ Mặt Trời với cơn bão Vết Đỏ Lớn tồn tại hàng thế kỷ và trường từ quyển mạnh mẽ bậc nhất.'
  },
  {
    id: 'saturn',
    name: 'Sao Thổ',
    englishName: 'Saturn',
    typeLabel: 'Hành Tinh Khí Khổng Lồ',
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
    exploreRewardGold: 2400,
    summary: 'Nổi tiếng với hệ thống vành đai băng và đá ngoạn mục trải rộng hàng trăm nghìn kilomet và khối lượng riêng nhẹ hơn nước.'
  }
];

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
    description: 'Hoàn thành trọn vẹn 1 chuyến bay và đánh bại Boss cuối chặng.',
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
    unit: 'hành tinh',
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
    description: 'Hoàn thành thành công 3 chuyến bay chinh phục Boss.',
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
    description: 'Khám phá toàn bộ 7 thiên thể từ Mặt Trời đến Sao Thổ.',
    category: 'explore',
    targetValue: 7,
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
