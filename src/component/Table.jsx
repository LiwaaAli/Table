import { useState, useEffect } from 'react';

function Table() {
  const [tableData, setTableData] = useState([]);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('');


  useEffect(() => {
    fetchData();
  }, []);
  // get the data for API
  const fetchData = async () => {
    try {
      const APIResponse = await fetch(
        `https://68a04cea6e38a02c58184c4b.mockapi.io/users`
      );
      if (!APIResponse.ok) {
        throw new Error('Failed to fetch data');
      }
      const data = await APIResponse.json();
      setTableData(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };


  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      alert('Please enter a name');
      return;
    }
    // setIsAdding(true);
    try {
      const response = await fetch(
        `https://68a04cea6e38a02c58184c4b.mockapi.io/users`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: newName,
            avatar: newAvatar || 'https://via.placeholder.com/150',
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add member');
      }

      // Refresh the data
      await fetchData();

      // Clear form
      setNewName('');
      setNewAvatar('');
      alert('Member added successfully!');
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Failed to add member');
    } finally {
      setIsAdding(false);
    }
  };

  // delete members
  const deleteUser = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this user?');
    if (!confirmed) return;

    setDeletingId(id);

    try {
      const res = await fetch(`https://68a04cea6e38a02c58184c4b.mockapi.io/users/${id}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' },
      });

      if (!res.ok) {
        throw new Error(`Delete failed: ${res.status}`);
      }

      // Remove from local state
      setTableData(prev => prev.filter(u => u.id !== id));
      alert('User deleted successfully!');
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // edit members
  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditAvatar(item.avatar);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditAvatar('');
  };

  const handleSaveEdit = async (id) => {
    if (!editName.trim()) {
      alert('Please enter a name');
      return;
    }

    try {
      const res = await fetch(`https://68a04cea6e38a02c58184c4b.mockapi.io/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ 
          name: editName,
          avatar: editAvatar 
        }),
      });
      
      if (!res.ok) {
        throw new Error(`Update failed: ${res.status}`);
      }
      
      const updated = await res.json();
      
      // Update local state
      setTableData(prev => prev.map(item => 
        item.id === id ? updated : item
      ));
      
      // Clear edit state
      setEditingId(null);
      setEditName('');
      setEditAvatar('');
      
      alert('User updated successfully!');
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Failed to update user: ' + err.message);
    }
  };




  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-400 via-purple-700 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 text-center">User Data Table</h1>

        {/* Add Member Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl p-6 mb-6 border border-white/20">
          <h2 className="text-2xl font-semibold text-white mb-4">Add New Member</h2>
          <form onSubmit={handleAddMember} className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="text"
              placeholder="Avatar URL (optional)"
              value={newAvatar}
              onChange={(e) => setNewAvatar(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={isAdding}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg"
            >
              Add Member
              {/* {isAdding ? 'Adding...' : 'Add Member'} */}
            </button>
          </form>
        </div>


        {/* display the data */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden border border-white/20">
          <table className="w-full">
            <thead className="bg-purple-600/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Avatar</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Created At</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {tableData.map((item, index) => (
                <tr key={item.id} className="hover:bg-white/5 transition-colors duration-200">
                  <td className="px-6 py-4 text-sm text-gray-300">{item.id}</td>
                  <td className="px-6 py-4">
                    {editingId === item.id ? (
                      <input
                        type="text"
                        value={editAvatar}
                        onChange={(e) => setEditAvatar(e.target.value)}
                        className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded text-white text-sm"
                        placeholder="Avatar URL"
                      />
                    ) : (
                      <img src={item.avatar} alt={item.name} className="w-12 h-12 rounded-full border-2 border-purple-500 shadow-lg" />
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-white">
                    {editingId === item.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded text-white"
                        placeholder="Name"
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {editingId === item.id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(item.id)}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors duration-200"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded-lg transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => deleteUser(item.id)}
                          disabled={deletingId === item.id}
                          className="p-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg transition-colors duration-200"
                          title="Delete user"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round">
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                            <path d="M3 6h18" />
                            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
                          title="Edit user"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round">
                            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                            <path d="m15 5 4 4" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tableData.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              Loading data...
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Table
