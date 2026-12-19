import os
import uuid
from django.conf import settings
from django.contrib.auth.decorators import login_required
from django.core.files.storage import FileSystemStorage
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST
from rest_framework import viewsets

from .climate import fetch_climate_news
from .forms import ArticleForm, DocumentForm
from .models import Article, Document
from .serializers import ArticleListSerializer, ArticleSerializer, DocumentSerializer


def health_check(request):
    return JsonResponse({'status': 'ok'})


def climate_news_api(request):
    items = fetch_climate_news()
    source_filter = (request.GET.get('source') or '').strip()
    if source_filter and source_filter.lower() != 'all':
        items = [i for i in items if i['source'].lower() == source_filter.lower()]
    return JsonResponse(items, safe=False)


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    """Public read-only API for published articles."""

    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return ArticleListSerializer
        return ArticleSerializer

    def get_queryset(self):
        queryset = Article.objects.filter(status=Article.STATUS_PUBLISHED).filter(
            Q(published_at__isnull=True) | Q(published_at__lte=timezone.now())
        )
        category_param = self.request.query_params.get('category')
        tag_param = self.request.query_params.get('tag')
        series_param = self.request.query_params.get('series')
        search_param = self.request.query_params.get('search')
        featured_param = self.request.query_params.get('featured')

        if category_param and category_param.lower() != 'all':
            queryset = queryset.filter(category__iexact=category_param)

        if tag_param:
            queryset = queryset.filter(tags__icontains=tag_param.strip())

        if series_param:
            queryset = queryset.filter(series_name__iexact=series_param.strip()).order_by('series_order', 'published_at')

        if featured_param == 'true':
            queryset = queryset.filter(featured=True)

        if search_param:
            queryset = queryset.filter(
                Q(title__icontains=search_param)
                | Q(subtitle__icontains=search_param)
                | Q(excerpt__icontains=search_param)
                | Q(content__icontains=search_param)
                | Q(author__icontains=search_param)
            )

        return queryset


class DocumentViewSet(viewsets.ReadOnlyModelViewSet):
    """Public read-only API for published documents."""

    serializer_class = DocumentSerializer

    def get_queryset(self):
        queryset = Document.objects.filter(is_published=True)
        search_param = self.request.query_params.get('search')
        category_param = self.request.query_params.get('category')

        if category_param and category_param.lower() != 'all':
            queryset = queryset.filter(category__iexact=category_param)

        if search_param:
            queryset = queryset.filter(
                Q(title__icontains=search_param)
                | Q(description__icontains=search_param)
                | Q(category__icontains=search_param)
            )

        return queryset


@login_required(login_url='/admin/login/')
def studio_list(request):
    status_filter = request.GET.get('status', 'all')
    all_articles = Article.objects.all()
    articles = all_articles
    if status_filter in (Article.STATUS_DRAFT, Article.STATUS_PUBLISHED):
        articles = all_articles.filter(status=status_filter)

    now = timezone.now()
    published_count = all_articles.filter(
        status=Article.STATUS_PUBLISHED
    ).filter(Q(published_at__isnull=True) | Q(published_at__lte=now)).count()
    scheduled_count = all_articles.filter(
        status=Article.STATUS_PUBLISHED, published_at__gt=now
    ).count()
    draft_count = all_articles.filter(status=Article.STATUS_DRAFT).count()
    total_words = sum(len((a.content or '').split()) for a in all_articles)

    return render(
        request,
        'articles/studio_list.html',
        {
            'articles': articles,
            'status_filter': status_filter,
            'now': now,
            'stats': {
                'total': all_articles.count(),
                'published': published_count,
                'scheduled': scheduled_count,
                'drafts': draft_count,
                'total_words': total_words,
            },
        },
    )


