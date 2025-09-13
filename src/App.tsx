import React, { useState, useEffect } from 'react';
import EnhancedLoginPage from './components/Auth/EnhancedLoginPage';
import RoleGuard from './components/Auth/RoleGuard';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/EnhancedDashboard';
import AssetsList from './components/Assets/AssetsList';
import LicensesList from './components/Licenses/LicensesList';
import AccessoriesList from './components/Accessories/AccessoriesList';
import ConsumablesList from './components/Consumables/ConsumablesList';
import ComponentsList from './components/Components/ComponentsList';
import PeopleList from './components/People/PeopleList';
import PredefinedKitsList from './components/PredefinedKits/PredefinedKitsList';
import RequestableItemsList from './components/RequestableItems/RequestableItemsList';
import AlertsManager from './components/Alerts/AlertsManager';
import ComplianceManager from './components/Compliance/ComplianceManager';
import MaintenanceManager from './components/Maintenance/MaintenanceManager';
import FinancialManager from './components/Financial/FinancialManager';
import AnalyticsManager from './components/Analytics/AnalyticsManager';
import IntegrationsManager from './components/Integrations/IntegrationsManager';
import ReportsManager from './components/Reports/ReportsManager';
import ImportManager from './components/Import/ImportManager';
import EnhancedSettingsManager from './components/Settings/EnhancedSettingsManager';

// Common components
import ViewModal from './components/Common/ViewModal';

// Forms
import AssetForm from './components/Assets/AssetForm';
import EnhancedAssetForm from './components/Assets/EnhancedAssetForm';
import LicenseForm from './components/Licenses/LicenseForm';
import AccessoryForm from './components/Accessories/AccessoryForm';
import ConsumableForm from './components/Consumables/ConsumableForm';
import ComponentForm from './components/Components/ComponentForm';
import UserForm from './components/People/UserForm';
import PredefinedKitForm from './components/PredefinedKits/PredefinedKitForm';
import RequestableItemForm from './components/RequestableItems/RequestableItemForm';

import { useLocalStorage } from './hooks/useLocalStorage';
import apiService from './services/api';
import supabaseService from './services/supabaseService';
import { SystemSettings } from './types/settings';
import { 
  Asset, 
  License, 
  Accessory, 
  Consumable, 
  Component, 
  User, 
  PredefinedKit, 
  RequestableItem,
  DashboardMetrics,
  UserProfile,
  ImportRecord,
  Report,
  Alert
} from './types';

