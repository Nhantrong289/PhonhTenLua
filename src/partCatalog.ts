import { GridPartItem, ShipUpgrades } from './types';

export const GRID_PART_CATALOG: GridPartItem[] = [
  // Cockpit / Nose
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

  // Body / Tanks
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

  // Wings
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

  // Engines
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

  const maxHp = 2 + Math.min(8, Math.floor(partHp / 2)) + (upgrades.armorLevel - 1);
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
