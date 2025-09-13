import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

type Tables = Database['public']['Tables'];

// Helper function to validate UUID
function validateId(id: string, operation: string): void {
  if (!id || id.trim() === '') {
    throw new Error(`Invalid ID for ${operation}: ID cannot be empty`);
  }
}

// Helper function to validate create response
function validateCreateResponse<T>(data: T | null, entityType: string): T {
  if (!data) {
    throw new Error(`Failed to create ${entityType}: No data returned from database`);
  }
  return data;
}

class SupabaseService {
  // Users
  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createUser(user: Tables['users']['Insert']) {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'user');
  }

  async updateUser(id: string, user: Tables['users']['Update']) {
    validateId(id, 'update user');
    const { data, error } = await supabase
      .from('users')
      .update(user)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteUser(id: string) {
    validateId(id, 'delete user');
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Assets
  async getAssets() {
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createAsset(asset: Tables['assets']['Insert']) {
    const { data, error } = await supabase
      .from('assets')
      .insert(asset)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'asset');
  }

  async updateAsset(id: string, asset: Tables['assets']['Update']) {
    validateId(id, 'update asset');
    const { data, error } = await supabase
      .from('assets')
      .update(asset)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteAsset(id: string) {
    validateId(id, 'delete asset');
    const { error } = await supabase
      .from('assets')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Licenses
  async getLicenses() {
    const { data, error } = await supabase
      .from('licenses')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createLicense(license: Tables['licenses']['Insert']) {
    const { data, error } = await supabase
      .from('licenses')
      .insert(license)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'license');
  }

  async updateLicense(id: string, license: Tables['licenses']['Update']) {
    validateId(id, 'update license');
    const { data, error } = await supabase
      .from('licenses')
      .update(license)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteLicense(id: string) {
    validateId(id, 'delete license');
    const { error } = await supabase
      .from('licenses')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Accessories
  async getAccessories() {
    const { data, error } = await supabase
      .from('accessories')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createAccessory(accessory: Tables['accessories']['Insert']) {
    const { data, error } = await supabase
      .from('accessories')
      .insert(accessory)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'accessory');
  }

  async updateAccessory(id: string, accessory: Tables['accessories']['Update']) {
    validateId(id, 'update accessory');
    const { data, error } = await supabase
      .from('accessories')
      .update(accessory)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteAccessory(id: string) {
    validateId(id, 'delete accessory');
    const { error } = await supabase
      .from('accessories')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Consumables
  async getConsumables() {
    const { data, error } = await supabase
      .from('consumables')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createConsumable(consumable: Tables['consumables']['Insert']) {
    const { data, error } = await supabase
      .from('consumables')
      .insert(consumable)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'consumable');
  }

  async updateConsumable(id: string, consumable: Tables['consumables']['Update']) {
    validateId(id, 'update consumable');
    const { data, error } = await supabase
      .from('consumables')
      .update(consumable)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteConsumable(id: string) {
    validateId(id, 'delete consumable');
    const { error } = await supabase
      .from('consumables')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Components
  async getComponents() {
    const { data, error } = await supabase
      .from('components')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createComponent(component: Tables['components']['Insert']) {
    const { data, error } = await supabase
      .from('components')
      .insert(component)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'component');
  }

  async updateComponent(id: string, component: Tables['components']['Update']) {
    validateId(id, 'update component');
    const { data, error } = await supabase
      .from('components')
      .update(component)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteComponent(id: string) {
    validateId(id, 'delete component');
    const { error } = await supabase
      .from('components')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Predefined Kits
  async getPredefinedKits() {
    const { data, error } = await supabase
      .from('predefined_kits')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createPredefinedKit(kit: Tables['predefined_kits']['Insert']) {
    const { data, error } = await supabase
      .from('predefined_kits')
      .insert(kit)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'predefined kit');
  }

  async updatePredefinedKit(id: string, kit: Tables['predefined_kits']['Update']) {
    validateId(id, 'update predefined kit');
    const { data, error } = await supabase
      .from('predefined_kits')
      .update(kit)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deletePredefinedKit(id: string) {
    validateId(id, 'delete predefined kit');
    const { error } = await supabase
      .from('predefined_kits')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Requestable Items
  async getRequestableItems() {
    const { data, error } = await supabase
      .from('requestable_items')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createRequestableItem(item: Tables['requestable_items']['Insert']) {
    const { data, error } = await supabase
      .from('requestable_items')
      .insert(item)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'requestable item');
  }

  async updateRequestableItem(id: string, item: Tables['requestable_items']['Update']) {
    validateId(id, 'update requestable item');
    const { data, error } = await supabase
      .from('requestable_items')
      .update(item)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteRequestableItem(id: string) {
    validateId(id, 'delete requestable item');
    const { error } = await supabase
      .from('requestable_items')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Alerts
  async getAlerts() {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createAlert(alert: Tables['alerts']['Insert']) {
    const { data, error } = await supabase
      .from('alerts')
      .insert(alert)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'alert');
  }

  async updateAlert(id: string, alert: Tables['alerts']['Update']) {
    validateId(id, 'update alert');
    const { data, error } = await supabase
      .from('alerts')
      .update(alert)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async acknowledgeAlert(id: string) {
    validateId(id, 'acknowledge alert');
    const { data, error } = await supabase
      .from('alerts')
      .update({ 
        status: 'acknowledged',
        acknowledged_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async resolveAlert(id: string) {
    validateId(id, 'resolve alert');
    const { data, error } = await supabase
      .from('alerts')
      .update({ 
        status: 'resolved',
        resolved_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async dismissAlert(id: string) {
    validateId(id, 'dismiss alert');
    const { data, error } = await supabase
      .from('alerts')
      .update({ status: 'dismissed' })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Maintenance Records
  async getMaintenanceRecords() {
    const { data, error } = await supabase
      .from('maintenance_records')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createMaintenanceRecord(record: Tables['maintenance_records']['Insert']) {
    const { data, error } = await supabase
      .from('maintenance_records')
      .insert(record)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'maintenance record');
  }

  async updateMaintenanceRecord(id: string, record: Tables['maintenance_records']['Update']) {
    validateId(id, 'update maintenance record');
    const { data, error } = await supabase
      .from('maintenance_records')
      .update(record)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteMaintenanceRecord(id: string) {
    validateId(id, 'delete maintenance record');
    const { error } = await supabase
      .from('maintenance_records')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  // Compliance Checks
  async getComplianceChecks() {
    const { data, error } = await supabase
      .from('compliance_checks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createComplianceCheck(check: Tables['compliance_checks']['Insert']) {
    const { data, error } = await supabase
      .from('compliance_checks')
      .insert(check)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'compliance check');
  }

  async getPolicyViolations() {
    const { data, error } = await supabase
      .from('policy_violations')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async resolvePolicyViolation(id: string) {
    validateId(id, 'resolve policy violation');
    const { data, error } = await supabase
      .from('policy_violations')
      .update({ 
        status: 'Resolved',
        resolved_date: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Integrations
  async getIntegrations() {
    const { data, error } = await supabase
      .from('integrations')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createIntegration(integration: Tables['integrations']['Insert']) {
    const { data, error } = await supabase
      .from('integrations')
      .insert(integration)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'integration');
  }

  async updateIntegration(id: string, integration: Tables['integrations']['Update']) {
    validateId(id, 'update integration');
    const { data, error } = await supabase
      .from('integrations')
      .update(integration)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteIntegration(id: string) {
    validateId(id, 'delete integration');
    const { error } = await supabase
      .from('integrations')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  async syncIntegration(id: string) {
    validateId(id, 'sync integration');
    const { data, error } = await supabase
      .from('integrations')
      .update({ 
        status: 'Syncing',
        last_sync: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Import Records
  async getImportRecords() {
    const { data, error } = await supabase
      .from('import_records')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createImportRecord(record: Tables['import_records']['Insert']) {
    const { data, error } = await supabase
      .from('import_records')
      .insert(record)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'import record');
  }

  async updateImportRecord(id: string, record: Tables['import_records']['Update']) {
    validateId(id, 'update import record');
    const { data, error } = await supabase
      .from('import_records')
      .update(record)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Reports
  async getReports() {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  async createReport(report: Tables['reports']['Insert']) {
    const { data, error } = await supabase
      .from('reports')
      .insert(report)
      .select()
      .single();
    
    if (error) throw error;
    return validateCreateResponse(data, 'report');
  }

  // Real-time subscriptions
  subscribeToAlerts(callback: (payload: any) => void) {
    return supabase
      .channel('alerts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, callback)
      .subscribe();
  }

  subscribeToAssets(callback: (payload: any) => void) {
    return supabase
      .channel('assets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assets' }, callback)
      .subscribe();
  }

  subscribeToMaintenanceRecords(callback: (payload: any) => void) {
    return supabase
      .channel('maintenance_records')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_records' }, callback)
      .subscribe();
  }

  subscribeToComplianceChecks(callback: (payload: any) => void) {
    return supabase
      .channel('compliance_checks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'compliance_checks' }, callback)
      .subscribe();
  }

  subscribeToIntegrations(callback: (payload: any) => void) {
    return supabase
      .channel('integrations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'integrations' }, callback)
      .subscribe();
  }

  subscribeToImportRecords(callback: (payload: any) => void) {
    return supabase
      .channel('import_records')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'import_records' }, callback)
      .subscribe();
  }
}

export const supabaseService = new SupabaseService();
export default supabaseService;