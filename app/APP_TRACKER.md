# Expo storefront parity update — 26 December 2026

Orders CTA hierarchy & Invoice action, 30 December 2026 (ORD-01, UX-01, ENG-01): enforced the single-primary-button rule on `OrderCard` (`Retry Payment` primary + `View Details` outline when retry-eligible; single `View Details` primary otherwise). Updated `OrderDetailScreen` to remove the redundant bottom `View My Orders` button, restyled `Cancel Order` as a centered underlined destructive text link, and added a compact top-right outline `Invoice` pill (`DownloadSimple` icon, gated to paid/confirmed/shipped/delivered orders) that opens an invoice summary modal with `Share / Save Invoice`. Updated paths: `app/src/components/OrderCard.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/APP_TRACKER.md`.

Profile Edit compact outline button, 30 December 2026 (ORD-01, UX-01, ENG-01): updated `ProfileEditScreen` to default to a read-only details card with a compact top-right secondary/outline `Edit Profile` pill (`height: 32`, `#FFFFFF` background, `#D5BCA1` border, `PencilSimple` icon, `#FAF6F1` / `#8B5E3C` / `0.97` press feedback) matching web `/account/profile`, opening inline `Full Name` edit with `Cancel` and `Save Name` actions. Updated paths: `app/src/screens/ProfileEditScreen.tsx`, `app/APP_TRACKER.md`.

Home Hero primary CTA, 30 December 2026 (UX-01, ENG-01): product and editorial Hero slide actions now use the existing `AppButton` primary variant, matching other primary actions while retaining their labels, destinations, small size, and entrance animation. Updated paths: `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/APP_TRACKER.md`.

Home Hero promo tag parity, 30 December 2026 (CAT-01, UX-01, MKT-01, ENG-01): extracted the existing Category Card offer badge into `CategoryOfferBadge` and reused it for both product and editorial Home Hero slides. Hero tags now use the same Sand-to-Beige gradient, Charcoal text, pill border, type scale, shadow, and reduced-motion-aware looping sheen as Home Category Cards; only placement differs so Hero tags remain in the copy flow. Shared horizontal inset increased to 12px on Home cards/Hero and 14px on other category cards. Updated paths: `app/src/components/CategoryOfferBadge.tsx`, `app/src/components/CategoryCard.tsx`, `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/APP_TRACKER.md`.

Signup field spacing, 30 December 2026 (UX-01, ORD-01, ENG-01): Register uses one four-field stack with a fixed 14px gap, 6px label-to-input gap, medium 13px labels, and matching 44px rounded inputs. The Create Account action has a 20px top gap; the Sign In footer now sits inside the signup card after a 20px gap and 16px inset divider. The shared AuthShell and field components accept signup-scoped styling while retaining their other screen defaults. Short screens retain natural ScrollView scrolling. Updated paths: `app/src/screens/RegisterScreen.tsx`, `app/src/components/AuthShell.tsx`, `app/src/components/FormField.tsx`, `app/src/components/PasswordField.tsx`, `app/APP_TRACKER.md`.

Scroll freeze and modal lifecycle audit, 30 December 2026 (UX-01, ENG-01): audited Expo ScrollView, FlatList, filters, sort sheets, native Modal, gesture and offer popup lifecycles; no `scrollEnabled={false}` page lock was found. Fixed `AddedToCartModal` and `CouponAppliedModal` so a parent close or route change immediately clears a still mounted native Modal and stops its animations. A 300/320ms fallback closes either modal if its native exit animation is interrupted; cleanup cancels stale callbacks. Updated paths: `app/src/components/AddedToCartModal.tsx`, `app/src/components/CouponAppliedModal.tsx`, `app/APP_TRACKER.md`.

Mobile listing heading spacing, 30 December 2026 (CAT-01, UX-01, ENG-01): tightened the breadcrumb-to-heading and heading-to-count rhythm across mobile web `ShopAllPage` (`/shop`, category detail, collections including New Arrivals/Bestsellers, and search/offer filtered results) and Expo Shop, Category, Collection, and Search screens. Mobile web uses 12px listing top padding, a 6px breadcrumb-to-heading gap, an 8px intro bottom margin, and 1.15 heading line-height; desktop web spacing is unchanged. Expo listing breadcrumbs use compact 4px/2px padding, listing heading frames use 4px/2px padding and 44px line-height, and Search trims its heading/input frame. Product counts, filter chips, bottom Filter/Sort controls, and typography sizes remain unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/BreadcrumbHeader.tsx`, `app/src/screens/ShopAllScreen.tsx`, `app/src/screens/CategoryProductsScreen.tsx`, `app/src/screens/CollectionProductsScreen.tsx`, `app/src/screens/SearchScreen.tsx`, `app/APP_TRACKER.md`, `AGENTS.md`.

Mobile Hero and automatic offer popup timing, 29 December 2026 (UX-01, MKT-01, ENG-01): increased the mobile web and Expo Home Hero heights a further 10%, from `319–352px` (`40.15dvh` / `0.4015 * screenHeight`) to `351–387px` (`44.165dvh` / `0.44165 * screenHeight`), without changing desktop web Hero sizing or existing image, copy, and carousel polish. Web automatic offer popup initial delay increased from `10,000ms` to `25,000ms`; its `45,000ms` post-dismissal cooldown stays unchanged. Expo now shows the corresponding Home offer popup after `25,000ms` of visible, focused time, with guest coupon sign-up before automatic offers, session dismissal, expiry handling, and the same `45,000ms` cooldown; manually opened Coupons & Offers remains instant. Updated paths: `frontend/src/app/globals.css`, `frontend/src/features/store/offer-popup-manager.tsx`, `frontend/tests/offer-popup.spec.ts`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/OfferPopupManager.tsx`, `app/src/screens/HomeScreen.tsx`, `app/src/types/index.ts`, `app/APP_TRACKER.md`, `AGENTS.md`.

Mobile Home Hero height, 29 December 2026 (UX-01, ENG-01): increased both Expo Hero carousel containers and the mobile web Hero below 768px by 10%, scaling the viewport-responsive range from `290–320px` (`36.5dvh` / `0.365 * screenHeight`) to `319–352px` (`40.15dvh` / `0.4015 * screenHeight`). Image cover, slide animations, overlay copy, CTA, and dots retain their existing layout; desktop web Hero remains unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/components/HomeHeroCarousel.tsx`, `app/APP_TRACKER.md`.

Elevated `#FFFFFF` support & inset callout cards, 29 December 2026 (UX-01, ENG-01): updated `.store-policy-questions` (`/faq`, `/shipping-policy`, `/cancellation-and-returns`, `/privacy-policy`, `/terms-and-conditions` — `"We'd Love To Help."` / `"We're Here To Help."`), Expo `PolicyQuestions`, and Expo `OrderDetailScreen` `Tracking & Courier` card from `#F3ECE1` to elevated `#FFFFFF` with `1px solid #DFD0BC` border, `16px` radius, and warm Espresso shadow so inset cards lift cleanly off the `#FAF6F1` / `#F4EFE6` background while full-bleed `/about` bands remain `#F3ECE1` / `#F4EFE6`. Updated paths: `frontend/src/app/globals.css`, `app/src/components/PolicyQuestions.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/APP_TRACKER.md`.

Lightened heavy beige-tan support & section backgrounds, 29 December 2026 (UX-01, ENG-01): replaced `#E5D6C4` surface fills on `.store-policy-questions` (`/faq`, `/shipping-policy`, `/cancellation-and-returns`, `/privacy-policy`, `/terms-and-conditions` — `"We'd Love To Help."` / `"We're Here To Help."`), `/about` desktop `Why Shop With` & closing CTA bands, Expo `PolicyQuestions` (`FAQScreen`, `PolicyViewerScreen`), and Expo `OrderDetailScreen` `Tracking & Courier` card with `#F3ECE1` paired with `1px solid #E5D6C4` borders while preserving all `#E5D6C4` hairline borders, `#4C341E` desktop category strip, and button gradients. Updated paths: `frontend/src/app/globals.css`, `frontend/src/features/store/about-page.tsx`, `app/src/components/PolicyQuestions.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/APP_TRACKER.md`.

Multi-item Order Card & Gift Wrapping card polish, 29 December 2026 (ORD-01, UX-01, ENG-01): stacked multi-item (2+ items) Order Card previews on `/account/orders` and Expo `OrderCard` into a full-width thumbnail strip (up to 4 thumbnails with `+N` overlay) above the full-width title + `Qty X · +N more items` line while keeping 1-item cards horizontal; and refined Gift Wrapping callouts on `/account/orders/[id]` and Expo `OrderDetailScreen` to a warm `#FBF8F3` card (`#E5D6C4` border, `#8B5E3C` left accent, `#F4EFE6` Gift icon tile and price pill). Updated paths: `frontend/src/features/orders/orders-page.tsx`, `frontend/src/features/orders/order-detail.tsx`, `frontend/src/app/globals.css`, `app/src/components/OrderCard.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/APP_TRACKER.md`.

Mobile About page layout, typography & tone polish, 29 December 2026 (UX-01, ENG-01): refined `/about` on mobile web (`< 768px`, keeping desktop `>= 768px` unchanged) and Expo `AboutScreen` / `WhyShopWithUsSection`: aligned `Explore the collection` and `Send a Message` CTAs cleanly with tighter intro/contact copy (`13.5px`–`14px`, `1.4`–`1.45` line-height), removed `01`–`04` numbering and enlarged pillar icons to `28px` (`13px` / `1.4` subtext) in `Good things, thoughtfully chosen`, lightened `Why Shop With Home & Lifestyle?` to `#F4EFE6` (`13px` / `1.4` subtext), and tidied `OUR ADDRESS`, `EMAIL US`, and `CALL US` spacing and `14px` / `1.4` typography. Updated paths: `frontend/src/features/store/about-page.tsx`, `app/src/screens/AboutScreen.tsx`, `app/src/components/WhyShopWithUsSection.tsx`, `app/APP_TRACKER.md`.

Address Form focus ring & custom Save As selector, 29 December 2026 (ORD-01, UX-01, ENG-01): removed global `outline: 3px solid ...; outline-offset: 3px` bleed on Address Form inputs across `/account/addresses` and `/checkout`, replacing it with a tight single focus ring (`border-[#8B5E3C]` + `ring-[#8B5E3C]/15`); replaced the native `<select>` `Save as` dropdown with accessible `role="radiogroup"` pill buttons (`Home`, `Office`, `Other`, `#4C341E` active / `#FFFFFF` + `#E5D6C4` inactive); and aligned Expo `AddressForm` `Save as` pills to the same `#4C341E` / `#E5D6C4` palette and `40px` pill sizing. Updated paths: `frontend/src/features/addresses/address-form.tsx`, `frontend/src/app/globals.css`, `app/src/components/AddressForm.tsx`, `app/APP_TRACKER.md`.

Price Details row order & label standardization, 29 December 2026 (ORD-01, UX-01, ENG-01): reordered `Price Details` and `Order Summary` across `/account/orders/[id]`, `/cart`, `/checkout`, and Expo `OrderDetailScreen` / `OrderSummaryCard` into a strict top-to-bottom sequence: `Item Total` (`subtotalPaise`) -> `Product Discount` (`−₹X` in `#008900`, shown only when > 0) -> `Coupon (CODE)` (`−₹X` in `#008900`, shown only when applied) -> `Gift Wrapping` (if > 0) -> `Shipping` (`Free` or `₹X`) -> `#E5D6C4` divider -> `Order Total` / `Total Paid` / `Estimated Total` (`#4C341E` bold whole-number INR). Updated paths: `frontend/src/features/orders/order-detail.tsx`, `frontend/src/features/cart/cart-page.tsx`, `frontend/src/features/checkout/checkout-page.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/src/components/OrderSummaryCard.tsx`, `app/APP_TRACKER.md`.

