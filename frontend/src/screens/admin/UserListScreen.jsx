import { Link } from 'react-router-dom';
import { Edit, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetUsersQuery,
  useDeleteUserMutation,
} from '../../slices/usersApiSlice';

const UserListScreen = () => {
  const { data: users, refetch, isLoading, error } = useGetUsersQuery();
  const [deleteUser] = useDeleteUserMutation();

  const deleteHandler = async (id) => {
    try {
      await deleteUser(id).unwrap();
      toast.success('User removed');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to delete user');
    }
  };

  return (
    <AdminLayout
      title='Users'
      subtitle='Manage registered customer and administrator accounts.'
    >
      <Meta title='Admin Users | SWAGGIN' />

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Error loading users'}
        </Message>
      ) : (
        <div className='border border-[#E5E5E5] bg-white overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-[#E5E5E5] bg-[#F0EEE9] text-xs uppercase tracking-wider text-[#737373]'>
              <tr>
                <th className='px-4 py-3'>Name</th>
                <th className='px-4 py-3'>Email</th>
                <th className='px-4 py-3'>Role</th>
                <th className='px-4 py-3 text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#E5E5E5]'>
              {(users || []).map((user) => (
                <tr key={user._id}>
                  <td className='px-4 py-3.5 font-medium text-[#171717]'>
                    {user.name}
                  </td>
                  <td className='px-4 py-3.5 text-xs text-[#737373]'>
                    {user.email}
                  </td>
                  <td className='px-4 py-3.5 text-xs'>
                    <span
                      className={`px-2 py-0.5 font-semibold uppercase ${
                        user.isAdmin
                          ? 'bg-[#C6F432] text-[#171717]'
                          : 'bg-[#F0EEE9] text-[#737373]'
                      }`}
                    >
                      {user.isAdmin ? 'Admin' : 'Customer'}
                    </span>
                  </td>
                  <td className='px-4 py-3.5 text-right'>
                    <div className='inline-flex items-center gap-3'>
                      <Link
                        to={`/admin/user/${user._id}/edit`}
                        aria-label={`Edit ${user.name}`}
                      >
                        <Edit className='h-4 w-4' />
                      </Link>
                      {!user.isAdmin && (
                        <button
                          type='button'
                          onClick={() => deleteHandler(user._id)}
                          aria-label={`Delete ${user.name}`}
                          className='text-[#DC2626]'
                        >
                          <Trash2 className='h-4 w-4' />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default UserListScreen;
