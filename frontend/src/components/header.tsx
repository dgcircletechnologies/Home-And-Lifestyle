'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronRight, Ellipsis, Grid2X2, LogOut, Menu, Search, ShoppingBag, Heart, X } from 'lucide-react';
import { useAuth } from '../features/auth/provider';
import { useCart } from '../features/cart/cart-provider';
import { useWishlist } from '../features/wishlist/wishlist-provider';
import { useStoreConfig } from '../features/store/use-store-config';
import { catalog, categoryHref, uniqueCategoryRows, type StoreCategory } from '../features/store/catalog';
import { Avatar } from './avatar';
import { DrawerAmbientAccents, NavbarAmbientAccents } from './storefront-ambient-backdrop';
import { StoreSearchOverlay } from './store-search-overlay';

export const CATEGORY_NAV_THEMES = {
  espresso: { bg: '#25221F', text: '#F4EFE6', activeText: '#D5BCA1', border: '#3A342E' },
  beige: { bg: '#E5D6C4', text: '#25221F', activeText: '#8B5E3C', border: '#D5BCA1' },
  caramel: { bg: '#6B4A32', text: '#FAF6F1', activeText: '#E5D6C4', border: '#5A3B24' },
  sage: { bg: '#5E7157', text: '#FAF6F1', activeText: '#E5D6C4', border: '#4D5E47' },
  espressoCaramelGradient: { bg: 'linear-gradient(120deg, #8B5E3C 0%, #5A3B24 50%, #25221F 100%)', text: '#FAF6F1', activeText: '#E5D6C4', border: 'rgb(58 40 26 / 60%)' },
  primaryHoverGradient: { bg: 'linear-gradient(120deg, #D9533F 0%, #C44736 55%, #A33A2C 100%)', text: '#FAF6F1', activeText: '#FFFFFF', border: 'rgb(140 46 34 / 65%)' },
  espressoUmber: { bg: '#4C341E', text: '#FAF6F1', activeText: '#E5D6C4', border: '#3A2716' },
  champagneSand: { bg: '#E0D2AA', text: '#25221F', activeText: '#6B4A32', border: '#C9B789' },
  storeSand: { bg: '#D5BCA1', text: '#25221F', activeText: '#6B4A32', border: '#C6A989' },
} as const;

export const CATEGORY_NAV_THEME = CATEGORY_NAV_THEMES.espressoUmber;