Cart & Order Details pricing reconciliation, 29 December 2026 (ORD-01, UX-01, ENG-01): eliminated duplicate unit/line prices across `Your Pieces` (`/cart`, Expo `CartItemRow`) and `Pieces In This Order` (`/account/orders/[id]`, Expo `OrderDetailScreen`), displaying one clear charged line total (`effectiveUnitPricePaise * quantity`) with smaller muted red strikethrough MRP only when genuinely higher and a subtle `₹X × N` breakdown only when `quantity > 1`. Reconciled `Order Summary` (`/cart`, Expo `OrderSummaryCard`) and `Price Details` (`/account/orders/[id]`, Expo `OrderDetailScreen`) so `Subtotal` equals the exact sum of displayed item line totals (`subtotalPaise - automaticDiscountPaise`), product savings are marked as included rather than double-subtracted, and `Subtotal - coupon + giftWrap + shipping === Total` to the exact rupee. Updated paths: `frontend/src/features/cart/cart-page.tsx`, `frontend/src/features/orders/order-detail.tsx`, `app/src/components/CartItemRow.tsx`, `app/src/components/OrderSummaryCard.tsx`, `app/src/screens/OrderDetailScreen.tsx`, `app/APP_TRACKER.md`.

Order Details layout & typography polish, 29 December 2026 (ORD-01, UX-01, ENG-01): polished Order Details across mobile/desktop web (`/account/orders/[id]`) and Expo (`OrderDetailScreen`, `OrderStatusTimeline`): removed stray top/bottom dividers around the order meta row and aligned `Order status`, `Payment status`, and `Order total` into one 3-column horizontal row; tightened `Order Status History` card typography (`17px`–`19px` web / `18px` Expo heading, `13px` step titles, `11.5px` timestamps/notes, `9px` dots); added subtle `#E5D6C4` bottom dividers directly under `Shipping Address` and `Billing Address` headings; and removed `Continue Shopping` on web while tidying remaining action buttons into a balanced `grid-cols-2` layout. Updated paths: `frontend/src/features/orders/order-detail.tsx`, `frontend/src/app/globals.css`, `app/src/screens/OrderDetailScreen.tsx`, `app/src/components/OrderStatusTimeline.tsx`, `app/APP_TRACKER.md`.

Order card 3-row header & larger thumbnail, 29 December 2026 (ORD-01, UX-01, ENG-01): restructured Order cards and `OrderCardSkeleton` across web (`/account/orders`) and Expo (`OrderCard` / `OrderCardSkeleton`) into 3 clean stacked header rows with zero internal dividers — Row 1 `Order ID`, Row 2 status badges, Row 3 single-row `Date` / `Total` / `Items` — and enlarged order item thumbnails (`72px` mobile / `84px` desktop on web; `68px` in Expo). Updated paths: `frontend/src/features/orders/orders-page.tsx`, `frontend/src/components/Skeletons.tsx`, `frontend/src/app/globals.css`, `app/src/components/OrderCard.tsx`, `app/src/components/Skeletons.tsx`, `app/APP_TRACKER.md`.

My Orders header, Sort trigger & card polish, 29 December 2026 (ORD-01, UX-01, ENG-01): updated `/account/orders` (mobile and desktop web) and Expo `OrderListScreen` / `OrderCard` / `OrderCardSkeleton` with a larger `My Orders` heading (`28px` mobile / `34px` desktop, `1.15` line-height) and tighter subtext (`13px`/`14px`, `1.35`), a compact icon + `Sort` trigger (`32px` height, no selected-option text inside trigger), prominent `15px`–`16px` `Order ID` paired with status badges, a single-row 3-column `Date` / `Total` / `Items` summary, at most 2 pill buttons (`View Details` + optional `Retry Payment`), and clean underlined text links for `Cancel Order` / `Return Items`. Updated paths: `frontend/src/features/orders/orders-page.tsx`, `frontend/src/components/Skeletons.tsx`, `frontend/src/app/globals.css`, `app/src/screens/OrderListScreen.tsx`, `app/src/components/OrderCard.tsx`, `app/src/components/Skeletons.tsx`, `app/APP_TRACKER.md`.

Mobile 2-column compact Wishlist grid, 29 December 2026 (UX-01, ORD-01, ENG-01): switched mobile web (`< 768px` on `/wishlist`) and Expo `WishlistScreen` (plus `WishlistCardSkeleton` / `WishlistGridSkeleton`) to a 2-column grid (`grid-cols-2 gap-3` / `numColumns={2}`) with squarish `1:1` covers, `24px` mobile web / `21` (`25px` SVG) Expo hearts, `13px` titles and selling prices, and compact single-line `Move to Cart` / `Choose Options` pills (`32px` mobile web, `34px` Expo). Desktop web (`>= 768px`) wishlist layout and card sizing remain unchanged. Updated paths: `frontend/src/app/wishlist/page.tsx`, `frontend/src/components/Skeletons.tsx`, `frontend/src/app/globals.css`, `app/src/screens/WishlistScreen.tsx`, `app/src/components/Skeletons.tsx`, `app/APP_TRACKER.md`.

Sort By typography hierarchy polish, 29 December 2026 (UX-01, CAT-01, ENG-01): rebalanced the Sort By UI across mobile web (`< 768px`), desktop web (`>= 768px`), Orders Sort By, and Expo `SortModal` so the `Sort By` heading (`17px` semibold) clearly leads smaller, proportional option labels (`13.5px` regular / `14px` medium `#4C341E` on `#FAF6F1` when selected, `13px` on desktop dropdown, `44px` mobile touch height), overriding `.public-shell button`'s inherited `16px` font-size. Updated paths: `frontend/src/app/globals.css`, `frontend/src/features/store/shop-all-page.tsx`, `frontend/src/features/orders/orders-page.tsx`, `app/src/components/SortModal.tsx`, `app/APP_TRACKER.md`.

Single-row scrollable applied filter chips & mobile Clear all, 29 December 2026 (CAT-01, UX-01, ENG-01): on web (`/shop`, `/categories/*`, `/new-arrivals`, `/collections/*`), mobile `< 768px` places `Clear all` inline on the right of `Showing X–Y of Z products` while desktop keeps `Clear all` beside the chips; across both mobile and desktop web plus Expo `BrowseToolbar`, all applied filter chips sit in one horizontally scrollable single row (`overflow-x-auto` with hidden scrollbar and conditional `#F4EFE6` right-edge fade mask on web; horizontal `ScrollView` on Expo). Updated paths: `frontend/src/features/store/shop-all-page.tsx`, `frontend/src/app/globals.css`, `app/src/components/BrowseToolbar.tsx`, `app/APP_TRACKER.md`.

Mobile nav & Filter drawer 70% width, 29 December 2026 (UX-01, CAT-01, ENG-01): set mobile web (`< 768px`) `MobileNavDrawer` (`.store-drawer`) and Filter drawer (`.shop-filter-drawer`) to `70vw` (`max-width: 70vw`) with tightened `14px` drawer footer/auth padding so buttons and price inputs fit cleanly without overflow; set Expo `FilterModal` to a `70%`-width side drawer (`width: '70%', height: '100%'`). Desktop web (`>= 768px`) Filter drawer (`min(400px, 92vw)`) remains unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/FilterModal.tsx`, `app/APP_TRACKER.md`.

Logged-out Checkout gate typography polish, 29 December 2026 (ORD-01, UX-01, ENG-01): rebalanced the logged-out `/checkout` gate (`Make Yourself At Home.`) to a proportional ~2:1 scale across web and Expo — eyebrow `10px`/`11px` (`#8B5E3C`), heading `26px`/`32px`/`36px` (`line-height: 1.15`, Expo `26px`/`30px`), subtext `13.5px`/`14.5px` (`line-height: 1.5`, Expo `13.5px`/`20px`, `#6B6258`), `40px`/`44px` action pills, and helper note `11.5px`/`12px` (Expo `11.5px`/`16px`, `#887D70`). Updated paths: `frontend/src/features/checkout/checkout-page.tsx`, `frontend/src/app/globals.css`, `app/src/screens/CheckoutScreen.tsx`, `app/APP_TRACKER.md`.

Unified Coupons & Offers single-row trigger, 29 December 2026 (ORD-01, MKT-01, UX-01, ENG-01): replaced the inline coupon ticket preview and `View all ›` link across both mobile and desktop web (`/cart` and `/checkout`) and Expo `CartCouponTicket` / `OrderSummaryCard` with one compact `Coupons & Offers` row (`rounded-xl`, `border-[#E5D6C4]`, `bg-[#FAF6F1]`, `.store-coupons-trigger` specificity override against `.public-shell button`) that opens the existing `Coupons & Offers` drawer/sheet; when applied, shows `{CODE} applied` + savings with an independent `Remove` action and drawer switch. Updated paths: `frontend/src/features/cart/coupons-offers-card.tsx`, `frontend/src/app/globals.css`, `app/src/components/CartCouponTicket.tsx`, `app/src/components/OrderSummaryCard.tsx`, `app/APP_TRACKER.md`.

Mobile Cart polish, 29 December 2026 (ORD-01, UX-01, ENG-01): on mobile web (`< 768px`) and Expo Cart, removed horizontal dividers beneath `Your Pieces` and above/below `Gift Options`, aligned `Add gift wrapping` and its price on one horizontal row (`justify-between`, `items-center`), tightened `Order Summary` card padding (`16px`) and row gaps, and stepped down `Order Summary` subtext to `12px` (`11px` helper note) while keeping `Estimated Total` bold and desktop `/cart` (`>= 768px`) unchanged. Updated paths: `frontend/src/features/store/gift-options-control.tsx`, `frontend/src/app/globals.css`, `app/src/components/GiftWrapOption.tsx`, `app/src/components/OrderSummaryCard.tsx`, `app/APP_TRACKER.md`.

Home alternating band background lightened, 29 December 2026 (UX-01, ENG-01): lightened the shared alternating Home band (`.store-band-peach` on web, `theme.colors.sectionPeach` / `sectionSage` in Expo) from `#E5D6C4` to `#EDE2D3` across `Shop In Motion`, `Shop Living Room`, `Shop Tableware & Ceramics`, `A Thoughtful Gesture`, and any other alternating category rows, while preserving `#F4EFE6` cream bands, `#FAF6F1` `Shop The Edit`, `Offers Live Now`, Newsletter gradient, and white `ProductCard`s. Updated paths: `frontend/src/app/globals.css`, `app/src/config/theme.ts`, `app/APP_TRACKER.md`.

Mobile Newsletter wave/ripple animation, 29 December 2026 (UX-01, ENG-01): added a calm staggered wave/breathe animation to the mobile Newsletter (`The Studio Note`) arched lines (`4s`, delays `0s`/`0.55s`/`1.1s`), gentle vertical drift on the two glowing dots (`3.4s`/`3.8s`), and an ultra-subtle `4.8s` envelope float on mobile web (`< 768px`) and Expo `NewsletterSection` (`Animated.loop` with `useNativeDriver: true`), with `overflow-hidden`, `pointer-events-none`, and `prefers-reduced-motion` support. Desktop web Newsletter remains unchanged. Updated paths: `frontend/src/features/store/newsletter-section.tsx`, `frontend/src/app/globals.css`, `app/src/components/NewsletterSection.tsx`, `app/APP_TRACKER.md`.

