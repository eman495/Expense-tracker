import { useState } from 'react'
import { Outlet } from 'react-router-dom';
import { styles} from '../assets/dummyStyles';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = ({onLogout, user, setUser}) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return (
    <div className={styles.layout.root}>
        <Navbar user  = {user} onLogout={onLogout}/>
        <Sidebar user  = {user}
         isCollapsed={sidebarCollapsed} 
         setIsCollapsed={setSidebarCollapsed}
         onLogout={onLogout}/>
        <main className={styles.layout.mainContainer(sidebarCollapsed)}>
          <Outlet context={{ user, setUser }} />
        </main>
    </div>
  );
};

export default Layout
