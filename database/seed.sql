USE equipment_health;

INSERT INTO hm_asset_category (id, parent_id, category_code, category_name, category_type, sort_no) VALUES
(100, NULL, 'device-health', '设备健康管理', 'device', 10),
(110, 100, 'compressor', '压缩机类', 'device', 11),
(120, 100, 'chiller', '冷冻机类', 'device', 12),
(130, 100, 'air', '空压机类', 'device', 13),
(140, 100, 'pump', '泵类', 'device', 14),
(200, NULL, 'pipeline', '管道壁厚预测', 'pipeline', 20),
(300, NULL, 'model', '模型与算法管理', 'model', 30),
(400, NULL, 'gateway', '数据接入与网关', 'gateway', 40);

INSERT INTO hm_asset (
  id, asset_code, asset_name, category_id, system_name, asset_type, structure_desc,
  asset_count, priority_level, model_type, model_path
) VALUES
(1001, '0501-C02B03', '循环氢压缩机', 110, '冷氢化', 'device', '立式往复式压缩机，4个气缸、2个缸体。', 10, 'high', 'reciprocating', '/models/reciprocating-compressor.fbx'),
(1002, '0710-R02', '-70度冷冻机', 120, '冷冻站', 'device', '双螺杆压缩机，含位移与电涡流利旧测点。', 8, 'high', 'screw', '/models/screw-chiller.fbx'),
(1003, '0901-AIR', '空压机', 130, '辅助动力', 'device', '离心式压缩机，三级压缩。', 7, 'medium', 'centrifugal', '/models/centrifugal-compressor.fbx'),
(1004, 'WATER-PUMP-GROUP', '离心泵(水系统)', 140, '循环水', 'device', '58台双吸离心泵、10台悬臂式小型离心泵。', 68, 'medium', 'pump', '/models/pump.fbx'),
(2001, 'PIPE-H2-MAIN', '氢气主管线', 200, '管道壁厚预测', 'pipeline', '管道系统 -> 管线 -> 管段 -> 测厚点。', 1, 'high', 'pipeline', '/models/pipeline.fbx');

INSERT INTO hm_sensor_point (
  id, asset_id, point_code, point_name, part_name, data_kind, unit, limit_value, color,
  model_x, model_y, model_z, is_reused, is_keyphasor
) VALUES
(5001, 1001, '0501-C02B03-VT-01', '主电机前轴承振动', '主电机前轴承', 'vibration', 'm/s2', 1.2, '#49b6ff', 20, 57, 0, 0, 0),
(5002, 1001, '0501-C02B03-TT-01', '缸盖温度', '缸盖', 'temperature', '°C', 72, '#ff9f43', 72, 31, 0, 0, 0),
(5003, 1001, '0501-C02B03-KP-01', '键相信号', '曲轴端', 'keyphasor', 'pulse', 1.2, '#f5d66b', 61, 52, 0, 0, 1),
(5101, 1002, '0710-R02-DP-01', '前轴承位移', '前轴承', 'displacement', 'mm', 0.85, '#b58cff', 31, 48, 0, 1, 0),
(5201, 2001, 'PIPE-H2-WT-01', '弯头A壁厚', '弯头A', 'wallThickness', 'mm', 8.2, '#40f7c4', 25, 37, 0, 0, 0),
(5202, 2001, 'PIPE-H2-CR-01', '腐蚀速率', '低点排凝附近', 'corrosion', 'mm/a', 0.16, '#ff5368', 67, 54, 0, 0, 0);

INSERT INTO hm_prediction_result (
  id, asset_id, health_score, remaining_days, risk_level, model_code, contributor_json, advice, predicted_at
) VALUES
(9001, 1001, 75, 855, 'watch', 'rule-v1', JSON_ARRAY(JSON_OBJECT('name','振动','value',8),JSON_OBJECT('name','温度','value',12)), '建议复核重点测点，观察连续三天趋势变化。', NOW()),
(9002, 1002, 73, 804, 'watch', 'rule-v1', JSON_ARRAY(JSON_OBJECT('name','位移','value',7),JSON_OBJECT('name','运行时长','value',2)), '建议复核位移测点和压缩机轴承座。', NOW()),
(9003, 2001, 62, 612, 'warning', 'rule-v1', JSON_ARRAY(JSON_OBJECT('name','壁厚腐蚀','value',18)), '建议安排管段复测，优先核查弯头与低点排凝附近。', NOW());
