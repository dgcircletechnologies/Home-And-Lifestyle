import 'reflect-metadata';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { PrismaService } from './prisma.service';
import { categoryImageConfig } from './categories/category-image.service';

type Row = { slug: string; product_name: string; asset_path: string; alt_text: string; approval_status: string };
type Approval = { slug: string; sha256: string; reviewer: string; approval_status: string };
type ImageRow = { id: string; url: string; altText: string | null; cloudinaryPublicId: string | null; position: number };
type Snapshot = { id: string; slug: string; name: string; images: ImageRow[]; variants: { id: string; sku: string; images: ImageRow[] }[] };
type Backup = { environment: string; databaseHost: string; databaseName: string; manifestSha256: string; createdAt: string; products: Snapshot[] };

const flags = new Map<string, string>();
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (!arg.startsWith('--')) throw Error(`Unexpected argument: ${arg}`);
  const [name, inline] = arg.slice(2).split('=', 2);
  const value = inline ?? (process.argv[i + 1]?.startsWith('--') ? 'true' : process.argv[++i] ?? 'true');
  if (flags.has(name)) throw Error(`Duplicate option: --${name}`);
  flags.set(name, value);
}
const environment = flags.get('environment') ?? '';
if (!environment || !['development', 'staging', 'production'].includes(environment)) throw Error('Set --environment to development, staging, or production.');
const action = flags.has('rollback') ? 'rollback' : flags.has('apply') ? 'apply' : 'dry-run';
if (flags.has('rollback') && flags.has('apply')) throw Error('Choose one action.');
if (environment === 'production' && action !== 'dry-run' && flags.get('confirm-production') !== 'APPROVED_PRODUCT_IMAGE_REFRESH') {
  throw Error('Production changes require --confirm-production=APPROVED_PRODUCT_IMAGE_REFRESH after owner approval.');
}
const manifestPath = resolve(flags.get('manifest') ?? '../reference/product-refresh-pack/manifest.csv');
const backupDir = resolve(flags.get('report-dir') ?? 'refresh-backups');
const manifestBytes = readFileSync(manifestPath);
const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');

function csv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
    else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (quoted) throw Error('Unclosed quoted CSV field.');
  row.push(cell); if (row.some(Boolean)) rows.push(row);
  return rows;
}
function records<T>(content: string, columns: string[]): T[] {
  const [header, ...rows] = csv(content);
  if (!header || header.join(',') !== columns.join(',')) throw Error(`Expected CSV columns: ${columns.join(',')}`);
  return rows.map((row, index) => {
    if (row.length !== columns.length) throw Error(`Invalid CSV row ${index + 2}.`);
    return Object.fromEntries(columns.map((column, i) => [column, row[i]])) as T;
  });
}
const rows = records<Row>(manifestBytes.toString('utf8'), ['slug', 'product_name', 'asset_path', 'alt_text', 'approval_status']);
if (rows.length !== 21 || new Set(rows.map(row => row.slug)).size !== rows.length) throw Error('Expected 21 unique manifest slugs.');
for (const row of rows) {
  if (!row.product_name.trim() || !row.alt_text.trim() || row.alt_text.length > 250 || !['pending_review', 'approved', 'rejected'].includes(row.approval_status)) throw Error(`Invalid product, alt text, or approval status: ${row.slug}`);
}
const approvalPath = flags.get('approvals');
const approvals = approvalPath ? records<Approval>(readFileSync(resolve(approvalPath), 'utf8'), ['slug', 'sha256', 'reviewer', 'approval_status']) : [];
if (new Set(approvals.map(row => row.slug)).size !== approvals.length) throw Error('Duplicate approval slug.');
if (approvals.some(row => !rows.some(candidate => candidate.slug === row.slug) || !['pending_review', 'approved', 'rejected'].includes(row.approval_status))) throw Error('Invalid approval record.');
const approvalBySlug = new Map(approvals.map(row => [row.slug, row]));
const dbUrl = new URL(process.env.DATABASE_URL ?? '');
if (!['development', 'staging', 'production'].includes(environment)) throw Error('Invalid environment.');
if (environment === 'development' && !['localhost', '127.0.0.1', 'postgres'].includes(dbUrl.hostname)) throw Error('Development requires a local database host.');
const config = categoryImageConfig();
const mediaFolder = (config?.folder ?? 'home-lifestyle/categories').replace(/\/categories$/, '') + '/products/refresh';
const assetRoot = dirname(manifestPath);

