import { motion } from "motion/react";
import { Users, Shield, Lock, Search, Plus, Edit, Trash2, RotateCcw, Mail } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useResetUserPassword, useSendResetLink } from "../hooks/useUsers";
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole } from "../hooks/useRoles";
import { usePermissions } from "../hooks/usePermissions";
import { LoadingSpinner } from "./common/LoadingSpinner";
import type { AdminUser, Role, Permission } from "../types";

type TabType = "users" | "roles" | "permissions";

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

export function UserManagementPage() {
  const isUserManagementEnabled = true;
  const [activeTab, setActiveTab] = useState<TabType>("users");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<AdminUser | null>(null);

  const usersQuery = useUsers({ search: debouncedSearch || undefined, limit: 100 });
  const rolesQuery = useRoles();
  const permissionsQuery = usePermissions();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const resetUserPassword = useResetUserPassword();
  const sendResetLink = useSendResetLink();
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const users = usersQuery.data?.data ?? [];
  const roles = rolesQuery.data ?? [];
  const permissions = permissionsQuery.data ?? [];
  const isLoading = usersQuery.isLoading || rolesQuery.isLoading || permissionsQuery.isLoading;
  const isError = usersQuery.isError || rolesQuery.isError || permissionsQuery.isError;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-500/10 text-green-600";
      case "Inactive": return "bg-gray-500/10 text-gray-600";
      default: return "bg-gray-500/10 text-gray-600";
    }
  };

  const filteredUsers = users;

  const filteredRoles = roles.filter(role =>
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (role.code || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPermissions = permissions.filter(perm =>
    perm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    perm.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    perm.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const permissionsByCategory = filteredPermissions.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  const handleSaveRole = async (payload: { name: string; code?: string; permissions: string[] }) => {
    if (editingRole) {
      await updateRole.mutateAsync({ id: editingRole.id, data: payload });
    } else {
      await createRole.mutateAsync(payload);
    }
    setShowRoleModal(false);
    setEditingRole(null);
  };

  const handleDeleteRole = async (role: Role) => {
    if (role.isProtected) {
      alert("This role is protected and cannot be deleted.");
      return;
    }
    if (!confirm(`Delete role "${role.name}"?`)) return;
    await deleteRole.mutateAsync(role.id);
  };

  const handleSaveUser = async (payload: { name: string; email: string; roleId?: string; status: "Active" | "Inactive"; password?: string }) => {
    if (editingUser) {
      await updateUser.mutateAsync({ id: editingUser.id, data: payload });
    } else {
      if (!payload.password) {
        throw new Error("Password is required for new users.");
      }
      await createUser.mutateAsync({
        name: payload.name,
        email: payload.email,
        password: payload.password,
        roleId: payload.roleId,
        status: payload.status,
      });
    }
    setShowUserModal(false);
    setEditingUser(null);
  };

  const handleDeleteUser = async (user: AdminUser) => {
    if (!confirm(`Delete user "${user.name}"?`)) return;
    await deleteUser.mutateAsync(user.id);
  };

  const handleSendResetLink = async (user: AdminUser) => {
    await sendResetLink.mutateAsync(user.id);
  };

  const handleResetPassword = async (user: AdminUser, password: string) => {
    await resetUserPassword.mutateAsync({ id: user.id, password });
  };

  if (isLoading && !users.length && !roles.length && !permissions.length) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-[var(--color-text-secondary)] mb-1 text-base sm:text-lg">
          System Administration
        </h2>
        <h1 className="text-[var(--color-text-primary)] text-3xl sm:text-5xl leading-tight">
          User Management
        </h1>
      </motion.div>

      {!isUserManagementEnabled && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-4 text-[var(--color-text-secondary)]"
        >
          User management is not connected to the backend yet. Buttons are disabled to avoid confusion.
        </motion.div>
      )}

      {isError && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl p-4 text-[var(--color-text-secondary)] flex items-center justify-between gap-3"
        >
          <span>Unable to load user management data from the API.</span>
          <button
            onClick={() => {
              usersQuery.refetch();
              rolesQuery.refetch();
              permissionsQuery.refetch();
            }}
            className="px-4 py-2 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)] text-sm font-medium hover:bg-[var(--color-success)] hover:text-white transition-all duration-200"
          >
            Retry
          </button>
        </motion.div>
      )}

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-2 shadow-[var(--shadow-card)] border border-[var(--color-border)] flex flex-col sm:flex-row gap-2"
      >
        <button
          onClick={() => setActiveTab("users")}
          className={`w-full sm:flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-medium text-sm sm:text-base transition-all duration-200 ${
            activeTab === "users"
              ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-soft)]"
              : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
          }`}
        >
          <Users className="w-5 h-5" />
          Users
        </button>
        <button
          onClick={() => isUserManagementEnabled && setActiveTab("roles")}
          disabled={!isUserManagementEnabled}
          className={`w-full sm:flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-medium text-sm sm:text-base transition-all duration-200 ${
            activeTab === "roles"
              ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-soft)]"
              : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
          } ${!isUserManagementEnabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <Shield className="w-5 h-5" />
          Roles
        </button>
        <button
          onClick={() => isUserManagementEnabled && setActiveTab("permissions")}
          disabled={!isUserManagementEnabled}
          className={`w-full sm:flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl font-medium text-sm sm:text-base transition-all duration-200 ${
            activeTab === "permissions"
              ? "bg-[var(--color-success)] text-white shadow-[var(--shadow-soft)]"
              : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
          } ${!isUserManagementEnabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <Lock className="w-5 h-5" />
          Permissions
        </button>
      </motion.div>

      {/* Search and Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl p-6 shadow-[var(--shadow-card)] border border-[var(--color-border)]"
      >
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
            />
          </div>
          {activeTab !== "permissions" && (
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                if (!isUserManagementEnabled) {
                  return;
                }
                if (activeTab === "roles") {
                  setEditingRole(null);
                  setShowRoleModal(true);
                } else if (activeTab === "users") {
                  setEditingUser(null);
                  setShowUserModal(true);
                }
              }}
              disabled={!isUserManagementEnabled}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 ${
                !isUserManagementEnabled ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <Plus className="w-5 h-5" />
              Add {activeTab === "users" ? "User" : "Role"}
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Content */}
      {activeTab === "users" && (
        <UsersTab 
          users={filteredUsers} 
          getStatusColor={getStatusColor}
          onEditUser={(user) => {
            setEditingUser(user);
            setShowUserModal(true);
          }}
          onResetPassword={(user) => {
            setResetPasswordUser(user);
            setShowResetPasswordModal(true);
          }}
          onDeleteUser={(user) => handleDeleteUser(user)}
        />
      )}
      {activeTab === "roles" && (
        <RolesTab 
          roles={filteredRoles} 
          onEditRole={(role) => {
            setEditingRole(role);
            setShowRoleModal(true);
          }}
          onDeleteRole={(role) => handleDeleteRole(role)}
        />
      )}
      {activeTab === "permissions" && (
        <PermissionsTab permissionsByCategory={permissionsByCategory} />
      )}

      {/* Role Modal (simplified - would be full modal in production) */}
      {showRoleModal && (
        <RoleModal
          role={editingRole}
          allPermissions={permissions}
          onClose={() => {
            setShowRoleModal(false);
            setEditingRole(null);
          }}
          onSave={handleSaveRole}
          isSaving={createRole.isPending || updateRole.isPending}
        />
      )}

      {/* User Modal (simplified - would be full modal in production) */}
      {showUserModal && (
        <UserModal
          user={editingUser}
          roles={roles}
          onClose={() => {
            setShowUserModal(false);
            setEditingUser(null);
          }}
          onSave={handleSaveUser}
          isSaving={createUser.isPending || updateUser.isPending}
        />
      )}

      {/* Reset Password Modal (simplified - would be full modal in production) */}
      {showResetPasswordModal && (
        <ResetPasswordModal
          user={resetPasswordUser}
          onClose={() => {
            setShowResetPasswordModal(false);
            setResetPasswordUser(null);
          }}
          onSendResetLink={handleSendResetLink}
          onResetPassword={handleResetPassword}
          isSending={sendResetLink.isPending}
          isSaving={resetUserPassword.isPending}
        />
      )}
    </div>
  );
}

function UsersTab({
  users,
  getStatusColor,
  onEditUser,
  onResetPassword,
  onDeleteUser,
}: {
  users: AdminUser[];
  getStatusColor: (status: string) => string;
  onEditUser: (user: AdminUser) => void;
  onResetPassword: (user: AdminUser) => void;
  onDeleteUser: (user: AdminUser) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl shadow-[var(--shadow-card)] border border-[var(--color-border)] overflow-hidden"
    >
      <div className="space-y-0">
        {users.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
            whileHover={{ x: 2, transition: { duration: 0.2 } }}
            className="border-b border-[var(--color-border)] last:border-b-0 py-4 px-4 sm:px-6 hover:bg-[var(--color-bg-secondary)]/50 transition-all duration-200"
          >
            <div className="grid grid-cols-1 md:grid-cols-[auto_2fr_1.5fr_1fr_1fr_auto] gap-4 md:items-center">
              {/* Avatar */}
              <div className="w-12 h-12 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-[var(--color-success)]" />
              </div>

              {/* User Info */}
              <div className="min-w-0">
                <div className="font-medium text-[var(--color-text-primary)] truncate">
                  {user.name}
                </div>
                <div className="text-xs text-[var(--color-text-muted)] flex items-center gap-2">
                  <Mail className="w-3 h-3" />
                  {user.email}
                </div>
              </div>

              {/* Role */}
              <div className="hidden md:block">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-bg-secondary)]">
                  <Shield className="w-4 h-4 text-[var(--color-text-muted)]" />
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {user.roleName || user.roleCode || "—"}
                  </span>
                </div>
              </div>

              {/* Last Login */}
              <div className="text-right hidden lg:block">
                <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Last Login</div>
                <div className="text-sm text-[var(--color-text-secondary)]">
                  {formatDate(user.lastLogin || user.createdAt)}
                </div>
              </div>

              {/* Status */}
              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(user.status || "Inactive")}`}>
                  {user.status || "Inactive"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onEditUser(user)}
                  className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-success)]/10 hover:text-[var(--color-success)] transition-all duration-200"
                  title="Edit User"
                >
                  <Edit className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onResetPassword(user)}
                  className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-blue-500/10 hover:text-blue-600 transition-all duration-200"
                  title="Reset Password"
                >
                  <RotateCcw className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onDeleteUser(user)}
                  className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-red-500/10 hover:text-red-600 transition-all duration-200"
                  title="Delete User"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {users.length === 0 && (
        <div className="py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">
            No users found
          </h3>
          <p className="text-[var(--color-text-secondary)]">
            Try adjusting your search criteria
          </p>
        </div>
      )}
    </motion.div>
  );
}

function RolesTab({
  roles,
  onEditRole,
  onDeleteRole,
}: {
  roles: Role[];
  onEditRole: (role: Role) => void;
  onDeleteRole: (role: Role) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl shadow-[var(--shadow-card)] border border-[var(--color-border)] overflow-hidden"
    >
      <div className="space-y-0">
        {roles.map((role, index) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 * index, ease: "easeOut" }}
            whileHover={{ x: 2, transition: { duration: 0.2 } }}
            className="border-b border-[var(--color-border)] last:border-b-0 py-4 px-4 sm:px-6 hover:bg-[var(--color-bg-secondary)]/50 transition-all duration-200"
          >
            <div className="grid grid-cols-1 md:grid-cols-[auto_2fr_1fr_1fr_auto] gap-4 md:items-center">
              {/* Icon */}
              <div className="w-12 h-12 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-[var(--color-success)]" />
              </div>

              {/* Role Info */}
              <div className="min-w-0">
                <div className="font-medium text-[var(--color-text-primary)] truncate">
                  {role.name}
                </div>
                <div className="text-xs text-[var(--color-text-muted)]">
                  {role.code ? `Code: ${role.code}` : "—"}
                </div>
              </div>

              {/* Permissions Count */}
              <div className="hidden md:block">
                <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Permissions</div>
                <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {role.permissions.length} granted
                </div>
              </div>

              {/* User Count */}
              <div className="hidden lg:block">
                <div className="text-xs text-[var(--color-text-muted)] mb-0.5">Users</div>
                <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {role.userCount} assigned
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onEditRole(role)}
                  className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-[var(--color-success)]/10 hover:text-[var(--color-success)] transition-all duration-200"
                  title="Edit Role"
                >
                  <Edit className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onDeleteRole(role)}
                  className="w-9 h-9 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center text-[var(--color-text-secondary)] hover:bg-red-500/10 hover:text-red-600 transition-all duration-200"
                  title="Delete Role"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {roles.length === 0 && (
        <div className="py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">
            No roles found
          </h3>
          <p className="text-[var(--color-text-secondary)]">
            Try adjusting your search criteria
          </p>
        </div>
      )}
    </motion.div>
  );
}

function PermissionsTab({ permissionsByCategory }: { permissionsByCategory: Record<string, Permission[]> }) {
  return (
    <div className="space-y-4">
      {Object.entries(permissionsByCategory).map(([category, permissions], categoryIndex) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 + categoryIndex * 0.1 }}
          className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl shadow-[var(--shadow-card)] border border-[var(--color-border)] overflow-hidden"
        >
          {/* Category Header */}
          <div className="bg-[var(--color-bg-secondary)] px-6 py-4 border-b border-[var(--color-border)]">
            <h3 className="font-semibold text-[var(--color-text-primary)]">{category}</h3>
          </div>

          {/* Permissions List */}
          <div className="space-y-0">
            {permissions.map((permission, index) => (
              <motion.div
                key={permission.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.05 * index }}
                className="border-b border-[var(--color-border)] last:border-b-0 py-4 px-6"
              >
                <div className="grid grid-cols-[auto_2fr_1fr] gap-4 items-center">
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-success)]/10 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-[var(--color-success)]" />
                  </div>

                  {/* Permission Info */}
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--color-text-primary)]">
                      {permission.name}
                    </div>
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {permission.description}
                    </div>
                  </div>

                  {/* Permission Key */}
                  <div className="text-right hidden md:block">
                    <code className="px-3 py-1.5 rounded-lg bg-[var(--color-bg-secondary)] text-xs font-mono text-[var(--color-text-secondary)]">
                      {permission.key}
                    </code>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Empty State */}
      {Object.keys(permissionsByCategory).length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-[var(--color-bg-card)] backdrop-blur-sm rounded-3xl shadow-[var(--shadow-card)] border border-[var(--color-border)] py-12 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-[var(--color-text-muted)]" />
          </div>
          <h3 className="font-semibold text-[var(--color-text-primary)] mb-2">
            No permissions found
          </h3>
          <p className="text-[var(--color-text-secondary)]">
            Try adjusting your search criteria
          </p>
        </motion.div>
      )}
    </div>
  );
}

function RoleModal({
  role,
  allPermissions,
  onClose,
  onSave,
  isSaving,
}: {
  role: Role | null;
  allPermissions: Permission[];
  onClose: () => void;
  onSave: (payload: { name: string; code?: string; permissions: string[] }) => Promise<void>;
  isSaving: boolean;
}) {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(role?.permissions || []);
  const [roleName, setRoleName] = useState(role?.name || "");
  const [roleCode, setRoleCode] = useState(role?.code || "");
  const [error, setError] = useState("");

  const permissionsByCategory = allPermissions.reduce((acc, perm) => {
    if (!acc[perm.category]) {
      acc[perm.category] = [];
    }
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  const togglePermission = (permKey: string) => {
    setSelectedPermissions(prev =>
      prev.includes(permKey)
        ? prev.filter(p => p !== permKey)
        : [...prev, permKey]
    );
  };

  const handleSave = async () => {
    if (!roleName.trim()) {
      setError("Role name is required.");
      return;
    }
    setError("");
    try {
      await onSave({
        name: roleName.trim(),
        code: roleCode.trim() || undefined,
        permissions: selectedPermissions,
      });
    } catch (err: any) {
      setError(err?.message || "Unable to save role.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] rounded-3xl shadow-2xl border border-[var(--color-border)] max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
            {role ? "Edit Role" : "Create New Role"}
          </h2>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Role Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Role Name
            </label>
            <input
              type="text"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder="Enter role name"
            />
          </div>

          {/* Role Code */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Role Code
            </label>
            <input
              type="text"
              value={roleCode}
              onChange={(e) => setRoleCode(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder="e.g. super_admin"
              disabled={role?.isProtected}
            />
            {role?.isProtected && (
              <p className="text-xs text-[var(--color-text-muted)] mt-2">Protected roles cannot change their code.</p>
            )}
          </div>

          {/* Permissions */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-4">
              Permissions ({selectedPermissions.length} selected)
            </label>
            <div className="space-y-4">
              {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                <div key={category} className="bg-[var(--color-bg-secondary)] rounded-2xl p-4">
                  <h4 className="font-medium text-[var(--color-text-primary)] mb-3">{category}</h4>
                  <div className="space-y-2">
                    {permissions.map(permission => (
                      <label
                        key={permission.id}
                        className="flex items-start gap-3 cursor-pointer hover:bg-[var(--color-bg-card)] p-2 rounded-xl transition-all duration-200"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission.key)}
                          onChange={() => togglePermission(permission.key)}
                          className="mt-1 w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-success)] focus:ring-[var(--color-success)]"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">
                            {permission.name}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            {permission.description}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-3 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-all duration-200"
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : role ? "Update Role" : "Create Role"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function UserModal({
  user,
  roles,
  onClose,
  onSave,
  isSaving,
}: {
  user: AdminUser | null;
  roles: Role[];
  onClose: () => void;
  onSave: (payload: { name: string; email: string; roleId?: string; status: "Active" | "Inactive"; password?: string }) => Promise<void>;
  isSaving: boolean;
}) {
  const [userName, setUserName] = useState(user?.name || "");
  const [userEmail, setUserEmail] = useState(user?.email || "");
  const [userRoleId, setUserRoleId] = useState(user?.roleId || "");
  const [userStatus, setUserStatus] = useState<"Active" | "Inactive">(user?.status || "Active");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!userName.trim()) {
      setError("Name is required.");
      return;
    }
    if (!userEmail.trim()) {
      setError("Email is required.");
      return;
    }
    if (!user && !password) {
      setError("Password is required for new users.");
      return;
    }
    if (password && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    try {
      await onSave({
        name: userName.trim(),
        email: userEmail.trim(),
        roleId: userRoleId || undefined,
        status: userStatus,
        password: password || undefined,
      });
    } catch (err: any) {
      setError(err?.message || "Unable to save user.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] rounded-3xl shadow-2xl border border-[var(--color-border)] max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
            {user ? "Edit User" : "Create New User"}
          </h2>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* User Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Name
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder="Enter user name"
            />
          </div>

          {/* User Email */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Email
            </label>
            <input
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder="Enter user email"
            />
          </div>

          {/* User Role */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Role
            </label>
            <select
              value={userRoleId}
              onChange={(e) => setUserRoleId(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
            >
              <option value="">Select role</option>
              {roles.map(role => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          {/* User Status */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Status
            </label>
            <select
              value={userStatus}
              onChange={(e) => setUserStatus(e.target.value as "Active" | "Inactive")}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              {user ? "New Password (optional)" : "Password"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder={user ? "Leave blank to keep current password" : "Enter password"}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
              placeholder="Confirm password"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-all duration-200"
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? "Saving..." : user ? "Update User" : "Create User"}
          </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ResetPasswordModal({
  user,
  onClose,
  onSendResetLink,
  onResetPassword,
  isSending,
  isSaving,
}: {
  user: AdminUser | null;
  onClose: () => void;
  onSendResetLink: (user: AdminUser) => Promise<void>;
  onResetPassword: (user: AdminUser, password: string) => Promise<void>;
  isSending: boolean;
  isSaving: boolean;
}) {
  const [resetMethod, setResetMethod] = useState<"link" | "manual">("link");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [error, setError] = useState("");

  const handleSendResetLink = async () => {
    if (!user) return;
    setError("");
    try {
      await onSendResetLink(user);
      setLinkSent(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "Unable to send reset link.");
    }
  };

  const handleManualReset = async () => {
    if (!user) return;
    if (!newPassword) {
      setError("Password is required.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    try {
      await onResetPassword(user, newPassword);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Unable to reset password.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--color-bg-card)] rounded-3xl shadow-2xl border border-[var(--color-border)] max-w-2xl w-full overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">
            Reset Password
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            {user?.name} ({user?.email})
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Reset Method Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-3">
              Reset Method
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setResetMethod("link")}
                className={`flex-1 px-4 py-3 rounded-2xl border-2 transition-all duration-200 ${
                  resetMethod === "link"
                    ? "border-[var(--color-success)] bg-[var(--color-success)]/10 text-[var(--color-success)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]/30"
                }`}
              >
                <Mail className="w-5 h-5 mx-auto mb-1" />
                <div className="text-sm font-medium">Send Reset Link</div>
                <div className="text-xs opacity-70 mt-0.5">Email to user</div>
              </button>
              <button
                onClick={() => setResetMethod("manual")}
                className={`flex-1 px-4 py-3 rounded-2xl border-2 transition-all duration-200 ${
                  resetMethod === "manual"
                    ? "border-[var(--color-success)] bg-[var(--color-success)]/10 text-[var(--color-success)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:border-[var(--color-success)]/30"
                }`}
              >
                <Lock className="w-5 h-5 mx-auto mb-1" />
                <div className="text-sm font-medium">Set Manually</div>
                <div className="text-xs opacity-70 mt-0.5">Direct reset</div>
              </button>
            </div>
          </div>

          {/* Send Reset Link Section */}
          {resetMethod === "link" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-[var(--color-bg-secondary)] rounded-2xl p-6"
            >
              {!linkSent ? (
                <>
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-[var(--color-text-primary)] mb-1">
                        Send Password Reset Link
                      </h4>
                      <p className="text-sm text-[var(--color-text-muted)]">
                        A secure password reset link will be sent to <span className="font-medium text-[var(--color-text-secondary)]">{user?.email}</span>. 
                        The link will expire in 24 hours.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] bg-[var(--color-bg-card)] rounded-xl p-3">
                    <Lock className="w-4 h-4 flex-shrink-0" />
                    <span>The user will receive an email with instructions to create a new password</span>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-4"
                >
                  <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
                    <Mail className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-[var(--color-text-primary)] mb-1">
                    Reset Link Sent!
                  </h4>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Password reset instructions have been sent to {user?.email}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Manual Password Reset Section */}
          {resetMethod === "manual" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Enter new password"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-2xl text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-success)]/20 focus:border-[var(--color-success)] transition-all duration-200"
                  placeholder="Confirm new password"
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] bg-[var(--color-bg-secondary)] rounded-xl p-3 border border-[var(--color-border)]">
                <Lock className="w-4 h-4 flex-shrink-0" />
                <span>Password must be at least 8 characters with letters and numbers</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-3 rounded-2xl bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] font-medium hover:bg-[var(--color-border)] transition-all duration-200"
            >
              {linkSent ? "Close" : "Cancel"}
            </motion.button>
            {!linkSent && (
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={resetMethod === "link" ? handleSendResetLink : handleManualReset}
                disabled={resetMethod === "link" ? isSending : isSaving}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--color-success)] text-white font-medium hover:shadow-[var(--shadow-soft)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {resetMethod === "link" ? (
                  <>
                    <Mail className="w-4 h-4" />
                    {isSending ? "Sending..." : "Send Reset Link"}
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    {isSaving ? "Saving..." : "Reset Password"}
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
