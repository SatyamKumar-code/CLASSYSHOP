import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import { IoArrowBack } from 'react-icons/io5';
import { MdLocalPhone, MdOutlineLocationOn, MdOutlineMarkEmailRead } from 'react-icons/md';
import { SlCalender } from 'react-icons/sl';
import { fetchDataFromApi } from '../../utils/api';

const UserProfile = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const user = location?.state;

    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(false);

    useEffect(() => {
        if (!user?._id) return;
        setLoadingAddresses(true);
        fetchDataFromApi(`/api/address/get?userId=${user._id}`)
            .then((res) => {
                setAddresses(res?.address || []);
            })
            .finally(() => {
                setLoadingAddresses(false);
            });
    }, [user?._id]);

    if (!user) {
        return (
            <div className="card my-4 p-6 shadow-md sm:rounded-lg bg-white max-w-2xl mx-auto text-center">
                <h2 className="text-[18px] font-[600] mb-2">User Details Not Found</h2>
                <p className="text-[14px] text-gray-500 mb-4">
                    Please select a user from the Users list to view their profile.
                </p>
                <Button className="btn-blue btn-sm" onClick={() => navigate('/users')}>
                    Back to Users
                </Button>
            </div>
        );
    }

    return (
        <div className="card my-4 pt-5 pb-6 px-5 shadow-md sm:rounded-lg bg-white w-full md:w-[85%] lg:w-[75%] mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <h2 className="text-[18px] font-[600]">User Profile</h2>
                <Link to="/users">
                    <Button className="btn-sm flex items-center gap-1 border border-gray-300 text-gray-700!">
                        <IoArrowBack size={16} /> Back
                    </Button>
                </Link>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 py-6 border-b border-gray-200">
                <div className="w-[90px] h-[90px] rounded-full overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                    <img
                        src={user?.avatar ? user.avatar : '/user.png'}
                        alt={user?.name || 'User'}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-[20px] font-[600]">{user?.name || 'N/A'}</h3>
                        <span
                            className={`text-[12px] font-[500] px-2.5 py-0.5 rounded-full ${
                                user?.status === 'Active'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'
                            }`}
                        >
                            {user?.status || 'Active'}
                        </span>
                        <span
                            className={`text-[12px] font-[500] px-2.5 py-0.5 rounded-full ${
                                user?.verify_email === true
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-amber-100 text-amber-700'
                            }`}
                        >
                            {user?.verify_email === true ? 'Verified' : 'Not Verified'}
                        </span>
                    </div>
                    <p className="text-[13px] text-gray-500">Role: {user?.role || 'USER'}</p>
                    <p className="text-[12px] text-gray-400">ID: {user?._id}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-gray-200 text-[14px]">
                <div className="p-3 rounded-md bg-[#f9fafb] border border-gray-200">
                    <span className="text-[12px] text-gray-500 block mb-1">Email</span>
                    <span className="flex items-center gap-2 font-[500] break-all">
                        <MdOutlineMarkEmailRead className="text-gray-600 shrink-0" />
                        {user?.email || 'N/A'}
                    </span>
                </div>

                <div className="p-3 rounded-md bg-[#f9fafb] border border-gray-200">
                    <span className="text-[12px] text-gray-500 block mb-1">Phone Number</span>
                    <span className="flex items-center gap-2 font-[500]">
                        <MdLocalPhone className="text-gray-600 shrink-0" />
                        {user?.mobile ? `+${user.mobile}` : 'N/A'}
                    </span>
                </div>

                <div className="p-3 rounded-md bg-[#f9fafb] border border-gray-200">
                    <span className="text-[12px] text-gray-500 block mb-1">Joined Date</span>
                    <span className="flex items-center gap-2 font-[500]">
                        <SlCalender className="text-gray-600 shrink-0" />
                        {user?.createdAt ? user.createdAt.split('T')[0] : 'N/A'}
                    </span>
                </div>

                <div className="p-3 rounded-md bg-[#f9fafb] border border-gray-200">
                    <span className="text-[12px] text-gray-500 block mb-1">Last Login</span>
                    <span className="font-[500]">
                        {user?.last_login_date
                            ? new Date(user.last_login_date).toLocaleString()
                            : 'N/A'}
                    </span>
                </div>
            </div>

            <div className="pt-6">
                <h4 className="text-[16px] font-[600] mb-3 flex items-center gap-2">
                    <MdOutlineLocationOn /> Saved Addresses
                </h4>

                {loadingAddresses ? (
                    <p className="text-[13px] text-gray-500">Loading addresses...</p>
                ) : addresses?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {addresses.map((addr, index) => (
                            <div
                                key={addr?._id || index}
                                className="p-3 rounded-md bg-[#f9fafb] border border-gray-200 text-[13px]"
                            >
                                <span className="inline-block text-[11px] font-[600] uppercase px-2 py-0.5 rounded bg-gray-200 text-gray-700 mb-2">
                                    {addr?.addressType || 'Address'}
                                </span>
                                <p className="font-[500]">{addr?.address_line1}</p>
                                {addr?.landmark && (
                                    <p className="text-gray-600">Landmark: {addr.landmark}</p>
                                )}
                                <p className="text-gray-600">
                                    {[addr?.city, addr?.state, addr?.country]
                                        .filter(Boolean)
                                        .join(', ')}{' '}
                                    {addr?.pincode ? `- ${addr.pincode}` : ''}
                                </p>
                                {addr?.mobile && (
                                    <p className="text-gray-600 mt-1">Phone: +{addr.mobile}</p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[13px] text-gray-500">No saved addresses found.</p>
                )}
            </div>
        </div>
    );
};

export default UserProfile;
