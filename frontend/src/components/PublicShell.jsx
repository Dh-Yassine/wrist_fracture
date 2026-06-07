import { Outlet } from 'react-router-dom';
import CustomCursor from './CustomCursor';
import LanguageSwitcher from './LanguageSwitcher';

export default function PublicShell() {
  return (
    <>
      <CustomCursor />
      <LanguageSwitcher className="lang-switcher--fixed" />
      <Outlet />
    </>
  );
}
