import { GridPartItem, ShipUpgrades, ComputedShipStats } from './types';

export const GRID_PART_CATALOG: GridPartItem[] = [
  // ================= 1. ĐẦU TÊN LỬA (COCKPIT / NOSE - 9) =================
  {
    id: 'nose_sharp',
    name: 'Mũi Nhọn Khí Động',
    type: 'nose_aerodynamic',
    color: '#ef4444',
    shapeType: 'nose',
    category: 'cockpit',
    price: 0,
    unlockedByDefault: true,
    mass: 0.7,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 12,
    structureBonus: 0,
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
    mass: 1.1,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 15,
    structureBonus: 1,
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
    mass: 1.3,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 16,
    structureBonus: 1,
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
    mass: 1.4,
    thrustBonus: 40,
    fuelCapacity: 0,
    stabilityBonus: 20,
    structureBonus: 2,
    speedBonus: 60,
    bombDamageBonus: 80,
    description: 'Buồng lái năng lượng cao tích hợp lõi Plasma.'
  },
  {
    id: 'nose_stealth',
    name: 'Mũi Tàng Hình Obsidian',
    type: 'nose_aerodynamic',
    color: '#334155',
    shapeType: 'nose_stealth',
    category: 'cockpit',
    price: 4500,
    unlockedByDefault: false,
    mass: 0.9,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 22,
    structureBonus: 1,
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
    mass: 1.0,
    thrustBonus: 30,
    fuelCapacity: 2,
    stabilityBonus: 18,
    structureBonus: 2,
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
    mass: 1.6,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 24,
    structureBonus: 3,
    speedBonus: 70,
    bombDamageBonus: 65,
    description: 'Khoang chỉ huy hạng nặng chịu tải cao.'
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
    mass: 1.1,
    thrustBonus: 50,
    fuelCapacity: 0,
    stabilityBonus: 28,
    structureBonus: 2,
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
    mass: 1.5,
    thrustBonus: 80,
    fuelCapacity: 0,
    stabilityBonus: 26,
    structureBonus: 3,
    speedBonus: 120,
    bombDamageBonus: 150,
    description: 'Mũi tên lửa tối thượng chuyên diệt Boss liên thiên hà.'
  },

  // ================= 2. THÂN TÊN LỬA (BODY - 5) =================
  {
    id: 'body_standard',
    name: 'Thân Trụ Tiêu Chuẩn',
    type: 'tank_small',
    color: '#f8fafc',
    shapeType: 'body',
    category: 'body',
    price: 0,
    unlockedByDefault: true,
    mass: 1.2,
    thrustBonus: 0,
    fuelCapacity: 2,
    stabilityBonus: 8,
    structureBonus: 0,
    speedBonus: 0,
    bombDamageBonus: 0,
    description: 'Thân hợp kim nhẹ dễ lắp ghép chịu tải tốt.'
  },
  {
    id: 'body_alloy',
    name: 'Thân Hợp Kim Hàng Không',
    type: 'tank_small',
    color: '#cbd5e1',
    shapeType: 'body_alloy',
    category: 'body',
    price: 2400,
    unlockedByDefault: false,
    mass: 0.9,
    thrustBonus: 0,
    fuelCapacity: 3,
    stabilityBonus: 12,
    structureBonus: 1,
    speedBonus: 55,
    bombDamageBonus: 15,
    description: 'Thân hợp kim siêu nhẹ tối ưu hóa tốc độ bay.'
  },
  {
    id: 'body_titan',
    name: 'Thân Titan Đen Siêu Bền',
    type: 'tank_heavy',
    color: '#475569',
    shapeType: 'body_titan',
    category: 'body',
    price: 4200,
    unlockedByDefault: false,
    mass: 2.1,
    thrustBonus: 0,
    fuelCapacity: 4,
    stabilityBonus: 14,
    structureBonus: 2,
    speedBonus: 0,
    bombDamageBonus: 30,
    description: 'Khung thép cường lực giúp ổn định thân tàu khi bay.'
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
    mass: 2.3,
    thrustBonus: 120,
    fuelCapacity: 5,
    stabilityBonus: 12,
    structureBonus: 2,
    speedBonus: 45,
    bombDamageBonus: 110,
    description: 'Nạp năng lượng trực tiếp vào động cơ và đầu đạn.'
  },
  {
    id: 'body_obsidian',
    name: 'Thân Hợp Kim Hắc Diện',
    type: 'tank_heavy',
    color: '#1e293b',
    shapeType: 'body_obsidian',
    category: 'body',
    price: 9800,
    unlockedByDefault: false,
    mass: 2.6,
    thrustBonus: 0,
    fuelCapacity: 5,
    stabilityBonus: 18,
    structureBonus: 4,
    speedBonus: 25,
    bombDamageBonus: 50,
    description: 'Lớp vỏ tổng hợp hấp thụ chấn động va chạm cực đại.'
  },

  // ================= 3. BÌNH NHIÊN LIỆU (FUEL TANKS - 5) =================
  {
    id: 'body_fuel',
    name: 'Bình Nhiên Liệu Lớn',
    type: 'tank_large',
    color: '#e2e8f0',
    shapeType: 'body',
    category: 'fuel',
    price: 0,
    unlockedByDefault: true,
    mass: 1.8,
    thrustBonus: 0,
    fuelCapacity: 18,
    stabilityBonus: 6,
    structureBonus: 1,
    speedBonus: 20,
    bombDamageBonus: 0,
    description: 'Bình nhiên liệu tiêu chuẩn dung tích 18 tấn.'
  },
  {
    id: 'fuel_compact',
    name: 'Bình Nhiên Liệu Phụ Gọn',
    type: 'fuel_pod_1',
    color: '#38bdf8',
    shapeType: 'fuel_compact',
    category: 'fuel',
    price: 0,
    unlockedByDefault: true,
    mass: 1.0,
    thrustBonus: 0,
    fuelCapacity: 12,
    stabilityBonus: 8,
    structureBonus: 0,
    speedBonus: 30,
    bombDamageBonus: 0,
    description: 'Bình hydro lỏng gọn nhẹ dễ gắn thêm hai bên thân.'
  },
  {
    id: 'body_cryo',
    name: 'Khoang Nhiên Liệu Cryo',
    type: 'fuel_pod_2',
    color: '#0ea5e9',
    shapeType: 'body_cryo',
    category: 'fuel',
    price: 5000,
    unlockedByDefault: false,
    mass: 2.0,
    thrustBonus: 60,
    fuelCapacity: 28,
    stabilityBonus: 10,
    structureBonus: 2,
    speedBonus: 65,
    bombDamageBonus: 40,
    description: 'Chứa nhiên liệu siêu lạnh mật độ cao 28 tấn.'
  },
  {
    id: 'body_quantum',
    name: 'Lõi Năng Lượng Lượng Tử',
    type: 'fuel_pod_3',
    color: '#10b981',
    shapeType: 'body_quantum',
    category: 'fuel',
    price: 8500,
    unlockedByDefault: false,
    mass: 1.7,
    thrustBonus: 110,
    fuelCapacity: 36,
    stabilityBonus: 14,
    structureBonus: 2,
    speedBonus: 90,
    bombDamageBonus: 90,
    description: 'Bình plasma nén 36 tấn khuếch đại toàn diện tên lửa.'
  },
  {
    id: 'body_starforge',
    name: 'Lõi Tinh Tú Bất Tử',
    type: 'fuel_pod_3',
    color: '#eab308',
    shapeType: 'body_starforge',
    category: 'fuel',
    price: 13500,
    unlockedByDefault: false,
    mass: 2.2,
    thrustBonus: 180,
    fuelCapacity: 52,
    stabilityBonus: 16,
    structureBonus: 3,
    speedBonus: 110,
    bombDamageBonus: 140,
    description: 'Khoang nhiên liệu tinh tú 52 tấn cho hành trình sâu.'
  },

  // ================= 4. CÁNH ỔN ĐỊNH (WINGS - 9) =================
  {
    id: 'wing_left',
    name: 'Cánh Vát Trái',
    type: 'fins_delta',
    color: '#0284c7',
    shapeType: 'wing_left',
    category: 'wing',
    price: 0,
    unlockedByDefault: true,
    mass: 0.35,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 18,
    structureBonus: 0,
    speedBonus: 35,
    bombDamageBonus: 0,
    description: 'Cánh ổn định bên trái giúp giữ hướng bay vững.'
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
    mass: 0.35,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 18,
    structureBonus: 0,
    speedBonus: 35,
    bombDamageBonus: 0,
    description: 'Cánh ổn định bên phải giúp giữ hướng bay vững.'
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
    mass: 0.45,
    thrustBonus: 35,
    fuelCapacity: 0,
    stabilityBonus: 24,
    structureBonus: 1,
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
    mass: 0.45,
    thrustBonus: 35,
    fuelCapacity: 0,
    stabilityBonus: 24,
    structureBonus: 1,
    speedBonus: 110,
    bombDamageBonus: 25,
    description: 'Cánh chiến đấu tốc độ cao gắn bộ ổn áp phải.'
  },
  {
    id: 'wing_stealth_left',
    name: 'Cánh Tàng Hình Trái',
    type: 'fins_delta',
    color: '#475569',
    shapeType: 'wing_stealth_left',
    category: 'wing',
    price: 4800,
    unlockedByDefault: false,
    mass: 0.3,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 26,
    structureBonus: 1,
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
    mass: 0.3,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 26,
    structureBonus: 1,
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
    mass: 0.5,
    thrustBonus: 45,
    fuelCapacity: 4,
    stabilityBonus: 28,
    structureBonus: 2,
    speedBonus: 150,
    bombDamageBonus: 55,
    description: 'Cánh pin mặt trời trái tăng độ ổn định & hỏa lực.'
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
    mass: 0.5,
    thrustBonus: 45,
    fuelCapacity: 4,
    stabilityBonus: 28,
    structureBonus: 2,
    speedBonus: 150,
    bombDamageBonus: 55,
    description: 'Cánh pin mặt trời phải tăng độ ổn định & hỏa lực.'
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
    mass: 0.6,
    thrustBonus: 0,
    fuelCapacity: 0,
    stabilityBonus: 36,
    structureBonus: 2,
    speedBonus: 190,
    bombDamageBonus: 70,
    description: 'Bộ cánh kép trung tâm nâng cao khả năng bẻ lái tức thì.'
  },

  // ================= 5. ĐỘNG CƠ (ENGINES - 8) =================
  {
    id: 'engine_single',
    name: 'Động Cơ Loa Phụt',
    type: 'engine_vacuum',
    color: '#334155',
    shapeType: 'engine',
    category: 'engine',
    price: 0,
    unlockedByDefault: true,
    mass: 1.4,
    thrustBonus: 240,
    fuelCapacity: 0,
    stabilityBonus: 5,
    structureBonus: 0,
    speedBonus: 60,
    bombDamageBonus: 0,
    description: 'Động cơ phản lực đơn 240 kN gọn nhẹ.'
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
    mass: 2.1,
    thrustBonus: 420,
    fuelCapacity: 0,
    stabilityBonus: 6,
    structureBonus: 0,
    speedBonus: 110,
    bombDamageBonus: 15,
    description: 'Động cơ đôi công suất 420 kN cho tên lửa hạng trung.'
  },
  {
    id: 'engine_afterburner',
    name: 'Động Cơ Đốt Sau Siêu Tốc',
    type: 'engine_booster',
    color: '#dc2626',
    shapeType: 'engine_afterburner',
    category: 'engine',
    price: 4000,
    unlockedByDefault: false,
    mass: 2.3,
    thrustBonus: 580,
    fuelCapacity: 0,
    stabilityBonus: 6,
    structureBonus: 0,
    speedBonus: 165,
    bombDamageBonus: 35,
    description: 'Buồng đốt phụ tạo lực đẩy bùng nổ 580 kN.'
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
    mass: 1.9,
    thrustBonus: 680,
    fuelCapacity: 0,
    stabilityBonus: 10,
    structureBonus: 1,
    speedBonus: 195,
    bombDamageBonus: 40,
    description: 'Động cơ hydro lỏng siêu lạnh 680 kN bền bỉ.'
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
    mass: 1.8,
    thrustBonus: 820,
    fuelCapacity: 0,
    stabilityBonus: 12,
    structureBonus: 1,
    speedBonus: 220,
    bombDamageBonus: 50,
    description: 'Động cơ tối tân phóng tia đẩy xanh 820 kN.'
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
    mass: 2.8,
    thrustBonus: 980,
    fuelCapacity: 0,
    stabilityBonus: 8,
    structureBonus: 2,
    speedBonus: 240,
    bombDamageBonus: 75,
    description: 'Lò nhiệt hạch 980 kN đẩy tàu xuyên bão thiên thạch.'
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
    mass: 2.1,
    thrustBonus: 1250,
    fuelCapacity: 0,
    stabilityBonus: 15,
    structureBonus: 2,
    speedBonus: 290,
    bombDamageBonus: 95,
    description: 'Bẻ cong không-thời gian tạo lực đẩy 1250 kN.'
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
    mass: 2.5,
    thrustBonus: 1650,
    fuelCapacity: 0,
    stabilityBonus: 18,
    structureBonus: 3,
    speedBonus: 350,
    bombDamageBonus: 130,
    description: 'Động cơ huyền thoại 1650 kN từ chân trời sự kiện.'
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
): ComputedShipStats => {
  let partSpeed = 0;
  let partBombDmg = 0;
  let count = 0;
  let totalMass = 0;
  let rawThrust = 0;
  let totalFuel = 0;
  let rawStability = 0;

  let hasCockpit = false;
  let hasBody = false;
  let hasFuel = false;
  let hasEngine = false;
  let hasWing = false;

  let leftTorque = 0;
  let rightTorque = 0;

  Object.entries(gridState).forEach(([key, part]) => {
    if (!part) return;
    count++;
    const c = parseInt(key.split('-')[1] || '4', 10);
    const colOffset = c - 4;
    if (colOffset < 0) leftTorque += Math.abs(colOffset) * part.mass;
    if (colOffset > 0) rightTorque += colOffset * part.mass;

    totalMass += part.mass || 0.8;
    rawThrust += part.thrustBonus || 0;
    totalFuel += part.fuelCapacity || 0;
    rawStability += part.stabilityBonus || 0;
    partSpeed += part.speedBonus || 0;
    partBombDmg += part.bombDamageBonus || 0;

    if (part.category === 'cockpit') hasCockpit = true;
    if (part.category === 'body') hasBody = true;
    if (part.category === 'fuel') hasFuel = true;
    if (part.category === 'engine') hasEngine = true;
    if (part.category === 'wing') hasWing = true;
  });

  const engineMult = 1 + (upgrades.engineLevel - 1) * 0.14;
  const totalThrust = Math.round(rawThrust * engineMult);

  // Symmetry penalty if rocket leans heavily to one side
  const imbalance = Math.abs(leftTorque - rightTorque);
  const symmetryPenalty = Math.min(35, imbalance * 4.5);
  const wingFactor = hasWing ? 18 : 0;
  const stability = count === 0
    ? 0
    : Math.round(Math.max(10, Math.min(100, 20 + rawStability * 0.75 + wingFactor - symmetryPenalty)));

  // Thrust-to-Weight Ratio (kN vs kN weight = mass(tons)*9.81)
  const weightKn = Math.max(0.1, totalMass * 9.81);
  const twr = count > 0 ? Number((totalThrust / weightKn).toFixed(2)) : 0;

  const missingRequired: string[] = [];
  if (!hasCockpit) missingRequired.push('Đầu tên lửa');
  if (!hasBody) missingRequired.push('Thân tên lửa');
  if (!hasFuel) missingRequired.push('Bình nhiên liệu');
  if (!hasEngine) missingRequired.push('Động cơ');
  if (hasEngine && twr < 1.0) missingRequired.push('Lực đẩy chưa thắng trọng lực (TWR < 1.0)');

  const isReadyToLaunch =
    count > 0 && hasCockpit && hasBody && hasFuel && hasEngine && twr >= 1.0;

  let flyabilityScore = 0;
  if (count > 0 && hasEngine) {
    flyabilityScore = Math.round(
      Math.min(100, twr * 16 + stability * 0.35 + Math.min(30, totalFuel * 0.8))
    );
  }

  let flyabilityLabel = 'Chưa lắp tên lửa';
  if (count > 0) {
    if (!hasCockpit || !hasBody || !hasFuel || !hasEngine) {
      flyabilityLabel = 'Thiếu bộ phận thiết yếu';
    } else if (twr < 1.0) {
      flyabilityLabel = 'Không thể cất cánh (Quá nặng)';
    } else if (flyabilityScore < 55) {
      flyabilityLabel = 'Bay ổn định cơ bản';
    } else if (flyabilityScore < 80) {
      flyabilityLabel = 'Khả năng bay Tốt';
    } else {
      flyabilityLabel = 'Siêu tên lửa vũ trụ';
    }
  }

  const maneuverSpeed = 860 + partSpeed + (upgrades.engineLevel - 1) * 140 + Math.round(stability * 1.5);
  const bombDamage = 200 + partBombDmg + (upgrades.bombLevel - 1) * 90;
  const goldMultiplier = 1 + (upgrades.goldLevel - 1) * 0.25;

  return {
    partCount: count,
    totalMass: Number(totalMass.toFixed(1)),
    totalThrust,
    totalFuel: Number(totalFuel.toFixed(1)),
    stability,
    twr,
    flyabilityScore,
    flyabilityLabel,
    maneuverSpeed,
    bombDamage,
    goldMultiplier,
    readiness: {
      hasCockpit,
      hasBody,
      hasFuel,
      hasEngine,
      hasWing,
      missingRequired,
      isReadyToLaunch
    }
  };
};