function AppContent() {
  const { user, userProfile, loading: authLoading, updateProfile } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<string>('');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingItem, setViewingItem] = useState<any>(null);
  const [viewType, setViewType] = useState<string>('');

  // Data states
  const [assets, setAssets] = useLocalStorage<Asset[]>('assets', []);
  const [licenses, setLicenses] = useLocalStorage<License[]>('licenses', []);
  const [accessories, setAccessories] = useLocalStorage<Accessory[]>('accessories', []);
  const [consumables, setConsumables] = useLocalStorage<Consumable[]>('consumables', []);
  const [components, setComponents] = useLocalStorage<Component[]>('components', []);
  const [users, setUsers] = useLocalStorage<User[]>('users', []);
  const [predefinedKits, setPredefinedKits] = useLocalStorage<PredefinedKit[]>('predefinedKits', []);
  const [requestableItems, setRequestableItems] = useLocalStorage<RequestableItem[]>('requestableItems', []);
  const [imports, setImports] = useLocalStorage<ImportRecord[]>('imports', []);
  const [reports, setReports] = useLocalStorage<Report[]>('reports', []);
  const [alerts, setAlerts] = useLocalStorage<Alert[]>('alerts', [
    {
      id: '1',
      title: 'Warranty Expiring Soon',
      message: 'Dell OptiPlex warranty expires in 15 days',
      type: 'warning',
      status: 'active',
      priority: 'medium',
      category: 'Warranty',
      assetName: 'Dell OptiPlex 7090',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      title: 'License Expiry Alert',
      message: 'Microsoft Office license expires in 30 days',
      type: 'warning',
      status: 'active',
      priority: 'high',
      category: 'License',
      assetName: 'Microsoft Office 365',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '3',
      title: 'Maintenance Required',
      message: 'Server maintenance scheduled for this weekend',
      type: 'info',
      status: 'active',
      priority: 'medium',
      category: 'Maintenance',
      assetName: 'Production Server',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]);

  // Load data from Supabase on component mount
  useEffect(() => {
    if (user) {
      loadDataFromSupabase();
    }
  }, [user]);

  const loadDataFromSupabase = async () => {
    try {
      const [
        assetsData,
        licensesData,
        accessoriesData,
        consumablesData,
        componentsData,
        usersData,
        kitsData,
        requestableData,
        alertsData,
        reportsData
      ] = await Promise.all([
        supabaseService.getAssets(),
        supabaseService.getLicenses(),
        supabaseService.getAccessories(),
        supabaseService.getConsumables(),
        supabaseService.getComponents(),
        supabaseService.getUsers(),
        supabaseService.getPredefinedKits(),
        supabaseService.getRequestableItems(),
        supabaseService.getAlerts(),
        supabaseService.getReports()
      ]);

      // Transform Supabase data to match local types
      if (assetsData) {
        const transformedAssets = assetsData.map(asset => ({
          ...asset,
          tag: asset.asset_tag,
          assignedTo: asset.assigned_to,
          purchaseDate: asset.purchase_date,
          purchaseCost: asset.purchase_cost,
          warrantyExpiry: asset.warranty_expiry,
          serialNumber: asset.serial_number,
        }));
        setAssets(transformedAssets);
      }

      if (licensesData) {
        const transformedLicenses = licensesData.map(license => ({
          ...license,
          productKey: license.product_key,
          availableSeats: license.available_seats,
          expiryDate: license.expiry_date
        }));
        setLicenses(transformedLicenses);
      }

      if (accessoriesData) {
        const transformedAccessories = accessoriesData.map(accessory => ({
          ...accessory,
          availableQuantity: accessory.available_quantity,
          purchaseDate: accessory.purchase_date,
          purchaseCost: accessory.purchase_cost
        }));
        setAccessories(transformedAccessories);
      }

      if (consumablesData) {
        const transformedConsumables = consumablesData.map(consumable => ({
          ...consumable,
          minQuantity: consumable.min_quantity,
          itemNumber: consumable.item_number
        }));
        setConsumables(transformedConsumables);
      }

      if (componentsData) {
        const transformedComponents = componentsData.map(component => ({
          ...component,
          serialNumber: component.serial_number,
          purchaseDate: component.purchase_date,
          purchaseCost: component.purchase_cost
        }));
        setComponents(transformedComponents);
      }

      if (usersData) {
        const transformedUsers = usersData.map(user => ({
          ...user,
          firstName: user.first_name,
          lastName: user.last_name,
          jobTitle: user.job_title,
          employeeNumber: user.employee_number,
          lastLogin: user.last_login
        }));
        setUsers(transformedUsers);
      }

      if (kitsData) {
        const transformedKits = kitsData.map(kit => ({
          ...kit,
          createdDate: kit.created_at
        }));
        setPredefinedKits(transformedKits);
      }

      if (requestableData) {
        setRequestableItems(requestableData);
      }

      if (alertsData) {
        const transformedAlerts = alertsData.map(alert => ({
          ...alert,
          assetName: alert.asset_name,
          createdAt: alert.created_at,
          updatedAt: alert.updated_at,
          acknowledgedAt: alert.acknowledged_at,
          resolvedAt: alert.resolved_at
        }));
        setAlerts(transformedAlerts);
      }

      if (reportsData) {
        const transformedReports = reportsData.map(report => ({
          ...report,
          lastRun: report.last_run,
          createdBy: report.created_by
        }));
        setReports(transformedReports);
      }

    } catch (error) {
      console.warn('Failed to load data from Supabase, using local storage:', error);
    }
  };

  const metrics: DashboardMetrics = {
    assets: assets.length,
    licenses: licenses.length,
    accessories: accessories.length,
    consumables: consumables.length,
    components: components.length,
    people: users.length,
    predefinedKits: predefinedKits.length,
    requestableItems: requestableItems.length,
    alerts: alerts.filter(a => a.status === 'active').length,
    expiringWarranties: assets.filter(a => a.warrantyExpiry && new Date(a.warrantyExpiry) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length,
    expiringLicenses: licenses.filter(l => l.expiryDate && new Date(l.expiryDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length,
    maintenanceDue: assets.filter(a => a.nextMaintenanceDate && new Date(a.nextMaintenanceDate) <= new Date()).length,
    complianceIssues: assets.filter(a => a.complianceStatus === 'Non-Compliant').length,
    totalValue: assets.reduce((sum, asset) => sum + (asset.purchaseCost || 0), 0) +
                licenses.reduce((sum, license) => sum + (license.cost || 0), 0) +
                accessories.reduce((sum, acc) => sum + (acc.purchaseCost || 0), 0) +
                components.reduce((sum, comp) => sum + (comp.purchaseCost || 0), 0)
  };

  const handleCreateNew = (type: string) => {
    setFormType(type);
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEdit = (item: any, type: string) => {
    setFormType(type);
    setEditingItem(item);
    setShowForm(true);
  };

  const handleSave = async (data: any) => {
    try {
      let response: any;
      
      switch (formType) {
        case 'asset':
          if (editingItem) {
            response = await supabaseService.updateAsset(editingItem.id, {
              name: data.name,
              asset_tag: data.tag,
              category: data.category,
              subcategory: data.subcategory,
              model: data.model,
              manufacturer: data.manufacturer,
              serial_number: data.serialNumber,
              status: data.status,
              assigned_to: data.assignedTo,
              assigned_department: data.assignedDepartment,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost,
              warranty_expiry: data.warrantyExpiry,
              warranty_status: data.warrantyStatus,
              notes: data.notes,
              barcode: data.barcode,
              qr_code: data.qrCode,
              specifications: data.specifications,
              lifecycle_stage: data.lifecycle?.stage,
              compliance_status: data.complianceStatus,
              discovery_source: data.discoverySource,
              last_audit_date: data.lastAuditDate,
              next_maintenance_date: data.nextMaintenanceDate
            });
            setAssets(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createAsset({
              name: data.name,
              asset_tag: data.tag,
              category: data.category,
              subcategory: data.subcategory,
              model: data.model,
              manufacturer: data.manufacturer,
              serial_number: data.serialNumber,
              status: data.status,
              assigned_to: data.assignedTo,
              assigned_department: data.assignedDepartment,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost,
              warranty_expiry: data.warrantyExpiry,
              warranty_status: data.warrantyStatus,
              notes: data.notes,
              barcode: data.barcode,
              qr_code: data.qrCode,
              specifications: data.specifications,
              lifecycle_stage: data.lifecycle?.stage || 'Active',
              compliance_status: data.complianceStatus || 'Compliant',
              discovery_source: data.discoverySource,
              last_audit_date: data.lastAuditDate,
              next_maintenance_date: data.nextMaintenanceDate
            });
            const newAsset = { ...data, id: response.id };
            setAssets(prev => [...prev, newAsset]);
          }
          break;
        case 'license':
          if (editingItem) {
            response = await supabaseService.updateLicense(editingItem.id, {
              name: data.name,
              product_key: data.productKey,
              seats: data.seats,
              available_seats: data.availableSeats,
              manufacturer: data.manufacturer,
              expiry_date: data.expiryDate,
              category: data.category,
              cost: data.cost,
              notes: data.notes
            });
            setLicenses(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createLicense({
              name: data.name,
              product_key: data.productKey,
              seats: data.seats,
              available_seats: data.availableSeats,
              manufacturer: data.manufacturer,
              expiry_date: data.expiryDate,
              category: data.category,
              cost: data.cost,
              notes: data.notes
            });
            const newLicense = { ...data, id: response.id };
            setLicenses(prev => [...prev, newLicense]);
          }
          break;
        case 'accessory':
          if (editingItem) {
            response = await supabaseService.updateAccessory(editingItem.id, {
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              quantity: data.quantity,
              available_quantity: data.availableQuantity,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost
            });
            setAccessories(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createAccessory({
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              quantity: data.quantity,
              available_quantity: data.availableQuantity,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost
            });
            const newAccessory = { ...data, id: response.id };
            setAccessories(prev => [...prev, newAccessory]);
          }
          break;
        case 'consumable':
          if (editingItem) {
            response = await supabaseService.updateConsumable(editingItem.id, {
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              quantity: data.quantity,
              min_quantity: data.minQuantity,
              location: data.location,
              item_number: data.itemNumber
            });
            setConsumables(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createConsumable({
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              quantity: data.quantity,
              min_quantity: data.minQuantity,
              location: data.location,
              item_number: data.itemNumber
            });
            const newConsumable = { ...data, id: response.id };
            setConsumables(prev => [...prev, newConsumable]);
          }
          break;
        case 'component':
          if (editingItem) {
            response = await supabaseService.updateComponent(editingItem.id, {
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              serial_number: data.serialNumber,
              quantity: data.quantity,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost
            });
            setComponents(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createComponent({
              name: data.name,
              category: data.category,
              manufacturer: data.manufacturer,
              model: data.model,
              serial_number: data.serialNumber,
              quantity: data.quantity,
              location: data.location,
              purchase_date: data.purchaseDate,
              purchase_cost: data.purchaseCost
            });
            const newComponent = { ...data, id: response.id };
            setComponents(prev => [...prev, newComponent]);
          }
          break;
        case 'user':
          if (editingItem) {
            response = await supabaseService.updateUser(editingItem.id, {
              first_name: data.firstName,
              last_name: data.lastName,
              username: data.username,
              email: data.email,
              department: data.department,
              location: data.location,
              job_title: data.jobTitle,
              manager: data.manager,
              employee_number: data.employeeNumber,
              phone: data.phone,
              activated: data.activated,
              last_login: data.lastLogin || null
            });
            setUsers(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createUser({
              first_name: data.firstName,
              last_name: data.lastName,
              username: data.username,
              email: data.email,
              department: data.department,
              location: data.location,
              job_title: data.jobTitle,
              manager: data.manager,
              employee_number: data.employeeNumber,
              phone: data.phone,
              activated: data.activated,
              last_login: data.lastLogin || null
            });
            const newUser = { ...data, id: response.id };
            setUsers(prev => [...prev, newUser]);
          }
          break;
        case 'kit':
          if (editingItem) {
            response = await supabaseService.updatePredefinedKit(editingItem.id, {
              name: data.name,
              description: data.description,
              category: data.category,
              assets: data.assets,
              accessories: data.accessories,
              licenses: data.licenses,
              consumables: data.consumables
            });
            setPredefinedKits(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createPredefinedKit({
              name: data.name,
              description: data.description,
              category: data.category,
              assets: data.assets,
              accessories: data.accessories,
              licenses: data.licenses,
              consumables: data.consumables
            });
            const newKit = { ...data, id: response.id, createdDate: response.created_at };
            setPredefinedKits(prev => [...prev, newKit]);
          }
          break;
        case 'requestable':
          if (editingItem) {
            response = await supabaseService.updateRequestableItem(editingItem.id, {
              name: data.name,
              category: data.category,
              description: data.description,
              image: data.image,
              requestable: data.requestable,
              quantity: data.quantity,
              location: data.location,
              notes: data.notes
            });
            setRequestableItems(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...data } : item));
          } else {
            response = await supabaseService.createRequestableItem({
              name: data.name,
              category: data.category,
              description: data.description,
              image: data.image,
              requestable: data.requestable,
              quantity: data.quantity,
              location: data.location,
              notes: data.notes
            });
            const newRequestable = { ...data, id: response.id };
            setRequestableItems(prev => [...prev, newRequestable]);
          }
          break;
      }
    } catch (error) {
      console.error('Error saving item:', error);
    }
    
    setShowForm(false);
    setEditingItem(null);
  };

  const handleDelete = async (id: string, type: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      switch (type) {
        case 'asset':
          await supabaseService.deleteAsset(id);
          setAssets(prev => prev.filter(item => item.id !== id));
          break;
        case 'license':
          await supabaseService.deleteLicense(id);
          setLicenses(prev => prev.filter(item => item.id !== id));
          break;
        case 'accessory':
          await supabaseService.deleteAccessory(id);
          setAccessories(prev => prev.filter(item => item.id !== id));
          break;
        case 'consumable':
          await supabaseService.deleteConsumable(id);
          setConsumables(prev => prev.filter(item => item.id !== id));
          break;
        case 'component':
          await supabaseService.deleteComponent(id);
          setComponents(prev => prev.filter(item => item.id !== id));
          break;
        case 'user':
          await supabaseService.deleteUser(id);
          setUsers(prev => prev.filter(item => item.id !== id));
          break;
        case 'kit':
          await supabaseService.deletePredefinedKit(id);
          setPredefinedKits(prev => prev.filter(item => item.id !== id));
          break;
        case 'requestable':
          await supabaseService.deleteRequestableItem(id);
          setRequestableItems(prev => prev.filter(item => item.id !== id));
          break;
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };
  const handleView = (item: any, type: string) => {
    setViewType(type);
    setViewingItem(item);
    setShowViewModal(true);
  };

  const handleImport = async (file: File, type: string) => {
    try {
      const importRecord = await supabaseService.createImportRecord({
        file_name: file.name,
        type: type as any,
        import_date: new Date().toISOString()
      });
      
      setImports(prev => [...prev, importRecord]);
      
      // Simulate processing
      setTimeout(async () => {
        try {
          await supabaseService.updateImportRecord(importRecord.id, {
            status: 'completed',
            records_processed: 10,
            total_records: 10
          });
          setImports(prev => prev.map(imp => 
            imp.id === importRecord.id 
              ? { ...imp, status: 'completed', recordsProcessed: 10, totalRecords: 10 }
              : imp
          ));
        } catch (error) {
          console.error('Failed to update import record:', error);
        }
      }, 3000);
    } catch (error) {
      console.error('Failed to create import record:', error);
    }
  };

  const handleRunReport = (reportId: string) => {
    console.log('Running report:', reportId);
  };

  const handleCreateReport = () => {
    console.log('Creating new report');
  };

  const handleDeploy = (kit: PredefinedKit) => {
    console.log('Deploying kit:', kit);
  };

  const handleRequest = (item: RequestableItem) => {
    console.log('Requesting item:', item);
  };

  const handleSaveSettings = (settings: SystemSettings) => {
    console.log('Saving settings:', settings);
    // Apply theme changes immediately
    if (settings.userExperience.themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleUpdateAlert = async (id: string, updates: Partial<Alert>) => {
    try {
      await supabaseService.updateAlert(id, updates);
      setAlerts(prev => prev.map(alert => 
        alert.id === id ? { ...alert, ...updates } : alert
      ));
    } catch (error) {
      console.error('Error updating alert:', error);
      // Fallback to local update if Supabase fails
      setAlerts(prev => prev.map(alert => 
        alert.id === id ? { ...alert, ...updates } : alert
      ));
    }
  };

  const handleCreateAlert = async (alertData: Omit<Alert, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await supabaseService.createAlert({
        title: alertData.title,
        message: alertData.message,
        type: alertData.type,
        status: alertData.status,
        priority: alertData.priority,
        category: alertData.category,
        asset_name: alertData.assetName
      });
      
      if (response) {
        const newAlert: Alert = {
          id: response.id,
          title: response.title,
          message: response.message,
          type: response.type,
          status: response.status,
          priority: response.priority,
          category: response.category,
          assetId: response.asset_id,
          assetName: response.asset_name,
          createdAt: response.created_at,
          updatedAt: response.updated_at,
          acknowledgedAt: response.acknowledged_at,
          resolvedAt: response.resolved_at
        };
        setAlerts(prev => [...prev, newAlert]);
      }
    } catch (error) {
      console.error('Error creating alert:', error);
      const newAlert: Alert = {
        ...alertData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setAlerts(prev => [...prev, newAlert]);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <RoleGuard requiredPermission="assets.read">
            <Dashboard 
              metrics={metrics} 
              onSectionChange={setActiveSection}
              onCreateNew={handleCreateNew}
            />
          </RoleGuard>
        );
      case 'assets':
        return (
          <RoleGuard requiredPermission="assets.read">
            <AssetsList
              assets={assets}
              onCreateNew={() => handleCreateNew('asset')}
              onEdit={(asset) => handleEdit(asset, 'asset')}
              onDelete={(id) => handleDelete(id, 'asset')}
              onView={(asset) => handleView(asset, 'asset')}
            />
          </RoleGuard>
        );
      case 'licenses':
        return (
          <RoleGuard requiredPermission="licenses.read">
            <LicensesList
              licenses={licenses}
              onCreateNew={() => handleCreateNew('license')}
              onEdit={(license) => handleEdit(license, 'license')}
              onDelete={(id) => handleDelete(id, 'license')}
              onView={(license) => handleView(license, 'license')}
            />
          </RoleGuard>
        );
      case 'accessories':
        return (
          <RoleGuard requiredPermission="assets.read">
            <AccessoriesList
              accessories={accessories}
              onCreateNew={() => handleCreateNew('accessory')}
              onEdit={(accessory) => handleEdit(accessory, 'accessory')}
              onDelete={(id) => handleDelete(id, 'accessory')}
              onView={(accessory) => handleView(accessory, 'accessory')}
            />
          </RoleGuard>
        );
      case 'consumables':
        return (
          <RoleGuard requiredPermission="assets.read">
            <ConsumablesList
              consumables={consumables}
              onCreateNew={() => handleCreateNew('consumable')}
              onEdit={(consumable) => handleEdit(consumable, 'consumable')}
              onDelete={(id) => handleDelete(id, 'consumable')}
              onView={(consumable) => handleView(consumable, 'consumable')}
            />
          </RoleGuard>
        );
      case 'components':
        return (
          <RoleGuard requiredPermission="assets.read">
            <ComponentsList
              components={components}
              onCreateNew={() => handleCreateNew('component')}
              onEdit={(component) => handleEdit(component, 'component')}
              onDelete={(id) => handleDelete(id, 'component')}
              onView={(component) => handleView(component, 'component')}
            />
          </RoleGuard>
        );
      case 'people':
        return (
          <RoleGuard requiredPermission="users.read">
            <PeopleList
              users={users}
              onCreateNew={() => handleCreateNew('user')}
              onEdit={(user) => handleEdit(user, 'user')}
              onDelete={(id) => handleDelete(id, 'user')}
              onView={(user) => handleView(user, 'user')}
            />
          </RoleGuard>
        );
      case 'predefined-kits':
        return (
          <RoleGuard requiredPermission="assets.read">
            <PredefinedKitsList
              kits={predefinedKits}
              onCreateNew={() => handleCreateNew('kit')}
              onEdit={(kit) => handleEdit(kit, 'kit')}
              onDelete={(id) => handleDelete(id, 'kit')}
              onView={(kit) => handleView(kit, 'kit')}
              onDeploy={handleDeploy}
            />
          </RoleGuard>
        );
      case 'requestable-items':
        return (
          <RoleGuard requiredPermission="assets.read">
            <RequestableItemsList
              items={requestableItems}
              onCreateNew={() => handleCreateNew('requestable')}
              onEdit={(item) => handleEdit(item, 'requestable')}
              onDelete={(id) => handleDelete(id, 'requestable')}
              onView={(item) => handleView(item, 'requestable')}
              onRequest={handleRequest}
            />
          </RoleGuard>
        );
      case 'alerts':
        return (
          <RoleGuard requiredPermission="assets.read">
            <AlertsManager 
              alerts={alerts}
              onUpdateAlert={handleUpdateAlert}
              onDeleteAlert={(id) => handleDelete(id, 'alert')}
              onCreateAlert={handleCreateAlert}
            />
          </RoleGuard>
        );
      case 'compliance':
        return (
          <RoleGuard requiredPermission="admin">
            <ComplianceManager assets={assets} licenses={licenses} />
          </RoleGuard>
        );
      case 'maintenance':
        return (
          <RoleGuard requiredPermission="assets.write">
            <MaintenanceManager assets={assets} />
          </RoleGuard>
        );
      case 'financial':
        return (
          <RoleGuard requiredPermission="reports.read">
            <FinancialManager 
              assets={assets}
              licenses={licenses}
              accessories={accessories}
              consumables={consumables}
              components={components}
            />
          </RoleGuard>
        );
      case 'analytics':
        return (
          <RoleGuard requiredPermission="reports.read">
            <AnalyticsManager
              assets={assets}
              licenses={licenses}
              accessories={accessories}
              consumables={consumables}
              components={components}
              users={users}
            />
          </RoleGuard>
        );
      case 'integrations':
        return (
          <RoleGuard requiredPermission="admin">
            <IntegrationsManager />
          </RoleGuard>
        );
      case 'reports':
        return (
          <RoleGuard requiredPermission="reports.read">
            <ReportsManager
              reports={reports}
              onRunReport={handleRunReport}
              onCreateReport={handleCreateReport}
              assets={assets}
              licenses={licenses}
              accessories={accessories}
              consumables={consumables}
              components={components}
              users={users}
              predefinedKits={predefinedKits}
              requestableItems={requestableItems}
            />
          </RoleGuard>
        );
      case 'import':
        return (
          <RoleGuard requiredPermission="assets.write">
            <ImportManager imports={imports} onImport={handleImport} />
          </RoleGuard>
        );
      case 'settings':
        return (
          <RoleGuard requiredPermission="settings.read">
            <EnhancedSettingsManager onSave={handleSaveSettings} />
          </RoleGuard>
        );
      default:
        return (
          <RoleGuard requiredPermission="assets.read">
            <Dashboard 
              metrics={metrics} 
              onSectionChange={setActiveSection}
              onCreateNew={handleCreateNew}
            />
          </RoleGuard>
        );
    }
  };

  const renderForm = () => {
    if (!showForm) return null;

    const commonProps = {
      onSave: handleSave,
      onCancel: () => {
        setShowForm(false);
        setEditingItem(null);
      }
    };

    switch (formType) {
      case 'asset':
        return (
          <EnhancedAssetForm
            asset={editingItem}
            {...commonProps}
          />
        );
      case 'license':
        return (
          <LicenseForm
            license={editingItem}
            {...commonProps}
          />
        );
      case 'accessory':
        return (
          <AccessoryForm
            accessory={editingItem}
            {...commonProps}
          />
        );
      case 'consumable':
        return (
          <ConsumableForm
            consumable={editingItem}
            {...commonProps}
          />
        );
      case 'component':
        return (
          <ComponentForm
            component={editingItem}
            {...commonProps}
          />
        );
      case 'user':
        return (
          <UserForm
            user={editingItem}
            {...commonProps}
          />
        );
      case 'kit':
        return (
          <PredefinedKitForm
            kit={editingItem}
            availableAssets={assets}
            availableAccessories={accessories}
            availableLicenses={licenses}
            availableConsumables={consumables}
            {...commonProps}
          />
        );
      case 'requestable':
        return (
          <RequestableItemForm
            item={editingItem}
            {...commonProps}
          />
        );
      default:
        return null;
    }
  };

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!user) {
    return <EnhancedLoginPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <Header
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
          userProfile={userProfile}
          onProfileUpdate={updateProfile}
          onLogout={() => {}} // Logout handled by AuthContext
        />
        
        <main className="flex-1 overflow-auto">
          {renderContent()}
        </main>
      </div>

      {renderForm()}
      
      <ViewModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setViewingItem(null);
        }}
        item={viewingItem}
        type={viewType}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;