const hiddenOn = ['/check-email','/activate'];
function shouldShowCategoryNavbar(pathname:string):boolean {
  const path=pathname.replace(/\/+$/,'')||'/';
  return path==='/'||path==='/shop'||path==='/categories'||path.startsWith('/categories/')||path==='/new-arrivals'||path.startsWith('/products/')||path==='/cart'||path==='/wishlist';
}
function categoryNavLabel(category:StoreCategory, roots:StoreCategory[]) {
  const peers=roots.filter(item=>item.name.trim().toLocaleLowerCase()===category.name.trim().toLocaleLowerCase());
  if(peers.length<2)return category.name;
  const canonical=peers.find(item=>item.slug===item.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))??peers.find(item=>item.primaryImage?.url??item.image?.url)??peers[0];
  if(category.id===canonical.id)return category.name;
  const canonicalWords=new Set(canonical.slug.split('-'));
  const suffix=category.slug.split('-').filter(word=>!canonicalWords.has(word)).join(' ')||category.slug;
  return `${category.name} · ${suffix.replace(/\b\w/g,letter=>letter.toUpperCase())}`;
}
function CategoryStripVisual({category,more=false}:{category?:StoreCategory;more?:boolean}) {
  const image = category?.primaryImage?.url ?? category?.image?.url;
  return <span className="store-category-strip-visual" aria-hidden="true">
    {image ? <img src={image} alt="" loading="lazy" /> : more ? <Ellipsis size={22} /> : <Grid2X2 size={20} />}
  </span>;
}
export function Header() {
  const pathname = usePathname(), params = useSearchParams(), router = useRouter(), auth = useAuth(), cart = useCart(), wishlist = useWishlist(), store = useStoreConfig();
  const showCategoryNavbar=shouldShowCategoryNavbar(pathname);
  const [categories,setCategories]=useState<StoreCategory[]>([]),[visibleCount,setVisibleCount]=useState(3),[compactCategories,setCompactCategories]=useState(false),[drawer,setDrawer]=useState<'closed'|'mounting'|'open'|'closing'>('closed'),[group,setGroup]=useState<string|null>(null),[desktopGroup,setDesktopGroup]=useState<string|null>(null),[accountOpen,setAccountOpen]=useState(false),[searchOpen,setSearchOpen]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const isMounted=drawer!=='closed',isVisible=drawer==='open';
  const headerRef=useRef<HTMLElement>(null),compactRef=useRef(false);
  const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null),accountMenu=useRef<HTMLDivElement>(null),desktopNav=useRef<HTMLDivElement>(null),closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),hoverTimer=useRef<ReturnType<typeof setTimeout>|null>(null),categoryTriggers=useRef(new Map<string,HTMLAnchorElement>()),desktopGroupRef=useRef<string|null>(null);
  const roots=useMemo(()=>uniqueCategoryRows(categories).filter(c=>c.parentId===null&&c.showInStorefrontNav===true),[categories]);
  const children=useCallback((id:string)=>uniqueCategoryRows(categories.find(c=>c.id===id)?.children??categories.filter(c=>c.parentId===id)),[categories]);
  useEffect(()=>{desktopGroupRef.current=desktopGroup},[desktopGroup]);
  useEffect(()=>{
    if(!showCategoryNavbar){setVisibleCount(roots.length);return}
    if(roots.length===0)return;
    const nav=desktopNav.current;
    if(!nav)return;
    setVisibleCount(roots.length);
    const measure=()=>{
      if(nav.clientWidth===0)return;
      const canvas=document.createElement('canvas');
      const context=canvas.getContext('2d');
      if(!context)return;
      context.font='500 13px "Manrope", sans-serif';
      const style=getComputedStyle(nav);
      const available=nav.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0);
      const width=(label:string)=>context.measureText(label).width+label.length*.39;
      const circle=window.innerWidth>=1024?56:48;
      const breathingRoom=(window.innerWidth>=1024?20:16)+16;
      let used=0,count=0;
      for(const item of roots){
        const remaining=roots.length-count-1;
        const reserved=remaining>0?Math.max(circle,width('More')+18)+breathingRoom:0;
        const itemWidth=Math.max(circle,width(categoryNavLabel(item,roots))+(children(item.id).length?18:0))+breathingRoom;
        if(used+itemWidth+reserved>available)break;
        used+=itemWidth;
        count++;
      }
      setVisibleCount(count);
    };
    const observer=new ResizeObserver(measure);
    observer.observe(nav);
    const frame=requestAnimationFrame(measure);
    return()=>{cancelAnimationFrame(frame);observer.disconnect()};
  },[showCategoryNavbar,roots,children]);
  useEffect(() => {
    const sync=()=>{const next=window.scrollY>80;compactRef.current=next;setCompactCategories(next)};
    const update = () => {
      const y = window.scrollY;
      const next = compactRef.current ? y >= 24 : y > 80;
      if (next !== compactRef.current) {
        compactRef.current = next;
        setCompactCategories(next);
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    sync();
    return () => window.removeEventListener('scroll', update);
  }, [pathname,showCategoryNavbar]);
  useEffect(()=>{let live=true;catalog.navigation().then(value=>{if(live){setCategories(uniqueCategoryRows(value.categories))}}).catch(()=>{});return()=>{live=false}},[]);
  const isCategoryActive=(item:StoreCategory)=>pathname===categoryHref(item)||children(item.id).some(child=>pathname===categoryHref(child));
  const finishClose=useCallback(()=>{if(closeTimer.current)clearTimeout(closeTimer.current);closeTimer.current=setTimeout(()=>setDrawer('closed'),320)},[]);
  const closeDrawer=useCallback(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setDrawer('closed');return}setDrawer(current=>current==='closed'?'closed':'closing');finishClose()},[finishClose]);
  const openDrawer=()=>{if(closeTimer.current)clearTimeout(closeTimer.current);setDrawer(current=>current==='closed'?'mounting':'open')};
  useEffect(()=>{if(drawer!=='mounting')return;let second=0;const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>setDrawer('open'))});return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second)}},[drawer]);
  useEffect(()=>()=>{if(closeTimer.current)clearTimeout(closeTimer.current);if(hoverTimer.current)clearTimeout(hoverTimer.current)},[]);
  const drawerOpened=useRef(false),focusDrawerRef=useRef(false),focusReturnRef=useRef(false);
  useEffect(()=>{if(!isMounted)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[isMounted]);
  useEffect(()=>{if(!isMounted)return;const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape'){focusReturnRef.current=true;closeDrawer();return}if(event.key!=='Tab'||!isVisible)return;const controls=[...panel.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled])')??[]].filter(el=>el.getClientRects().length);if(!controls.length)return;const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}};document.addEventListener('keydown',onKey);if(isVisible&&focusDrawerRef.current){focusDrawerRef.current=false;requestAnimationFrame(()=>panel.current?.querySelector<HTMLButtonElement>('[data-close]')?.focus())}return()=>document.removeEventListener('keydown',onKey)},[isMounted,isVisible,closeDrawer]);
  useEffect(()=>{if(drawer==='open')drawerOpened.current=true;else if(drawer==='closed'&&drawerOpened.current){if(focusReturnRef.current){focusReturnRef.current=false;trigger.current?.focus()}}},[drawer]);
  useEffect(()=>{const media=matchMedia('(min-width: 1050px)');const onChange=()=>{if(media.matches){setDrawer('closed');setGroup(null)}};media.addEventListener('change',onChange);return()=>media.removeEventListener('change',onChange)},[]);
  const previousPath=useRef(pathname);
  useEffect(()=>{if(previousPath.current===pathname)return;previousPath.current=pathname;const task=window.setTimeout(()=>{setDesktopGroup(null);setAccountOpen(false);setSearchOpen(false);closeDrawer()},0);return()=>window.clearTimeout(task)},[pathname,closeDrawer]); // navigation dismisses the active menu
  useEffect(()=>{const dismiss=(event:PointerEvent)=>{if(!accountMenu.current?.contains(event.target as Node))setAccountOpen(false);if(!desktopNav.current?.contains(event.target as Node))setDesktopGroup(null)};const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){const activeGroup=desktopGroupRef.current;if(activeGroup&&activeGroup!=='more')categoryTriggers.current.get(activeGroup)?.focus();setDesktopGroup(null);setAccountOpen(false);setSearchOpen(false)}};document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape)}},[]);
  const logout=async()=>{if(busy)return;setBusy(true);setError('');closeDrawer();try{await auth.logout();setAccountOpen(false);if(pathname.startsWith('/account'))router.replace('/')}catch{setError('Sign out could not reach the server. Please try again.')}finally{setBusy(false)}};
  const closeSearch=useCallback(()=>setSearchOpen(false),[]);
  const loginHref=pathname==='/login'||pathname==='/register'?'/login':`/login?returnTo=${encodeURIComponent(pathname==='/'?'/':pathname)}`;
  const guestHref=pathname==='/login'?'/register':loginHref;
  const guestLabel=pathname==='/login'?'Sign up':'Login';
  const categoryStrip=showCategoryNavbar&&roots.length>0&&<nav className={`store-category-strip relative z-20 ${compactCategories?'is-compact':''}`} aria-label="Shop categories" style={{'--cat-nav-bg':CATEGORY_NAV_THEME.bg,'--cat-nav-text':CATEGORY_NAV_THEME.text,'--cat-nav-active':CATEGORY_NAV_THEME.activeText,'--cat-nav-border':CATEGORY_NAV_THEME.border} as CSSProperties}>
    <div ref={desktopNav} className="store-category-strip-inner">
      {roots.slice(0,visibleCount).map(item=>{const kids=children(item.id);const closeAfterNavigation=()=>window.setTimeout(()=>setDesktopGroup(null),0);return kids.length?<div className="store-nav-category-wrap" key={item.id} onMouseEnter={()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);setDesktopGroup(item.id)}} onMouseLeave={()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);hoverTimer.current=setTimeout(()=>setDesktopGroup(null),120)}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null)){if(hoverTimer.current)clearTimeout(hoverTimer.current);hoverTimer.current=setTimeout(()=>setDesktopGroup(null),120)}}}>
        <Link ref={node=>{if(node)categoryTriggers.current.set(item.id,node);else categoryTriggers.current.delete(item.id)}} data-category-nav={item.id} className="store-nav-category" aria-current={isCategoryActive(item)?'page':undefined} aria-haspopup="true" aria-expanded={desktopGroup===item.id} onFocus={()=>setDesktopGroup(item.id)} onClick={closeAfterNavigation} href={categoryHref(item)}><CategoryStripVisual category={item}/><span className="store-category-strip-label"><span className="leading-none">{categoryNavLabel(item,roots)}</span><ChevronDown className="store-category-strip-chevron block !m-0 !p-0" size={14} strokeWidth={2.2} aria-hidden="true"/></span></Link>
        {desktopGroup===item.id&&<div className="store-nav-dropdown-bridge"><div className={`store-nav-dropdown relative overflow-hidden bg-white border border-[#D5BCA1] shadow-[0_14px_36px_rgba(28,31,29,0.12)] ${kids.length>6?'is-multi':''}`}><NavbarAmbientAccents/><Link className="store-nav-dropdown-all relative z-10 rounded-[7px]" href={categoryHref(item)} onClick={closeAfterNavigation}>All {item.name}</Link><div className="relative z-10 my-1 border-b border-[rgba(170,160,147,0.16)]" aria-hidden="true" /><div className="store-nav-dropdown-list relative z-10">{kids.map(child=><Link key={child.id} href={categoryHref(child)} onClick={closeAfterNavigation}>{child.name}</Link>)}</div></div></div>}
      </div>:<Link key={item.id} className="store-category-strip-link" aria-current={isCategoryActive(item)?'page':undefined} href={categoryHref(item)}><CategoryStripVisual category={item}/><span className="store-category-strip-label">{categoryNavLabel(item,roots)}</span></Link>})}
      {roots.length>visibleCount&&<div className="store-nav-group" onMouseEnter={()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);setDesktopGroup('more')}} onMouseLeave={()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);hoverTimer.current=setTimeout(()=>setDesktopGroup(null),120)}}>
        <button aria-expanded={desktopGroup==='more'} aria-current={roots.slice(visibleCount).some(isCategoryActive)?'page':undefined} onClick={()=>setDesktopGroup(value=>value==='more'?null:'more')}><CategoryStripVisual more/><span className="store-category-strip-label"><span className="leading-none">More</span><ChevronDown className="store-category-strip-chevron block !m-0 !p-0" size={14} strokeWidth={2.2} aria-hidden="true"/></span></button>
        {desktopGroup==='more'&&<div className="store-nav-popover overflow-hidden bg-white border border-[#D5BCA1] shadow-[0_14px_36px_rgba(28,31,29,0.12)]"><NavbarAmbientAccents/>{roots.slice(visibleCount).map(item=><Link key={item.id} className="relative z-10" href={categoryHref(item)} onClick={()=>setDesktopGroup(null)}>{categoryNavLabel(item,roots)}</Link>)}</div>}
      </div>}
    </div>
  </nav>;
  if(hiddenOn.includes(pathname))return null;
  return <><header ref={headerRef} className="store-header">
    <NavbarAmbientAccents />
    <div className="store-header-inner relative z-10 md:z-30"><button ref={trigger} className="store-icon store-hamburger border-0 bg-transparent outline-none active:opacity-70 [@media(hover:hover)]:hover:bg-store-beige focus:bg-transparent focus:outline-none focus:ring-0 focus-visible:outline-2 focus-visible:outline-black/30 focus-visible:outline-offset-2" aria-label="Open navigation" aria-controls="store-drawer" aria-expanded={drawer==='open'} onClick={e=>{focusDrawerRef.current=e.detail===0;openDrawer()}}><Menu size={22}/></button><Link className="store-wordmark" href="/">{store?.storeName??'Home & Lifestyle'}</Link>
      <nav className="store-desktop-nav" aria-label="Shop"><Link aria-current={pathname==='/'?'page':undefined} href="/">Home</Link><Link aria-current={pathname==='/categories'?'page':undefined} href="/categories">Categories</Link><Link aria-current={pathname==='/shop'&&params.get('collection')!=='new-arrivals'?'page':undefined} href="/shop">Shop All</Link><Link aria-current={pathname==='/shop'&&params.get('collection')==='new-arrivals'?'page':undefined} href="/shop?collection=new-arrivals">New Arrivals</Link><Link aria-current={pathname==='/about'?'page':undefined} href="/about">About</Link></nav>
      <div className="store-header-actions flex items-center gap-2 sm:gap-3"><button className="store-icon store-search-toggle inline-flex h-9 w-9 items-center justify-center rounded-full" aria-label="Search products" aria-expanded={searchOpen} onClick={()=>searchOpen?closeSearch():setSearchOpen(true)}><Search size={20}/></button><div ref={accountMenu} className="store-account">{auth.status==='initializing'?<span className="store-account-placeholder" aria-label="Restoring account"/>:auth.status==='error'?<button className="store-account-button" onClick={auth.retryInitialization}>Retry account</button>:auth.user?.role==='CUSTOMER'?<><button className="store-account-button" aria-label={`Account menu for ${auth.user.name}`} aria-expanded={accountOpen} onClick={()=>setAccountOpen(v=>!v)}><Avatar name={auth.user.name} url={auth.user.avatarUrl}/><span className="store-account-name">{auth.user.name.split(' ')[0]}</span><ChevronDown size={15}/></button>{accountOpen&&<div className="store-account-popover overflow-hidden bg-white/72 backdrop-blur-xl border border-[rgba(170,160,147,0.20)] shadow-[0_14px_36px_rgba(28,31,29,0.12)]" role="menu"><NavbarAmbientAccents/><Link role="menuitem" className="relative z-10" href="/account" onClick={()=>setAccountOpen(false)}>My Account</Link><Link role="menuitem" className="relative z-10" href="/account/profile" onClick={()=>setAccountOpen(false)}>Profile Details</Link><Link role="menuitem" className="relative z-10" href="/wishlist" onClick={()=>setAccountOpen(false)}>My Wishlist</Link><Link role="menuitem" className="relative z-10" href="/account/orders" onClick={()=>setAccountOpen(false)}>My Orders</Link><Link role="menuitem" className="relative z-10" href="/account/addresses" onClick={()=>setAccountOpen(false)}>Manage Addresses</Link><button role="menuitem" className="relative z-10" disabled={busy} onClick={()=>void logout()}>{busy?'Signing out…':'Logout'}</button></div>}</>:auth.user?.role==='ADMIN'?<Link className="store-login" href="/admin">Admin</Link>:<Link className="store-login" href={guestHref}>{guestLabel}</Link>}</div><Link className="store-icon store-wishlist-nav inline-flex h-9 w-9 items-center justify-center rounded-full relative" href="/wishlist" aria-label={`Wishlist, ${wishlist.count} items`}><Heart size={20}/>{wishlist.count > 0 && <span className="store-cart-badge">{wishlist.count > 99 ? '99+' : wishlist.count}</span>}</Link><Link className="store-icon store-bag inline-flex h-9 w-9 items-center justify-center rounded-full" href="/cart" aria-label={cart.count ? `Cart, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}` : 'Cart'}><ShoppingBag size={20}/>{cart.count > 0 && <span className="store-cart-badge" aria-live="polite">{cart.count > 99 ? '99+' : cart.count}</span>}</Link></div>
    </div>{categoryStrip}{error&&<p role="alert" className="store-header-error">{error}</p>}
  </header><StoreSearchOverlay open={searchOpen} onClose={closeSearch} />{isMounted&&typeof document!=='undefined'&&createPortal(<><div role="presentation" className={`store-drawer-backdrop transition-opacity duration-300 ease-out ${isVisible?'is-open opacity-100':'opacity-0'}`} aria-hidden={!isVisible} onClick={()=>{focusReturnRef.current=false;closeDrawer()}}/><aside ref={panel} id="store-drawer" role="dialog" aria-modal="true" aria-label="Shop navigation" aria-hidden={!isVisible} inert={!isVisible} className={`store-drawer overflow-hidden transition-transform duration-300 ease-out ${isVisible?'is-open':''}`} style={{transform:isVisible?'translate3d(0, 0, 0)':'translate3d(-100%, 0, 0)'}}><DrawerAmbientAccents/>
      <div className="store-drawer-top relative z-10">
        <button type="button" className="store-drawer-search-trigger" onClick={()=>{closeDrawer();setSearchOpen(true)}}><Search size={17}/> Search for...</button>
        <button data-close type="button" className="store-drawer-close" aria-label="Close menu"
          onClick={e=>{focusReturnRef.current=e.detail===0;closeDrawer()}}><X size={21}/></button>
      </div>
      <div className="store-drawer-scroll filter-scrollbar relative z-10"><nav aria-label="Mobile shop"><Link aria-current={pathname==='/'?'page':undefined} href="/" onClick={closeDrawer}>Home</Link><Link aria-current={pathname==='/categories'?'page':undefined} href="/categories" onClick={closeDrawer}>Categories</Link><Link aria-current={pathname==='/shop'&&params.get('collection')!=='new-arrivals'?'page':undefined} href="/shop" onClick={closeDrawer}>Shop All</Link><Link aria-current={pathname==='/shop'&&params.get('collection')==='new-arrivals'?'page':undefined} href="/shop?collection=new-arrivals" onClick={closeDrawer}>New Arrivals</Link>{roots.map(item=>{const kids=item.children??[];return kids.length?<div className="store-drawer-group" key={item.id}><div className={`store-drawer-category-row${group===item.id?' is-expanded':''}`}><Link aria-current={isCategoryActive(item)?'page':undefined} href={categoryHref(item)} onClick={closeDrawer}>{item.name}</Link><button type="button" aria-label={`${group===item.id?'Collapse':'Expand'} ${item.name} categories`} aria-expanded={group===item.id} onClick={()=>setGroup(v=>v===item.id?null:item.id)}><ChevronRight size={18} className={group===item.id?'rotate-90 transition-transform':'transition-transform'} aria-hidden="true"/></button></div>{group===item.id&&<div className="store-drawer-sub">{kids.map(child=><Link key={child.id} href={categoryHref(child)} onClick={closeDrawer}>{child.name}</Link>)}</div>}</div>:<Link key={item.id} href={categoryHref(item)} onClick={closeDrawer}>{item.name}</Link>})}<Link href="/wishlist" onClick={closeDrawer}>Wishlist</Link>{auth.user?.role==='CUSTOMER'&&<><Link aria-current={pathname==='/account'?'page':undefined} href="/account" onClick={closeDrawer}>My Account</Link><Link aria-current={pathname==='/account/profile'?'page':undefined} href="/account/profile" onClick={closeDrawer}>Profile Details</Link></>}<Link aria-current={pathname==='/about'?'page':undefined} href="/about" onClick={closeDrawer}>About</Link></nav></div><div className="store-drawer-auth relative z-10 grid grid-cols-2 gap-2.5" aria-label="Account actions">
        {auth.status==='initializing' ? <span className="store-drawer-auth-loading col-span-2" role="status">Restoring account…</span>
          : auth.status==='error' ? <button type="button" className="store-drawer-auth-secondary col-span-2" onClick={auth.retryInitialization}>Retry account</button>
            : auth.status==='authenticated' && auth.user ? <button type="button" className="store-drawer-auth-logout col-span-2" disabled={busy} onClick={()=>void logout()}><LogOut size={15} strokeWidth={1.8} className="text-white" aria-hidden="true" /><span>{busy?'Signing out…':'Logout'}</span></button>
              : <><Link className="store-drawer-auth-primary" href="/login" onClick={closeDrawer}>Login</Link><Link className="store-drawer-auth-secondary" href="/register" onClick={closeDrawer}>Register</Link></>}
      </div></aside></>,document.body)}</>;
}
