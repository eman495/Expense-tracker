import { useEffect, useRef, useState } from 'react'
import { navbarStyles } from '../assets/dummyStyles.js';
import img1 from '../assets/logo.png';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../utils/api';

const Navbar = ({user: propUser, onLogout}) => {
    const navigate = useNavigate();
    const menueRef = useRef();
    const[menueOpen, setMenueOpen]= useState(false); 
    const [fallbackUser, setFallbackUser] = useState(null);
    const user = propUser || fallbackUser || {
        name : "",
        email:"",
    };
    //To fetch user data from server (only needed if no user was passed down)
    useEffect(()=>{ 
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem("token");
                if(!token) return;
                
                const response = await axios.get(`${BASE_URL}/user/me`,{
                    headers : {Authorization: `Bearer ${token}`},
                });
                const userData = response.data.user || response.data;
                setFallbackUser(userData);
            } 
            catch (error) {
                console.error("Failed to load the profile", error);     
            }   
        };
        if(!propUser){
            fetchUserData();
        }
    },[propUser]);
     const toggleMenue = () => setMenueOpen((prev)=> !prev);
     const handleLogout = ()=>{
        setMenueOpen(false);
        localStorage.removeItem("token");
        onLogout?.();
        navigate("/login");
     };

     //Close the toggle menue if click outside the box
    //   useEffect(() => {
    // const handleClickOutside = (e) => {
    //   if (menuRef.current && !menuRef.current.contains(e.target)) {
    //     setMenuOpen(false);
    //   }
    useEffect(() => {
  const handleClickOutside = (e) => {
    if (menueRef.current && !menueRef.current.contains(e.target)) {
      setMenueOpen(false);
    }
  };

  
     
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  return (
    <header className={navbarStyles.header}>
        <div className={navbarStyles.container}>
            <div onClick={()=>navigate("/")}
            className={navbarStyles.logoContainer}
            >
                <div className={navbarStyles.logoImage} >
                    <img src={img1} alt='logo img'/>

                </div>
                <span className={navbarStyles.logoText}>Expense Tracker</span>
            </div>
            {/*If the User is Present*/}
            {user  && (
                < div className={navbarStyles.userContainer} ref={menueRef}>
                 <button onClick={toggleMenue} className={navbarStyles.userButton}>
                    <div className="relative">
                        <div className={navbarStyles.userAvatar}>
                            {user?.name?.[0]?.toUpperCase()||"U"}

                        </div>
                        <div className={navbarStyles.statusIndicator}></div>
                    </div>
                    <div className={navbarStyles.userTextContainer}>
                        <p className={navbarStyles.userName}>{user?.name || "User"}</p>
                        <p className={navbarStyles.userEmail}>
                            {user?.email || "user@expenseTracker.com"} </p>

                    </div>
                    <ChevronDown className={navbarStyles.chevronIcon(menueOpen)} />
                 </button>
                 {/*DropDown menue*/}
                 {menueOpen  && (
                    <div className={navbarStyles.dropdownMenu}>
                        <div className={navbarStyles.dropdownHeader} >
                            <div className="flex items-centre gap-3">
                                <div className={navbarStyles.dropdownAvatar} >
                                    {user?.name?.[0]?.toUpperCase()|| "U"}

                                </div>
                                <div>
                                    <div className={navbarStyles.dropdownName}>
                                         {user?.name || "User"}
                                    </div>
                                    <div className={navbarStyles.dropdownEmail}>
                                        {user?.email || "user@expenseTracker.com"}

                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className={navbarStyles.menuItemContainer}>
                            <button onClick={() =>{
                                setMenueOpen(false);
                                navigate("/profile");
                            }} className={navbarStyles.menuItem}>
                                 <User className="w-4 h-4"/> 
                                <span>My Profile</span>

                            </button>

                        </div>
                        <div className={navbarStyles.menuItemBorder}>
                            <button onClick={handleLogout} className={navbarStyles.logoutButton}>
                                <LogOut className='w-4 h-4'/>
                                <span>Log Out</span>

                            </button>

                        </div>
                    </div>
                 )} 
                 



                </div>
            )}
                

            
        </div>

    </header>
  )
}

export default Navbar
