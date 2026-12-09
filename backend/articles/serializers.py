from rest_framework import serializers
from .models import Article


class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = [
            'id',
            'title',
            'slug',
            'subtitle',
            'excerpt',
            'content',
            'category',
            'tags',
            'series_name',
            'series_order',
            'author',
            'cover_image_url',
            'cover_image_description',
            'cover_image_credit',
            'read_time_minutes',
            'status',
            'featured',
            'is_spotlight',
            'created_at',
            'updated_at',
            'published_at',
        ]
        read_only_fields = ['id', 'slug', 'read_time_minutes', 'created_at', 'updated_at', 'published_at']
