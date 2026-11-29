import { PartDefinition, MissionObjective, RocketStage } from './types';

export const PART_DEFINITIONS: Record<string, PartDefinition> = {
  // Đầu tên lửa (Nosecone / Command)
  nose_standard: {
    id: 'nose_standard',
    name: 'Đầu Tên Lửa Tiêu Chuẩn',
    category: 'command',
    mass: 0.8,
    cost: 1200,
    dragCoefficient: 0.25,
    description: 'Chóp nón khí động học chuẩn cho khoang chỉ huy.'
  },
  nose_aerodynamic: {
    id: 'nose_aerodynamic',
    name: 'Đầu Tên Lửa Siêu Thanh',
    category: 'command',
    mass: 1.0,
    cost: 1800,
    dragCoefficient: 0.18,
    description: 'Thiết kế thuôn nhọn giảm tối đa lực cản không khí khi vượt qua Max Q.'
  },
  nose_heavy: {
    id: 'nose_heavy',
    name: 'Khoang Chỉ Huy Chịu Nhiệt',
    category: 'command',
    mass: 1.4,
    cost: 2500,
    dragCoefficient: 0.32,
    description: 'Khoang chỉ huy gia cố chịu nhiệt cực tốt khi hồi quyển.'
  },

  // Thân tên lửa (Body / Tank)
  tank_small: {
    id: 'tank_small',
    name: 'Thân Hợp Kim Nhỏ',
    category: 'fuel',
    mass: 0.5,
    cost: 800,
    fuelCapacity: 4.0,
    dragCoefficient: 0.2,
    description: 'Thân trụ trắng tiêu chuẩn chứa nhiên liệu lỏng.'
  },
  tank_large: {
    id: 'tank_large',
    name: 'Thân Trụ Cao Cấp (Trắng/Đen)',
    category: 'fuel',
    mass: 1.5,
    cost: 2800,
    fuelCapacity: 14.0,
    dragCoefficient: 0.25,
    description: 'Thân tên lửa dung tích lớn chịu lực cao.'
  },
  tank_heavy: {
    id: 'tank_heavy',
    name: 'Thân Trụ Bọc Thép Đen',
    category: 'fuel',
    mass: 2.2,
    cost: 4200,
    fuelCapacity: 22.0,
    dragCoefficient: 0.28,
    description: 'Bình nhiên liệu hạng nặng chuyên dụng cho tên lửa liên hành tinh.'
  },

  // Động cơ (Engines)
  engine_booster: {
    id: 'engine_booster',
    name: 'Động Cơ Cất Cánh Tiêu Chuẩn',
    category: 'engine',
    mass: 2.0,
    cost: 4500,
    thrust: 320,
    isp: 290,
    dragCoefficient: 0.45,
    description: 'Động cơ phản lực mạnh mẽ cho giai đoạn cất cánh.'
  },
  engine_vacuum: {
    id: 'engine_vacuum',
    name: 'Động Cơ Chân Không Loa Lớn',
    category: 'engine',
    mass: 1.2,
    cost: 3200,
    thrust: 150,
    isp: 360,
    dragCoefficient: 0.35,
    description: 'Động cơ tối ưu hóa cho tầng đẩy ngoài không gian.'
  },
  engine_ion: {
    id: 'engine_ion',
    name: 'Động Cơ Ion Xanh',
    category: 'engine',
    mass: 0.8,
    cost: 6500,
    thrust: 80,
    isp: 4500,
    dragCoefficient: 0.2,
    description: 'Động cơ ion điện từ xung lực cao chuyên bay sâu.'
  },

  // Bình nhiên liệu phụ (Fuel Tanks category)
  fuel_pod_1: {
    id: 'fuel_pod_1',
    name: 'Bình Phụ Nhôm',
    category: 'fuel',
    mass: 0.4,
    cost: 600,
    fuelCapacity: 3.0,
    dragCoefficient: 0.18,
    description: 'Bình nhiên liệu dự phòng gắn bổ sung.'
  },
  fuel_pod_2: {
    id: 'fuel_pod_2',
    name: 'Bình Phụ Titan',
    category: 'fuel',
    mass: 0.9,
    cost: 1400,
    fuelCapacity: 8.0,
    dragCoefficient: 0.22,
    description: 'Bình nhiên liệu gia cố áp suất cao.'
  },
  fuel_pod_3: {
    id: 'fuel_pod_3',
    name: 'Khối Trữ Xenos',
    category: 'fuel',
    mass: 1.3,
    cost: 2300,
    fuelCapacity: 12.0,
    dragCoefficient: 0.25,
    description: 'Bình chứa năng lượng cao thế hệ mới.'
  },

  // Cánh ổn định (Fins)
  fins: {
    id: 'fins',
    name: 'Cánh Vây Tiêu Chuẩn',
    category: 'aerodynamic',
    mass: 0.1,
    cost: 300,
    dragCoefficient: 0.3,
    description: 'Cánh vây cân bằng khí động học.'
  },
  fins_delta: {
    id: 'fins_delta',
    name: 'Cánh Vây Delta Lớn',
    category: 'aerodynamic',
    mass: 0.2,
    cost: 700,
    dragCoefficient: 0.25,
    description: 'Cánh delta tăng cường khả năng điều hướng.'
  },
  fins_grid: {
    id: 'fins_grid',
    name: 'Cánh Vây Lưới Siêu Thanh',
    category: 'aerodynamic',
    mass: 0.15,
    cost: 950,
    dragCoefficient: 0.2,
    description: 'Cánh vây dạng lưới hiệu suất cao ở tốc độ Mach lớn.'
  },

  // Utilities
  parachute: {
    id: 'parachute',
    name: 'Dù Hạ Cánh',
    category: 'utility',
    mass: 0.1,
    cost: 400,
    dragCoefficient: 1.2,
    description: 'Dù hãm phanh hồi quyển.'
  },
  decoupler: {
    id: 'decoupler',
    name: 'Vòng Tách Tầng',
    category: 'utility',
    mass: 0.2,
    cost: 500,
    dragCoefficient: 0.15,
    description: 'Vòng nổ tách tầng.'
  }
};

