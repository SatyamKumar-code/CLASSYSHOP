import Button from '@mui/material/Button'
import React, { useContext, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { MdOutlineFilterAlt } from 'react-icons/md'
import { MyContext } from '../../../App'
import { useLocation } from 'react-router-dom'
import LiquidIcon from '../../LiquidIcon'
import useWishlistPulse from '../../LiquidHeart/useWishlistPulse'

const MobileNav = () => {

  const context = useContext(MyContext);

  const location = useLocation();
  const justLiked = useWishlistPulse(context?.myListData?.length ?? 0);

    useEffect(() => {
        if (location.pathname === "/products") {
            context?.setIsFilterBtnShow(true);
        } else {
            context?.setIsFilterBtnShow(false);
        } 
        if (location.pathname === "/search") {
            context?.setOpenSearchPanel(true);
        }else {
            context?.setOpenSearchPanel(false);
        }
 
    }, [location]);

    const openFilters = () => {
        context?.setOpenFilter(true);
    }
  return (
    <div className='mobileNav bg-white p-1 px-3 w-full flex items-center justify-between fixed bottom-0 left-0 gap-0 border-t border-gray-300 lg:hidden z-51'>
        <NavLink to="/" className={({ isActive }) => "nav-link"}>
            {({ isActive }) => (
                <Button className={`flex-col w-10! min-w-10! capitalize! ${isActive ? 'text-[#ff5252]!' : 'text-gray-700!'}`}>
                    <LiquidIcon name="home" filled={isActive} size={19} />
                    <span className='text-[12px]'>Home</span>
                </Button>
            )}
        </NavLink>

        {
            context?.isFilterBtnShow === true && 
            <Button className={`flex-col w-10! h-10! min-w-10! capitalize! text-gray-700! bg-primary rounded-full!`}
                onClick={openFilters}
            >
                <MdOutlineFilterAlt size={18} className='text-white' />
            </Button>
        }

        <Button className={`flex-col w-10! min-w-10! capitalize! ${context?.openSearchPanel ? 'text-[#ff5252]!' : 'text-gray-700!'}`}
            onClick={() => context?.setOpenSearchPanel(!context?.openSearchPanel)}
        >
            <LiquidIcon name="search" filled={context?.openSearchPanel === true} size={19} />
            <span className='text-[12px]'>Search</span>
        </Button>

        <NavLink to="/my-list" className={({ isActive }) => "nav-link"}>
            {({ isActive }) => (
                <Button className={`flex-col w-10! min-w-10! capitalize! ${isActive ? 'text-[#ff5252]!' : 'text-gray-700!'}`}>
                    <LiquidIcon name="heart" filled={isActive || justLiked} size={19} />
                    <span className='text-[12px]'>Wishlists</span>
                </Button>
            )}
        </NavLink>

        <NavLink to="/my-orders" className={({ isActive }) => "nav-link"}>
            {({ isActive }) => (
                <Button className={`flex-col w-10! min-w-10! capitalize! ${isActive ? 'text-[#ff5252]!' : 'text-gray-700!'}`}>
                    <LiquidIcon name="orders" filled={isActive} size={19} />
                    <span className='text-[12px]'>Orders</span>
                </Button>
            )}
        </NavLink>

        <NavLink to="/my-account" className={({ isActive }) => "nav-link"}>
            {({ isActive }) => (
                <Button className={`flex-col w-10! min-w-10! capitalize! ${isActive ? 'text-[#ff5252]!' : 'text-gray-700!'}`}>
                    <LiquidIcon name="user" filled={isActive} size={19} />
                    <span className='text-[12px]'>Account</span>
                </Button>
            )}
        </NavLink>

    </div >
  )
}

export default MobileNav
