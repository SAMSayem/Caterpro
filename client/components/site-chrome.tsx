"use client";
import {usePathname} from 'next/navigation';
import {SiteNav} from '@/components/site-nav';
import {SiteFooter} from '@/components/site-footer';
export function SiteChrome({children}:{children:React.ReactNode}){const path=usePathname();const dashboard=path.startsWith('/dashboard');return <>{!dashboard&&<SiteNav/>}{children}{!dashboard&&<SiteFooter/>}</>;}