Thoughtful Gesture mobile typography polish, 29 December 2026 (UX-01, ENG-01): mobile web (`< 768px`) `A Thoughtful Gesture` subtext steps down to `12.5px` / `1.35` line-height (from `17px` / `18px` at `1.65`) and gift titles step down to `13px` / `1.25` line-height (from `15.6px` / `1.4`); Expo `ThoughtfulGestureSection` subtext steps down from `14px` / `21px` to `12px` / `16px` and gift titles from `13px` to `12px` / `15px`. Desktop web (`>= 768px`) remains unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/ThoughtfulGestureSection.tsx`, `app/APP_TRACKER.md`.

Shop The Edit editorial overlay banner redesign, 29 December 2026 (UX-01, ENG-01): redesigned `COLOR STORIES` / `Shop The Edit` into a compact rounded overlay banner card across mobile web (`h-[320px]`/`340px`, `rounded-2xl`, bottom-to-top `#25221F` scrim), desktop web (`md:h-[420px]`/`lg:h-[480px]`, `md:rounded-3xl`, left-to-right scrim, `group-hover:scale-[1.03]`), and Expo (`height: 320`, `borderRadius: 16`, `LinearGradient` scrim) using the warm interior scene (`/images/home-hero-placeholder.png`) for crisp white-text contrast, with tighter subtext (`12px` / `1.35` mobile, `13.5px` / `1.45` desktop) and a `#FAF6F1` `Explore →` pill CTA. Updated paths: `frontend/src/features/store/homepage.tsx`, `app/src/components/ShopTheEditSection.tsx`, `app/APP_TRACKER.md`.

Mobile ProductCard Wishlist heart sizing, 29 December 2026 (UX-01, ORD-01, ENG-01): mobile web (`< 768px`) `ProductCard` heart SVG steps down from `32px` to `26px` (`top: 8px; right: 8px`) while keeping its `44×44px` tap target; Expo `ProductCard` heart `size` steps down from `25` (`29px` SVG) to `21` (`25px` SVG, `top: 8, right: 8`) while keeping its `40×40` `Pressable` + `hitSlop={6}`. Desktop web `ProductCard`, PDP hearts, and `userSpaceOnUse` saved gradient remain unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/ProductCard.tsx`, `app/APP_TRACKER.md`.

Mobile Home opening polish, 29 December 2026 (UX-01, CAT-01, MKT-01, ENG-01): mobile Hero height increased to `290–320px` (`36.5dvh` / `0.365 * screenHeight`), Hero price increased to `18px` bold, Hero tag pills now match the warm Sand gradient (`#E8DBC9 -> #DFCEB8 -> #D5BCA1`) with `#B91C1C` text, and mobile category section spacing (`26px` top padding + `26px` header bottom margin / `14px` grid top padding) cleanly frames only the first category row above the fold (`firstRow.bottom <= window.innerHeight - 12` and `secondRow.top >= window.innerHeight` at `390×844`). Desktop web layout remains unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/ShopByCategorySection.tsx`, `app/APP_TRACKER.md`.

Editorial Hero Carousel animations restored, 29 December 2026 (UX-01, ENG-01): `EditorialHeroCarousel` on web and Expo now matches `HomeHeroCarousel` with seamless edge-cloned horizontal sliding (`store-hero-track.is-animated` / `FlatList` paging), Ken Burns image zoom, staggered tag/word-mask title/description/price/CTA reveal animations on every slide change, animated pagination dots, touch swipe, hover/focus pause, and `prefers-reduced-motion` support while preserving `mobileImageUrl || imageUrl`, mobile Hero height, and above-the-fold category clearance. Updated paths: `frontend/src/features/store/editorial-hero-carousel.tsx`, `frontend/src/features/store/home-hero-carousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/components/HomeHeroCarousel.tsx`, `app/APP_TRACKER.md`.

Mobile Home first-row fold calibration, 29 December 2026 (UX-01, CAT-01, MKT-01, ENG-01): the web and Expo Hero heights now use a 260–290px viewport-responsive range, the Offers Live Now strip uses smaller 12px offer labels/icons and tighter vertical spacing, and only the category section top padding is 16px. Both complete first-row category cards fit above the fold at 390×844 and 375×812 on mobile web; category card dimensions and desktop web layout are unchanged. Updated paths: `frontend/src/app/globals.css`, `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/components/OffersMarqueeStrip.tsx`, `app/src/components/HomeSectionLayout.tsx`, `app/src/components/ShopByCategorySection.tsx`, `app/APP_TRACKER.md`, `AGENTS.md`.

Mobile Hero spacing and sample slide metadata, 29 December 2026 (UX-01, ADM-01, ENG-01): product and editorial Home heroes use 8px tag-to-title breathing room, 8px above and 10px below price, and 6px inactive / 16×6px active dots near the bottom. Editorial slides render optional tag and whole-INR price metadata. Relative repo hero image URLs resolve against the configured web origin in Expo. The local sample seed adds three active slides from existing product images without modifying existing slides; desktop web Hero styles remain unchanged. Updated paths: `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/types/index.ts`, `app/APP_TRACKER.md`, `frontend/src/app/globals.css`, `frontend/src/features/store/editorial-hero-carousel.tsx`, `frontend/src/app/admin/hero-slides/page.tsx`, `backend/prisma/editorial/hero-slide.prisma`, `backend/src/seed-hero-slides.ts`.

Compact Home hero and editorial mobile images, 29 December 2026 (UX-01, ADM-01, ENG-01): the Expo product hero height is half its former screen-height formula, with smaller overlay type, CTA, and dots. Active editorial Hero Slides from the Home API take priority over the existing product hero; their images use `mobileImageUrl || imageUrl` with `cover`, and product slides remain the fallback. Mobile web uses the same active-slide priority and a 40svh banner below `md`, while desktop web product hero dimensions stay unchanged. Updated paths: `app/src/components/HomeHeroCarousel.tsx`, `app/src/components/EditorialHeroCarousel.tsx`, `app/src/screens/HomeScreen.tsx`, `app/src/types/index.ts`, `app/APP_TRACKER.md`, `backend/prisma/editorial/hero-slide.prisma`, `backend/src/hero-slides/`, `backend/src/storefront/storefront.service.ts`, `frontend/src/features/store/editorial-hero-carousel.tsx`, `frontend/src/app/globals.css`, `frontend/src/app/admin/hero-slides/page.tsx`.

Mobile loader sizing, 29 December 2026 (UX-01, ENG-01): the shared web full-screen loader below `md` and Expo `BrandedLoader` use a smaller constellation, arrival thumbnails, center emblem and botanical mark, brand title, quote, and progress track. Web desktop sizing from `md` remains unchanged; full-screen coverage, opaque `#FAF6F1` background, and loader lifecycle remain unchanged. Updated paths: `frontend/src/components/branded-loader.tsx`, `frontend/src/app/globals.css`, `app/src/components/BrandedLoader.tsx`, `app/APP_TRACKER.md`.

Footer orders link and web offer timing, 28 December 2026 (ORD-01, UX-01, MKT-01, ENG-01): web Footer renames the mixed `Shop` heading to `My Account`, merges the duplicate Order History and Track Orders entries into `Orders & Tracking` (`/account/orders`), and adds the working Profile Details route. Expo Footer likewise has one `Orders & Tracking` link to `OrderList`. The web automatic offer popup keeps its 10,000ms initial countdown but now pauses behind the initial or navigation loader, giving shoppers the full delay after the page is visible; the existing 45,000ms post-dismissal cooldown and manual modal timing remain unchanged. Updated paths: `frontend/src/components/store-footer.tsx`, `frontend/src/features/store/offer-popup-manager.tsx`, `app/src/components/AppFooter.tsx`, `app/APP_TRACKER.md`.

Blog topic badge and filter spacing, 28 December 2026 (UX-01, ENG-01): web Blog detail and shared web/Expo BlogCard badges use a clean `#E8DBC9` → `#DFCEB8` → `#D5BCA1` Sand gradient with `#B91C1C` text, no border or dark shadow, and a white-only sheen. The web Journal filter gaps are tighter above and below; Expo BlogList tightens only the subtitle-to-filter and filter-to-cards gaps while keeping the heading-to-subtitle spacing. Card geometry, horizontal pill scrolling, article actions, quote styling, and footer spacing remain unchanged. Updated paths: `frontend/src/app/globals.css`, `frontend/src/features/store/blog-list-page.tsx`, `app/src/components/BlogCard.tsx`, `app/src/screens/BlogDetailScreen.tsx`, `app/src/screens/BlogListScreen.tsx`, `app/APP_TRACKER.md`.

Signup viewport fit, 28 December 2026 (ORD-01, UX-01, ENG-01): `/signup` now serves the existing web registration form alongside `/register`. Registration alone uses bounded `dvh` sizing below the sticky header for its content, field rhythm, inputs, heading, submit action, and login link; the footer follows the first viewport. Expo `RegisterScreen` uses window-height clamps for the same spacing and field/button sizes while retaining keyboard avoidance, and now shows the five password rules only while its password field is focused and incomplete plus live confirmation match feedback. Login and the underlying registration/verification APIs are unchanged. Updated paths: `frontend/src/app/signup/page.tsx`, `frontend/src/features/auth/auth-shell.tsx`, `frontend/src/features/auth/form.tsx`, `frontend/src/app/globals.css`, `frontend/src/components/app-frame.tsx`, `frontend/src/components/header.tsx`, `frontend/src/features/auth/service.ts`, `frontend/src/features/store/offer-popup-manager.tsx`, `app/src/screens/RegisterScreen.tsx`, `app/src/components/AuthShell.tsx`, `app/src/components/FormField.tsx`, `app/src/components/PasswordField.tsx`.

Shop The Edit mobile alignment, 28 December 2026 (UX-01, ENG-01): mobile web and Expo align the COLOR STORIES eyebrow, Shop The Edit heading, subtitle, and Explore action to the photo's horizontal edges. The heading and action share a centered row, with the subtitle 10px below it. Web changes apply only below `md`; desktop layout and the existing photo, copy, colors, and gradient action remain unchanged. Updated paths: `frontend/src/features/store/homepage.tsx`, `frontend/src/app/globals.css`, `app/src/components/ShopTheEditSection.tsx`.

ProductCard price row polish, 28 December 2026 (CAT-01, UX-01, MKT-01, ENG-01): web and Expo ProductCard, Home motion cards, and Wishlist cards omit “Starts from” and show a single baseline-aligned row with a 15px mobile / 16px web desktop bold Espresso selling price and a smaller red struck-through original price only when higher. Expo uses 15px / 11.5px with tabular INR numerals. Existing card spacing and other card details remain. Updated paths: `frontend/src/features/store/storefront-ui.tsx`, `frontend/src/app/globals.css`, `frontend/src/app/wishlist/page.tsx`, `app/src/components/ProductCard.tsx`, `app/src/components/ReelVideoCard.tsx`, `app/src/screens/WishlistScreen.tsx`.

Order Cancel & Return modal equal-width action rows, 26 December 2026 (ORD-01, SHP-01, UX-01): `CancelOrderModal` and `OrderReturns` align their bottom actions in a single `flexDirection: 'row', gap: 10` row with equal-width (`flex: 1`), `44px`-tall `999px`-radius pill buttons (`Keep Order` / `Confirm Cancel` and `Cancel` / `Submit Return`), matching the web `grid-cols-2` modal action rows.

Blog detail tag badge & pull-quote contrast, 26 December 2026 (UX-01): `BlogDetailScreen` renders the category badge using the warm Sand `LinearGradient` (`#E5D6C4` → `#D5BCA1` → `#C6A989`) with `#B91C1C` bold uppercase text (`11px`), and `MarkdownContent` elevates `quote` blocks onto solid `#FFFFFF` cards (`borderWidth: 1`, `borderColor: '#E5D6C4'`, `borderLeftWidth: 4`, `borderLeftColor: '#8B5E3C'`, `borderRadius: 14`, `theme.shadows.card`), matching web `/blog/[slug]`.

Blog detail lower spacing, 26 December 2026 (UX-01): `BlogDetailScreen` tightens vertical rhythm below the article body (`marginTop: 20` on the `Shop All →` / `← Back to Blog` row, `marginTop: 24`, `paddingTop: 20`, and a `1px` `theme.colors.border` divider above `More to Read`, and `paddingBottom: 28` above `AppFooter`), matching web `/blog/[slug]`.