function candidate(row: Row) {
  if (!/^product-images\/[a-z0-9-]+\.webp$/.test(row.asset_path) || row.asset_path !== `product-images/${row.slug}.webp`) throw Error(`Unsafe or mismatched asset path: ${row.slug}`);
  const bytes = readFileSync(resolve(assetRoot, row.asset_path));
  if (bytes.length < 30 || bytes.length > (config?.maxBytes ?? 5 * 1024 * 1024) || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) throw Error(`Invalid WebP: ${row.slug}`);
  const kind = bytes.toString('ascii', 12, 16);
  const dimensions = kind === 'VP8X' ? [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)]
    : kind === 'VP8 ' && bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a ? [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
    : kind === 'VP8L' && bytes[20] === 0x2f ? [1 + (((bytes[22] & 0x3f) << 8) | bytes[21]), 1 + (((bytes[24] & 0x0f) << 10) | (bytes[23] << 2) | ((bytes[22] & 0xc0) >> 6))] : null;
  if (!dimensions || dimensions.some(value => value < 600 || value > 4000) || dimensions[0] * dimensions[1] > 16000000) throw Error(`Invalid WebP dimensions: ${row.slug}`);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const publicId = `${mediaFolder}/${row.slug}-${sha256.slice(0, 16)}`;
  const proposedUrl = config ? `https://res.cloudinary.com/${config.cloudName}/image/upload/${publicId}.webp` : null;
  const approval = approvalBySlug.get(row.slug);
  const approved = row.approval_status === 'approved' && approval?.approval_status === 'approved' && Boolean(approval.reviewer.trim()) && approval.sha256 === sha256;
  return { bytes, dimensions, sha256, publicId, proposedUrl, approved, approval };
}
const candidates = new Map(rows.map(row => [row.slug, candidate(row)]));

function saveJson(name: string, value: unknown) {
  mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const path = resolve(backupDir, name);
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  return path;
}
function saveApprovalTemplate(name: string) {
  mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const path = resolve(backupDir, name);
  const lines = ['slug,sha256,reviewer,approval_status', ...rows.map(row => `${row.slug},${candidates.get(row.slug)!.sha256},,pending_review`)];
  writeFileSync(path, lines.join('\n') + '\n', { flag: 'wx', mode: 0o600 });
  return path;
}

