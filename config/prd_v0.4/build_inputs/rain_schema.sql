-- Schema evidence for the RAIN KAG build (PRD v0.4 planned entities).
-- Derived read-only from rain_v4.synthetic by tools/derive_build_inputs.py; columns only, no data.

-- source: rain_prototype_data_layer
CREATE TABLE adt_event (
  adt_event_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  facility_id VARCHAR(255) REFERENCES facility(facility_id),
  event_type VARCHAR(255),
  event_time TIMESTAMP,
  ed_flag BOOLEAN,
  received_at TIMESTAMP
);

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
CREATE TABLE attributed_member (
  member_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  payer VARCHAR(255),
  contract_year INTEGER,
  attribution_start DATE,
  attribution_end DATE,
  aid_category VARCHAR(255),
  county_fips VARCHAR(255)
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
CREATE TABLE campaign (
  campaign_id VARCHAR(255) PRIMARY KEY,
  campaign_name VARCHAR(255),
  measure_code VARCHAR(255) REFERENCES quality_measure(measure_code),
  created_by VARCHAR(255),
  status VARCHAR(255),
  created_at TIMESTAMP,
  target_count INTEGER
);

-- source: rain_prototype_data_layer
CREATE TABLE campaign_member (
  campaign_member_id VARCHAR(255) PRIMARY KEY,
  campaign_id VARCHAR(255) NOT NULL REFERENCES campaign(campaign_id),
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  outreach_rank INTEGER,
  recommended_visit_mode VARCHAR(255),
  cuff_on_file BOOLEAN,
  booked_flag BOOLEAN,
  outcome VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE care_gap (
  care_gap_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  measure_code VARCHAR(255) NOT NULL REFERENCES quality_measure(measure_code),
  status VARCHAR(255),
  opened_at TIMESTAMP,
  closed_at TIMESTAMP,
  closed_by VARCHAR(255)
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
CREATE TABLE claim_line (
  claim_line_id VARCHAR(255) PRIMARY KEY,
  claim_id VARCHAR(255) NOT NULL REFERENCES claim(claim_id),
  line_number INTEGER,
  procedure_code VARCHAR(255),
  diagnosis_code VARCHAR(255),
  place_of_service VARCHAR(255),
  ordering_provider_id VARCHAR(255) REFERENCES provider(provider_id),
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id),
  allowed_amount NUMERIC(12,2)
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
  grantee_id VARCHAR(255) REFERENCES grantee(grantee_id)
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
CREATE TABLE contract_benchmark (
  benchmark_id VARCHAR(255) PRIMARY KEY,
  contract_year INTEGER,
  payer VARCHAR(255),
  expected_pmpm NUMERIC(8,2),
  sharing_rate NUMERIC(5,2),
  quality_gate_required INTEGER,
  quality_gate_total INTEGER,
  contract_start DATE,
  contract_end DATE,
  network_id VARCHAR(255),
  claims_lag_days BIGINT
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
CREATE TABLE data_source (
  data_source_id VARCHAR(255) PRIMARY KEY,
  source_name VARCHAR(255),
  source_kind VARCHAR(255),
  publisher VARCHAR(255),
  release_label VARCHAR(255),
  record_count BIGINT,
  last_refreshed TIMESTAMP,
  lag_days INTEGER
);

-- source: rain_prototype_data_layer
CREATE TABLE ehr_order (
  order_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  encounter_id VARCHAR(255) REFERENCES encounter(encounter_id),
  ordering_provider_id VARCHAR(255) REFERENCES provider(provider_id),
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id),
  order_type VARCHAR(255),
  procedure_code VARCHAR(255),
  diagnosis_code VARCHAR(255),
  ordered_at TIMESTAMP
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
CREATE TABLE facility (
  facility_id VARCHAR(255) PRIMARY KEY,
  ccn VARCHAR(255),
  facility_name VARCHAR(255),
  facility_type VARCHAR(255),
  state VARCHAR(255),
  county_fips VARCHAR(255),
  zip_code VARCHAR(255),
  bed_count INTEGER
);

-- source: rain_prototype_data_layer
CREATE TABLE grantee (
  grantee_id VARCHAR(255) PRIMARY KEY,
  network_name VARCHAR(255),
  program_initiative VARCHAR(255),
  site_count INTEGER,
  county_fips VARCHAR(255),
  award_amount NUMERIC(12,2),
  start_date DATE
);

-- source: rain_prototype_data_layer
CREATE TABLE handoff (
  handoff_id VARCHAR(255) PRIMARY KEY,
  campaign_id VARCHAR(255) REFERENCES campaign(campaign_id),
  from_bucket VARCHAR(255),
  to_bucket VARCHAR(255),
  member_count INTEGER,
  approved_by VARCHAR(255),
  approved_at TIMESTAMP,
  status VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE impactability_score (
  score_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  model_version VARCHAR(255),
  score NUMERIC(5,2),
  segment VARCHAR(255),
  outreach_rank INTEGER,
  predicted_cost_avoided NUMERIC(12,2),
  computed_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE inbox_item (
  inbox_item_id VARCHAR(255) PRIMARY KEY,
  clinic_site_id VARCHAR(255) NOT NULL REFERENCES clinic_site(clinic_site_id),
  patient_id VARCHAR(255) REFERENCES patient(patient_id),
  appointment_id VARCHAR(255) REFERENCES appointment(appointment_id),
  item_type VARCHAR(255),
  message_text VARCHAR(255),
  received_at TIMESTAMP,
  status VARCHAR(255),
  resolved_by VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE low_value_finding (
  finding_id VARCHAR(255) PRIMARY KEY,
  claim_line_id VARCHAR(255) NOT NULL REFERENCES claim_line(claim_line_id),
  measure_id VARCHAR(255) NOT NULL REFERENCES low_value_measure(measure_id),
  classification VARCHAR(255),
  allowed_amount NUMERIC(12,2),
  clinic_site_id VARCHAR(255) REFERENCES clinic_site(clinic_site_id),
  ordering_provider_id VARCHAR(255) REFERENCES provider(provider_id),
  service_date DATE
);

-- source: rain_prototype_data_layer
CREATE TABLE low_value_measure (
  measure_id VARCHAR(255) PRIMARY KEY,
  measure_name VARCHAR(255),
  basis VARCHAR(255),
  service_codes VARCHAR(255),
  description VARCHAR(255)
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
CREATE TABLE model_card (
  model_version VARCHAR(255) PRIMARY KEY,
  model_name VARCHAR(255),
  purpose VARCHAR(255),
  feature_summary VARCHAR(255),
  access_adjusted_flag BOOLEAN,
  release_status VARCHAR(255),
  signed_off_by VARCHAR(255),
  cosigned_by VARCHAR(255),
  released_at TIMESTAMP,
  auc NUMERIC(14,4),
  release_threshold_pct BIGINT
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
CREATE TABLE observation (
  observation_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  encounter_id VARCHAR(255) REFERENCES encounter(encounter_id),
  loinc_code VARCHAR(255),
  observation_type VARCHAR(255),
  value_numeric NUMERIC(10,2),
  value_systolic NUMERIC(5,1),
  value_diastolic NUMERIC(5,1),
  unit VARCHAR(255),
  observed_at TIMESTAMP
);

-- source: rain_prototype_data_layer
CREATE TABLE outreach_task (
  task_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  campaign_id VARCHAR(255) REFERENCES campaign(campaign_id),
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
CREATE TABLE population_profile (
  population_profile_id VARCHAR(255) PRIMARY KEY,
  county_fips VARCHAR(255),
  total_population INTEGER,
  population_65_plus INTEGER,
  limited_english_households INTEGER,
  broadband_households INTEGER,
  no_vehicle_households INTEGER,
  acs_vintage VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE previsit_summary (
  previsit_summary_id VARCHAR(255) PRIMARY KEY,
  appointment_id VARCHAR(255) NOT NULL REFERENCES appointment(appointment_id),
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  provider_id VARCHAR(255) REFERENCES provider(provider_id),
  risk_tier VARCHAR(255),
  top_reasons VARCHAR(255),
  open_gap_count INTEGER,
  adherence_gap_flag BOOLEAN,
  latest_bp VARCHAR(255),
  coding_recapture_flag BOOLEAN,
  generated_at TIMESTAMP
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
CREATE TABLE quality_benchmark (
  quality_benchmark_id VARCHAR(255) PRIMARY KEY,
  measure_code VARCHAR(255) REFERENCES quality_measure(measure_code),
  geo_type VARCHAR(255),
  geo_id VARCHAR(255),
  benchmark_year INTEGER,
  rate NUMERIC(5,2)
);

-- source: rain_prototype_data_layer
CREATE TABLE quality_measure (
  measure_code VARCHAR(255) PRIMARY KEY,
  measure_name VARCHAR(255),
  target_rate NUMERIC(5,2),
  lower_is_better BOOLEAN,
  gate_flag BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE quality_measure_result (
  result_id VARCHAR(255) PRIMARY KEY,
  measure_code VARCHAR(255) NOT NULL REFERENCES quality_measure(measure_code),
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  period_year INTEGER,
  denominator_flag BOOLEAN,
  numerator_flag BOOLEAN,
  computed_at TIMESTAMP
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
CREATE TABLE remote_bp_reading (
  reading_id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL REFERENCES patient(patient_id),
  value_systolic NUMERIC(5,1),
  value_diastolic NUMERIC(5,1),
  reading_time TIMESTAMP,
  device_type VARCHAR(255),
  counts_for_measure BOOLEAN
);

-- source: rain_prototype_data_layer
CREATE TABLE rhtp_report (
  rhtp_report_id VARCHAR(255) PRIMARY KEY,
  grantee_id VARCHAR(255) NOT NULL REFERENCES grantee(grantee_id),
  county_fips VARCHAR(255),
  reporting_period VARCHAR(255),
  people_served INTEGER,
  services_delivered INTEGER,
  outcome_measure VARCHAR(255),
  outcome_value NUMERIC(10,2),
  suppressed_flag BOOLEAN,
  exported_at TIMESTAMP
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
CREATE TABLE rural_classification (
  classification_id VARCHAR(255) PRIMARY KEY,
  county_fips VARCHAR(255),
  zcta VARCHAR(255),
  rucc_code INTEGER,
  forhp_rural_flag BOOLEAN,
  frontier_flag BOOLEAN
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
CREATE TABLE shortage_area (
  shortage_area_id VARCHAR(255) PRIMARY KEY,
  geo_id VARCHAR(255),
  geo_type VARCHAR(255),
  discipline VARCHAR(255),
  hpsa_score NUMERIC(5,1),
  designated_at DATE,
  status VARCHAR(255)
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
CREATE TABLE social_vulnerability (
  social_vulnerability_id VARCHAR(255) PRIMARY KEY,
  county_fips VARCHAR(255),
  svi_overall NUMERIC(5,4),
  svi_socioeconomic NUMERIC(5,4),
  svi_household NUMERIC(5,4),
  svi_minority NUMERIC(5,4),
  svi_housing_transport NUMERIC(5,4),
  svi_year INTEGER
);

-- source: rain_prototype_data_layer
CREATE TABLE standing_order (
  standing_order_id VARCHAR(255) PRIMARY KEY,
  campaign_id VARCHAR(255) NOT NULL REFERENCES campaign(campaign_id),
  provider_id VARCHAR(255) REFERENCES provider(provider_id),
  order_type VARCHAR(255),
  description VARCHAR(255),
  status VARCHAR(255),
  reviewed_at TIMESTAMP,
  patient_id VARCHAR(255)
);

-- source: rain_prototype_data_layer
CREATE TABLE subgroup_check (
  check_id VARCHAR(255) PRIMARY KEY,
  model_version VARCHAR(255) NOT NULL REFERENCES model_card(model_version),
  subgroup VARCHAR(255),
  comparison_group VARCHAR(255),
  metric VARCHAR(255),
  gap_percent NUMERIC(5,2),
  threshold_percent NUMERIC(5,2),
  passed BOOLEAN,
  checked_at TIMESTAMP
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

-- source: rain_prototype_data_layer
CREATE TABLE utilization_benchmark (
  benchmark_id VARCHAR(255) PRIMARY KEY,
  geo_id VARCHAR(255),
  geo_type VARCHAR(255),
  metric_code VARCHAR(255),
  benchmark_value NUMERIC(12,4),
  year INTEGER
);

-- source: rain_prototype_data_layer
CREATE TABLE zip_county (
  zip_county_id VARCHAR(255) PRIMARY KEY,
  zcta VARCHAR(255),
  county_fips VARCHAR(255),
  population_share NUMERIC(5,4)
);