Blog topic filter slim pills, 26 December 2026 (UX-01): `BlogTopicFilter` renders compact single-row horizontal pills (`paddingHorizontal: 12`, `paddingVertical: 6`, `borderRadius: 999`, `fontSize: 12`, `gap: 8`), matching the mobile web `/blog` single-row scrollable pill bar (`< 768px`).

Why Shop With Us mobile header alignment, 26 December 2026 (UX-01): `WhyShopWithUsSection` places `THE LITTLE EXTRAS` eyebrow above a centered horizontal row (`flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12`) with a 2-line 20px `EditorialHeading` (`Why Shop With\n<Store Name>?`) on the left and a compact `size="sm"` (`12px`) `Shop Now →` button vertically centered on the right, matching web `/about` below `md:`.

Warm shimmer shadow-loading skeletons, 26 December 2026 (UX-01, CAT-01, ORD-01): added `app/src/components/Skeletons.tsx` (`SkeletonBox`, `ProductCardSkeleton`, `ProductGridSkeleton`, `OrderCardSkeleton`, `OrderListSkeleton`, `CartItemSkeleton`, `CartPageSkeleton`, `WishlistCardSkeleton`, `WishlistGridSkeleton`, `AddressCardSkeleton`, `AddressListSkeleton`, `ProfileSkeleton`) using `#EFE5D8` pulsing smoothly with `Animated.loop` (`useNativeDriver: true`, reduced-motion aware). Wired into `ShopAllScreen`, `CategoryProductsScreen`, `CollectionProductsScreen` (including filter/sort updates while keeping toolbars and bottom dock mounted), `OrderListScreen`, `CartScreen`, `WishlistScreen` (plus busy card opacity on `Move to Cart`), `AddressListScreen`, and `ProfileEditScreen`.

Search live suggestions height & loading skeletons, 26 December 2026 (CAT-01, UX-01): `SearchScreen` gives the suggestions `ScrollView` `flex: 1` / `flexGrow: 1` and wraps `Suggested Products` in a `minHeight: 248` container with 3 warm `#EFE5D8` / `#F4EFE6` skeleton rows, a Caramel `#8B5E3C` `ActivityIndicator` + `Searching…` status, and a centered empty state (`minHeight: 240`) so the results area never shrinks or jumps while typing. Matches web `StoreSearchOverlay` (`md:h-[min(576px,80dvh)]`).

Full-screen loading experience parity, 26 December 2026 (UX-01, ENG-01): `BrandedLoader` uses `StyleSheet.absoluteFill`, `flex: 1`, solid `#FAF6F1`, `zIndex: 9999`, and `elevation: 9999` with `margin: 0` / `padding: 0` on the outer container so initial app boot covers 100% of the viewport (including headers and tab bars), paired with an 8000ms safety timeout in `InitialLoadContext` so the loader cannot get stuck. Matches web `BrandedLoader` (`fullScreen`) across initial load and route transitions.

About screen Visit & Contact Us photo, 26 December 2026 (UX-01): `AboutScreen` adds the warm interior photo (`aspectRatio: 4 / 5`, `maxHeight: 360`, `borderRadius: 16`) in the `Visit & Contact Us` section above `StoreContactDetails`.

Address form default toggle spacing, 26 December 2026 (ORD-01, UX-01): `AddressForm` adds explicit `gap: 12` and `paddingVertical: 6` on the `Set as default address` row for clean horizontal separation and vertical alignment.

My Orders Sort By & non-yellow status badges, 26 December 2026 (ORD-01, UX-01): `OrderListScreen` adds a `Sort By` picker (`Newest First`, `Oldest First`, `Total: High to Low`, `Total: Low to High`) with a white `#D5BCA1`-bordered pill trigger and bottom-sheet modal. `OrderStatusBadge` replaces yellow/amber tones on `Pending` / `Pending Payment` / `On Hold` with Cool Slate Blue (`#334155`) and `New` / `Confirmed` / `Processing` / `Packed` with Soft Ocean Teal (`#1E5F74`).

PDP main gallery viewport fit, 26 December 2026 (UX-01, CAT-01): `ImageGallery` caps its slide height to `Math.min(width * 0.72, height * 0.44, 380)` with `resizeMode="contain"` on `#F4EFE6` so the full product photo fits cleanly within the initial screen height on standard phones without cropping, and `ProductDetailScreen` tightens the `About`/`Reviews` tabs top margin to `18px`.

PDP tags + rating row, 26 December 2026 (UX-01, CAT-01): `ProductDetailScreen` places product tags on the left and `StarRating` on the right in a single wrapping row (`justifyContent: 'space-between', alignItems: 'center'`), hiding the rating when `count === 0` so tags stay left-aligned without empty space.

PDP offer callout surface contrast, 26 December 2026 (MKT-01, UX-01): `ProductOfferCallout` uses an elevated `#FFFFFF` surface, `borderWidth: 1` (`#D5BCA1`), a `4px` `#8B5E3C` left accent stripe, `borderRadius: 12`, and soft `#25221F` shadow (`elevation: 2`) so it stands out cleanly from the warm page background while keeping the discount pill, title, and validity date unchanged.

Account hub and Profile Details separation, 26 December 2026 (ORD-01, UX-01): `AccountScreen` presents an elevated `#FFFFFF` summary card (with a direct `Profile Details →` link), `#E5D6C4`-bordered navigation cards (`Profile Details`, `My Orders`, `Manage Addresses`, `Wishlist`), and a full-width solid `#DC2626` `Sign Out` button (`borderRadius: 12`, `height: 48`, white `SignOut` icon + label) over the `#FAF6F1` background. `ProfileEditScreen` uses matching `#FFFFFF` card elevation on `#FAF6F1` with a `← Back to My Account` link.

Register screen compact layout, 26 December 2026 (ORD-01, UX-01): `RegisterScreen` passes `compact` to `AuthShell`, `FormField`, and `PasswordField` so the registration form fits comfortably within a single screen with tightened vertical padding, heading/intro spacing, `42px` input heights, and `11px` field gaps, while keeping keyboard avoidance, validation, and `LoginScreen` unchanged.

PDP Similar Pieces, 26 December 2026 (CAT-01, UX-01): the Expo section heading decreases from 26px to 22px and uses a Similar-only ProductCard variant. Its cover changes from 4:3 to 3:2, title from 13px to 12px, and price from 13px to 12px, with tighter body padding. Web Similar cards use 20px mobile/24px desktop heading, 3:2 covers, one-line 11.5–12px titles, and 12–13px prices. The heading and View All share one row without carousel arrow buttons on web and Expo; horizontal swipe remains. Home, Shop, and other shared card surfaces retain their original sizes.

Applied filter chip surface, 26 December 2026 (CAT-01, UX-01): web and Expo listing chips now share a lighter Warm Beige `#F0E7DA` background and soft `#DCCBB6` border. Web was `#E5D6C4`/`#C6A989`; Expo was white/`rgba(170, 160, 147, 0.35)`. Chip geometry, labels, remove controls, Clear all, and white Filter/Sort actions remain unchanged.

Filter typography, 26 December 2026 (UX-01, CAT-01): only the Expo Filter drawer title is italic; page Filter triggers remain upright. Filter section headings use Manrope Medium instead of Bold, and facet, availability, offer, and price input options use Manrope Regular instead of Medium. The web Filter drawer heading is italic, with section headings at weight 500 and option labels at weight 400. Filter behavior and layout remain unchanged.

BlogCard text rhythm, 26 December 2026 (UX-01): shared Expo Home, Blog list, and related-story cards tighten title line height from 20px to 19px and excerpt line height from 20px to 18px. Title-to-excerpt margin decreases from 8px to 6px; meta margin and top padding decrease from 14px/10px to 10px/8px. Web Home and Journal cards use the matching tighter title and excerpt leading and gaps. Image geometry, typography size, topic styling, colors, and card effects are unchanged.

ProductCard price-row spacing, 26 December 2026 (UX-01, CAT-01): shared Expo ProductCard and Wishlist cards now give their price rows 8px top and bottom margins, matching web Home, Shop, and Wishlist cards. Card widths, image ratios, price typography and single-line formatting, heart and rating controls, ribbons, and shadows remain unchanged.

My Orders card actions, 26 December 2026 (ORD-01, SHP-01, UX-01): web and Expo cards add compact Cancel and Return actions using the backend `canCancel` flag and the same per-order returns eligibility response as Order Details. Expo shares one cancellation modal between list and detail, with the existing `orders/:id/cancel` endpoint, and its card Return action opens the existing Order Details return sheet and returns to the refreshed list after submission. Card actions use 34px web heights and compact 12px native labels with 7px vertical padding; View Details and Retry Payment remain. Native FAQ and returns policy copy now describe the available cancellation action. Backend status, shipment, return-window, and quantity rules are unchanged; no Replace card action was added.

Wishlist gradient visibility and size, 26 December 2026: saved web and Expo hearts now map the shared gradient directly across the 24-unit path with `userSpaceOnUse` from `(2,6)` to `(22,18)` and stops `#FF002A` 0%, `#FF0A14` 38%, `#FF4500` 72%, `#FF6A00` 100%. Expo ProductCard and Wishlist heart size props increase 21→25 (rendered SVG 25→29), and PDP 30→34 (SVG 34→38); transparent tap targets increase 36→40 and 44→48. Web card/Wishlist SVGs increase 28→32px and PDP 28→32px mobile / 32→36px desktop. Unsaved black fill stays at 0.25 opacity with a white outline; hover and press behavior remain. This supersedes the earlier percentage gradient stops below.

Wishlist heart sync, 26 December 2026 (UX-01, ORD-01): web and Expo product, wishlist, and PDP toggles use the same sharp-tip heart path and saved diagonal SVG gradient (`#FF002A` at 0%, `#FF001E` at 40%, `#FF320D` at 72%, `#FF4F00` at 100%), with a unique gradient ID per icon and no saved stroke. Unsaved fill is solid black at 0.25 opacity with a white path outline. The former web smoke gradient used 0.40–0.58 opacity; Expo used 0.65–0.86 stop opacity. Removed the Expo gloss path and outer shadow to match the clear web button, while retaining size, placement, press animation, and wishlist behavior.

# Expo storefront parity update — 24 December 2026

ProductCard soft drop shadow, 24 December 2026: updated `theme.shadows.card` to `shadowColor: '#25221F'`, `shadowOffset: { width: 0, height: 3 }`, `shadowOpacity: 0.08`, `shadowRadius: 8`, `elevation: 3` across `ProductCard` and `WishlistScreen` (applied on solid `#FFFFFF` outer surfaces without `overflow: 'hidden'`).

Mobile Sort | Filter bottom dock & compact FilterModal typography, 24 December 2026: replaced the top inline Filter/Sort pill buttons in `BrowseToolbar` with a shared fixed bottom `BrowseBottomBar` (`Sort | Filter` with `#FAF6F1` surface, `#E5D6C4` divider/border, Caramel active sort dot, and `#8B5E3C` filter count badge) across `ShopAllScreen`, `CategoryProductsScreen`, `CollectionProductsScreen`, and `SearchScreen` (with `+64` bottom FlatList clearance); reduced `FilterModal` typography (`15px` header, `13px` section headings, `12px` options/buttons, `11px` price helper).

PDP mobile polish, 24 December 2026: single-row `11px` breadcrumb (`BreadcrumbHeader` with `flexShrink` category and `flex: 1` truncated product name), removed thumbnail strip from `ImageGallery`, added `3.5s` auto-slide with touch pause/resume and `1 / N` counter pill (`Math.round(Math.min(width * 0.72, 380))` height), tightened `ProductDetailScreen` title (`32px`/`36px`) and spacing so variant price sits cleanly above the sticky bottom bar.

