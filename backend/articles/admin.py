from django.contrib import admin
from django.utils import timezone
from .models import Article, Document


@admin.action(description='Publish selected articles')
def publish_selected(modeladmin, request, queryset):
    queryset.filter(published_at__isnull=True).update(published_at=timezone.now())
    queryset.update(status=Article.STATUS_PUBLISHED)


@admin.action(description='Move selected articles to draft')
def unpublish_selected(modeladmin, request, queryset):
    queryset.update(status=Article.STATUS_DRAFT)


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'author', 'status', 'featured', 'is_spotlight', 'published_at')
    list_filter = ('status', 'category', 'featured', 'is_spotlight')
    search_fields = ('title', 'subtitle', 'author', 'content')
    prepopulated_fields = {'slug': ('title',)}
    actions = [publish_selected, unpublish_selected]


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'is_published', 'created_at')
    list_filter = ('is_published', 'category')
    search_fields = ('title', 'description')
