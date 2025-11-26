import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { 
  getAllUsers, createUser, updateUser, deleteUser, 
  toggleUserStatus, resetUserPassword 
} from '../api'
import { Users, Plus, Edit, Trash2, Key, ToggleLeft, ToggleRight, Shield, User as UserIcon, X, Check, Loader2 } from 'lucide-react'

export default function UserManagement() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('create')
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '', password: '', fullName: '', email: '', role: 'user'
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers()
      if (res.data.success) setUsers(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setModalMode('create')
    setFormData({ username: '', password: '', fullName: '', email: '', role: 'user' })
    setSelectedUser(null)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (user) => {
    setModalMode('edit')
    setFormData({ 
      fullName: user.fullName, 
      email: user.email || '', 
      role: user.role.toLowerCase() 
    })
    setSelectedUser(user)
    setError('')
    setShowModal(true)
  }

  const openResetPasswordModal = (user) => {
    setModalMode('resetPassword')
    setFormData({ newPassword: '' })
    setSelectedUser(user)
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (modalMode === 'create') {
        await createUser({
          username: formData.username,
          password: formData.password,
          fullName: formData.fullName,
          email: formData.email,
          role: formData.role
        })
      } else if (modalMode === 'edit') {
        await updateUser(selectedUser.id, {
          full_name: formData.fullName,
          email: formData.email,
          role: formData.role
        })
      } else if (modalMode === 'resetPassword') {
        await resetUserPassword(selectedUser.id, formData.newPassword)
      }
      await fetchUsers()
      setShowModal(false)
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (user) => {
    if (!confirm(`${user.isActive ? 'Deactivate' : 'Activate'} user ${user.username}?`)) return
    try {
      await toggleUserStatus(user.id)
      await fetchUsers()
    } catch (err) {
      alert(err.response?.data?.error || 'Operation failed')
    }
  }

  const handleDelete = async (user) => {
    if (!confirm(`Delete user ${user.username}? This cannot be undone.`)) return
    try {
      await deleteUser(user.id)
      await fetchUsers()
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed')
    }
  }

  if (loading) {
    return <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 text-emerald-400 animate-spin" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Users className="w-7 h-7" />
            User Management
          </h1>
          <p className="text-gray-400 mt-1">{users.length} total users</p>
        </div>
        <button onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-700/50">
            <tr>
              <th className="text-left p-4 font-medium">Username</th>
              <th className="text-left p-4 font-medium">Full Name</th>
              <th className="text-left p-4 font-medium">Email</th>
              <th className="text-left p-4 font-medium">Role</th>
              <th className="text-left p-4 font-medium">Status</th>
              <th className="text-left p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-gray-700 hover:bg-gray-700/30">
                <td className="p-4 font-medium">{user.username}</td>
                <td className="p-4">{user.fullName}</td>
                <td className="p-4 text-gray-400">{user.email || '-'}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium
                    ${user.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    {user.role === 'ADMIN' && <Shield className="w-3 h-3" />}
                    {user.role === 'USER' && <UserIcon className="w-3 h-3" />}
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium
                    ${user.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {user.isActive ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEditModal(user)} className="p-1.5 hover:bg-gray-600 rounded text-blue-400" title="Edit">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => openResetPasswordModal(user)} className="p-1.5 hover:bg-gray-600 rounded text-amber-400" title="Reset Password">
                      <Key className="w-4 h-4" />
                    </button>
                    {user.id !== currentUser.id && (
                      <>
                        <button onClick={() => handleToggleStatus(user)} className="p-1.5 hover:bg-gray-600 rounded text-gray-400" title="Toggle Status">
                          {user.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                        </button>
                        {user.username !== 'admin' && (
                          <button onClick={() => handleDelete(user)} className="p-1.5 hover:bg-gray-600 rounded text-red-400" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal - sama seperti sebelumnya */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">
              {modalMode === 'create' && 'Create New User'}
              {modalMode === 'edit' && `Edit User: ${selectedUser?.username}`}
              {modalMode === 'resetPassword' && `Reset Password: ${selectedUser?.username}`}
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {modalMode === 'create' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">Username</label>
                    <input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500" required />
                  </div>
                </>
              )}

              {(modalMode === 'create' || modalMode === 'edit') && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Role</label>
                    <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500">
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </>
              )}

              {modalMode === 'resetPassword' && (
                <div>
                  <label className="block text-sm font-medium mb-2">New Password</label>
                  <input type="password" value={formData.newPassword} onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-emerald-500" required />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors disabled:opacity-50">
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}