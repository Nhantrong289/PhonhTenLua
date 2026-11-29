import { GridPartItem, ShipUpgrades } from './types';

export const GRID_PART_CATALOG: GridPartItem[] = [
  // ================= COCKPIT / NOSE (4 + 5 = 9) =================
  {
    id: 'nose_sharp',
    name: 'Mũi Nhọn Khí Động',
    type: 'nose_aerodynamic',
    color: '#ef4444',
    shapeType: 'nose',
    category: 'cockpit',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 40,
    bombDamageBonus: 10,
    description: 'Chóp nón tiêu chuẩn giúp giảm lực cản không khí.'
  },
  {
    id: 'cockpit_glass',
    name: 'Buồng Lái Kính Xanh',
    type: 'command',
    color: '#38bdf8',
    shapeType: 'cockpit',
    category: 'cockpit',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 1,
    speedBonus: 0,
    bombDamageBonus: 20,
    description: 'Khoang điều khiển chính với kính cường lực.'
  },
  {
    id: 'nose_laser',
    name: 'Mũi Xuyên Phá Titan',
    type: 'nose_heavy',
    color: '#f59e0b',
    shapeType: 'nose_laser',
    category: 'cockpit',
    price: 3500,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 80,
    bombDamageBonus: 60,
    description: 'Đầu đạn hợp kim vàng tăng mạnh sát thương bom.'
  },
  {
    id: 'cockpit_plasma',
    name: 'Khoang Chỉ Huy Plasma',
    type: 'nose_heavy',
    color: '#a855f7',
    shapeType: 'cockpit_plasma',
    category: 'cockpit',
    price: 6500,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 60,
    bombDamageBonus: 80,
    description: 'Buồng lái năng lượng cao bọc giáp toàn phần.'
  },
  // +5 New Cockpit/Nose Parts
  {
    id: 'nose_stealth',
    name: 'Mũi Tàng Hình Obsidian',
    type: 'nose_aerodynamic',
    color: '#334155',
    shapeType: 'nose_stealth',
    category: 'cockpit',
    price: 4500,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 130,
    bombDamageBonus: 45,
    description: 'Thiết kế góc cạnh cắt gió tăng vọt tốc độ cơ động.'
  },
  {
    id: 'nose_solar',
    name: 'Mũi Hấp Thụ Mặt Trời',
    type: 'nose_standard',
    color: '#eab308',
    shapeType: 'nose_solar',
    category: 'cockpit',
    price: 5800,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 90,
    bombDamageBonus: 70,
    description: 'Tích tụ bức xạ sao giúp cường hóa sức công phá.'
  },
  {
    id: 'cockpit_commander',
    name: 'Khoang Chỉ Huy Đế Chế',
    type: 'command',
    color: '#2563eb',
    shapeType: 'cockpit_commander',
    category: 'cockpit',
    price: 7500,
    unlockedByDefault: false,
    hpBonus: 3,
    speedBonus: 70,
    bombDamageBonus: 65,
    description: 'Khoang chỉ huy hạng nặng bọc thép đôi.'
  },
  {
    id: 'cockpit_cyber',
    name: 'Buồng Lái Điện Tử Cyber',
    type: 'command',
    color: '#06b6d4',
    shapeType: 'cockpit_cyber',
    category: 'cockpit',
    price: 9200,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 140,
    bombDamageBonus: 100,
    description: 'Hệ thống ngắm bắn lượng tử tăng sát thương bom.'
  },
  {
    id: 'nose_antimatter',
    name: 'Đầu Đạn Phản Vật Chất',
    type: 'nose_heavy',
    color: '#f43f5e',
    shapeType: 'nose_antimatter',
    category: 'cockpit',
    price: 12000,
    unlockedByDefault: false,
    hpBonus: 3,
    speedBonus: 120,
    bombDamageBonus: 150,
    description: 'Mũi tên lửa tối thượng chuyên diệt Boss liên thiên hà.'
  },

  // ================= BODY / TANKS (4 + 5 = 9) =================
  {
    id: 'body_standard',
    name: 'Thân Trụ Tiêu Chuẩn',
    type: 'tank_small',
    color: '#f8fafc',
    shapeType: 'body',
    category: 'body',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 0,
    bombDamageBonus: 0,
    description: 'Thân hợp kim nhẹ dễ lắp ghép.'
  },
  {
    id: 'body_fuel',
    name: 'Bình Nhiên Liệu Lớn',
    type: 'tank_large',
    color: '#e2e8f0',
    shapeType: 'body',
    category: 'body',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 1,
    speedBonus: 20,
    bombDamageBonus: 0,
    description: 'Khoang nhiên liệu mở rộng tăng độ bền thân tàu.'
  },
  {
    id: 'body_titan',
    name: 'Thân Giáp Titan Đen',
    type: 'tank_heavy',
    color: '#475569',
    shapeType: 'body_titan',
    category: 'body',
    price: 4200,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 0,
    bombDamageBonus: 30,
    description: 'Khung thép cường lực giúp chống chịu đạn Boss.'
  },
  {
    id: 'body_quantum',
    name: 'Lõi Năng Lượng Lượng Tử',
    type: 'fuel_pod_3',
    color: '#10b981',
    shapeType: 'body_quantum',
    category: 'body',
    price: 8500,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 90,
    bombDamageBonus: 90,
    description: 'Lõi phản ứng khuếch đại toàn diện sức mạnh phi thuyền.'
  },
  // +5 New Body Parts
  {
    id: 'body_alloy',
    name: 'Thân Hợp Kim Hàng Không',
    type: 'tank_small',
    color: '#cbd5e1',
    shapeType: 'body_alloy',
    category: 'body',
    price: 2400,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 55,
    bombDamageBonus: 15,
    description: 'Thân hợp kim siêu nhẹ tối ưu hóa tốc độ bay.'
  },
  {
    id: 'body_cryo',
    name: 'Khoang Nhiên Liệu Cryo',
    type: 'fuel_pod_2',
    color: '#0ea5e9',
    shapeType: 'body_cryo',
    category: 'body',
    price: 5000,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 65,
    bombDamageBonus: 40,
    description: 'Làm mát động cơ giúp phi thuyền tăng tốc ổn định.'
  },
  {
    id: 'body_reactor',
    name: 'Khoang Lò Phản Ứng Hạt Nhân',
    type: 'tank_heavy',
    color: '#f97316',
    shapeType: 'body_reactor',
    category: 'body',
    price: 7000,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 45,
    bombDamageBonus: 110,
    description: 'Nạp năng lượng trực tiếp vào đầu đạn bom.'
  },
  {
    id: 'body_obsidian',
    name: 'Thân Siêu Giáp Hắc Diện',
    type: 'tank_heavy',
    color: '#1e293b',
    shapeType: 'body_obsidian',
    category: 'body',
    price: 9800,
    unlockedByDefault: false,
    hpBonus: 4,
    speedBonus: 25,
    bombDamageBonus: 50,
    description: 'Lớp giáp tổng hợp hấp thụ chấn động va chạm cực đại.'
  },
  {
    id: 'body_starforge',
    name: 'Lõi Tinh Tú Bất Tử',
    type: 'fuel_pod_3',
    color: '#eab308',
    shapeType: 'body_starforge',
    category: 'body',
    price: 13500,
    unlockedByDefault: false,
    hpBonus: 3,
    speedBonus: 110,
    bombDamageBonus: 140,
    description: 'Khoang lõi vàng rực cung cấp năng lượng vô tận.'
  },

  // ================= WINGS (4 + 5 = 9) =================
  {
    id: 'wing_left',
    name: 'Cánh Vát Trái',
    type: 'fins_delta',
    color: '#0284c7',
    shapeType: 'wing_left',
    category: 'wing',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 35,
    bombDamageBonus: 0,
    description: 'Cánh ổn định bên trái giúp lượn mượt hơn.'
  },
  {
    id: 'wing_right',
    name: 'Cánh Vát Phải',
    type: 'fins_delta',
    color: '#0284c7',
    shapeType: 'wing_right',
    category: 'wing',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 35,
    bombDamageBonus: 0,
    description: 'Cánh ổn định bên phải giúp lượn mượt hơn.'
  },
  {
    id: 'wing_jet_left',
    name: 'Cánh Phản Lực Trái',
    type: 'fins_grid',
    color: '#ec4899',
    shapeType: 'wing_jet_left',
    category: 'wing',
    price: 3800,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 110,
    bombDamageBonus: 25,
    description: 'Cánh chiến đấu tốc độ cao gắn bộ ổn áp trái.'
  },
  {
    id: 'wing_jet_right',
    name: 'Cánh Phản Lực Phải',
    type: 'fins_grid',
    color: '#ec4899',
    shapeType: 'wing_jet_right',
    category: 'wing',
    price: 3800,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 110,
    bombDamageBonus: 25,
    description: 'Cánh chiến đấu tốc độ cao gắn bộ ổn áp phải.'
  },
  // +5 New Wing Parts
  {
    id: 'wing_stealth_left',
    name: 'Cánh Tàng Hình Trái',
    type: 'fins_delta',
    color: '#475569',
    shapeType: 'wing_stealth_left',
    category: 'wing',
    price: 4800,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 140,
    bombDamageBonus: 30,
    description: 'Cánh xé gió bên trái giảm tối đa lực cản.'
  },
  {
    id: 'wing_stealth_right',
    name: 'Cánh Tàng Hình Phải',
    type: 'fins_delta',
    color: '#475569',
    shapeType: 'wing_stealth_right',
    category: 'wing',
    price: 4800,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 140,
    bombDamageBonus: 30,
    description: 'Cánh xé gió bên phải giảm tối đa lực cản.'
  },
  {
    id: 'wing_solar_left',
    name: 'Cánh Năng Lượng Trái',
    type: 'fins_grid',
    color: '#0ea5e9',
    shapeType: 'wing_solar_left',
    category: 'wing',
    price: 6800,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 150,
    bombDamageBonus: 55,
    description: 'Cánh pin mặt trời trái gia tăng giáp & hỏa lực.'
  },
  {
    id: 'wing_solar_right',
    name: 'Cánh Năng Lượng Phải',
    type: 'fins_grid',
    color: '#0ea5e9',
    shapeType: 'wing_solar_right',
    category: 'wing',
    price: 6800,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 150,
    bombDamageBonus: 55,
    description: 'Cánh pin mặt trời phải gia tăng giáp & hỏa lực.'
  },
  {
    id: 'wing_canard',
    name: 'Cánh Cân Bằng Trung Tâm',
    type: 'fins',
    color: '#f43f5e',
    shapeType: 'wing_canard',
    category: 'wing',
    price: 8200,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 190,
    bombDamageBonus: 70,
    description: 'Bộ cánh kép trung tâm nâng cao khả năng bẻ lái tức thì.'
  },

  // ================= ENGINES (3 + 5 = 8) =================
  {
    id: 'engine_single',
    name: 'Động Cơ Loa Phụt',
    type: 'engine_vacuum',
    color: '#334155',
    shapeType: 'engine',
    category: 'engine',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 60,
    bombDamageBonus: 0,
    description: 'Động cơ phản lực đơn gọn nhẹ.'
  },
  {
    id: 'engine_twin',
    name: 'Động Cơ Đẩy Kép',
    type: 'engine_booster',
    color: '#1e293b',
    shapeType: 'engine',
    category: 'engine',
    price: 0,
    unlockedByDefault: true,
    hpBonus: 0,
    speedBonus: 110,
    bombDamageBonus: 15,
    description: 'Động cơ đôi công suất lớn cho tên lửa.'
  },
  {
    id: 'engine_plasma',
    name: 'Động Cơ Phản Vật Chất',
    type: 'engine_ion',
    color: '#06b6d4',
    shapeType: 'engine_plasma',
    category: 'engine',
    price: 7200,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 220,
    bombDamageBonus: 50,
    description: 'Động cơ tối tân phóng tia đẩy xanh siêu thanh.'
  },
  // +5 New Engine Parts
  {
    id: 'engine_afterburner',
    name: 'Động Cơ Đốt Sau Siêu Tốc',
    type: 'engine_booster',
    color: '#dc2626',
    shapeType: 'engine_afterburner',
    category: 'engine',
    price: 4000,
    unlockedByDefault: false,
    hpBonus: 0,
    speedBonus: 165,
    bombDamageBonus: 35,
    description: 'Buồng đốt phụ tạo lực đẩy bùng nổ tức thời.'
  },
  {
    id: 'engine_cryo',
    name: 'Động Cơ Lạnh Cryo Xanh',
    type: 'engine_vacuum',
    color: '#0284c7',
    shapeType: 'engine_cryo',
    category: 'engine',
    price: 5600,
    unlockedByDefault: false,
    hpBonus: 1,
    speedBonus: 195,
    bombDamageBonus: 40,
    description: 'Động cơ hydro lỏng siêu lạnh vận hành bền bỉ.'
  },
  {
    id: 'engine_nuclear',
    name: 'Động Cơ Nhiệt Hạch',
    type: 'engine_booster',
    color: '#ea580c',
    shapeType: 'engine_nuclear',
    category: 'engine',
    price: 8400,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 240,
    bombDamageBonus: 75,
    description: 'Lò nhiệt hạch đẩy tàu vượt qua mọi bão thiên thạch.'
  },
  {
    id: 'engine_warp',
    name: 'Động Cơ Bước Nhảy Warp',
    type: 'engine_ion',
    color: '#9333ea',
    shapeType: 'engine_warp',
    category: 'engine',
    price: 11200,
    unlockedByDefault: false,
    hpBonus: 2,
    speedBonus: 290,
    bombDamageBonus: 95,
    description: 'Bẻ cong không-thời gian giúp phi thuyền lướt cực nhanh.'
  },
  {
    id: 'engine_singularity',
    name: 'Động Cơ Hố Đen Kỳ Dị',
    type: 'engine_ion',
    color: '#312e81',
    shapeType: 'engine_singularity',
    category: 'engine',
    price: 15000,
    unlockedByDefault: false,
    hpBonus: 3,
    speedBonus: 350,
    bombDamageBonus: 130,
    description: 'Động cơ huyền thoại khai thác năng lượng chân trời sự kiện.'
  }
];

