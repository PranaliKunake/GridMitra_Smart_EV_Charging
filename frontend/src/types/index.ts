export type UserRole = 'RESIDENT' | 'SOCIETY_ADMIN' | 'SIMULATION_OPERATOR';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  society_id?: number | null;
  society_name?: string | null;
  flat_number?: string | null;
  phone_number?: string | null;
  is_active: boolean;
  created_at?: string;
  resident_profile?: ResidentProfile;
}

export interface ResidentProfile {
  id: number;
  user_id: number;
  society_id: number;
  society_name?: string;
  building_id?: number;
  building_name?: string;
  flat_number: string;
  parking_slot?: string;
  solar_credit_balance: number;
  ev_count?: number;
}

export interface Society {
  id: number;
  society_name: string;
  address: string;
  city: string;
  number_of_flats: number;
  number_of_buildings: number;
  number_of_parking_spaces: number;
  sanctioned_load: number;
  configured_capacity: number;
  safety_reserve: number;
  current_estimated_building_load: number;
  available_ev_capacity: number;
  solar_enabled: boolean;
  solar_capacity: number;
}

export interface EV {
  id: number;
  resident_id: number;
  resident_name?: string;
  flat_number?: string;
  vehicle_name: string;
  vehicle_model: string;
  vehicle_type: '2W' | '4W';
  registration_number?: string;
  battery_capacity: number;
  current_battery_percentage: number;
  max_charging_rate: number;
  created_at?: string;
}

export interface Charger {
  id: number;
  society_id: number;
  charger_name: string;
  location: string;
  charger_type: string;
  power_rating: number;
  status: 'Available' | 'Occupied' | 'Charging' | 'Reserved' | 'Offline' | 'Maintenance';
  connectivity_status: 'Online' | 'Offline' | 'Degraded';
  current_session_id?: number | null;
}

export interface ChargingRequest {
  id: number;
  resident_id: number;
  resident_name?: string;
  flat_number?: string;
  ev_id: number;
  vehicle_name?: string;
  requested_energy: number;
  current_battery: number;
  target_battery: number;
  departure_time: string;
  urgency: 'Low' | 'Normal' | 'High' | 'Emergency';
  charging_preference: string;
  notes?: string;
  status: 'Submitted' | 'Waiting' | 'Scheduled' | 'Charging' | 'Completed' | 'Cancelled' | 'Unable to schedule';
  assigned_charger_id?: number | null;
  assigned_charger_name?: string | null;
  estimated_start?: string | null;
  estimated_completion?: string | null;
  estimated_cost: number;
  fairness_score: number;
  priority_score: number;
  allocation_reason?: string;
  queue_position?: number;
  created_at?: string;
}

export interface ChargingSchedule {
  id: number;
  society_id: number;
  request_id: number;
  charger_id: number;
  charger_name?: string;
  resident_name?: string;
  vehicle_name?: string;
  scheduled_start: string;
  scheduled_end: string;
  allocated_power: number;
  priority_score: number;
  status: string;
  allocation_reason?: string;
}

export interface ChargingSession {
  id: number;
  request_id?: number | null;
  resident_id: number;
  resident_name?: string;
  flat_number?: string;
  ev_id: number;
  vehicle_name?: string;
  charger_id: number;
  charger_name?: string;
  start_time: string;
  end_time?: string | null;
  duration_minutes: number;
  energy_delivered: number;
  cost: number;
  status: 'Charging' | 'Paused' | 'Completed' | 'Stopped' | 'Faulted';
  starting_battery_percentage: number;
  ending_battery_percentage?: number | null;
  current_power: number;
  energy_source: string;
  solar_energy_used: number;
}

export interface CapacityMetrics {
  sanctioned_load: number;
  configured_capacity: number;
  current_building_load: number;
  safety_reserve: number;
  active_ev_load: number;
  solar_contribution: number;
  remaining_ev_capacity: number;
  current_total_load: number;
  capacity_utilization_pct: number;
  status: 'Normal' | 'Moderate Load' | 'High Load' | 'Capacity Limit Approaching';
  status_severity: 'success' | 'info' | 'warning' | 'danger';
  status_message: string;
  can_allocate_kw: boolean;
  society_id?: number;
  society_name?: string;
  active_sessions_count?: number;
}

export interface SolarStatus {
  solar_enabled: boolean;
  status: string;
  message: string;
  solar_capacity: number;
  current_generation: number;
  available_surplus: number;
  ev_solar_utilization: number;
  solar_credits_rate: number;
  credit_multiplier?: number;
  estimated_co2_saved_kg: number;
}

export interface SolarCreditTransaction {
  id: number;
  resident_id: number;
  session_id?: number;
  credits_earned: number;
  transaction_type: string;
  description?: string;
  created_at: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface DemandForecastPoint {
  timestamp: string;
  hour: number;
  hour_label: string;
  predicted_building_load: number;
  predicted_ev_demand: number;
  total_predicted_load: number;
  predicted_available_capacity: number;
  predicted_solar_generation: number;
  utilization_pct: number;
  metric_type: string;
}

export interface DemandForecast {
  forecast_24h: DemandForecastPoint[];
  peak_hour: string;
  peak_demand_kw: number;
  peak_alert?: {
    severity: string;
    peak_hour: string;
    peak_demand_kw: number;
    message: string;
  } | null;
  recommendations: Array<{
    period: string;
    time_range: string;
    description: string;
    recommended: boolean;
  }>;
  model_type: string;
  data_provenance: string;
  registered_evs?: number;
  configured_capacity?: number;
}

export interface SimulationState {
  simulation: {
    is_running: boolean;
    speed: number;
    active_scenario: string;
    selected_profile: string;
    last_updated: string;
    step_count: number;
  };
  active_society: {
    id: number;
    society_name: string;
    flats: number;
    configured_capacity: number;
    safety_reserve: number;
    solar_enabled: boolean;
  };
  capacity_metrics: CapacityMetrics;
  available_scenarios: Array<{ id: string; name: string; description: string }>;
  available_profiles: Array<{ id: string; name: string; description: string }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}
