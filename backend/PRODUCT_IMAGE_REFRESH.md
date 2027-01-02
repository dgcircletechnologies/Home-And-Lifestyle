# Product image refresh: review and rollout

Status: prepared in local development on 31 December 2026. No candidate has been uploaded or applied to a product. The source is `reference/product-refresh-pack/manifest.csv`; all 21 rows remain `pending_review`.

## Architecture and scope

- `ProductImage` owns ordered gallery records. The first row is the primary image; `VariantImage` owns variant-specific pictures. Web and Expo both consume the public storefront API's `image`/`primaryImage` fields. The web uses `cache: 'no-store'`; Expo fetches the same API and must refresh its screen to see a new URL.
- Admin product image upload uses Cloudinary through `CategoryImageService`. The normal admin replace action deletes the old Cloudinary asset, so this one-time refresh uses [refresh-product-images.ts](src/refresh-product-images.ts) and preserves prior media. No frontend or Expo URL is hardcoded.
- Approved candidates would use immutable Cloudinary keys under `home-lifestyle/products/refresh/{slug}-{sha256-prefix}`. The existing `res.cloudinary.com` host is allowed by the Next.js image configuration, and Expo can load absolute HTTPS URLs. The script checks public WebP access before updating records.
- The script changes only the first `ProductImage` URL, Cloudinary ID and alt text in a transaction. Gallery images, variant images, product data, prices, inventory, videos, hero slides, category artwork, and historical order image snapshots remain untouched. A new primary image may also become the existing video's poster where that poster derives from the primary product image.

## Image accuracy review

These findings compare the supplied candidate pixels with the current local catalogue descriptions and variant attributes. The catalogue is not a supplier verification source. All rows still need an owner or supplier check against physical inventory before approval.

| Slug | Visual review finding | Status |
| --- | --- | --- |
| `acacia-end-grain-chopping-block` | End-grain board pictured; recessed finger grooves are not visible. | Pending physical check |
| `alabaster-glow-pendant-light` | Candidate is a globe; description specifies a hemisphere. | Apparent mismatch |
| `amber-pleat-glass-table-lamp` | Candidate shows a pleated shade; described fluted amber glass and linen drum shade are not evident. | Apparent mismatch |
| `aura-handwoven-lounge-chair` | Natural wood finish pictured; Dark Walnut SKU has no matching candidate. | Variant gap |
| `botanical-sandalwood-amber-candle` | Amber glass vessel pictured; catalogue specifies a stoneware tumbler. | Apparent mismatch |
| `brutalist-solid-teak-coffee-table` | Circular wood table pictured; timber species and dimensions need supplier verification. | Pending physical check |
| `cobalt-sculptural-wave-vase` | Candidate appears opaque blue; catalogue specifies crystal glass with an optically clear rim. | Apparent mismatch |
| `hand-forged-matte-gold-cutlery-set` | Three utensils pictured; SKUs are 4-piece and 16-piece sets. | Apparent mismatch |
| `handcrafted-brass-incense-burner` | Brass-toned dish with one stick pictured; verify supplied holder and ash catcher design. | Pending physical check |
| `komorebi-fluted-brass-wall-sconce` | Brass finish pictured; Matte Charcoal SKU has no matching candidate. | Variant gap |
| `kyoto-stoneware-dinner-set` | Mixed dinnerware pictured; exact 16-piece count and included shapes are not clear. | Set-count check |
| `monolithic-fluted-pedestal-urn` | Candidate appears closed at the top; catalogue calls it an urn vase. | Apparent mismatch |
| `nomadic-hand-tufted-wool-cushion-cover` | Patterned filled cushion pictured; verify cover-only sale, material and both sizes. | Pending physical check |
| `nordic-minimalist-arc-floor-lamp` | Candidate lacks the specified white marble plinth and represents only a dark finish. | Apparent mismatch |
| `raw-silk-textured-floor-cushion` | Candidate does not visibly show the specified tufting; material is unverifiable from pixels. | Pending physical check |
| `scandi-minimalist-arch-desk-mirror` | Candidate appears to have a brass frame/stand, not the specified oak slotted base. | Apparent mismatch |
| `sora-glazed-ceramic-coffee-mugs` | Pair pictured, but neither Moss Green nor Sea Mist colour is represented. | Variant gap |
| `sunday-waffle-linen-throw-blanket` | Waffle throw pictured; only Oatmeal colour is represented of three SKUs. | Variant gap |
| `terracotta-artisanal-serving-bowl` | Candidate lacks the specified glossy white interior dip. | Apparent mismatch |
| `wabi-sabi-speckled-salad-plates` | Four plates pictured, but glaze appears blue-grey rather than the specified warm cream. | Apparent mismatch |
| `zen-ribbed-ceramic-planter` | Candidate is ivory; all three size SKUs specify Olive Green. | Apparent mismatch |

