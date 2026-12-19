import math
import os
import re
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def strip_markdown(text):
    if not text:
        return ''
    cleaned = re.sub(r'```[\s\S]*?```', ' ', text)
    cleaned = re.sub(r'^\s*:::(?:chapter|callout|split|timeline|slides|stats|compare|video)?[^\n]*$', '', cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r'^\s*:::\s*$', '', cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r'\[([^\]]+)\]\{[^}]+\}', r'\1', cleaned)
    cleaned = re.sub(r'^\s{0,3}\[\^[^\]]+\]:.*$', '', cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r'\[\^[^\]]+\]', '', cleaned)
    cleaned = re.sub(r'^\s{0,3}(#{1,6}|>|[-*]|\d+\.)\s*', '', cleaned, flags=re.MULTILINE)
    cleaned = re.sub(r'!\[([^\]]*)\]\([^)]+\)', r'\1', cleaned)
    cleaned = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', cleaned)
    cleaned = re.sub(r'(\*\*|__|\*|_|`)', '', cleaned)
    return ' '.join(cleaned.split())


class Article(models.Model):
    STATUS_DRAFT = 'draft'
    STATUS_PUBLISHED = 'published'
    STATUS_CHOICES = [
        (STATUS_DRAFT, 'Draft'),
        (STATUS_PUBLISHED, 'Published'),
    ]

    CATEGORY_CHOICES = [
        ('Science', 'Science'),
        ('Technology', 'Technology'),
        ('History', 'History'),
        ('Geography', 'Geography'),
        ('Culture', 'Culture'),
        ('People', 'People'),
        ('Nature', 'Nature'),
        ('Food', 'Food'),
        ('Ideas', 'Ideas'),
        ('Essay', 'Essay'),
        ('Article', 'Article'),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    subtitle = models.CharField(max_length=300, blank=True)
    excerpt = models.TextField(blank=True)
    content = models.TextField()
    category = models.CharField(max_length=60, choices=CATEGORY_CHOICES, default='Essay')
    tags = models.CharField(max_length=300, blank=True, help_text='Comma-separated tags')
    series_name = models.CharField(max_length=160, blank=True, help_text='Optional series title')
    series_order = models.PositiveIntegerField(default=1)
    author = models.CharField(max_length=120, default='Editorial Desk')
    cover_image_url = models.CharField(max_length=500, blank=True, default='/images/hero-slide-1.jpg')
    cover_image_description = models.CharField(max_length=400, blank=True)
    cover_image_credit = models.CharField(max_length=300, blank=True)
    cover_video_url = models.CharField(max_length=500, blank=True)
    read_time_minutes = models.PositiveIntegerField(default=1)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_DRAFT, db_index=True)
    featured = models.BooleanField(default=False)
    is_spotlight = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def _generate_unique_slug(self):
        base_slug = slugify(self.title) or 'article'
        slug = base_slug
        counter = 2
        while Article.objects.filter(slug=slug).exclude(pk=self.pk).exists():
            slug = f'{base_slug}-{counter}'
            counter += 1
        return slug

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = self._generate_unique_slug()

        words = len((self.content or '').split())
        self.read_time_minutes = max(1, math.ceil(words / 200))

        if not self.excerpt and self.content:
            plain = strip_markdown(self.content)
            self.excerpt = plain[:217].rstrip() + '...' if len(plain) > 220 else plain

        if self.status == self.STATUS_PUBLISHED and not self.published_at:
            self.published_at = timezone.now()

        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.status})'


class Document(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to='documents/', blank=True, null=True)
    remote_url = models.URLField(max_length=600, blank=True)
    original_name = models.CharField(max_length=255, blank=True)
    file_size_bytes = models.PositiveIntegerField(default=0)
    category = models.CharField(max_length=80, blank=True, default='Document')
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def file_name(self):
        if self.original_name:
            return self.original_name
        return os.path.basename(self.file.name) if self.file else ''

    @property
    def file_extension(self):
        name = self.file_name
        if not name:
            return 'FILE'
        ext = os.path.splitext(name)[1].lstrip('.').upper()
        return ext or 'FILE'

    @property
    def file_size_display(self):
        size = self.file_size_bytes
        if not size and self.file:
            try:
                size = self.file.size
            except Exception:
                size = 0
        if not size:
            return ''
        if size < 1024:
            return f'{size} B'
        if size < 1024 * 1024:
            return f'{size / 1024:.1f} KB'
        return f'{size / (1024 * 1024):.1f} MB'

    @property
    def download_url(self):
        if self.remote_url:
            return self.remote_url
        return self.file.url if self.file else ''

    def __str__(self):
        return self.title
