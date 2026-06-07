CREATE DATABASE IF NOT EXISTS equipment_health
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE equipment_health;

CREATE TABLE hm_asset_category (
  id BIGINT PRIMARY KEY,
  parent_id BIGINT NULL,
  category_code VARCHAR(64) NOT NULL,
  category_name VARCHAR(128) NOT NULL,
  category_type VARCHAR(32) NOT NULL COMMENT 'device,pipeline,model,gateway',
  sort_no INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_hm_asset_category_code (category_code)
) COMMENT='设备类别与层级';

CREATE TABLE hm_asset (
  id BIGINT PRIMARY KEY,
  asset_code VARCHAR(128) NOT NULL,
  asset_name VARCHAR(128) NOT NULL,
  category_id BIGINT NOT NULL,
  system_name VARCHAR(128) NULL,
  asset_type VARCHAR(32) NOT NULL COMMENT 'device,pipeline',
  structure_desc VARCHAR(512) NULL,
  asset_count INT NOT NULL DEFAULT 1,
  priority_level VARCHAR(32) NOT NULL DEFAULT 'medium',
  model_type VARCHAR(64) NULL,
  model_path VARCHAR(512) NULL,
  running_status VARCHAR(32) NOT NULL DEFAULT 'running',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_hm_asset_code (asset_code),
  KEY idx_hm_asset_category (category_id)
) COMMENT='设备/管道资产主表';

CREATE TABLE hm_sensor_point (
  id BIGINT PRIMARY KEY,
  asset_id BIGINT NOT NULL,
  point_code VARCHAR(128) NOT NULL,
  point_name VARCHAR(128) NOT NULL,
  part_name VARCHAR(128) NOT NULL,
  data_kind VARCHAR(64) NOT NULL COMMENT 'vibration,temperature,pressure,displacement,keyphasor,wallThickness,corrosion,flow',
  unit VARCHAR(32) NULL,
  limit_value DECIMAL(12,4) NULL,
  color VARCHAR(32) NULL,
  model_x DECIMAL(10,4) NULL,
  model_y DECIMAL(10,4) NULL,
  model_z DECIMAL(10,4) NULL,
  is_reused TINYINT NOT NULL DEFAULT 0,
  is_keyphasor TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_hm_sensor_point_code (point_code),
  KEY idx_hm_sensor_point_asset (asset_id),
  KEY idx_hm_sensor_point_kind (data_kind)
) COMMENT='测点、部位、数据类别、颜色、模型坐标';

CREATE TABLE hm_sensor_data_latest (
  point_id BIGINT PRIMARY KEY,
  value_num DECIMAL(18,6) NOT NULL,
  value_text VARCHAR(128) NULL,
  risk_level VARCHAR(32) NOT NULL,
  collected_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='最新测点数据';

CREATE TABLE hm_sensor_data_history (
  id BIGINT PRIMARY KEY,
  point_id BIGINT NOT NULL,
  value_num DECIMAL(18,6) NOT NULL,
  risk_level VARCHAR(32) NOT NULL,
  collected_at DATETIME NOT NULL,
  KEY idx_hm_sensor_history_point_time (point_id, collected_at)
) COMMENT='历史趋势数据';

CREATE TABLE hm_prediction_result (
  id BIGINT PRIMARY KEY,
  asset_id BIGINT NOT NULL,
  health_score INT NOT NULL,
  remaining_days INT NOT NULL,
  risk_level VARCHAR(32) NOT NULL,
  model_code VARCHAR(64) NOT NULL DEFAULT 'rule-v1',
  contributor_json JSON NULL,
  advice VARCHAR(512) NULL,
  predicted_at DATETIME NOT NULL,
  KEY idx_hm_prediction_asset_time (asset_id, predicted_at)
) COMMENT='健康度、剩余寿命、风险等级';

CREATE TABLE hm_pipeline_segment (
  id BIGINT PRIMARY KEY,
  asset_id BIGINT NOT NULL,
  pipeline_code VARCHAR(128) NOT NULL,
  segment_name VARCHAR(128) NOT NULL,
  medium_name VARCHAR(64) NULL,
  design_thickness DECIMAL(10,3) NULL,
  current_thickness DECIMAL(10,3) NULL,
  corrosion_rate DECIMAL(10,4) NULL,
  pressure_level VARCHAR(64) NULL,
  remaining_days INT NULL,
  risk_level VARCHAR(32) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_hm_pipeline_asset (asset_id),
  KEY idx_hm_pipeline_code (pipeline_code)
) COMMENT='管线、管段、测厚点';

CREATE TABLE hm_model_asset (
  id BIGINT PRIMARY KEY,
  asset_id BIGINT NULL,
  category_id BIGINT NULL,
  model_name VARCHAR(128) NOT NULL,
  model_type VARCHAR(64) NOT NULL,
  model_path VARCHAR(512) NOT NULL,
  placeholder_json JSON NULL,
  version_no VARCHAR(64) NOT NULL DEFAULT 'v1',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_hm_model_asset (asset_id),
  KEY idx_hm_model_category (category_id)
) COMMENT='FBX模型路径、简模配置';

CREATE TABLE hm_canvas_layout (
  id BIGINT PRIMARY KEY,
  page_code VARCHAR(128) NOT NULL,
  asset_id BIGINT NULL,
  layout_json JSON NOT NULL,
  created_by VARCHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_hm_canvas_layout_page (page_code, asset_id)
) COMMENT='前端画布组件布局JSON';