ProductCard compact proportions & conditional rating badge, 24 December 2026: shared native `ProductCard` and `WishlistScreen` cards now use a `4:3` landscape image (`borderTopLeftRadius`/`borderTopRightRadius: 16`), compact body padding (`paddingHorizontal: 10, paddingTop: 14, paddingBottom: 10`), `13px` single-line truncated title, compact `11px`/`13px` `PriceDisplay` row, and a `#008900` rating badge pill (`11px` bold white rating + filled white star) straddling the bottom-left image seam ONLY when `averageRating` / `rating` > 0 and `reviewCount` > 0.

# Expo storefront parity update — 22 December 2026

Requirement IDs: CAT-01, UX-01, ORD-01, SHP-01, MKT-01, ADM-01, ENG-01. This section supersedes older visual notes below where they conflict.

| Phase | Completed in this update | Still pending |
| --- | --- | --- |
| 1 — Theme, buttons, ribbons, typography | Added Cream and semantic tokens; shared primary CTAs use the Espresso → Caramel gradient; product and category ribbons use Sand gradients; AppText uses lining tabular numerals; static editorial headings split the final italic word; dynamic product and blog titles stay upright. | Review every less-used heading on device. |
| 2 — Cards and Home | ProductCard prices stay in one row; SVG heart has fill and gloss only inside its path with a transparent target; Home category grid, white Edit, opposing gift-photo float, envelope newsletter, taller Journal covers, and shared-copy FAQ accordion with View All route are in place. | Visual review at 360–390px. |
| 3 — Search | Cream search layout, live keyword suggestions, product previews with cart action or variant selection, promo banner, and working Quick Links. | Device keyboard and layout review. |
| 4 — Coupons and offers | Cart ticket, public offers sheet, manual entry for personal codes, All/Coupons/Offers filters, locked shortfall cards, live savings footer, and Sage coupon confirmation. Public list is sourced only from `coupons/available`; manual codes use the server cart validation. | Authenticated apply/remove and small-screen visual walkthrough. |
| 5 — Orders and returns | Cream order metadata bar, derived piece count, equal-width action row, text-only status colors, single-row unit price, return eligibility and status from the server, item/quantity selection, reason, resolution, details, optional proof-photo upload, server-formula refund estimate, submit, refresh, and REQUESTED cancellation. | Authenticated delivery/return lifecycle walkthrough; customer order API does not currently return payment method. |
| 6 — FAQ, policy, wishlist, addresses, auth | Shared web FAQ copy on Home and FAQ, larger single-divider accordions, Soft Beige help card, padded Contact Support CTA, address and wishlist headings, pinned address actions. Login's Welcome/back heading was already present. | Device visual review. |

Verification: `npx tsc --noEmit` passed; Android `npx expo export --platform android` passed; `git diff --check` passed. Configured live `coupons/available?cartTotal=1000` returned HTTP 200 with two public coupons and three automatic offers; public Home and Shop search endpoints returned HTTP 200; returns endpoint returned HTTP 401 without customer auth as expected. Home briefly returned HTTP 500 on the first request, then recovered to HTTP 200. Authenticated returns/coupon actions could not be exercised without a customer session. No emulator or 360–390px device session was available. EAS production build and push notifications remain pending.

Modified paths in this update:

- `app/APP_TRACKER.md`
- `app/app.json`
- `app/package-lock.json`
- `app/package.json`
- `app/src/components/AddressCard.tsx`
- `app/src/components/AppButton.tsx`
- `app/src/components/AppFooter.tsx`
- `app/src/components/AppHeader.tsx`
- `app/src/components/AppText.tsx`
- `app/src/components/BlogCard.tsx`
- `app/src/components/BrowseToolbar.tsx`
- `app/src/components/CartCouponTicket.tsx`
- `app/src/components/CartItemRow.tsx`
- `app/src/components/CategoryCard.tsx`
- `app/src/components/CategoryOfferSunburst.tsx`
- `app/src/components/CouponAppliedModal.tsx`
- `app/src/components/CouponBox.tsx`
- `app/src/components/CouponOffersSheet.tsx`
- `app/src/components/EditorialHeading.tsx`
- `app/src/components/FilterModal.tsx`
- `app/src/components/GiftWrapOption.tsx`
- `app/src/components/HomeFaqSection.tsx`
- `app/src/components/MarkdownContent.tsx`
- `app/src/components/OffersMarqueeStrip.tsx`
- `app/src/components/OrderCard.tsx`
- `app/src/components/OrderReturns.tsx`
- `app/src/components/OrderStatusBadge.tsx`
- `app/src/components/OrderStatusTimeline.tsx`
- `app/src/components/OrderSummaryCard.tsx`
- `app/src/components/PaginationControls.tsx`
- `app/src/components/PolicyLayout.tsx`
- `app/src/components/PolicyQuestions.tsx`
- `app/src/components/PriceDisplay.tsx`
- `app/src/components/ProductCard.tsx`
- `app/src/components/ProductOfferCallout.tsx`
- `app/src/components/ProductReviewsTab.tsx`
- `app/src/components/SearchBar.tsx`
- `app/src/components/ShopTheEditSection.tsx`
- `app/src/components/StarRating.tsx`
- `app/src/components/StoreContactDetails.tsx`
- `app/src/components/TabBar.tsx`
- `app/src/components/ThoughtfulGestureSection.tsx`
- `app/src/components/VariantPriceSelector.tsx`
- `app/src/components/WishlistHeart.tsx`
- `app/src/config/theme.ts`
- `app/src/screens/AddressListScreen.tsx`
- `app/src/screens/BlogDetailScreen.tsx`
- `app/src/screens/CartScreen.tsx`
- `app/src/screens/CheckoutScreen.tsx`
- `app/src/screens/FAQScreen.tsx`
- `app/src/screens/HomeScreen.tsx`
- `app/src/screens/OrderDetailScreen.tsx`
- `app/src/screens/OrderListScreen.tsx`
- `app/src/screens/PaymentResultScreen.tsx`
- `app/src/screens/ProductDetailScreen.tsx`
- `app/src/screens/SearchScreen.tsx`
- `app/src/screens/WishlistScreen.tsx`
- `app/src/services/offersApi.ts`
- `app/src/services/returnsApi.ts`

---

Login editorial heading, 20 December 2026: native `LoginScreen` renders “Welcome” in regular upright Cormorant Garamond and “back” in regular italic, with a 4px right inset. Shared `AuthShell` keeps the existing page heading size and uses the editorial line height only for Login; Register retains its prior title treatment.
Cart checkout action typography, 21 December 2026: `CartScreen`'s Order summary “Proceed to Checkout” label uses 16px Manrope SemiBold at 600 weight with 14px vertical button padding. The shared `OrderSummaryCard` applies this only to the Cart variant; checkout retains its existing dimensions and behavior.
Cart coupon confirmation, 21 December 2026: `CouponBox` forwards only a successful Apply response to `CartScreen`, which displays `CouponAppliedModal` with the returned coupon code and the same `couponDiscountPaise` used by `OrderSummaryCard`. The compact Warm Ivory card uses a Caramel check badge, entrance spring, exit fade, outside/close/Awesome dismissal, and a 3.5-second timer. Invalid coupons, cart refreshes, and already attached coupons do not open it. Backend coupon pricing and validation are unchanged.
Filter modal icon alignment, 20 December 2026: the native filter header and every accordion heading use 20px horizontal padding, with the close icon and chevrons centered in matching 32px right-edge slots. Expanded option insets retain their width through matching 20px side margins.
Filter modal nested options, 20 December 2026: each expanded Price, facet, Availability, and Offers accordion body in the native `FilterModal` uses an 8%-white translucent rounded inset with a Sand left hairline and 14px horizontal / 12px vertical padding. Expanded headings and chevrons use Sand; options, controls, and pinned actions retain their dark-glass presentation.
Filter modal dark glass, 20 December 2026: the shared native `FilterModal` now uses a dark `BlurView` at intensity 65 over translucent `#141414`, with Warm Ivory headings and labels, Sand helper text and active slider range, white hairline dividers, Caramel selections, and high-contrast pinned CLEAR / APPLY FILTER pills. Filter state, catalogue data, and toolbar/chip behavior are unchanged. This supersedes the frosted cream filter sheet presentation recorded below.
PDP Wishlist heart placement, 19 December 2026: the native main image gallery places its Wishlist heart at the top-right with 14px inset and a 30px icon in a 44px transparent tap target. The shared unsaved smoky blur halo, saved pure-red fill, and pop motion remain; ProductCard hearts keep their existing size and placement. Web PDP uses the same top-right placement with a 28px mobile and 32px desktop icon.
Product offer ribbon gradient, revised 19 December 2026: shared native `ProductOfferRibbon` (ProductCard and Wishlist) uses a clipped 135-degree Terracotta-to-Caramel gradient, white bold uppercase text, thin white satin edges, and a Charcoal lift shadow, plus a 1.4-second clipped satin sheen that pauses for reduced motion. Web product, motion, and Wishlist ribbons use the same colors with a faster 1.25-second scale pulse and matching sheen. Ribbon placement, discount text, image cropping, and Wishlist heart styling remain unchanged.
Category offer badge gradient, 19 December 2026: native Home and directory `CategoryCard` offer badges share a rounded Terracotta-to-Caramel gradient, white bold uppercase text, satin border, lift shadow, and 1.4-second clipped sheen that pauses for reduced motion. Web Home mobile and desktop category cards and the category directory use the matching treatment. Badge positions, card layout, category labels, and navigation remain unchanged.
Product card heart size, 19 December 2026: web ProductCard and Wishlist floating heart icons measure 24px; native ProductCard and Wishlist icons measure 21px. Button placement, tap target, halo, and saved styling remain unchanged.
Product card image and floating heart, 19 December 2026: shared `ProductCard` and Wishlist cards use full-bleed images with matching 16px top corners and no white notch or concave fillets. A top-right heart floats directly on the photo: the unsaved white outline retains its edgeless dark blur halo, while the saved red fill has no halo, shadow, or background. The Sand ribbon, wishlist toggle, and pop behavior remain. This supersedes the earlier 19 December notch decisions below.
Product card corner and saved-heart polish, 19 December 2026: shared `ProductCard` and Wishlist cards match the card, image, and white notch at the 16px top-right corner while retaining both 12px concave SVG fillets. Unsaved outline hearts keep the dark halo; saved red hearts render without the blur, radial smoke, or dark duplicate icon. The toggle and pop behavior remain.
Product card full-bleed images, 19 December 2026: shared `ProductCard` and Wishlist cards remove outer card borders and image inset rounding so photos reach the top and both sides of the white card. A flush white top-right concave notch with two 12px SVG fillets holds the existing Wishlist heart; the Sand offer ribbon still clips at the rounded top-left corner. Text padding remains below the photo. PDP gallery hearts and commerce behavior are unchanged.
Product card corners, 17 December 2026: shared `ProductCard` and Wishlist cards show a clipped diagonal Sand offer ribbon at the top-left and the existing frosted Wishlist heart at the top-right. PDP hearts remain at the bottom-right. Discount eligibility, Wishlist state and toggle, and card navigation are unchanged.
Wishlist image halo, 17 December 2026: the shared `WishlistHeart` on product cards and the PDP gallery puts a subtle native blur and transparent radial smoke fade behind the white or saved-red icon. The button stays transparent and borderless, with its existing toggle and pop motion.
Home Journal strip, revised 17 December 2026: `HomeScreen` independently loads up to nine newest published blogs from the public API and places a horizontal Journal row after The Studio Note and before `AppFooter`. It hides on an empty or unavailable list; cards open `BlogDetail`, the header opens `BlogList`, and pull-to-refresh reloads stories. Home Journal card wrappers add a soft Charcoal shadow with extra vertical scroll clearance. This supersedes the earlier note that Home has no Journal section.
Branded loader typography, 15 December 2026: `BrandedLoader` uses the already loaded Cormorant Garamond 600 SemiBold title and 600 SemiBold Italic rotating quote, with 600 weight and text clearance. Visual palette, bubble/ring animations, and cached arrival images are unchanged.
Home category offer heading wrap, 14 December 2026: the category title’s final word and pulsing offer seal render as one wrapping group beside Shop All, so long names do not leave the seal on its own line.
Home category offer pulse, revised 19 December 2026: the terracotta heading seal scales to 48px on phones, 56px on tablets, and 64px on wide screens. A 1.1-second native-driven scale loop pulses between 1 and 1.12, pauses for reduced motion, and keeps the Shop All row wrapped with extra clearance.
Home editorial split actions, 14 December 2026: Thoughtful Gesture and Shop the Edit now show overline, heading, description, then CTA in a left-aligned vertical stack; navigation and product cards are unchanged.
Home category offer seal alignment, 14 December 2026: `CategoryOfferSunburst` uses a 40px phone seal with proportional Manrope labels, and `HomeSectionHeader` centers the heading, seal, and Shop All action without a top offset. Long heading groups can still wrap. Web scales the same seal from 40px on phones to 48px on tablets and 56px on wide screens.
# Mobile App Progress Tracker

