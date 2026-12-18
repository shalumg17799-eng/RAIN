-- Schema evidence for the RAIN KAG build (PRD v0.2: the entities its factory extract names).
-- Derived read-only from rain_v4.synthetic by tools/derive_build_inputs.py; columns only, no data.

-- source: rain_prototype_data_layer
CREATE TABLE appointment (
  appointment_id VARCHAR(255) PRIMARY KEY,
  slot_id VARCHAR(255) NOT NULL REFERENCES slot(slot_id),
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  provider_id VARCHAR(255) REFERENCES provider(provider_id),
  visit_mode VARCHAR(255),
  status VARCHAR(255),
  booked_via VARCHAR(255),
  booked_at TIMESTAMP,
  no_show_risk NUMERIC(5,2),
  visit_type VARCHAR(255),
  visit_link VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE broadband_coverage (
  coverage_id VARCHAR(255) PRIMARY KEY,
  county_fips VARCHAR(255),
  zcta VARCHAR(255),
  technology VARCHAR(255),
  max_down_mbps NUMERIC(8,1),
  max_up_mbps NUMERIC(8,1),
  served_flag BOOLEAN,
  household_pct BIGINT
);

-- source: rain_prototype_data_layer
CREATE TABLE claim (
  claim_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  encounter_id VARCHAR(255) REFERENCES encounter(encounter_id),
  claim_type VARCHAR(255),
  service_date DATE,
  paid_date DATE,
  allowed_amount NUMERIC(12,2),
  ed_flag BOOLEAN,
  avoidable_ed_flag BOOLEAN,
  admission_flag BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE clinic_site (
  clinic_site_id VARCHAR(255) PRIMARY KEY,
  site_name VARCHAR(255),
  site_type VARCHAR(255),
  address VARCHAR(255),
  county_fips VARCHAR(255),
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  telehealth_capable BOOLEAN,
  grantee_id VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE condition (
  condition_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  icd10_code VARCHAR(255),
  snomed_code VARCHAR(255),
  onset_date DATE,
  documented_year INTEGER,
  recaptured_year INTEGER,
  status VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE contact_preference (
  preference_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  channel VARCHAR(255),
  language VARCHAR(255),
  consent_flag BOOLEAN,
  quiet_hours_start VARCHAR(255),
  quiet_hours_end VARCHAR(255),
  updated_at TIMESTAMP,
  best_time VARCHAR(255),
  phone_note VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE county_metric (
  county_metric_id VARCHAR(255) PRIMARY KEY,
  county_fips VARCHAR(255),
  zcta VARCHAR(255),
  metric_code VARCHAR(255),
  metric_name VARCHAR(255),
  value NUMERIC(12,4),
  year INTEGER,
  source_dataset VARCHAR(255),
  suppressed_flag BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE eligibility_check (
  check_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  appointment_id VARCHAR(255) REFERENCES appointment(appointment_id),
  payer VARCHAR(255),
  coverage_status VARCHAR(255),
  response_code VARCHAR(255),
  checked_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE encounter (
  encounter_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  provider_id VARCHAR(255) REFERENCES provider(provider_id),
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id),
  encounter_type VARCHAR(255),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  telehealth_flag BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE medication (
  medication_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  rxnorm_code VARCHAR(255),
  start_date DATE,
  end_date DATE,
  adherence_ratio NUMERIC(5,2)
);

-- source: rain_prototype_data_layer
CREATE TABLE no_show_rate (
  no_show_rate_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  visit_type VARCHAR(255),
  window_months INTEGER,
  scheduled_count INTEGER,
  no_show_count INTEGER,
  rate NUMERIC(5,2),
  computed_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE outreach_task (
  task_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  campaign_id VARCHAR(255),
  task_type VARCHAR(255),
  priority_score NUMERIC(5,2),
  reason_summary VARCHAR(255),
  assigned_to VARCHAR(255),
  status VARCHAR(255),
  created_at TIMESTAMP,
  closed_at TIMESTAMP,
  last_attempt_at TIMESTAMP,
  handed_off_by VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE patient (
  patient_id VARCHAR(255) PRIMARY KEY,
  mrn VARCHAR(255),
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  birth_date DATE,
  sex VARCHAR(255),
  race VARCHAR(255),
  ethnicity VARCHAR(255),
  language VARCHAR(255),
  zip_code VARCHAR(255),
  county_fips VARCHAR(255),
  phone VARCHAR(255),
  home_site_id VARCHAR(255),
  network_id VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE provider (
  provider_id VARCHAR(255) PRIMARY KEY,
  npi VARCHAR(255),
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  specialty VARCHAR(255),
  locum_flag BOOLEAN,
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id)
);

-- source: rain_prototype_data_layer
CREATE TABLE reminder_message (
  message_id VARCHAR(255) PRIMARY KEY,
  appointment_id VARCHAR(255) NOT NULL REFERENCES appointment(appointment_id),
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  channel VARCHAR(255),
  language VARCHAR(255),
  template VARCHAR(255),
  offset_hours INTEGER,
  sent_at TIMESTAMP,
  delivery_status VARCHAR(255),
  reply VARCHAR(255),
  scheduled_for TIMESTAMP,
  replied_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE risk_score (
  risk_score_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  model_name VARCHAR(255),
  score NUMERIC(5,2),
  risk_tier VARCHAR(255),
  top_reasons VARCHAR(255),
  computed_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE rpm_reading (
  reading_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  loinc_code VARCHAR(255),
  value_systolic NUMERIC(5,1),
  value_diastolic NUMERIC(5,1),
  value_numeric NUMERIC(10,2),
  unit VARCHAR(255),
  reading_time TIMESTAMP,
  device_type VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE schedule (
  schedule_id VARCHAR(255) PRIMARY KEY,
  provider_id VARCHAR(255) NOT NULL REFERENCES provider(provider_id),
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id),
  service_category VARCHAR(255),
  horizon_start DATE,
  horizon_end DATE
);

-- source: rain_prototype_data_layer
CREATE TABLE sdoh_screening (
  screening_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  domain VARCHAR(255),
  loinc_code VARCHAR(255),
  z_code VARCHAR(255),
  response VARCHAR(255),
  screened_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE slot (
  slot_id VARCHAR(255) PRIMARY KEY,
  schedule_id VARCHAR(255) NOT NULL REFERENCES schedule(schedule_id),
  slot_start TIMESTAMP,
  slot_end TIMESTAMP,
  status VARCHAR(255),
  telehealth_flag BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE travel_time (
  travel_time_id VARCHAR(255) PRIMARY KEY,
  patient_zcta VARCHAR(255),
  clinic_site_id VARCHAR(255) NOT NULL REFERENCES clinic_site(clinic_site_id),
  drive_minutes NUMERIC(6,1),
  computed_at TIMESTAMP,
  patient_id VARCHAR(255)
);