async function main() {
  const db = new PrismaService();
  try {
    const products = await db.product.findMany({ where: { slug: { in: rows.map(row => row.slug) } }, select: {
      id: true, slug: true, name: true,
      images: { select: { id: true, url: true, altText: true, cloudinaryPublicId: true, position: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] },
      variants: { select: { id: true, sku: true, images: { select: { id: true, url: true, altText: true, cloudinaryPublicId: true, position: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] } } },
    } });
    const bySlug = new Map(products.map(product => [product.slug, product]));
    const missing = rows.filter(row => !bySlug.has(row.slug));
    const names = rows.filter(row => bySlug.get(row.slug)?.name !== row.product_name);
    if (missing.length || names.length) throw Error(`Catalogue mismatch: missing ${missing.map(row => row.slug).join(', ') || 'none'}; names ${names.map(row => row.slug).join(', ') || 'none'}.`);
    const snapshot: Backup = { environment, databaseHost: dbUrl.hostname, databaseName: dbUrl.pathname.slice(1), manifestSha256, createdAt: new Date().toISOString(), products };
    const stamp = snapshot.createdAt.replace(/[:.]/g, '-');
    if (action === 'dry-run') {
      const backupPath = saveJson(`product-images-${environment}-${stamp}.backup.json`, snapshot);
      const report = rows.map(row => { const product = bySlug.get(row.slug)!; const asset = candidates.get(row.slug)!; return {
        id: product.id, slug: row.slug, oldPrimary: product.images[0] ?? null, galleryCount: product.images.length,
        variantImageCount: product.variants.reduce((sum, variant) => sum + variant.images.length, 0),
        newUrlProposed: asset.proposedUrl, storageKey: asset.publicId, sha256: asset.sha256, bytes: asset.bytes.length, dimensions: asset.dimensions,
        approvalStatus: row.approval_status, approved: asset.approved, action: asset.approved ? 'replace-primary' : 'skip-pending-review',
      }; });
      const reportPath = saveJson(`product-images-${environment}-${stamp}.dry-run.json`, { environment, manifestSha256, backupPath, rows: report });
      const approvalTemplate = saveApprovalTemplate(`product-images-${environment}-${stamp}.approval-template.csv`);
      console.log(JSON.stringify({ action, environment, products: rows.length, approved: report.filter(row => row.approved).length, skipped: report.filter(row => !row.approved).length, backupPath, reportPath, approvalTemplate }));
      return;
    }
    const backupPath = flags.get('backup');
    if (!backupPath) throw Error('--backup from a dry-run is required.');
    const backup = JSON.parse(readFileSync(resolve(backupPath), 'utf8')) as Backup;
    if (backup.environment !== environment || backup.databaseHost !== dbUrl.hostname || backup.databaseName !== dbUrl.pathname.slice(1) || backup.manifestSha256 !== manifestSha256) throw Error('Backup does not match this environment or manifest.');
    const previous = new Map(backup.products.map(product => [product.slug, product]));
    if (previous.size !== rows.length) throw Error('Backup product count differs from manifest.');
    if (action === 'apply') {
      if (!approvalPath) throw Error('--approvals CSV is required for apply.');
      const selected = rows.filter(row => candidates.get(row.slug)!.approved);
      if (!selected.length) throw Error('No individually approved candidates; nothing was uploaded or changed.');
      if (!config) throw Error('Cloudinary is not configured.');
      cloudinary.config({ cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret, secure: true });
      const uploaded: { row: Row; url: string; publicId: string }[] = [];
      for (const row of selected) {
        const asset = candidates.get(row.slug)!;
        const old = previous.get(row.slug)!;
        const current = bySlug.get(row.slug)!;
        if (old.id !== current.id || old.images[0]?.id !== current.images[0]?.id) throw Error(`Primary image identity changed since backup: ${row.slug}`);
        if (current.images[0]?.cloudinaryPublicId === asset.publicId) continue;
        if (old.images[0]?.url !== current.images[0]?.url || old.images[0]?.cloudinaryPublicId !== current.images[0]?.cloudinaryPublicId) throw Error(`Primary image changed since backup: ${row.slug}`);
        let url: string;
        try {
          const existing = await cloudinary.api.resource(asset.publicId, { resource_type: 'image' });
          if (existing.width < 1000 || existing.height < 1000 || existing.format !== 'webp') throw Error(`Stored media properties are invalid: ${row.slug}`);
          url = existing.secure_url;
        } catch (error) {
          if ((error as { http_code?: number }).http_code !== 404) throw error;
          const result = await new Promise<{ secure_url: string; width: number; height: number; format: string }>((accept, reject) => cloudinary.uploader.upload_stream({ public_id: asset.publicId, resource_type: 'image', unique_filename: false, overwrite: false, format: 'webp' }, (failure, uploaded) => failure || !uploaded ? reject(failure ?? Error('Upload failed.')) : accept(uploaded)).end(asset.bytes));
          if (result.width < 1000 || result.height < 1000 || result.format !== 'webp') throw Error(`Uploaded media properties are invalid: ${row.slug}`);
          url = result.secure_url;
        }
        const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/webp')) throw Error(`Uploaded media is not publicly readable as WebP: ${row.slug}`);
        uploaded.push({ row, url, publicId: asset.publicId });
      }
      await db.$transaction(async tx => {
        for (const item of uploaded) {
          const old = previous.get(item.row.slug)!;
          await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${old.id}))`;
          const current = await tx.productImage.findUniqueOrThrow({ where: { id: old.images[0].id } });
          if (current.productId !== old.id || current.url !== old.images[0].url || current.cloudinaryPublicId !== old.images[0].cloudinaryPublicId || current.altText !== old.images[0].altText || current.position !== old.images[0].position) throw Error(`Primary image changed during apply: ${item.row.slug}`);
          await tx.productImage.update({ where: { id: current.id }, data: { url: item.url, cloudinaryPublicId: item.publicId, altText: item.row.alt_text } });
        }
      }, { timeout: 30000 });
      console.log(JSON.stringify({ action, changed: uploaded.map(item => item.row.slug), skipped: rows.length - uploaded.length, backupPath }));
      return;
    }
    const restore = rows.filter(row => {
      const old = previous.get(row.slug)!;
      const now = bySlug.get(row.slug)!;
      const key = candidates.get(row.slug)!.publicId;
      if (old.id !== now.id || old.images[0]?.id !== now.images[0]?.id) throw Error(`Primary image identity changed: ${row.slug}`);
      if (now.images[0]?.cloudinaryPublicId === old.images[0]?.cloudinaryPublicId && now.images[0]?.url === old.images[0]?.url) return false;
      if (now.images[0]?.cloudinaryPublicId !== key) throw Error(`Image was edited after refresh: ${row.slug}`);
      return true;
    });
    await db.$transaction(async tx => {
      for (const row of restore) {
        const old = previous.get(row.slug)!;
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${old.id}))`;
        const current = await tx.productImage.findUniqueOrThrow({ where: { id: old.images[0].id } });
        if (current.cloudinaryPublicId !== candidates.get(row.slug)!.publicId) throw Error(`Image changed during rollback: ${row.slug}`);
        await tx.productImage.update({ where: { id: current.id }, data: { url: old.images[0].url, cloudinaryPublicId: old.images[0].cloudinaryPublicId, altText: old.images[0].altText, position: old.images[0].position } });
      }
    }, { timeout: 30000 });
    console.log(JSON.stringify({ action, restored: restore.map(row => row.slug), preservedUploadedMedia: true }));
  } finally { await db.$disconnect(); }
}

void main().catch(error => { console.error(error instanceof Error ? error.message : 'Image refresh failed.'); process.exitCode = 1; });