Blog Card cover height, 20 December 2026: shared native `BlogCard` cover uses a 32:23 aspect ratio, making its full-bleed image 15% taller at the same card width on Home, Journal, and related stories. It also uses a borderless white shell, bottom image vignette, and Terracotta-to-Caramel topic badge with reduced-motion-aware sheen. Web uses the matching ratio and gives the Home Journal scroll track 16px top and 32px bottom clearance. Card content and navigation remain unchanged.

Home Shop by Category 3D shadow, 18 December 2026: `CategoryCard` (`homeGrid`) adds a layered 3D elevation (`shadowColor: '#25221F'`, `shadowOffset: { width: 0, height: 8 }`, `shadowOpacity: 0.16`, `shadowRadius: 12`, `elevation: 8`), a `3px` Warm Taupe bottom lip, and subtle press feedback (`translateY: 2`), with `rowGap: 18` and `paddingBottom: 16` in `ShopByCategorySection` for shadow clearance.

BlogCard full-bleed refinement, 18 December 2026: `BlogCard` now uses a `16px`-radius `#FFFFFF` card with `overflow: 'hidden'` and full-bleed 16:10 cover image (top-left `#FFFFFF` tag pill at `top: 12, left: 12`), `15px` (`lineHeight: 20`) Manrope SemiBold Charcoal title, 2-line Soft Grey excerpt, and bottom `CalendarBlank` date `|` `Clock` read-time row.

PDP Similar Pieces row, 18 December 2026: `ProductDetailScreen` loads up to ten same-category products (excluding the current item) and renders a horizontal `Similar Pieces` `ScrollView` of `ProductCard` tiles below `About` / `Reviews` with a `View all →` pill to `CategoryProducts`, hiding automatically when no sibling items exist.

PDP variant selector and stock row, 18 December 2026: `VariantPriceSelector` removes the stock status label from inside variant price pills, centers the current and strikethrough prices with balanced padding and faded out-of-stock styling, and `ProductDetailScreen` displays the selected variant's attributes (`Size`, `Colour`, etc.) and live stock status row (`In Stock`, `Low Stock`, `Out of Stock` with status dot) directly below.

Wishlist header spacing, 18 December 2026: `WishlistScreen` places its left-aligned heading and saved count above the list at the same compact top spacing as native Shop, so empty and populated states share one header position. Wishlist data and actions are unchanged.

About contact icon alignment, revised 18 December 2026: `StoreContactDetails` bottom-aligns each contact icon with its first-row label and places the value directly beneath the label, keeping existing values, links, and palette.

Mobile Studio Note envelope card, 18 December 2026: `NewsletterSection` now presents a white rounded card with a radiating Caramel/Sand envelope illustration, centered heading and concise copy, stacked email field and Caramel Subscribe button, and the short privacy note. The existing `/api/newsletter/subscribe` service, validation, loading, confirmation, error, and entrance animations remain intact. This supersedes the earlier native newsletter presentation note below.

Home category typography and Shop the Edit action, 18 December 2026: the white-band Shop by Category titles use the already loaded Cormorant Garamond SemiBold Italic 600 face. Shop the Edit places its Explore button beside the heading under the collection overline, with the approved description below. Card grid, collection destination, and other Home sections remain unchanged. This refines the earlier 18 December label note and supersedes the Shop the Edit portion of the 14 December stacked-action note.

Home Shop by Category label refinement, 18 December 2026: the two-column Home cards now use a white label band, centered 18px Cormorant Garamond Italic names in Charcoal, a subtle Warm Taupe border, and a soft warm shadow. The image ratio, Sand offer badges, category navigation, grid, and directory cards remain unchanged. This supersedes the Caramel/uppercase label presentation in the earlier 18 December grid note.

Home Shop by Category grid, 18 December 2026: `ShopByCategorySection` now shows two equal-width columns of Home-only `CategoryCard` variants. Each card has a 4:5 category image with the existing Sand offer badge and a solid Caramel Brown band with centered uppercase Warm Ivory title. The horizontal list and Home Shop Now pills are removed; category routes, Explore action, directory cards, and section spacing stay the same. This supersedes the 15 December standard-row note below.

Wishlist layout correction, 16 December 2026: Product card and PDP hearts explicitly use transparent button surfaces with icon shadow and the existing pop motion; the PDP heart remains over the main gallery image. Wishlist uses full-width single-column cards with 16px gutters and a full-width Caramel action showing the bag icon and Move to Cart text together on one row at mobile width. Counts and wishlist persistence are unchanged.

Wishlist, 16 December 2026: Guest product IDs persist in AsyncStorage and merge into a user-owned wishlist after sign-in. Product cards and details show animated red saved hearts. The dedicated nested Wishlist screen retains the TabBar and supports live prices, stock, removal, and Move to Cart or variant selection.

Live search suggestions, 15 December 2026: `SearchScreen` now debounces live public shop queries by 250ms, cancels stale requests, and shows keyword suggestions, up to six product previews, quick links, and a See all products action. Keyboard Search still opens the existing filtered 2×2 results grid with its filters and pagination. The shared search input now says “Search for...”.

Shop by Category standard row, revised 15 December 2026: the coverflow experiment was manually removed. `ShopByCategorySection` again renders one horizontal `FlatList` of uniform 78%-width category cards, with normal swipe and tap navigation. The 3-copy loop, automatic scrolling, active scaling, and pagination dots are gone. Card colors, offer ribbons, destinations, Explore action, and Home section spacing remain unchanged.

Warm Ivory & Caramel Brown theme migration, 14 December 2026: `src/config/theme.ts` now owns the shared `#F4EFE6` Warm Ivory, `#E5D6C4` Soft Beige, `#D5BCA1` Sand, `#8B5E3C` Caramel (`#734D30` pressed), `#AAA093` Warm Taupe, `#25221F` Charcoal, `#887D70` Soft Grey, and white surfaces. Home, browse/filter controls, product detail, cart/checkout, account, editorial screens, loader, frosted TabBar, newsletter, and charcoal footer use these tokens. The terracotta category sunburst and red original-price accents remain. Existing fonts, animations, navigation, data contracts, and commerce flows are unchanged; this supersedes older green, mint, peach, and cream color descriptions below.

Total Screens: 31 | Empty (Pending): 3 | Implemented: 28
Total Components: 79 | Empty (Pending): 20 | Implemented: 59

Phase 1, Step 1: storefront theme tokens, Cormorant Garamond and Manrope font loading, branded React Navigation theme, dark status bar, and `AppText` are implemented. Customer screens and their existing placeholders remain at their tracked statuses.
Phase 1, Step 2: timeout-aware mobile API client, secure Bearer access token storage, and the six core UI primitives below are implemented. Other component placeholders remain empty.
Phase 2: typed customer API services, `AuthContext` session restore and 401 handling, `CartContext` guest preview/account sync/additive merge/coupons/gift options, and the live Cart tab badge are implemented. State and service modules are outside the Screens and Components tables.
Phase 3: product, category and reel cards, the timed mobile hero, and the live offers ticker are implemented with Expo LinearGradient and Video. The Home screen now uses these components. All remaining component placeholders remain empty.
Hero banner CTA: the populated `HomeHeroCarousel` uses a Cream White pill with charcoal Manrope bold text and arrow, subtle elevation, and the existing press scale and opacity feedback. The light fallback and other primary actions retain Forest Green fills.
Home section headings: `HomeSectionLayout` shares Cormorant upright and final-word italic typography with 1.2 line height and right glyph clearance across offers, fixed sections, and dynamic category rows. Shop the Edit and A Thoughtful Gesture are the visible headings; newsletter italicizes “Note”. Every section overline sits above a wrapping heading and CTA row with centered alignment (`rowGap: 8`, `columnGap: 12`); Shop the Edit, gifting, and all shared category, motion, and featured headers follow the same structure. Long category offer rows anchor the CTA beside the heading when the seal wraps below it.
Home category offer seals, 12 December 2026: every curated `Shop <Category>` product row with an active category offer shows a reusable 48px terracotta `CategoryOfferSunburst` beside its heading, with a 24-lobe SVG seal and two-line cream discount text. The overline sits above the heading, seal, and Shop All button row; the left heading group wraps with 10px horizontal / 8px vertical gaps while the button stays on the right. The offer comes from the existing public offers response; rows without an offer remain unchanged. Category tile badges and promotion rules are unchanged.
Home section spacing, revised 15 December 2026: shared Home content frames, Shop the Edit, and Newsletter use width-based vertical padding of 8.25% of the current window width, rounded to whole pixels (10% above the prior 7.5%). Hero and live-offers ticker retain their compact spacing; section backgrounds remain contiguous.
Cart summary presentation, 12 December 2026: `CartScreen` places the existing coupon flow inside the white `OrderSummaryCard`, with a pill input and high-contrast Apply button, item-count badge, subtotal/savings/gift/shipping breakdown, emphasized estimated total, full-width checkout pill, and secure-payment trust line whose shield aligns with the first text line on narrow screens. The shared summary no longer shows a Continue Shopping button in cart or checkout; the cart empty state still links to the shop. The shared checkout summary omits the coupon editor. Guest/account cart actions, coupon handling, gift writes, and TabBar clearance remain intact.
Phase 4, Step 1: the native Home screen composes all finalized storefront sections with parallel public data loading, curated category product rows, pull-to-refresh, a branded Safe Area header, and loading/error states. `ShopTheEditSection` replaces the editorial collections placeholder under its final section name.
Phase 4, Step 2: the category directory and category product screens use the live public catalogue, one-level child navigation, shared compact breadcrumbs, a two-column card grid, pull-to-refresh, and category product pagination.
Category directory CTA refinement, 11 December 2026: `CategoriesScreen` passes `showCta={false}` to each full-card `CategoryCard` press target. Directory tiles keep the white category title, gradient scrim, offer badge, and press feedback without a “SHOP NOW” pill. The Home card presentation is governed by the 18 December grid decision above.
Phase 4, Step 3: Shop All, category, and collection product screens use a pinned shared one-row Filters / Sort by toolbar above their two-column grids, followed by a count and Clear all row and wrapping, individually removable active filter chips (`flexWrap: 'wrap', gap: 8`, `paddingHorizontal: 16`, `13px` Manrope semibold, white pills with `rgba(53, 75, 61, 0.22)` border). Removing one selected facet value preserves other values and refreshes page-one results. The shared filter sheet (`FilterModal`) uses a frosted cream glass surface (`BlurView` `intensity={42}`, `tint="light"`, `experimentalBlurMethod="dimezisBlurView"` with `rgba(255, 248, 239, 0.56)` tint, `rgba(53, 75, 61, 0.14)` border, and `rgba(28, 31, 29, 0.28)` outer scrim), has Price open by default, other supported catalogue filters in collapsed accordions, a catalogue-derived highest price, synchronized price pills and dual-thumb range, and pinned CLEAR / APPLY FILTER buttons. Collection routes preserve their collection scope while allowing other filters. Five-option sorting and page-by-page loading remain available. `featured=true` is an additive public catalogue filter and requires the updated backend deployment.
Phase 4, Step 4: Search uses a reusable rounded input, explicit keyboard Search or search-icon submission, cancellable page-one requests, root-category discovery, and paginated public shop results. Its pinned Filters / Sort by toolbar shares the same filter sheet and sorting as the other listing screens. The shared public `search` parameter matches all query words case-insensitively across product details, tags, categories, SKUs, and option labels; typing alone sends no request.
Listing refinement, 11 December 2026: Shop All, Category Products, Collection Products, and Search use one chip for each selected facet value, with one-tap removal and a recomputed Filters count. Price is one range chip; stock and sale are separate. All four keep `numColumns={2}`, 12px column gaps, and a 16px break between the toolbar/chips and product grid.
Phase 4, Step 5: Product detail has swipeable image/video media, variant-specific price and stock, active offer callout, cart and direct checkout actions, animated add confirmation, and About/approved Reviews tabs with an authenticated submission form.
Phase 5, Step 1: Login and registration use a shared native auth shell and fields, client-side and API field validation, structured post-auth return routes, and backend-required email activation. Existing `AuthContext` login continues the guest-cart merge.
Phase 5, Step 2: Cart uses live guest/account summaries, stock-aware item controls, eligible per-item gift wrapping and messages, server-validated coupons, and a checkout summary with shipping included in cost.
Phase 5, Step 3: Customer address management uses a shared validated address form in a full screen or checkout-ready modal, plus management and selection modes for saved address cards. Existing customer-only API routes own default selection and deletion.
Phase 5, Step 4: Checkout reviews live CART or DIRECT quotes, saves selected addresses and gift options, creates a server-priced order, and launches Razorpay Standard Checkout in an Expo WebView. Payment outcomes use backend verify/fail responses and order reconciliation; retry uses the existing retry-payment route. WebView UPI Intent support remains a payment-method limitation.
Phase 6, Step 1: Account shows read-only identity and storefront help links; Profile Details edits the signed-in customer name. My Orders and Order Details show immutable purchase snapshots, customer-safe status history, shipment tracking when available, and backend-guarded payment retry. The customer order API now includes a safe shipment projection and requires backend deployment for live tracking data.