@login_required(login_url='/admin/login/')
def studio_write(request):
    if request.method == 'POST':
        form = ArticleForm(request.POST)
        if form.is_valid():
            article = form.save(commit=False)
            action = request.POST.get('action', 'draft')
            article.status = (
                Article.STATUS_PUBLISHED if action == 'publish' else Article.STATUS_DRAFT
            )
            if article.status == Article.STATUS_PUBLISHED and not article.published_at:
                article.published_at = timezone.now()
            article.save()
            return redirect('studio_list')
    else:
        form = ArticleForm()

    return render(
        request,
        'articles/studio_editor.html',
        {
            'form': form,
            'is_editing': False,
            'article': None,
        },
    )


@login_required(login_url='/admin/login/')
def studio_edit(request, slug):
    article = get_object_or_404(Article, slug=slug)
    if request.method == 'POST':
        form = ArticleForm(request.POST, instance=article)
        if form.is_valid():
            updated = form.save(commit=False)
            action = request.POST.get('action', 'draft')
            updated.status = (
                Article.STATUS_PUBLISHED if action == 'publish' else Article.STATUS_DRAFT
            )
            if updated.status == Article.STATUS_PUBLISHED and not updated.published_at:
                updated.published_at = timezone.now()
            updated.save()
            return redirect('studio_list')
    else:
        form = ArticleForm(instance=article)

    return render(
        request,
        'articles/studio_editor.html',
        {
            'form': form,
            'is_editing': True,
            'article': article,
        },
    )


@login_required(login_url='/admin/login/')
@require_POST
def studio_toggle_publish(request, slug):
    article = get_object_or_404(Article, slug=slug)
    if article.status == Article.STATUS_PUBLISHED:
        article.status = Article.STATUS_DRAFT
    else:
        article.status = Article.STATUS_PUBLISHED
        if not article.published_at:
            article.published_at = timezone.now()
    article.save()
    return redirect('studio_list')


@login_required(login_url='/admin/login/')
@require_POST
def studio_delete(request, slug):
    article = get_object_or_404(Article, slug=slug)
    article.delete()
    return redirect('studio_list')


ALLOWED_IMAGE_EXTS = {
    '.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.jfif', '.bmp', '.heic', '.heif', '.tif', '.tiff',
}
ALLOWED_VIDEO_EXTS = {'.mp4', '.webm', '.mov', '.m4v'}
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_VIDEO_BYTES = 50 * 1024 * 1024
MAX_DOC_BYTES = 25 * 1024 * 1024


@login_required(login_url='/admin/login/')
@require_POST
def studio_upload_image(request):
    uploaded = request.FILES.get('image')
    if not uploaded:
        return JsonResponse({'error': 'No image file provided.'}, status=400)
    if uploaded.size > MAX_IMAGE_BYTES:
        return JsonResponse({'error': 'Image exceeds 10 MB limit.'}, status=400)

    ext = os.path.splitext(uploaded.name)[1].lower()
    content_type = (uploaded.content_type or '').lower()
    if ext == '.svg' or 'svg' in content_type:
        return JsonResponse({'error': 'SVG uploads are not allowed for security reasons.'}, status=400)
    if ext not in ALLOWED_IMAGE_EXTS and not content_type.startswith('image/'):
        return JsonResponse({'error': f'Unsupported image format ({ext or content_type}).'}, status=400)
    if not ext and '/' in content_type:
        ext = '.' + content_type.split('/', 1)[1].split('+', 1)[0]

    cloudinary_url = (os.environ.get('CLOUDINARY_URL') or '').strip()
    if cloudinary_url.startswith('CLOUDINARY_URL='):
        cloudinary_url = cloudinary_url.split('=', 1)[1].strip()
        os.environ['CLOUDINARY_URL'] = cloudinary_url

    if cloudinary_url:
        try:
            import cloudinary
            import cloudinary.uploader

            cloudinary.config(cloudinary_url=cloudinary_url)
            result = cloudinary.uploader.upload(
                uploaded,
                folder='archive/uploads',
                resource_type='image',
            )
            return JsonResponse({'url': result['secure_url']})
        except Exception as exc:
            return JsonResponse({'error': f'Cloudinary upload failed: {exc}'}, status=500)

    upload_dir = os.path.join(settings.MEDIA_ROOT, 'uploads')
    storage = FileSystemStorage(location=upload_dir, base_url=f'{settings.MEDIA_URL}uploads/')
    filename = f'{uuid.uuid4().hex[:12]}{ext}'
    saved_name = storage.save(filename, uploaded)
    return JsonResponse({'url': storage.url(saved_name)})


