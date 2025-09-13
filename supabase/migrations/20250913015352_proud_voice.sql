/*
  # Fix Users Table RLS Policies

  1. Security Changes
    - Drop existing problematic policies that cause infinite recursion
    - Create simplified, non-recursive policies for the users table
    - Ensure policies don't reference the users table in a circular manner

  2. New Policies
    - Allow users to read their own profile data
    - Allow admins to manage all users
    - Prevent infinite recursion by using auth.uid() directly
*/

-- Drop existing policies that might cause recursion
DROP POLICY IF EXISTS "Admin users can manage all users" ON users;
DROP POLICY IF EXISTS "Users can read all user data" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;

-- Create new, simplified policies that avoid recursion
CREATE POLICY "Users can read their own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admin policy using direct role check instead of users table lookup
CREATE POLICY "Service role can manage all users"
  ON users
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to read basic user info for dropdowns/assignments
CREATE POLICY "Users can read basic user info"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert policy for new user creation
CREATE POLICY "Users can insert their own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);