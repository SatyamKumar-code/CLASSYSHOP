import React, { useContext, useState } from 'react'
import Button from '@mui/material/Button';
import { FaAngleDown, FaAngleUp } from 'react-icons/fa';
import SearchBox from '../../Components/SearchBox';
import { useEffect } from 'react';
import { editData, fetchDataFromApi } from '../../utils/api';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { MyContext } from '../../App';
import { Pagination } from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import useHandoffState from '../../Components/Skeleton/useHandoffState';

const Orders = () => {

  const [isOpenOrderdProduct, setIsOpenOrderdProduct] = useState(null);
  const [orders, setOrders] = useState({});
  const [orderStatus, setOrderStatus] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [pageOrder, setPageOrder] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [totalOrdersData, setTotalOrdersData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const context = useContext(MyContext);
  const isHandingOff = useHandoffState(isLoading);

  const isShowOrderdProduct = (index) => {
    if (isOpenOrderdProduct === index) {
      setIsOpenOrderdProduct(null);
    } else {
      setIsOpenOrderdProduct(index);
    }
  };

  const handleChange = (event, id) => {
    const newStatus = event.target.value;
    setUpdatingOrderId(id);
    const obj = {
      id: id,
      order_status: newStatus
    };
    editData(`/api/order/order-status/${id}`, obj).then((res) => {
      if (res?.data?.error === false) {
        context?.alertBox("Success", res?.data?.message);
        // Always fetch fresh data from server after update
        if (searchQuery !== "") {
          fetchDataFromApi(`/api/order/order-lists?limit=10000`).then((allRes) => {
            setUpdatingOrderId(null);
            if (allRes?.error === false) {
              setTotalOrdersData(allRes);
              const filteredOrders = allRes?.data?.filter((order) => 
                order?._id?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                order?.userId?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                order?.userId?.email?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                order?.delivery_address?.address_line1?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                order?.order_status?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                String(order?.delivery_address?.mobile)?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                order?.createdAt?.toLowerCase()?.includes(searchQuery)
              );
              setOrders({
                ...allRes,
                data: filteredOrders,
                totalResults: filteredOrders?.length
              });
            }
          });
        } else {
          fetchDataFromApi(`/api/order/order-lists?page=${pageOrder}&limit=5`).then((res2) => {
            setUpdatingOrderId(null);
            if (res2?.error === false) {
              setOrders(res2);
            }
          });
        }
      } else {
        setUpdatingOrderId(null);
      }
    });
  };

  // Initial load - fetch all orders for search functionality
  useEffect(() => {
    fetchDataFromApi(`/api/order/order-lists?limit=10000`).then((res) => {
      if (res?.error === false) {
        setTotalOrdersData(res)
      }
    })
  }, [orderStatus])

  // Fetch paginated orders when not searching
  useEffect(() => {
    if(searchQuery === "") {
      setIsLoading(true);
      fetchDataFromApi(`/api/order/order-lists?page=${pageOrder}&limit=5`).then((res) => {
        if (res?.error === false) {
          setOrders(res)
        }
        setIsLoading(false);
      }).catch(() => {
        setIsLoading(false);
      })
    }
  }, [pageOrder, searchQuery, orderStatus])

  useEffect(() => {
    if(searchQuery !== ""){
      const filteredOrders = totalOrdersData?.data?.filter((order) => 
        order?._id?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        order?.userId?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        order?.userId?.email?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        order?.delivery_address?.address_line1?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        order?.order_status?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        String(order?.delivery_address?.mobile)?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        order?.createdAt?.toLowerCase()?.includes(searchQuery)
      );
      setOrders({
        ...totalOrdersData,
        data: filteredOrders,
        totalResults: filteredOrders?.length
      });
    }
  },[searchQuery, totalOrdersData])

  useEffect(() => {
    if(searchQuery !== ""){
      setPageOrder(1);
    }
  },[searchQuery])


  return (
    <div className='card my-2 md:mt-4 shadow-md sm:rounded-lg bg-white'>
        <div className='grid grid-col-1 lg:grid-cols-2 px-5 py-5 flex-col sm:flex-row'>
          <h2 className='text-[18px] font-semibold text-left mb-2 lg:mb-0'>Recent Orders</h2>
          <div className='ml-auto w-full md:w-[45%]'>
            <SearchBox 
              serchQuery={searchQuery}
              setSearchQuery={setSearchQuery} 
              setPageOrdr={() => setPageOrder(1)} 
            />
          </div>
        </div>

      <div className="relative overflow-x-auto mt-5">
        <table className="w-full text-sm text-left rtl:text-right text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">
                &nbsp;
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Order Id
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                paymant Id
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Name
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Phone Number
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Address
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Pincode
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Total Amount
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Email
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                User Id
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Order status
              </th>
              <th scope="col" className="px-6 py-3 whitespace-nowrap">
                Date
              </th>
            </tr>
          </thead>
          <tbody className={isHandingOff ? 'handoff-table-active' : ''}>

          {
            isLoading ? (
              [...Array(5)].map((_, idx) => (
                <tr key={idx} className="bg-white border-b">
                  <td className="px-6 py-4"><Skeleton variant="circular" width={35} height={35} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={140} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={120} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={100} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={95} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={200} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={65} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={80} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={150} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={120} height={20} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="rounded" width={100} height={32} animation="wave" /></td>
                  <td className="px-6 py-4"><Skeleton variant="text" width={90} height={20} animation="wave" /></td>
                </tr>
              ))
            ) : orders?.data?.length !== 0 && (searchQuery !== "" 
              ? orders?.data?.slice(
                  (pageOrder - 1) * 5,
                  (pageOrder - 1) * 5 + 5
                )
              : orders?.data
            )?.map((order, index) => {
                return (
                  <>
                    <tr className="bg-white border-b">
                      <td className="px-6 py-4 font-medium">
                        <Button className='toggle-squash-btn' style={{ width: 35, height: 35, minWidth: 35, background: '#f1f1f1', borderRadius: '9999px' }}
                          onClick={() => isShowOrderdProduct(index)}>
                          {
                            isOpenOrderdProduct === index ? <FaAngleUp className='text-[16px] text-[rgba(0,0,0,0.7)]' /> : <FaAngleDown className='text-[16px] text-[rgba(0,0,0,0.7)]' />
                          }
                        </Button>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        <span className='text-primary'>{order?._id}</span>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        <span className='text-primary'>{order?.paymentId ? order?.paymentId : 'CASH ON DELIVERY'}</span>
                      </td>
                      <td className="px-6 py-4 font-medium whitespace-nowrap">{order?.userId?.name}</td>
                      <td className="px-6 py-4 font-medium">{order?.delivery_address?.mobile}</td>
                      <td className="px-6 py-4 font-medium">
                        <span className='block w-100'>
                          {order?.delivery_address?.address_line1 + " " +
                            order?.delivery_address?.city + " " +
                            order?.delivery_address?.landmark + " " +
                            order?.delivery_address?.state + " " +
                            order?.delivery_address?.country
                          }
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium">{order?.delivery_address?.pincode}</td>
                      <td className="px-6 py-4 font-medium">{order?.totalAmt?.toLocaleString('en-US', { style: 'currency', currency: 'INR' })}</td>
                      <td className="px-6 py-4 font-medium">{order?.userId?.email}</td>
                      <td className="px-6 py-4 font-medium">
                        <span className='text-primary'>{order?.userId?._id}</span>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        <Select
                          labelId="demo-simple-select-label"
                          id="demo-simple-select"
                          value={order?.order_status || ''}
                          label="Status"
                          size='small'
                          style={{ zoom: '80%'}}
                          className='w-full'
                          onChange={(e) => handleChange(e, order?._id)}
                          disabled={updatingOrderId === order?._id}
                        >
                          {/* Only show current status and allowed next statuses */}
                          <MenuItem value={order?.order_status}>
                            {order?.order_status?.charAt(0).toUpperCase() + order?.order_status?.slice(1)}
                          </MenuItem>
                          {(() => {
                            // Determine allowed next statuses based on backend logic
                            const curr = order?.order_status;
                            const payStatus = order?.payment_status || order?.paymentId || '';
                            let allowedNext = [];
                            if (curr === 'pending') {
                              allowedNext = ['confirm', 'cancelled'];
                            } else if (curr === 'confirm') {
                              allowedNext = ['shipped', 'cancelled'];
                            } else if (curr === 'shipped') {
                              allowedNext = ['delivered', 'cancelled'];
                            } else if (curr === 'delivered') {
                              if (payStatus === 'completed') allowedNext = ['refund'];
                              else if (payStatus === 'CASH ON DELIVERY') allowedNext = [];
                            } else if (curr === 'cancelled') {
                              if (payStatus === 'completed') allowedNext = ['refund'];
                              else allowedNext = [];
                            }
                            return allowedNext.map(status => (
                              <MenuItem key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </MenuItem>
                            ));
                          })()}
                        </Select>
                      </td>
                      <td className="px-6 py-4 font-medium whitespace-nowrap">{order?.createdAt?.split("T")[0]}</td>

                    </tr>

                    {
                      isOpenOrderdProduct === index && (
                        <tr>
                          <td className='pl-20' colSpan="6">
                            <div className="relative overflow-x-auto">
                              <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                  <tr>

                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Product Id
                                    </th>
                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Product Title
                                    </th>
                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Image
                                    </th>
                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Quantity
                                    </th>
                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Price
                                    </th>
                                    <th scope="col" className="px-6 py-3 whitespace-nowrap">
                                      Sub Total
                                    </th>

                                  </tr>
                                </thead>
                                <tbody>
                                  {
                                    order?.products?.length !== 0 && order?.products?.map((item, index) => {
                                      return (
                                        <tr className="bg-white border-b">
                                          <td className="px-6 py-4 font-medium">
                                            <span className='text-gray-600'>{item?._id}</span>
                                          </td>
                                          <td className="px-6 py-4 font-medium">
                                            <div className='w-50'>
                                              {item?.productTitle?.length > 40 ? item?.productTitle?.slice(0, 40) + "..." : item?.productTitle}
                                            </div>
                                          </td>
                                          <td className="px-6 py-4 font-medium">
                                            <img src={item?.image}
                                              className='w-10 h-10 object-cover rounded-md' />
                                          </td>
                                          <td className="px-6 py-4 font-medium">{item?.quantity}</td>
                                          <td className="px-6 py-4 font-medium">{item?.price?.toLocaleString('en-US', { style: 'currency', currency: 'INR' })}</td>
                                          <td className="px-6 py-4 font-medium">{item?.subTotal?.toLocaleString('en-US', { style: 'currency', currency: 'INR' })}</td>


                                        </tr>
                                      )
                                    })
                                  }


                                  <tr>
                                    <td className='bg-[#f1f1f1]' colSpan="12">

                                    </td>
                                  </tr>


                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )
                    }
                  </>
                )
              })
            }
          </tbody>
        </table>
      </div>

      {
        (searchQuery !== "" ? Math.ceil(orders?.data?.length / 5) : orders?.totalPages) > 1 &&
        <div className='flex items-center justify-center mt-3 pb-3 paginationSmall'>
          <Pagination
            showFirstButton showLastButton
            count={searchQuery !== "" ? Math.ceil(orders?.data?.length / 5) : orders?.totalPages}
            page={pageOrder}
            onChange={(e, value) => setPageOrder(value)}
          />
        </div>
      }

      </div>
  )
}

export default Orders;