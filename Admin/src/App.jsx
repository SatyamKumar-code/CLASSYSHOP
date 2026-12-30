import React, { useEffect, useState } from 'react'
import './App.css'
import './responsive.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Header from './Components/Header'
import Sidebar from './Components/Sidebar'
import Dashboard from './Pages/Dashboard'
import { createContext } from 'react'
import Login from './Pages/Login'
import SignUp from './Pages/SignUp'
import Products from './Pages/Products'




import HomeSliderBanners from './Pages/HomeSliderBanners'
import CategoryList from './Pages/Categegory'
import SubCategoryList from './Pages/Categegory/subCatList'
import Users from './Pages/Users'
import UserProfile from './Pages/Users/userProfile'
import Orders from './Pages/Orders'
import ForgotPassword from './Pages/ForgotPassword'
import VerifyAccount from './Pages/VerifyAccount'
import ChangePassword from './Pages/ChangePassword'
import { fetchDataFromApi } from './utils/api'
import toast, { Toaster } from 'react-hot-toast';
import Profile from './Pages/Profile'
import ProductDetails from './Pages/Products/productDetails'
import AddRAMS from './Pages/Products/addRAMS'
import AddSIZE from './Pages/Products/addSIZES'
import AddWEIGHT from './Pages/Products/addWEIGHT'
import BannerV1List from './Pages/Banners/bannerV1List'
import { BlogList } from './Pages/Blog'
import ProtectedRoute from './Components/ProtectedRoute'
import BannerV2List from './Pages/Banners/bannerV2List'
import useMagneticButtons from './utils/useMagneticButtons'




const MyContext = createContext();


function App() {
  useMagneticButtons();

  const [isSidebarOpen, setisSidebarOpen] = useState(true);
  const [isLogin, setIsLogin] = useState(false);
  const [userData, setUserData] = useState(null);
  const [address, setAddress] = useState([]);
  const [catData, setCatData] = useState([]);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarWidth, setSidebarWidth] = useState(18);

  const [isOpenFullScreenPanel, setIsOpenFullScreenPanel] = useState({
    open: false,
    Modal: '',
    id: ""
  });

  useEffect(() => {
    if(windowWidth < 922) {
      setisSidebarOpen(false);
      setSidebarWidth(100);
    }else {
      setSidebarWidth(18);
    }
  },[windowWidth])


  useEffect(() => {
    const token = localStorage.getItem("accesstoken");

    if (token !== undefined && token !== null && token !== "") {
      setIsLogin(true);

      fetchDataFromApi(`/api/user/user-details`).then((res) => {
        setUserData(res.data);
        if (res?.response?.data?.error === true) {
          if (res?.response?.data?.message === "You have not login") {
            localStorage.removeItem("accesstoken");
            localStorage.removeItem("refreshtoken");

            alertBox("error", "Session expired. Please login again.");

            window.location.href = '/login';

            setIsLogin(false);

          }
        }
      })

    } else {
      setIsLogin(false);
    }
  }, [isLogin]);

  useEffect(() => {
    getCat();

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    }
  }, []) // ← Now runs only once on mount

  const getCat = () => {
    fetchDataFromApi("/api/category").then((res) => {
      setCatData(res?.categories);
    })
  }

  const alertBox = (type, msg) => {
    if (type === "Success") {
      toast.success(msg)
    }
    if (type === "error") {
      toast.error(msg);
    }
  }



  const router = createBrowserRouter([
    {
      path: '/',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'> 
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? windowWidth < 922 ? `w-[${sidebarWidth/1.5}%]`: `w-[${sidebarWidth}%]`  : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${ isSidebarOpen === true && windowWidth < 922 && 'w-[100%]'} ${isSidebarOpen === false ? 'w-[100%]' : `w-[${100 - sidebarWidth}%]`} transition-all duration-300`}>
                <Dashboard />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },

    {
      path: '/login',
      exaxt: true,
      element: (
        <>
          <Login />
        </>
      ),
    },

    {
      path: '/sign-up',
      exaxt: true,
      element: (
        <>
          <SignUp />
        </>
      ),
    },

    {
      path: '/forgot-password',
      exaxt: true,
      element: (
        <>
          <ForgotPassword />
        </>
      ),
    },

    {
      path: '/verify-account',
      exaxt: true,
      element: (
        <>
          <VerifyAccount />
        </>
      ),
    },
    {
      path: '/change-password',
      exaxt: true,
      element: (
        <>
          <ChangePassword />
        </>
      ),
    },

    {
      path: '/products',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <Products />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },

    {
      path: '/homeSlider/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <HomeSliderBanners />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },

    {
      path: '/category/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <CategoryList />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },

    {
      path: '/subCategory/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <SubCategoryList />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/users',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <Users />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/user-profile',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <UserProfile />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/orders',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <Orders />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/profile',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <Profile />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/product/:id',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <ProductDetails />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/product/addRams',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <AddRAMS />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/product/addSizes',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <AddSIZE />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/product/addWeights',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <AddWEIGHT />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/bannerV1/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <BannerV1List />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/bannerV2/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <BannerV2List />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
    {
      path: '/blog/list',
      exaxt: true,
      element: (
        <ProtectedRoute>
          <section className='main'>
            <Header />
            <div className='contentMain flex'>
              <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen === true ? 'w-[18%]' : 'w-[0%] opacity-0'} transition-all duration-300`}>
                <Sidebar />
              </div>
              <div className={`contentRight py-4 px-5 ${isSidebarOpen === false ? 'w-[100%]' : 'w-[82%]'} transition-all duration-300`}>
                <BlogList />
              </div>
            </div>
          </section>
        </ProtectedRoute>
      ),
    },
  ])

  const value = {
    isSidebarOpen,
    setisSidebarOpen,
    isLogin,
    setIsLogin,
    isOpenFullScreenPanel,
    setIsOpenFullScreenPanel,
    alertBox,
    userData,
    setUserData,
    setAddress,
    address,
    catData,
    setCatData,
    getCat,
    windowWidth,
    setSidebarWidth,
    sidebarWidth
  };

  return (
    <>
      <MyContext.Provider value={value}>
        <RouterProvider router={router} />

        <Toaster />

        

      </MyContext.Provider>
    </>
  )
}

export default App;
export { MyContext };