export const DEFAULT_PRESET_STAGES: RocketStage[] = [
  {
    stageNumber: 1,
    parts: [
      { instanceId: 'p1', partId: 'engine_booster', stage: 1 },
      { instanceId: 'p2', partId: 'tank_large', stage: 1 },
      { instanceId: 'p3', partId: 'decoupler', stage: 1 }
    ]
  },
  {
    stageNumber: 2,
    parts: [
      { instanceId: 'p4', partId: 'tank_small', stage: 2 },
      { instanceId: 'p5', partId: 'engine_vacuum', stage: 2 }
    ]
  },
  {
    stageNumber: 3,
    parts: [
      { instanceId: 'p6', partId: 'nose_standard', stage: 3 },
      { instanceId: 'p7', partId: 'parachute', stage: 3 }
    ]
  }
];

export const DEFAULT_MISSION_OBJECTIVES: MissionObjective[] = [
  {
    id: 'm1',
    title: 'Rời Bệ Phóng KSC',
    description: 'Khởi động động cơ và cất cánh thành công.',
    completed: false,
    check: (telemetry) => telemetry.altitude > 50
  },
  {
    id: 'm2',
    title: 'Vượt Tầng Khí Quyển (50 km)',
    description: 'Bay vượt qua độ cao 50 km và né tránh thiên thạch.',
    completed: false,
    check: (telemetry) => telemetry.altitude >= 50000
  },
  {
    id: 'm3',
    title: 'Vào Không Gian (100 km)',
    description: 'Đạt độ cao quỹ đạo trên 100 km thành công.',
    completed: false,
    check: (telemetry) => telemetry.altitude >= 100000
  }
];
