import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetUserDetailsQuery,
  useUpdateUserMutation,
} from '../../slices/usersApiSlice';

const UserEditScreen = () => {
  const { id: userId } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const { data: user, isLoading, error, refetch } =
    useGetUserDetailsQuery(userId);
  const [updateUser, { isLoading: loadingUpdate }] = useUpdateUserMutation();

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setIsAdmin(Boolean(user.isAdmin));
    }
  }, [user]);

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      await updateUser({ userId, name, email, isAdmin }).unwrap();
      toast.success('User updated');
      refetch();
      navigate('/admin/userlist');
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to update user');
    }
  };

  return (
    <AdminLayout
      title='Edit User'
      actions={
        <Link
          to='/admin/userlist'
          className='border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider'
        >
          Back to Users
        </Link>
      }
    >
      <Meta title='Edit User | SWAGGIN Admin' />

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Unable to load user'}
        </Message>
      ) : (
        <form
          onSubmit={submitHandler}
          className='max-w-lg border border-[#E5E5E5] bg-white p-6 space-y-4'
        >
          <div>
            <label className='block text-xs uppercase tracking-wider text-[#737373]'>
              Name
            </label>
            <input
              type='text'
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
            />
          </div>
          <div>
            <label className='block text-xs uppercase tracking-wider text-[#737373]'>
              Email
            </label>
            <input
              type='email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
            />
          </div>
          <label className='inline-flex items-center gap-2 text-xs text-[#171717]'>
            <input
              type='checkbox'
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
              className='h-4 w-4 accent-[#171717]'
            />
            <span>Administrator privileges</span>
          </label>
          <button
            type='submit'
            disabled={loadingUpdate}
            className='w-full bg-[#171717] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
          >
            {loadingUpdate ? 'Saving...' : 'Update User'}
          </button>
        </form>
      )}
    </AdminLayout>
  );
};

export default UserEditScreen;