## Dry-run, backup, approvals and rollback

From `backend/`, using the root `.env` for the selected environment:

```sh
npm run build
node dist/src/refresh-product-images.js --environment development
```

The dry-run writes a complete image-reference backup, a row-by-row proposed-URL report, and an approval CSV template into the ignored `backend/refresh-backups/` directory. Keep a copy of the backup, approved manifest and source pack outside the deployment host before any apply; rollback validates the manifest and asset checksums. The backup includes image IDs, URLs, Cloudinary IDs, alt text, positions, and variant images. The report includes product IDs, slugs, old primary images, proposed Cloudinary URLs, checksums and approval states. The source WebPs remain only in ignored `reference/`; they are never served from that path.

For an approved row, verify the actual product against supplier evidence, change that row's manifest `approval_status` to `approved`, and change the matching approval CSV row to `approved` with a reviewer name and the unchanged SHA-256. The script requires both approvals. Run another dry-run and retain its new backup. After owner approval, a development apply can be invoked as follows, replacing the paths with the new dry-run output:

```sh
node dist/src/refresh-product-images.js --environment development --apply --backup refresh-backups/<backup-file>.json --approvals refresh-backups/<approval-file>.csv
node dist/src/refresh-product-images.js --environment development --rollback --backup refresh-backups/<backup-file>.json
```

The importer uploads approved assets once, checks their public URL and MIME type, then updates their primary rows in one database transaction. Old assets are not deleted. A repeated apply skips rows already using the immutable key; changed rows fail the backup precondition. Rollback restores only rows changed by this refresh and refuses to overwrite later admin image edits. Do not run `seed:demo`: it deletes and recreates product image rows.

For staging or production, use an environment-specific database and Cloudinary configuration, run the same dry-run with `--environment staging` or `--environment production`, inspect its IDs and old URLs, and back up that environment separately. Production apply and rollback additionally require `--confirm-production=APPROVED_PRODUCT_IMAGE_REFRESH`. No production operation is authorized by this document; obtain explicit owner approval of each candidate and of the exact production dry-run first. A production container does not package ignored `reference/` inputs, so run from a controlled checkout with the correct environment or supply the pack through a temporary read-only mount. Do not run a development backup against production.

## Verification and pending work

The local development database contained all 21 slugs with matching names and 42 gallery rows, and no variant image rows for these products. All 21 WebPs are readable 1254×1254 images between 38 KB and 386 KB. The final dry-run in `backend/refresh-backups/` reported 0 approved and 21 skipped. A development `--apply` with the pending template stopped before upload or mutation; rollback against the unchanged backup restored 0 rows, and a direct database comparison found 0 image-record changes. The guarded importer therefore has no live-media success case yet.

A browser-only preview intercepted the local Shop and PDP API responses and served the candidates without updating records. At 390px, all 20 first-page candidate cards loaded, with no document overflow; the 1280px Shop preview also had no overflow. The Acacia candidate loaded in the 390px PDP gallery at 1254px intrinsic width. The remaining Aura candidate is on Shop page 2 and is covered by file validation but not a browser screenshot. Current-media and candidate-preview screenshots, plus a candidate contact sheet, are in ignored `backend/refresh-backups/`.

Backend build and lint, frontend and Expo typechecks, and frontend production build (48 routes) passed. Frontend Playwright admin/product-media checks passed 3 of 4; one existing test compares the last CSS class in a Home section and fails after a prior layout change. Backend product-search test passed; isolated media HTTP test skipped because no `TEST_DATABASE_URL` was supplied. Full frontend lint reports 12 existing errors and 36 warnings. Expo lint could not start because that workspace has no `eslint` executable. No new public Cloudinary URL, native device render, or production database was tested. The current product, category, cart and order APIs continue to serve their existing media. Independent editorial HeroSlide images, category images and product videos were not changed.
