from rest_framework import serializers
from .models import Article, Document


class ArticleListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = [
            'id',
            'title',
            'slug',
            'subtitle',
            'excerpt',
            'category',
            'tags',
            'series_name',
            'series_order',
            'author',
            'cover_image_url',
            'cover_image_description',
            'cover_video_url',
            'read_time_minutes',
            'status',
            'featured',
            'is_spotlight',
            'created_at',
            'published_at',
        ]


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
            'cover_video_url',
            'read_time_minutes',
            'status',
            'featured',
            'is_spotlight',
            'created_at',
            'updated_at',
            'published_at',
        ]
        read_only_fields = ['id', 'slug', 'read_time_minutes', 'created_at', 'updated_at', 'published_at']


class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()
    file_name = serializers.ReadOnlyField()
    file_extension = serializers.ReadOnlyField()
    file_size = serializers.ReadOnlyField(source='file_size_display')

    class Meta:
        model = Document
        fields = [
            'id',
            'title',
            'description',
            'category',
            'file_url',
            'file_name',
            'file_extension',
            'file_size',
            'created_at',
        ]

    def get_file_url(self, obj):
        return obj.download_url
