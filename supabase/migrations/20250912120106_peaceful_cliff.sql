/*
  # Add Authentication and Role-Based Access Control

  1. New Tables
    - `user_roles` - Define user roles and permissions
    - `role_permissions` - Map permissions to roles
    - `user_role_assignments` - Assign roles to users
    - `system_settings` - Store system configuration

  2. Security
    - Enable RLS on all new tables
    - Add policies for role-based access
    - Add triggers for audit logging

  3. Functions
    - Function to check user permissions
    - Function to get user roles
    - Function to manage system settings
*/

-- Create user_roles table
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  permissions text[] DEFAULT '{}',
  is_system_role boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create role_permissions table for granular permissions
CREATE TABLE IF NOT EXISTS role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid REFERENCES user_roles(id) ON DELETE CASCADE,
  permission text NOT NULL,
  resource text NOT NULL,
  action text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(role_id, permission)
);

-- Create user_role_assignments table
CREATE TABLE IF NOT EXISTS user_role_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid REFERENCES user_roles(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES users(id),
  assigned_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  UNIQUE(user_id, role_id)
);

-- Create system_settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  key text NOT NULL,
  value jsonb NOT NULL,
  description text DEFAULT '',
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(category, key)
);

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_roles
CREATE POLICY "Users can read all roles"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage roles"
  ON user_roles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND (department = 'IT' OR job_title ILIKE '%admin%')
    )
  );

-- RLS Policies for role_permissions
CREATE POLICY "Users can read role permissions"
  ON role_permissions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage role permissions"
  ON role_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND (department = 'IT' OR job_title ILIKE '%admin%')
    )
  );

-- RLS Policies for user_role_assignments
CREATE POLICY "Users can read role assignments"
  ON user_role_assignments
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage role assignments"
  ON user_role_assignments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND (department = 'IT' OR job_title ILIKE '%admin%')
    )
  );

-- RLS Policies for system_settings
CREATE POLICY "Users can read public settings"
  ON system_settings
  FOR SELECT
  TO authenticated
  USING (is_public = true);

CREATE POLICY "Admins can read all settings"
  ON system_settings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND (department = 'IT' OR job_title ILIKE '%admin%')
    )
  );

CREATE POLICY "Admins can manage settings"
  ON system_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND (department = 'IT' OR job_title ILIKE '%admin%')
    )
  );

-- Create function to check user permissions
CREATE OR REPLACE FUNCTION check_user_permission(user_id uuid, required_permission text)
RETURNS boolean AS $$
BEGIN
  -- Check if user has admin role
  IF EXISTS (
    SELECT 1 FROM users 
    WHERE id = user_id 
    AND (department = 'IT' OR job_title ILIKE '%admin%')
  ) THEN
    RETURN true;
  END IF;

  -- Check specific permissions through role assignments
  RETURN EXISTS (
    SELECT 1 
    FROM user_role_assignments ura
    JOIN user_roles ur ON ura.role_id = ur.id
    WHERE ura.user_id = user_id 
    AND ura.is_active = true
    AND (ura.expires_at IS NULL OR ura.expires_at > now())
    AND (
      required_permission = ANY(ur.permissions) 
      OR 'admin' = ANY(ur.permissions)
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get user roles
CREATE OR REPLACE FUNCTION get_user_roles(user_id uuid)
RETURNS TABLE(role_name text, permissions text[]) AS $$
BEGIN
  RETURN QUERY
  SELECT ur.name, ur.permissions
  FROM user_role_assignments ura
  JOIN user_roles ur ON ura.role_id = ur.id
  WHERE ura.user_id = user_id 
  AND ura.is_active = true
  AND (ura.expires_at IS NULL OR ura.expires_at > now());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default roles
INSERT INTO user_roles (name, description, permissions, is_system_role) VALUES
  ('Administrator', 'Full system access with all permissions', ARRAY['admin'], true),
  ('Manager', 'Can manage assets and view reports', ARRAY['assets.read', 'assets.write', 'licenses.read', 'licenses.write', 'users.read', 'reports.read', 'reports.write'], true),
  ('User', 'Standard user with read access', ARRAY['assets.read', 'licenses.read', 'users.read', 'reports.read'], true),
  ('Viewer', 'Read-only access to assets and reports', ARRAY['assets.read', 'licenses.read', 'reports.read'], true)
ON CONFLICT (name) DO NOTHING;

-- Insert default system settings
INSERT INTO system_settings (category, key, value, description, is_public) VALUES
  ('organization', 'company_name', '"Your Company"', 'Company name', true),
  ('organization', 'contact_email', '"contact@company.com"', 'Contact email', true),
  ('localization', 'timezone', '"America/New_York"', 'Default timezone', true),
  ('localization', 'date_format', '"MM/DD/YYYY"', 'Date format', true),
  ('localization', 'currency', '"USD"', 'Default currency', true),
  ('system', 'asset_numbering_prefix', '"ASSET"', 'Asset numbering prefix', false),
  ('system', 'asset_numbering_digits', '4', 'Number of digits in asset numbers', false),
  ('security', 'password_min_length', '8', 'Minimum password length', false),
  ('security', 'session_timeout', '30', 'Session timeout in minutes', false),
  ('security', 'enable_mfa', 'false', 'Enable multi-factor authentication', false)
ON CONFLICT (category, key) DO NOTHING;

-- Add triggers for updated_at
CREATE TRIGGER update_user_roles_updated_at
  BEFORE UPDATE ON user_roles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_role_assignments_updated_at
  BEFORE UPDATE ON user_role_assignments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at
  BEFORE UPDATE ON system_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_user_id ON user_role_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_role_id ON user_role_assignments(role_id);
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_active ON user_role_assignments(is_active);
CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_system_settings_category ON system_settings(category);
CREATE INDEX IF NOT EXISTS idx_system_settings_public ON system_settings(is_public);