@login_required(login_url='/admin/login/')
@require_POST
def studio_upload_video(request):
    uploaded = request.FILES.get('video')
    if not uploaded:
        return JsonResponse({'error': 'No video file provided.'}, status=400)
    if uploaded.size > MAX_VIDEO_BYTES:
        return JsonResponse({'error': 'Video exceeds 50 MB limit.'}, status=400)

    ext = os.path.splitext(uploaded.name)[1].lower()
    content_type = (uploaded.content_type or '').lower()
    if ext not in ALLOWED_VIDEO_EXTS and not content_type.startswith('video/'):
        return JsonResponse({'error': f'Unsupported video format ({ext or content_type}).'}, status=400)
    if not ext and '/' in content_type:
        ext = '.' + content_type.split('/', 1)[1].split('+', 1)[0]

    cloudinary_url = (os.environ.get('CLOUDINARY_URL') or '').strip()
    if cloudinary_url.startswith('CLOUDINARY_URL='):
        cloudinary_url = cloudinary_url.split('=', 1)[1].strip()
        os.environ['CLOUDINARY_URL'] = cloudinary_url

    if cloudinary_url:
        try:
            import cloudinary
            import cloudinary.uploader

            cloudinary.config(cloudinary_url=cloudinary_url)
            result = cloudinary.uploader.upload(
                uploaded,
                folder='archive/videos',
                resource_type='video',
            )
            return JsonResponse({'url': result['secure_url']})
        except Exception as exc:
            return JsonResponse({'error': f'Cloudinary video upload failed: {exc}'}, status=500)

    upload_dir = os.path.join(settings.MEDIA_ROOT, 'videos')
    storage = FileSystemStorage(location=upload_dir, base_url=f'{settings.MEDIA_URL}videos/')
    filename = f'{uuid.uuid4().hex[:12]}{ext}'
    saved_name = storage.save(filename, uploaded)
    return JsonResponse({'url': storage.url(saved_name)})


@login_required(login_url='/admin/login/')
def studio_documents(request):
    if request.method == 'POST':
        form = DocumentForm(request.POST, request.FILES)
        uploaded_file = request.FILES.get('file')
        if uploaded_file and uploaded_file.size > MAX_DOC_BYTES:
            form.add_error('file', 'Document exceeds 25 MB limit.')
        if form.is_valid():
            if uploaded_file and os.environ.get('CLOUDINARY_URL'):
                import cloudinary.uploader

                result = cloudinary.uploader.upload(
                    uploaded_file,
                    folder='archive/documents',
                    resource_type='auto',
                    use_filename=True,
                )
                doc = form.save(commit=False)
                doc.file = None
                doc.remote_url = result['secure_url']
                doc.original_name = uploaded_file.name
                doc.file_size_bytes = uploaded_file.size
                doc.save()
            else:
                doc = form.save(commit=False)
                if uploaded_file:
                    doc.original_name = uploaded_file.name
                    doc.file_size_bytes = uploaded_file.size
                doc.save()
            return redirect('studio_documents')
    else:
        form = DocumentForm()

    documents = Document.objects.all()
    return render(
        request,
        'articles/studio_documents.html',
        {
            'form': form,
            'documents': documents,
        },
    )


@login_required(login_url='/admin/login/')
@require_POST
def studio_document_toggle(request, pk):
    doc = get_object_or_404(Document, pk=pk)
    doc.is_published = not doc.is_published
    doc.save()
    return redirect('studio_documents')


@login_required(login_url='/admin/login/')
@require_POST
def studio_document_delete(request, pk):
    doc = get_object_or_404(Document, pk=pk)
    if doc.file:
        doc.file.delete(save=False)
    doc.delete()
    return redirect('studio_documents')
