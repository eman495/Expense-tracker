import { useEffect, useRef, useState } from 'react'
import { sidebarStyles, cn } from '../assets/dummyStyles.js';
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Home, User, LogOut, Menu, X } from 'lucide-react';

const MENU_ITEMS = [
  { text: "Dashboard", path: "/", icon: <Home size={20} /> },
  { text: "Income", path: "/income", icon: <ArrowUp size={20} /> },
  { text: "Expenses", path: "/expense", icon: <ArrowDown size={20} /> },
  { text: "Profile", path: "/profile", icon: <User size={20} /> },
];

const Sidebar = ({ user, isCollapsed, setIsCollapsed, onLogout }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const sidebarRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHover, setActiveHover] = useState(null);

  const { name: username = "User", email = "user@example.com" } = user || {};
  const initial = username.charAt(0).toUpperCase();

  // prevent body scroll when mobile sidebar open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto" };
  }, [mobileOpen]);

  // click outside to close mobile sidebar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileOpen && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onLogout?.();
    navigate("/login");
  };

  const toggleSidebar = () => setIsCollapsed((c) => !c);

  const renderMenuItem = ({ text, path, icon }) => {
    const isActive = pathname === path;
    return (
      <motion.li key={text} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Link
          to={path}
          className={cn(
            sidebarStyles.menuItem.base,
            isActive ? sidebarStyles.menuItem.active : sidebarStyles.menuItem.inactive,
            isCollapsed ? sidebarStyles.menuItem.collapsed : sidebarStyles.menuItem.expanded
          )}
          onMouseEnter={() => setActiveHover(text)}
          onMouseLeave={() => setActiveHover(null)}
        >
          <span className={isActive ? sidebarStyles.menuIcon.active : sidebarStyles.menuIcon.inactive}>
            {icon}
          </span>
          {!isCollapsed && (
            <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              {text}
            </motion.span>
          )}
          {activeHover === text && !isActive && !isCollapsed && (
            <span className={sidebarStyles.activeIndicator}></span>
          )}
        </Link>
      </motion.li>
    );
  };

  return (
    <>
      {/* ---------- Desktop Sidebar ---------- */}
      <motion.div
        ref={sidebarRef}
        className={sidebarStyles.sidebarContainer.base}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1, width: isCollapsed ? 80 : 256 }}
        transition={{ type: "spring", damping: 25 }}
      >
        <div className={sidebarStyles.sidebarInner.base}>
          <button onClick={toggleSidebar} className={sidebarStyles.toggleButton.base}>
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: isCollapsed ? 0 : 180 }}
              transition={{ duration: 0.3 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points={isCollapsed ? "9 18 15 12 9 6" : "15 18 9 12 15 6"}></polyline>
              </svg>
            </motion.div>
          </button>

          {/* User Profile */}
          <div
            className={cn(
              sidebarStyles.userProfileContainer.base,
              isCollapsed
                ? sidebarStyles.userProfileContainer.collapsed
                : sidebarStyles.userProfileContainer.expanded
            )}
          >
            <div className="flex items-center gap-3">
              <div className={sidebarStyles.userInitials.base}>
                {initial}
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden">
                  <p className="font-semibold truncate">{username}</p>
                  <p className="text-xs text-gray-500 truncate">{email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Menu */}
          <ul className={cn(sidebarStyles.menuList.base, "flex-1")}>
            {MENU_ITEMS.map(renderMenuItem)}
          </ul>

          {/* Footer / Logout */}
          <div
            className={cn(
              sidebarStyles.footerContainer.base,
              isCollapsed ? sidebarStyles.footerContainer.collapsed : sidebarStyles.footerContainer.expanded
            )}
          >
            <button
              onClick={handleLogout}
              className={cn(
                sidebarStyles.logoutButton.base,
                isCollapsed ? sidebarStyles.logoutButton.collapsed : ""
              )}
            >
              <LogOut size={20} />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </motion.div>

      {/* ---------- Mobile Menu Button ---------- */}
      <button
        className={sidebarStyles.mobileMenuButton}
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={24} />
      </button>

      {/* ---------- Mobile Sidebar ---------- */}
      {mobileOpen && (
        <div className={sidebarStyles.mobileOverlay}>
          <div className={sidebarStyles.mobileBackdrop} onClick={() => setMobileOpen(false)} />
          <motion.div
            ref={sidebarRef}
            className={sidebarStyles.mobileSidebar.base}
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25 }}
          >
            <div className={sidebarStyles.mobileHeader}>
              <div className={sidebarStyles.mobileUserContainer}>
                <div className={sidebarStyles.userInitials.base}>{initial}</div>
                <div>
                  <p className="font-semibold truncate">{username}</p>
                  <p className="text-xs text-gray-500 truncate">{email}</p>
                </div>
              </div>
              <button className={sidebarStyles.mobileCloseButton} onClick={() => setMobileOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <ul className={sidebarStyles.mobileMenuList}>
              {MENU_ITEMS.map(({ text, path, icon }) => {
                const isActive = pathname === path;
                return (
                  <li key={text}>
                    <Link
                      to={path}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        sidebarStyles.mobileMenuItem.base,
                        isActive ? sidebarStyles.mobileMenuItem.active : sidebarStyles.mobileMenuItem.inactive
                      )}
                    >
                      {icon}
                      <span>{text}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={sidebarStyles.mobileFooter}>
              <button onClick={handleLogout} className={sidebarStyles.mobileLogoutButton}>
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  )
}

export default Sidebar
