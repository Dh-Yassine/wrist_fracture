import { Outlet } from 'react-router-dom';
import CustomCursor from './CustomCursor';
import Navbar from './Navbar';

export default function AppShell() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <Outlet />
    </>
  );
}