Phase 6, Step 2: Journal list/detail, native Markdown reading, About, Contact, FAQ, and the four policy views are implemented. Public store details come from Admin settings. Remaining tracker placeholders are outside this editorial/support/policy phase and are listed with `[ ] Empty` below.
Journal presentation refinement, 11 December 2026: `BlogListScreen` uses an upright “The” and italic “Journal” Cormorant heading, a plain Manrope subtitle, and one-column article cards with 16px spacing. Shared `BlogCard` previews use a 16:10 cover or fallback, white 16px-radius surface, charcoal two-line title, optional two-line excerpt, an outline Tag beside the category, and an outline Clock beside reading time from the existing backend field. The date may wrap independently on narrow screens while each icon stays with its label. `AppFooter` labels the existing BlogList route “The Journal.” Home gains no journal section; blog API, publication visibility, and screen counts are unchanged.

Footer revision: `AppFooter` uses the homepage cream theme and `AmbientBackdrop`, public Store Details, existing navigation routes, and four local transparent payment logos under `assets/images/payments/`. It appears after Home, Account, About, Journal, Contact, FAQ, and policy content.

Category browse refinement: `CategoryProductsScreen` retains the shared Filter and Sort controls, now offers direct child categories within its route scope, and uses the same price, availability, sale, and attribute filters as Shop All. Filter or sort changes restart the paginated results at page one; an empty filtered result offers Clear Filters.

Social links integration: `socialLinksService.ts` fetches and caches active social links from `GET /social-links`, and `AppFooter` renders them below the store address (before My Account) as borderless 22×22 brand-colored icons (`react-native-svg` via `SocialLinkIcons.tsx`) that open external URLs via `Linking.openURL` (`AppHeader` remains clean without social links).

