import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Button from '@mui/material/Button';
import { RiMenu2Fill } from "react-icons/ri";
import { LiaAngleDownSolid } from "react-icons/lia";
import { Link, useLocation } from 'react-router-dom';
import { GoRocket } from "react-icons/go";
import CategoryPanel from './CategoryPanel';

import "../Navigation/style.css";
import { fetchDataFromApi } from '../../../utils/api';
import { MyContext } from '../../../App';
import MobileNav from './MobileNav';
import { cancelPillAnimation, glidePillElement } from '../../TabPillGlide/glidePill';


const Navigation = (props) => {

    const [isOpenCategoryPanel, setIsOpenCategoryPanel] = useState(false);
    const [catData, setCatData] = useState([]);
    // State for hover submenu logic only (pill follows click/active category, not hover)
    const [hoveredCatIdx, setHoveredCatIdx] = useState(null);
    const [hoveredSubCatIdx, setHoveredSubCatIdx] = useState(null);

    const navListRef = useRef(null);
    const navPillRef = useRef(null);
    const navItemRefs = useRef({});
    const hasPlacedPillRef = useRef(false);
    const lastActiveKeyRef = useRef(null);
    const lastListWidthRef = useRef(0);
    const prevPillRectRef = useRef(null);
    const pillTimerRef = useRef(null);

    const Context = useContext(MyContext);
    const location = useLocation();

    useEffect(() => {
        setIsOpenCategoryPanel(props?.isOpenCatPanel);
    },[props?.isOpenCatPanel]);

    useEffect(() => {
        setCatData(Context?.catData);
    }, [Context?.catData]);

    const searchParams = new URLSearchParams(location.search);
    const activeRouteCatId = searchParams.get('catId');
    const activeRouteSubCatId = searchParams.get('subCatId');
    const activeRouteThirdCatId = searchParams.get('thirdsubCatId');

    const activeTargetKey = location.pathname === '/'
        ? 'home'
        : location.pathname.startsWith('/products')
            ? (() => {
                const idx = catData?.findIndex((c) => {
                    if (activeRouteCatId && c?._id === activeRouteCatId) return true;
                    if (activeRouteSubCatId && c?.Children?.some((s) => s?._id === activeRouteSubCatId)) return true;
                    if (activeRouteThirdCatId && c?.Children?.some((s) => s?.Children?.some((t) => t?._id === activeRouteThirdCatId))) return true;
                    return false;
                });
                return idx >= 0 ? `cat-${idx}` : null;
            })()
            : null;

    const syncNavPill = useCallback((animate = true) => {
        glidePillElement({
            pill: navPillRef.current,
            targetEl: activeTargetKey ? navItemRefs.current[activeTargetKey] : null,
            prevRectRef: prevPillRectRef,
            timerRef: pillTimerRef,
            animate,
        });
    }, [activeTargetKey]);

    useEffect(() => {
        const timer = pillTimerRef;
        return () => cancelPillAnimation(timer);
    }, []);

    useLayoutEffect(() => {
        const targetEl = activeTargetKey ? navItemRefs.current[activeTargetKey] : null;
        if (!activeTargetKey || !targetEl) {
            if (lastActiveKeyRef.current !== null) {
                lastActiveKeyRef.current = null;
                syncNavPill(false);
            }
            return;
        }

        if (!hasPlacedPillRef.current) {
            hasPlacedPillRef.current = true;
            lastActiveKeyRef.current = activeTargetKey;
            syncNavPill(false);
            return;
        }

        if (lastActiveKeyRef.current !== activeTargetKey) {
            lastActiveKeyRef.current = activeTargetKey;
            syncNavPill(true);
            if (typeof window !== 'undefined' && window.innerWidth <= 922 && navListRef.current) {
                const list = navListRef.current;
                const targetLeft = targetEl.offsetLeft - (list.clientWidth - targetEl.offsetWidth) / 2;
                list.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
            }
        }
    }, [syncNavPill, activeTargetKey, catData?.length]);

    useEffect(() => {
        const list = navListRef.current;
        const targetEl = activeTargetKey ? navItemRefs.current[activeTargetKey] : null;
        if (!list || typeof ResizeObserver === 'undefined') return;
        lastListWidthRef.current = list.clientWidth;
        let lastTargetWidth = targetEl?.offsetWidth || 0;

        const observer = new ResizeObserver(() => {
            if (Array.isArray(pillTimerRef.current) || pillTimerRef.current) return;
            const currTargetWidth = targetEl?.offsetWidth || 0;
            if (list.clientWidth !== lastListWidthRef.current || currTargetWidth !== lastTargetWidth) {
                lastListWidthRef.current = list.clientWidth;
                lastTargetWidth = currTargetWidth;
                syncNavPill(false);
            }
        });
        observer.observe(list);
        if (targetEl) observer.observe(targetEl);

        let cancelled = false;
        if (document?.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (!cancelled && !pillTimerRef.current) {
                    syncNavPill(false);
                }
            });
        }

        return () => {
            cancelled = true;
            observer.disconnect();
        };
    }, [syncNavPill, activeTargetKey]);
    
    const openCategoryPanel = () => {
        setIsOpenCategoryPanel(true);
    }

    return (
        <>
            <nav className='navigation'>
                <div className='container flex items-center justify-start lg:justify-end gap-8'>
                    {
                        Context?.windowWidth > 922 &&
                        <div className='col_1 w-[20%]'>
                        <Button className='!text-black gap-2 w-full' onClick={openCategoryPanel}><RiMenu2Fill className='text-[18px]' /> Shop By Categories<LiaAngleDownSolid className='text-[13px] ml-auto font-bold' /></Button>
                    </div>
                    }
                    <div className='col_2 w-full lg:w-[60%] min-w-0'>
                        <ul ref={navListRef} className='flex items-center gap-2 nav relative py-1.5'>
                            <span ref={navPillRef} className='nav-pill-glider' aria-hidden='true' />
                            <li
                                className='list-none relative z-1 shrink-0'
                                ref={(el) => {
                                    if (el) navItemRefs.current['home'] = el;
                                    else delete navItemRefs.current['home'];
                                }}
                            >
                                <Link to={"/"} className='text-[14px] font-[500]'>
                                    <Button className={`transition !font-[500] !rounded-full !px-3.5 !py-1.5 !min-w-fit ${activeTargetKey === 'home' ? 'nav-tab-active !text-white' : '!text-[rgba(0,0,0,0.8)] hover:!text-[#ff5252]'}`}>Home</Button>
                                </Link>
                            </li>

                            {
                                catData?.length !== 0 && catData?.map((cat, index) => {
                                    const itemKey = `cat-${index}`;
                                    const isActive = activeTargetKey === itemKey;
                                    return (
                                        <li
                                            className={`list-none relative shrink-0 ${hoveredCatIdx === index ? 'z-50' : 'z-1'}`}
                                            key={index}
                                            ref={(el) => {
                                                if (el) navItemRefs.current[itemKey] = el;
                                                else delete navItemRefs.current[itemKey];
                                            }}
                                            onMouseEnter={() => { setHoveredCatIdx(index); setHoveredSubCatIdx(null); }}
                                            onMouseLeave={() => { setHoveredCatIdx(null); setHoveredSubCatIdx(null); }}
                                        >
                                            <Link to={`/products?catId=${cat?._id}`} className='text-[14px] font-[500]'>
                                                <Button className={`transition !font-[500] !rounded-full !px-3.5 !py-1.5 !min-w-fit ${isActive ? 'nav-tab-active !text-white' : '!text-[rgba(0,0,0,0.8)] hover:!text-[#ff5252]'}`}>{cat?.name}</Button>
                                            </Link>

                                            {
                                                cat?.Children?.length !== 0 && hoveredCatIdx === index &&
                                                <div className='submenu origin-submenu-down absolute top-[100%] left-[0%] min-w-[150px] bg-white shadow-md z-[1000] rounded-b-lg'>
                                                    <ul>
                                                        {
                                                            cat?.Children?.map((subCat, index_) => {
                                                                return (
                                                                    <li
                                                                        className='list-none w-full relative'
                                                                        key={index_}
                                                                        onMouseEnter={() => setHoveredSubCatIdx(index_)}
                                                                        onMouseLeave={() => setHoveredSubCatIdx(null)}
                                                                    >
                                                                        <Link to={`/products?subCatId=${subCat?._id}`} className='w-full block'>
                                                                            <Button className=' !text-[rgba(0,0,0,0.8)] w-full !text-left !justify-start !rounded-none'>{subCat?.name}</Button>
                                                                        </Link>
                                                                        {
                                                                            subCat?.Children?.length !== 0 && hoveredSubCatIdx === index_ &&
                                                                            <div className='submenu origin-submenu-side absolute top-[0%] left-[100%] min-w-[150px] bg-white shadow-md z-[1000] rounded-lg'>
                                                                                <ul>
                                                                                    {
                                                                                        subCat?.Children?.map((thirdLavelCat, index__) => {
                                                                                            return (
                                                                                                <li className='list-none w-full' key={index__}>
                                                                                                    <Link to={`/products?thirdsubCatId=${thirdLavelCat?._id}`} className='w-full block'>
                                                                                                        <Button className='!text-[rgba(0,0,0,0.8)] w-full !text-left !justify-start !rounded-none'>{thirdLavelCat?.name}</Button>
                                                                                                    </Link>
                                                                                                </li>
                                                                                            )
                                                                                        })
                                                                                    }
                                                                                </ul>
                                                                            </div>
                                                                        }
                                                                    </li>
                                                                )
                                                            })
                                                        }
                                                    </ul>
                                                </div>
                                            }
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    </div>

                    <div className='col_3 w-[20%] hidden lg:block'>
                        <p className='text-[14px] font-[500] flex items-center gap-3 mb-0 mt-0'><GoRocket /> Free International Delivery</p>
                    </div>
                </div>
            </nav>

            {/* Category Panel Component */}
            {
                catData?.length !== 0 &&
                <CategoryPanel 
                    isOpenCategoryPanel={isOpenCategoryPanel} 
                    setIsOpenCategoryPanel={setIsOpenCategoryPanel} 
                    propsSetIsOpenCatPanel={props?.setIsOpenCatPanel}
                    data={catData}
                />
            }

            {
                Context?.windowWidth < 922 && <MobileNav />
            }
        </>
    )
}

export default Navigation;