export const DEFAULT_OWNED_PART_IDS: string[] = GRID_PART_CATALOG
  .filter(p => p.unlockedByDefault)
  .map(p => p.id);

export const getUpgradeCost = (level: number, baseCost: number): number => {
  return Math.round(baseCost * Math.pow(1.6, level - 1));
};

export const computeShipStats = (
  gridState: Record<string, GridPartItem | null>,
  upgrades: ShipUpgrades
) => {
  let partHp = 0;
  let partSpeed = 0;
  let partBombDmg = 0;
  let count = 0;

  Object.values(gridState).forEach(part => {
    if (!part) return;
    count++;
    partHp += part.hpBonus || 0;
    partSpeed += part.speedBonus || 0;
    partBombDmg += part.bombDamageBonus || 0;
  });

  const maxHp = 2 + Math.min(10, Math.floor(partHp / 2)) + (upgrades.armorLevel - 1);
  const maneuverSpeed = 900 + partSpeed + (upgrades.engineLevel - 1) * 140;
  const bombDamage = 200 + partBombDmg + (upgrades.bombLevel - 1) * 90;
  const goldMultiplier = 1 + (upgrades.goldLevel - 1) * 0.25;

  return {
    partCount: count,
    maxHp,
    maneuverSpeed,
    bombDamage,
    goldMultiplier
  };
};
