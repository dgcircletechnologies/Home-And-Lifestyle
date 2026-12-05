'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bold,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  Quote,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../lib/api';
import { MarkdownContent } from '../../lib/markdown';
import { adminBlogService, type BlogPostStatus } from './blogs';
import { AdminPageHeader, StatusLabel } from './ui';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

const inputCls =
  'mt-1.5 block min-h-11 w-full rounded-xl border border-[var(--hl-border)] bg-white px-3.5 py-2.5 text-sm text-[var(--hl-ink)] focus:border-[var(--hl-primary)] focus:outline-none';
const panelCls =
  'rounded-[var(--hl-radius)] border border-[var(--hl-border)] bg-[var(--hl-surface)] p-5 sm:p-6';

export function BlogEditorPage({ blogId }: { blogId?: string }) {
  const router = useRouter();
  const isNew = !blogId;

  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [savedNotice, setSavedNotice] = useState('');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [coverImagePublicId, setCoverImagePublicId] = useState<string | null>(null);
  const [category, setCategory] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [authorName, setAuthorName] = useState('Home & Lifestyle Editorial');
  const [status, setStatus] = useState<BlogPostStatus>('DRAFT');
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [seoOpen, setSeoOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!blogId) return;
    const ctrl = new AbortController();
    adminBlogService
      .detail(blogId, ctrl.signal)
      .then(post => {
        setTitle(post.title);
        setSlug(post.slug);
        setSlugTouched(true);
        setExcerpt(post.excerpt);
        setContent(post.content);
        setCoverImageUrl(post.coverImageUrl ?? '');
        setCoverImagePublicId(post.coverImagePublicId ?? null);
        setCategory(post.category ?? '');
        setTagsText(post.tags?.join(', ') ?? '');
        setAuthorName(post.authorName || 'Home & Lifestyle Editorial');
        setStatus(post.status);
        setPublishedAt(post.publishedAt);
        setMetaTitle(post.metaTitle ?? '');
        setMetaDescription(post.metaDescription ?? '');
        if (post.metaTitle || post.metaDescription) setSeoOpen(true);
      })
      .catch(err => {
        if (err instanceof ApiError && err.status === 0) return;
        setError(err instanceof Error ? err.message : 'Unable to load blog post.');
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [blogId]);

  function onTitleChange(next: string) {
    setTitle(next);
    if (!slugTouched) {
      setSlug(slugify(next));
    }
  }

  function applyMarkdown(prefix: string, suffix = '', placeholder = 'text') {
    const el = textareaRef.current;
    if (!el) {
      setContent(prev => `${prev}${prev ? '\n' : ''}${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next = content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      if (blogId) {
        const updated = await adminBlogService.uploadCover(blogId, file);
        setCoverImageUrl(updated.coverImageUrl ?? '');
        setCoverImagePublicId(updated.coverImagePublicId ?? null);
      } else {
        const uploaded = await adminBlogService.uploadDraftCover(file);
        setCoverImageUrl(uploaded.url);
        setCoverImagePublicId(uploaded.publicId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cover image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleRemoveCover() {
    setError('');
    if (blogId) {
      setUploading(true);
      try {
        await adminBlogService.removeCover(blogId);
        setCoverImageUrl('');
        setCoverImagePublicId(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to remove cover image.');
      } finally {
        setUploading(false);
      }
    } else {
      setCoverImageUrl('');
      setCoverImagePublicId(null);
    }
  }

  async function save(nextStatus?: BlogPostStatus) {
    setBusy(true);
    setError('');
    setFieldErrors({});
    setSavedNotice('');

    const targetStatus = nextStatus ?? status;
    const tags = tagsText
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim(),
      content: content.trim(),
      coverImageUrl: coverImageUrl.trim() || null,
      coverImagePublicId: coverImageUrl.trim() ? coverImagePublicId : null,
      category: category.trim() || null,
      tags,
      authorName: authorName.trim() || null,
      status: targetStatus,
      metaTitle: metaTitle.trim() || null,
      metaDescription: metaDescription.trim() || null,
    };

    try {
      if (blogId) {
        const updated = await adminBlogService.update(blogId, payload);
        setStatus(updated.status);
        setSlug(updated.slug);
        setPublishedAt(updated.publishedAt);
        setSavedNotice('Changes saved.');
      } else {
        const created = await adminBlogService.create(payload);
        router.replace(`/admin/blogs/${created.id}`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fields ?? {});
      } else {
        setError('Unable to save blog post.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function deletePost() {
    if (!blogId) return;
    setBusy(true);
    setError('');
    try {
      await adminBlogService.remove(blogId);
      router.replace('/admin/blogs');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete blog post.');
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[var(--hl-muted)]">Loading blog post…</p>;
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const estMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hl-primary)] no-underline hover:underline"
        >
          <ArrowLeft size={16} /> Back to Blog Posts
        </Link>
        {!isNew && (
          <div className="flex items-center gap-3">
            <StatusLabel status={status} />
            {status === 'PUBLISHED' && slug && (
              <Link
                href={`/blog/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--hl-border)] bg-white px-3 text-xs font-semibold text-[var(--hl-primary)] no-underline hover:bg-[var(--hl-page)]"
              >
                <ExternalLink size={14} /> View Live
              </Link>
            )}
          </div>
        )}
      </div>

      <AdminPageHeader
        eyebrow={isNew ? 'New Article' : 'Edit Article'}
        title={isNew ? 'Create Blog Post' : title || 'Edit Blog Post'}
        description="Write in Markdown, preview your formatting, and publish when ready."
      />

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-[#dfb3aa] bg-[#fff5f2] px-4 py-3 text-sm text-[var(--hl-error)]">
          {error}
        </p>
      )}
      {savedNotice && (
        <p role="status" className="mt-5 rounded-xl border border-[#b9dbc8] bg-[#f2fbf5] px-4 py-3 text-sm font-medium text-[var(--hl-success)]">
          {savedNotice}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
        <div className="grid content-start gap-6">
          <div className={panelCls}>
            <div className="grid gap-4">
              <label className="text-sm font-semibold">
                Title <span className="text-[var(--hl-error)]">*</span>
                <input
                  type="text"
                  value={title}
                  onChange={e => onTitleChange(e.target.value)}
                  placeholder="e.g., Styling Warm Neutrals for Everyday Living"
                  className={inputCls}
                />
                {fieldErrors.title && (
                  <span className="mt-1 block text-xs text-[var(--hl-error)]">{fieldErrors.title[0]}</span>
                )}
              </label>

              <label className="text-sm font-semibold">
                Slug
                <input
                  type="text"
                  value={slug}
                  onChange={e => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="styling-warm-neutrals"
                  className={inputCls}
                />
                <span className="mt-1 block text-xs font-normal text-[var(--hl-muted)]">
                  Live URL: /blog/{slug || 'your-slug'}
                </span>
                {fieldErrors.slug && (
                  <span className="mt-1 block text-xs text-[var(--hl-error)]">{fieldErrors.slug[0]}</span>
                )}
              </label>

              <label className="text-sm font-semibold">
                Excerpt <span className="text-[var(--hl-error)]">*</span>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={e => setExcerpt(e.target.value)}
                  placeholder="A concise 1–2 sentence summary shown on blog cards and search results."
                  className={inputCls}
                />
                {fieldErrors.excerpt && (
                  <span className="mt-1 block text-xs text-[var(--hl-error)]">{fieldErrors.excerpt[0]}</span>
                )}
              </label>
            </div>
          </div>

          <div className={panelCls}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hl-border)] pb-3">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                  Article Content
                </h2>
                <p className="text-xs text-[var(--hl-muted)] tabular-nums">
                  {wordCount} words · ~{estMinutes} min read
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--hl-border)] bg-[var(--hl-page)] p-1">
                <button
                  type="button"
                  onClick={() => setEditorMode('write')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    editorMode === 'write'
                      ? 'bg-white text-[var(--hl-ink)] shadow-sm'
                      : 'text-[var(--hl-muted)]'
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    editorMode === 'preview'
                      ? 'bg-white text-[var(--hl-ink)] shadow-sm'
                      : 'text-[var(--hl-muted)]'
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            {editorMode === 'write' ? (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5 rounded-xl border border-[var(--hl-border)] bg-[var(--hl-page)]/60 p-1.5">
                  <button
                    type="button"
                    title="Heading 2"
                    onClick={() => applyMarkdown('## ', '', 'Section Heading')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Heading2 size={14} /> H2
                  </button>
                  <button
                    type="button"
                    title="Heading 3"
                    onClick={() => applyMarkdown('### ', '', 'Subheading')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Heading3 size={14} /> H3
                  </button>
                  <button
                    type="button"
                    title="Bold"
                    onClick={() => applyMarkdown('**', '**', 'bold text')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Bold size={14} /> Bold
                  </button>
                  <button
                    type="button"
                    title="Italic"
                    onClick={() => applyMarkdown('*', '*', 'italic text')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Italic size={14} /> Italic
                  </button>
                  <button
                    type="button"
                    title="Bullet List"
                    onClick={() => applyMarkdown('- ', '', 'List item')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <List size={14} /> List
                  </button>
                  <button
                    type="button"
                    title="Blockquote"
                    onClick={() => applyMarkdown('> ', '', 'Pull quote')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Quote size={14} /> Quote
                  </button>
                  <button
                    type="button"
                    title="Link"
                    onClick={() => applyMarkdown('[', '](https://)', 'link text')}
                    className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold hover:bg-white"
                  >
                    <Link2 size={14} /> Link
                  </button>
                </div>

                <textarea
                  ref={textareaRef}
                  rows={16}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Write your article in Markdown..."
                  className={`${inputCls} mt-3 font-mono text-[13px] leading-6`}
                />
                {fieldErrors.content && (
                  <span className="mt-1 block text-xs text-[var(--hl-error)]">{fieldErrors.content[0]}</span>
                )}
              </>
            ) : (
              <div className="store-blog-prose mt-4 min-h-64 rounded-xl border border-[var(--hl-border)] bg-white p-6">
                {content.trim() ? (
                  <MarkdownContent content={content} />
                ) : (
                  <p className="text-sm text-[var(--hl-muted)]">Nothing to preview yet. Switch to Write to add content.</p>
                )}
              </div>
            )}
          </div>

          <div className={panelCls}>
            <button
              type="button"
              onClick={() => setSeoOpen(o => !o)}
              className="flex w-full items-center justify-between text-left text-sm font-bold"
            >
              <span>SEO Metadata (Optional)</span>
              {seoOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {seoOpen && (
              <div className="mt-4 grid gap-4">
                <label className="text-sm font-semibold">
                  Meta Title
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={e => setMetaTitle(e.target.value)}
                    placeholder="Defaults to article title"
                    className={inputCls}
                  />
                </label>
                <label className="text-sm font-semibold">
                  Meta Description
                  <textarea
                    rows={2}
                    value={metaDescription}
                    onChange={e => setMetaDescription(e.target.value)}
                    placeholder="Defaults to article excerpt"
                    className={inputCls}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <aside className="grid content-start gap-6">
          <div className={panelCls}>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">Publishing</h2>
            <label className="mt-4 block text-sm font-semibold">
              Status
              <select
                value={status}
                onChange={e => setStatus(e.target.value as BlogPostStatus)}
                className={inputCls}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </label>
            {publishedAt && (
              <p className="mt-2 text-xs text-[var(--hl-muted)] tabular-nums">
                First published: {new Date(publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            )}

            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void save()}
                className="min-h-11 w-full rounded-xl bg-[var(--hl-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--hl-primary-hover)] disabled:opacity-50"
              >
                {busy ? 'Saving…' : isNew ? 'Save Post' : 'Save Changes'}
              </button>
              {status === 'DRAFT' ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void save('PUBLISHED')}
                  className="min-h-11 w-full rounded-xl border border-[var(--hl-primary)] bg-white px-4 text-sm font-bold text-[var(--hl-primary)] hover:bg-[var(--hl-page)] disabled:opacity-50"
                >
                  Publish Now
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void save('DRAFT')}
                  className="min-h-11 w-full rounded-xl border border-[var(--hl-border)] bg-white px-4 text-sm font-semibold text-[var(--hl-ink)] hover:bg-[var(--hl-page)] disabled:opacity-50"
                >
                  Move to Draft
                </button>
              )}
            </div>
          </div>

          <div className={panelCls}>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">Cover Image</h2>
            {coverImageUrl ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-[var(--hl-border)] bg-white">
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex items-center justify-between gap-2 border-t border-[var(--hl-border)] px-3 py-2">
                  <span className="truncate text-xs text-[var(--hl-muted)]">Cover attached</span>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleRemoveCover()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--hl-error)]"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-[var(--hl-border)] bg-white p-5 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={e => void handleFileUpload(e.target.files?.[0])}
                  className="sr-only"
                  id="blog-cover-upload"
                />
                <label
                  htmlFor="blog-cover-upload"
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-[var(--hl-border)] bg-[var(--hl-page)] px-4 text-xs font-bold text-[var(--hl-ink)] hover:bg-white"
                >
                  <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload Cover Image'}
                </label>
                <p className="mt-2 text-xs text-[var(--hl-muted)]">JPEG, PNG, or WebP</p>
              </div>
            )}

            <label className="mt-4 block text-xs font-semibold text-[var(--hl-muted)]">
              Or paste image URL
              <input
                type="url"
                value={coverImageUrl}
                onChange={e => {
                  setCoverImageUrl(e.target.value);
                  setCoverImagePublicId(null);
                }}
                placeholder="https://..."
                className={inputCls}
              />
            </label>
          </div>

          <div className={panelCls}>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">Details</h2>
            <div className="mt-3 grid gap-4">
              <label className="text-sm font-semibold">
                Topic / Category
                <input
                  type="text"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="e.g., Interior Styling, Care Guide"
                  className={inputCls}
                />
              </label>
              <label className="text-sm font-semibold">
                Tags
                <input
                  type="text"
                  value={tagsText}
                  onChange={e => setTagsText(e.target.value)}
                  placeholder="ceramics, hosting, living room"
                  className={inputCls}
                />
                <span className="mt-1 block text-xs font-normal text-[var(--hl-muted)]">
                  Comma-separated
                </span>
              </label>
              <label className="text-sm font-semibold">
                Author Name
                <input
                  type="text"
                  value={authorName}
                  onChange={e => setAuthorName(e.target.value)}
                  placeholder="Home & Lifestyle Editorial"
                  className={inputCls}
                />
              </label>
            </div>
          </div>

          {!isNew && (
            <div className={panelCls}>
              <h2 className="text-sm font-bold text-[var(--hl-error)]">Danger Zone</h2>
              {confirmDelete ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void deletePost()}
                    className="min-h-10 rounded-xl bg-[var(--hl-error)] px-4 text-xs font-bold text-white disabled:opacity-50"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-10 rounded-xl border border-[var(--hl-border)] bg-white px-4 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#dfb3aa] bg-white px-4 text-xs font-bold text-[var(--hl-error)] hover:bg-[#fff5f2]"
                >
                  <Trash2 size={14} /> Delete Blog Post
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
