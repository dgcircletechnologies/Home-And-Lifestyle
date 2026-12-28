# Desktop Row 2 color comparison

Each PNG is a 1440 × 900 desktop capture from the production build. The same sample navigation, Home hero, and Shop products are used for every option. Only the four Row 2 CSS variables change between captures. The app now uses a separate Espresso-to-Caramel gradient theme; none of these solid-color options is active.

| Option | Background | Home top | Home scrolled | Shop top | Shop scrolled |
| --- | --- | --- | --- | --- | --- |
| 1 Espresso Charcoal | `#25221F` | [PNG](01-espresso-charcoal-home-top.png) | [PNG](01-espresso-charcoal-home-scrolled.png) | [PNG](01-espresso-charcoal-shop-top.png) | [PNG](01-espresso-charcoal-shop-scrolled.png) |
| 2 Warm Soft Beige | `#E5D6C4` | [PNG](02-warm-soft-beige-home-top.png) | [PNG](02-warm-soft-beige-home-scrolled.png) | [PNG](02-warm-soft-beige-shop-top.png) | [PNG](02-warm-soft-beige-shop-scrolled.png) |
| 3 Caramel Cocoa | `#6B4A32` | [PNG](03-caramel-cocoa-home-top.png) | [PNG](03-caramel-cocoa-home-scrolled.png) | [PNG](03-caramel-cocoa-shop-top.png) | [PNG](03-caramel-cocoa-shop-scrolled.png) |
| 4 Eucalyptus Sage | `#5E7157` | [PNG](04-eucalyptus-sage-home-top.png) | [PNG](04-eucalyptus-sage-home-scrolled.png) | [PNG](04-eucalyptus-sage-shop-top.png) | [PNG](04-eucalyptus-sage-shop-scrolled.png) |

`computed-styles.json` records the verified top and scrolled background, border, and backdrop filter for all four options on Home and Shop and for Option 1 on Categories, product detail, Cart, and Wishlist. It also records Home hero clearance and the white, unblurred subcategory dropdown.

To recapture, start the frontend on port 3100 and run `node artifacts/category-navbar-comparison/capture.mjs` from `frontend/`.