Bright & Premium theme overhaul: `src/config/theme.ts`, `AppButton`, `ProductCard` (4:5 portrait ratio, butter-yellow offer badge, minimal border), `CategoryCard`, `OffersMarqueeStrip` (two-row stacked layout: live indicator + "OFFERS LIVE NOW" header row above a 100%-width marquee pill row, matching `Shop In Motion`'s soft Peach `rgba(244, 220, 197, 0.45)` background with `#354B3D` / `#1C1F1D` text, animated `#354B3D` live dot, and `rgba(53, 75, 61, 0.35)` bordered offer pills), and `AppFooter` (`#354B3D` Forest Green background with `#FFF8EF` Cream White text and `#E8DFA5` highlight) now implement the 60/25/10/5 Bright & Premium palette.

Hero reveal animation: `HomeHeroCarousel.tsx` implements the Staggered Editorial Reveal (~780ms per active slide with `Easing.out(Easing.cubic)` and `useNativeDriver: true`: Ken Burns `1.04→1.0` on static images, tags glide, word-by-word masked title rise preserving final-word bold-italic, description, price, CTA, and animated pagination dots) while respecting `AccessibilityInfo.isReduceMotionEnabled()`.

Branded initial loading screen: `BrandedLoader.tsx` is mounted at root (`App.tsx` above `AppNavigation` via `InitialLoadContext`, `StyleSheet.absoluteFill`, `zIndex: 9999`) so `AppHeader`, `TabBar`, and screens stay completely hidden until initial `HomeScreen` backend data resolves or errors. Features `#FFF8EF` Cream White canvas, 3 drifting pastel blobs (`#F4DCC5` Peach, `#D7E5D1` Mint Sage, `#E8DFA5` Soft Butter Yellow), `#354B3D` botanical corner accents, 1:1 circular halo-framed breathing botanical mark with counter-rotating dual `#354B3D` / `#E9BFA8` rings, masked `Cormorant Garamond` brand title rise, 2.6s crossfading décor quotes, and a shimmering `#D7E5D1` / `#354B3D` / `#E8DFA5` progress bar, exiting smoothly (`opacity: 1 → 0`, `scale: 1 → 1.02`, 380ms, `useNativeDriver: true`, reduced-motion aware).

Directional scroll disambiguation: `HomeScreen` outer `ScrollView` and the horizontal carousels (`HomeHeroCarousel`, `ShopInMotionReelsSection`, `FeaturedPiecesSection`, `CategoryProductRow`, `ImageGallery`, `WhyShopWithUsSection`) use `directionalLockEnabled`, `nestedScrollEnabled`, and `scrollEventThrottle={16}`, while `OffersMarqueeStrip` uses `pointerEvents="box-none"` on the marquee track so vertical page scrolling is never blocked. Shop by Category is now a vertical grid.

Nested tab stacks: each tab (`Home`, `Shop`, `Search`, `Cart`, `Account`) wraps a `makeTabStack` `NativeStackNavigator` containing all browsing, account, and info/policy screens (`Categories`, `CategoryProducts`, `CollectionProducts`, `ShopAll`, `ProductDetail`, `BlogList`, `BlogDetail`, `About`, `Contact`, `FAQ`, `PolicyViewer`, `OrderList`, `OrderDetail`, `ProfileEdit`, `AddressList`, `AddressForm`) so the floating glass `TabBar` remains visible across all those routes, with `useTabBarClearance()` bottom scroll padding on every nested screen. Transactional/auth flows (`Checkout`, `PaymentResult`, `Login`, `Register`, `Activation`, `CheckEmail`, `AccessDenied`) remain on the outer `RootStack`.

Typography color hierarchy & alternating bands: updated `theme.ts` and `ProductCard`/`CategoryCard`/`HomeSectionLayout` so section headings use `#354B3D` Forest Green, product titles use `#1C1F1D` warm charcoal, descriptions/metadata use `#5C645E` warm slate, active prices use `#26533A` deep sage, original prices use `#C2413B`/`#DC2626`, and Home sections alternate `#FFF8EF`, `#F4DCC5`/45% Peach, and `#D7E5D1`/40% Mint Sage.

Offers marquee & Shop By Category redesign: `OffersMarqueeStrip` now uses a full-bleed `#F4DCC5` Peach strip with no outer borders, bold Manrope (`15px`) `"Offers Live Now"` heading with animated `#354B3D` live dot, and inline `phosphor-react-native` outline icons (`Sparkle`/`Tag`) + bold offer labels (`32px` gap) without pill boxes. `ShopByCategorySection` centers its bold Manrope (`25px`) heading and `"Explore all categories →"` link above a `78%` width peek carousel (`directionalLockEnabled`, `nestedScrollEnabled`, `12px` gap) of `3:4` portrait `CategoryCard` tiles (`12px` radius, `45%` bottom dark scrim, top-right `#E8DFA5` offer badge, bottom-centered bold Manrope white title, and bold Manrope white pill `"SHOP NOW"` CTA), with tightened `14px` horizontal padding across Home sections.

Newsletter signup (`NewsletterSection` & `newsletterService.ts`): positioned directly above `AppFooter` on `HomeScreen`, featuring a full-bleed `#D7E5D1` Mint Sage band with far-edge translucent `#354B3D` leaf silhouettes and an elevated `#FFF8EF` Cream White card. The default card has only “The Studio Note” heading, one sentence, a pill email input, and a full-width Forest Green Subscribe pill. Staggered `Animated` entrance (`useReducedMotion()` aware), inline validation, and the `CheckCircle` Mint Sage confirmation morph backed by `POST /api/newsletter/subscribe` remain intact.

BrandedLoader 3-bubble constellation upgrade: `BrandedLoader.tsx` & `loadingArrivalsCache.ts` now cache the top 3 New Arrival primary image URLs in `AsyncStorage` (with 3 bundled local thumbnails under `assets/images/loading/arrival-{1,2,3}.png` for instant frame-1 rendering and `onError` fallback) behind the `96×96` circular brand logo (`zIndex: 20`) in a 3-phase `6s` `Animated.loop` (`useNativeDriver: true`) with Peach `#F4DCC5`, Mint Sage `#D7E5D1`, and Soft Butter Yellow `#E8DFA5` halos (`~1.45×`), respecting `useReducedMotion()`.

Header & Footer weight bump: `AppHeader.tsx` brand title now uses `cormorantBold` / `cormorantBoldItalic` (`700`) and `AppFooter.tsx` link items use `manropeSemiBold` (`600`), while preserving the established font family, style, and weights across the rest of the app.

ProductDetailScreen sticky bottom action bar: `ProductDetailScreen.tsx` pins `Add to Cart` and `Order Now` side-by-side (`flexDirection: 'row', gap: 12`) at `bottom: Math.max(insets.bottom, 12) + TAB_BAR_PILL_HEIGHT + 8` above the floating glass `TabBar`, with matching `tabBarClearance + 80` bottom scroll padding.

## Screens Tracker

| Screen Name | File Path | Corresponding Web Route | Status |
|---|---|---|---|
| Home | `src/screens/HomeScreen.tsx` | `/` | [x] Implemented |
| Shop All | `src/screens/ShopAllScreen.tsx` | `/shop` | [x] Implemented |
| Category Products | `src/screens/CategoryProductsScreen.tsx` | `/categories/[slug]` | [x] Implemented |
| Collection Products | `src/screens/CollectionProductsScreen.tsx` | `/collections/[slug]` | [x] Implemented |
| Search | `src/screens/SearchScreen.tsx` | `/shop?search=...` (mobile Search tab; web Navbar/drawer) | [x] Implemented |
| Product Details | `src/screens/ProductDetailScreen.tsx` | `/products/[slug]` | [x] Implemented |
| Cart | `src/screens/CartScreen.tsx` | `/cart` | [x] Implemented |
| Wishlist | `src/screens/WishlistScreen.tsx` | `/wishlist` | [x] Implemented |
| Checkout | `src/screens/CheckoutScreen.tsx` | `/checkout` | [x] Implemented |
| Payment Result | `src/screens/PaymentResultScreen.tsx` | `/checkout/result` | [x] Implemented |
| Login | `src/screens/LoginScreen.tsx` | `/login` | [x] Implemented |
| Register | `src/screens/RegisterScreen.tsx` | `/register` | [x] Implemented |
| Email Activation | `src/screens/index.tsx` | `/activate` | [ ] Empty |
| Account Overview | `src/screens/AccountScreen.tsx` | `/account` | [x] Implemented |
| Profile Edit | `src/screens/ProfileEditScreen.tsx` | `/account/profile` | [x] Implemented |
| Address List | `src/screens/AddressListScreen.tsx` | `/account/addresses` | [x] Implemented |
| Address Form | `src/screens/AddressFormScreen.tsx` | `/account/addresses` | [x] Implemented |
| Order List | `src/screens/OrderListScreen.tsx` | `/account/orders` | [x] Implemented |
| Order Detail | `src/screens/OrderDetailScreen.tsx` | `/account/orders/[id]` | [x] Implemented |
| About | `src/screens/AboutScreen.tsx` | `/about` | [x] Implemented |
| Contact | `src/screens/ContactScreen.tsx` | `/contact` | [x] Implemented |
| FAQ | `src/screens/FAQScreen.tsx` | `/faq` | [x] Implemented |
| Shipping Policy | `src/screens/PolicyViewerScreen.tsx` | `/shipping-policy` | [x] Implemented |
| Cancellation & Returns | `src/screens/PolicyViewerScreen.tsx` | `/cancellation-and-returns` | [x] Implemented |
| Privacy Policy | `src/screens/PolicyViewerScreen.tsx` | `/privacy-policy` | [x] Implemented |
| Terms & Conditions | `src/screens/PolicyViewerScreen.tsx` | `/terms-and-conditions` | [x] Implemented |
| Access Denied | `src/screens/index.tsx` | `/access-denied` | [ ] Empty |

| Categories | `src/screens/CategoriesScreen.tsx` | `/categories` | [x] Implemented |
| Blog List | `src/screens/BlogListScreen.tsx` | `/blog` | [x] Implemented |
| Blog Detail | `src/screens/BlogDetailScreen.tsx` | `/blog/[slug]` | [x] Implemented |
| Check Email | `src/screens/CheckEmailScreen.tsx` | `/check-email` | [ ] Empty |

`/bag` redirects to `/cart` on the web and uses the Cart screen; web loading, error, and not-found boundaries use the existing state placeholders.

## Components Tracker

| Component Name | File Path | Corresponding Web Component | Status |
|---|---|---|---|
| AppText | `src/components/AppText.tsx` | Shared storefront typography roles | [x] Implemented |
| AppButton | `src/components/AppButton.tsx` | `StoreCTA` | [x] Implemented |
| ProductCard | `src/components/ProductCard.tsx` | `ProductCard` | [x] Implemented |
| WishlistHeart | `src/components/WishlistHeart.tsx` | Product wishlist toggle | [x] Implemented |
| ReelVideoCard | `src/components/ReelVideoCard.tsx` | Shop in Motion card | [x] Implemented |
| CategoryCard | `src/components/CategoryCard.tsx` | `CategoryTile` | [x] Implemented |
| PriceDisplay | `src/components/PriceDisplay.tsx` | Product price presentation | [x] Implemented |
| ImageGallery | `src/components/ImageGallery.tsx` | PDP gallery | [x] Implemented |
| MediaCarousel | `src/components/index.tsx` | PDP gallery / hero carousel | [ ] Empty |
| LoadingState | `src/components/LoadingState.tsx` | Store loading states | [x] Implemented |
| EmptyState | `src/components/EmptyState.tsx` | Store empty states | [x] Implemented |
| ErrorState | `src/components/ErrorState.tsx` | Store error states | [x] Implemented |
| AppHeader | `src/components/AppHeader.tsx` | `Header` | [x] Implemented |
| BreadcrumbHeader | `src/components/BreadcrumbHeader.tsx` | `StoreBreadcrumb` | [x] Implemented |
| AppFooter | `src/components/AppFooter.tsx` | `StoreFooter` | [x] Implemented; local logo cards |
| HomeHeroCarousel | `src/components/HomeHeroCarousel.tsx` | `HomeHeroCarousel` | [x] Implemented |
| OffersMarqueeStrip | `src/components/OffersMarqueeStrip.tsx` | `HomeOffers` | [x] Implemented |
| ShopByCategorySection | `src/components/ShopByCategorySection.tsx` | Homepage category section | [x] Implemented |
| ShopInMotionReelsSection | `src/components/ShopInMotionReelsSection.tsx` | Homepage motion section | [x] Implemented |
| FeaturedPiecesSection | `src/components/FeaturedPiecesSection.tsx` | Homepage featured section | [x] Implemented |
| ShopTheEditSection | `src/components/ShopTheEditSection.tsx` | Homepage collections/edit | [x] Implemented |
| CategoryProductRow | `src/components/CategoryProductRow.tsx` | Homepage category rows | [x] Implemented |
| CategoryOfferSunburst | `src/components/CategoryOfferSunburst.tsx` | CategoryOfferSunburst | [x] Implemented |
| ThoughtfulGestureSection | `src/components/ThoughtfulGestureSection.tsx` | Homepage gifting section | [x] Implemented |
| NewsletterSection | `src/components/NewsletterSection.tsx` | `NewsletterSection` | [x] Implemented |
| FilterModal | `src/components/FilterModal.tsx` | Shop filter dialog | [x] Implemented |
| SortModal | `src/components/SortModal.tsx` | Shop sort menu | [x] Implemented |
| BrowseToolbar | `src/components/BrowseToolbar.tsx` | Shop filter and sort controls | [x] Implemented |
| SearchBar | `src/components/SearchBar.tsx` | Header/drawer search | [x] Implemented |
| PaginationControls | `src/components/PaginationControls.tsx` | Shop pagination | [x] Implemented |
| VariantPriceSelector | `src/components/VariantPriceSelector.tsx` | PDP variant selector | [x] Implemented |
| ProductAboutTab | `src/components/ProductAboutTab.tsx` | `ProductAboutSection` | [x] Implemented |
| ProductReviewsTab | `src/components/ProductReviewsTab.tsx` | `ProductReviewsSection` | [x] Implemented |
| WriteReviewForm | `src/components/WriteReviewForm.tsx` | Review submission form | [x] Implemented |
| StarRating | `src/components/StarRating.tsx` | PDP rating / reviews | [x] Implemented |
| CartItemRow | `src/components/CartItemRow.tsx` | Cart line | [x] Implemented |
| GiftWrapOption | `src/components/GiftWrapOption.tsx` | Gift options control | [x] Implemented |
| CouponBox | `src/components/CouponBox.tsx` | Cart coupon control | [x] Implemented |
| CouponAppliedModal | `src/components/CouponAppliedModal.tsx` | Cart coupon success confirmation | [x] Implemented |
| OrderSummaryCard | `src/components/OrderSummaryCard.tsx` | Cart/checkout totals | [x] Implemented |
| RazorpayCheckoutModal | `src/components/RazorpayCheckoutModal.tsx` | Razorpay Standard Checkout | [x] Implemented |
| AddressCard | `src/components/AddressCard.tsx` | Saved address card | [x] Implemented |
| AddressForm | `src/components/AddressForm.tsx` | Shared address form body | [x] Implemented |
| AddressFormModal | `src/components/AddressFormModal.tsx` | Address form | [x] Implemented |
| OrderCard | `src/components/OrderCard.tsx` | Customer orders list | [x] Implemented |
| OrderStatusBadge | `src/components/OrderStatusBadge.tsx` | Order status display | [x] Implemented |
| OrderStatusTimeline | `src/components/OrderStatusTimeline.tsx` | Customer order history | [x] Implemented |
| PolicyLayout | `src/components/PolicyLayout.tsx` | `PolicyPageLayout` | [x] Implemented |

| AddedToCartModal | `src/components/AddedToCartModal.tsx` | PDP add confirmation | [x] Implemented |
| WhyShopWithUsSection | `src/components/WhyShopWithUsSection.tsx` | About: Why Shop With Us | [x] Implemented |
| ProductOfferCallout | `src/components/ProductOfferCallout.tsx` | PDP active offer | [x] Implemented |
| BlogCard | `src/components/BlogCard.tsx` | BlogListCard | [x] Implemented |
| BlogTopicFilter | `src/components/BlogTopicFilter.tsx` | Blog topic filter | [x] Implemented |
| NavbarCategoryDropdown | `src/components/NavbarCategoryDropdown.tsx` | Header category popover | [ ] Empty |
| MobileCategoryDrawerGroup | `src/components/MobileCategoryDrawerGroup.tsx` | Header mobile child category group | [ ] Empty |
| AmbientBackdrop | `src/components/AmbientBackdrop.tsx` | StorefrontAmbientBackdrop | [x] Implemented |
| SectionAmbientAccents | `src/components/SectionAmbientAccents.tsx` | SectionAmbientAccents | [ ] Empty |
| NavbarAmbientAccents | `src/components/NavbarAmbientAccents.tsx` | NavbarAmbientAccents | [ ] Empty |
| DrawerAmbientAccents | `src/components/DrawerAmbientAccents.tsx` | DrawerAmbientAccents | [ ] Empty |
| DropdownAmbientAccent | `src/components/DropdownAmbientAccent.tsx` | DropdownAmbientAccent | [ ] Empty |
| BotanicalLeaf | `src/components/BotanicalLeaf.tsx` | BotanicalLeafSvg | [ ] Empty |
| EditorialHeading | `src/components/EditorialHeading.tsx` | EditorialHeading | [ ] Empty |
| StorePhoto | `src/components/StorePhoto.tsx` | StorePhoto | [ ] Empty |
| ProductImage | `src/components/ProductImage.tsx` | ProductImage | [ ] Empty |
| HomeProductSection | `src/components/HomeProductSection.tsx` | HomeProductSection | [ ] Empty |
| AuthShell | `src/components/AuthShell.tsx` | AuthShell | [x] Implemented |
| AuthForm | `src/components/AuthForm.tsx` | AuthForm | [ ] Empty |
| FormField | `src/components/FormField.tsx` | FormField | [x] Implemented |
| PasswordField | `src/components/PasswordField.tsx` | PasswordField | [x] Implemented |
| StatusMessage | `src/components/StatusMessage.tsx` | StatusMessage | [ ] Empty |
| Avatar | `src/components/Avatar.tsx` | Avatar | [ ] Empty |
| AccountIdentity | `src/components/AccountIdentity.tsx` | Identity | [ ] Empty |
| StoreContactDetails | `src/components/StoreContactDetails.tsx` | StoreContactDetails | [x] Implemented |
| PolicySection | `src/components/PolicySection.tsx` | PolicySection | [x] Implemented |
| PolicyQuestions | `src/components/PolicyQuestions.tsx` | PolicyQuestions | [x] Implemented |
| MarkdownContent | `src/components/MarkdownContent.tsx` | MarkdownContent | [x] Implemented |

| AppFrame | `src/components/AppFrame.tsx` | AppFrame | [ ] Empty |
| ProtectedCustomerRoute | `src/components/ProtectedCustomerRoute.tsx` | Protected customer route | [ ] Empty |
| RetryPayment | `src/components/RetryPayment.tsx` | RetryPayment | [ ] Empty |

Whenever a screen or component is implemented, update its status and the top summary counts in the same PR/step.
